import { Download, FileText, Trash2, UploadCloud } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AiscrubConfig } from '../lib/rulesConfig';
import type { CoreScrubResult, ReviewDecision } from '../lib/scrubCore.js';
import type { WorkflowSuccessKind } from '../lib/sponsorship';
import { createTextJobClient } from '../lib/textJob';
import { validateBatchSelection } from '../lib/textBatch';
import { buildTextArchive } from '../lib/textExport';
import { downloadBlob } from '../lib/download';

type Row = { id: number; name: string; source?: string; result?: CoreScrubResult; decisions: ReviewDecision[]; status: string; error?: string };

export function TextBatchPanel({ config, onWorkflowSuccess }: {
  config: AiscrubConfig; onWorkflowSuccess: (kind: WorkflowSuccessKind) => void;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const epoch = useRef(0);
  const jobId = useRef(0);
  const jobs = useRef(createTextJobClient());
  const policyKey = JSON.stringify(config);
  useEffect(() => {
    epoch.current++;
    jobs.current.cancel();
    setRows([]);
    setBusy(false);
    setError('');
    return () => { epoch.current++; jobs.current.cancel(); };
  }, [policyKey]);

  async function processFiles(files: File[]) {
    const revision = ++epoch.current;
    jobs.current.cancel();
    setRows([]);
    setError('');
    setBusy(false);
    try { validateBatchSelection(files); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Invalid text batch.'); return; }
    const items: Row[] = files.map((file, id) => ({ id, name: file.name, decisions: [], status: 'queued' }));
    setRows(items);
    setBusy(true);
    let retainedBytes = 0;
    for (let index = 0; index < files.length && revision === epoch.current; index++) {
      const row = items[index];
      setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: 'processing' } : item));
      try {
        const source = new TextDecoder('utf-8', { fatal: true }).decode(await files[index].arrayBuffer());
        if (source.includes('\0')) throw new Error('Only UTF-8 text without NUL bytes is supported.');
        if (revision !== epoch.current) break;
        const response = await jobs.current.run({ jobId: ++jobId.current, revision, operation: 'scrub', source, config });
        if (revision !== epoch.current) break;
        const bytes = new TextEncoder().encode(JSON.stringify(response.result)).byteLength;
        if (retainedBytes + bytes > 40 * 1024 * 1024) throw new Error('Retained batch output exceeds 40 MiB. Download completed files and use a smaller batch.');
        retainedBytes += bytes;
        setRows((current) => current.map((item) => item.id === row.id ? { ...item, source, result: response.result, status: 'complete' } : item));
      } catch (cause) {
        if (revision !== epoch.current) break;
        setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: 'failed', error: cause instanceof Error ? cause.message : 'Text file failed.' } : item));
      }
    }
    if (revision === epoch.current) setBusy(false);
  }

  function cancel() {
    epoch.current++;
    jobs.current.cancel();
    setBusy(false);
    setRows((current) => current.map((row) => row.status === 'queued' || row.status === 'processing' ? { ...row, status: 'cancelled', result: undefined } : row));
  }

  async function review(row: Row, decision: ReviewDecision | null) {
    if (busy || row.source === undefined) return;
    const revision = epoch.current;
    const decisions = decision ? [...row.decisions.filter((item) => item.start !== decision.start || item.end !== decision.end), decision] : [];
    setBusy(true);
    setRows((current) => current.map((item) => item.id === row.id ? { ...item, result: undefined, status: 'processing' } : item));
    try {
      const response = await jobs.current.run({ jobId: ++jobId.current, revision, operation: 'scrub', source: row.source, config, decisions });
      const retainedBytes = rows.filter((item) => item.id !== row.id && item.result).reduce((sum, item) => sum + new TextEncoder().encode(JSON.stringify(item.result)).byteLength, 0);
      if (retainedBytes + new TextEncoder().encode(JSON.stringify(response.result)).byteLength > 40 * 1024 * 1024) throw new Error('Retained batch output exceeds 40 MiB. Use a smaller batch.');
      if (revision === epoch.current) setRows((current) => current.map((item) => item.id === row.id ? { ...item, result: response.result, decisions, status: 'complete' } : item));
    } catch (cause) {
      if (revision === epoch.current) setRows((current) => current.map((item) => item.id === row.id ? { ...item, status: 'failed', error: cause instanceof Error ? cause.message : 'Review failed.' } : item));
    } finally { if (revision === epoch.current) setBusy(false); }
  }

  async function download() {
    const revision = epoch.current;
    try {
      const complete = rows.filter((row) => row.status === 'complete' && row.result);
      if (complete.length !== rows.length && !window.confirm(`Only ${complete.length} of ${rows.length} files completed. Download a partial ZIP containing only those files?`)) return;
      const blob = await buildTextArchive(complete.map((row) => ({ name: row.name, contents: row.result!.text })));
      if (revision !== epoch.current) return;
      downloadBlob(blob, 'cleaned-text.zip');
      if (complete.some((row) => row.result!.totalRedactions > 0)) onWorkflowSuccess('batch-download');
    } catch { setError('Could not build the local ZIP archive.'); }
  }

  const [over, setOver] = useState(false);
  const completed = rows.filter((row) => row.status === 'complete').length;
  return <section aria-label="Local text batch" className="flex flex-col gap-4">
    <label
      className={`dropzone ${over ? 'is-over' : ''}`}
      onDragOver={(event) => { event.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => { event.preventDefault(); setOver(false); void processFiles(Array.from(event.dataTransfer.files)); }}
    >
      <span className="tool-tile"><UploadCloud size={34} strokeWidth={1.75} /></span>
      <h3>Drop text files here, or choose them</h3>
      <p>TXT, MD, LOG, JSON or CSV. Up to 20 files, 5 MiB each, 20 MiB in total. Files are cleaned one at a time with your current settings. The ZIP holds only the cleaned text, never keys or original file names.</p>
      <span className="pill pill-ink mt-2">Choose files</span>
      <input aria-label="Text batch files" type="file" multiple accept=".txt,.md,.log,.json,.csv" className="sr-only" onChange={(event) => {
        const files = Array.from(event.currentTarget.files || []); event.currentTarget.value = ''; void processFiles(files);
      }} />
    </label>

    <div role="status" aria-live="polite" className="text-sm text-[var(--muted)]">{error || (busy ? 'Cleaning files…' : rows.length ? `${completed} of ${rows.length} files cleaned.` : '')}</div>

    {rows.length > 0 && <ul className="batch-list">{rows.map((row) => <li key={row.id} className="batch-row">
      <div>
        <span className="product-tile"><FileText size={16} /></span>
        <span className="min-w-0">
          <span className="block font-semibold text-sm truncate">{row.name}</span>
          {row.error && <span className="block text-xs text-[var(--danger)]">{row.error}</span>}
          {row.result && <span className="block text-xs text-[var(--muted)]">{row.result.totalRedactions} values hidden</span>}
        </span>
        <span className={`batch-state is-${row.status}`}>{row.status}</span>
      </div>
      {row.result && <details>
        <summary>Review cleaned file {row.id + 1}</summary>
        <textarea aria-label={`Cleaned file ${row.id + 1}`} className="editor-textarea mt-3 rounded-xl" readOnly value={row.result.text} />
        <div className="flex flex-wrap gap-2 my-3">
          <button type="button" disabled={busy} className="pill pill-outline pill-sm" onClick={() => {
            downloadBlob(new Blob([row.result!.text], { type: 'text/plain;charset=utf-8' }), `${String(row.id + 1).padStart(2, '0')}.cleaned.txt`);
            if (row.result!.totalRedactions > 0) onWorkflowSuccess('text-download');
          }}><Download size={14} /> Download cleaned file {row.id + 1}</button>
          {!!row.decisions.length && <button type="button" disabled={busy} className="pill pill-outline pill-sm" onClick={() => void review(row, null)}>Reset file review</button>}
        </div>
        {row.result.acceptedMatches.length > 0 && <ul className="review-list">{row.result.acceptedMatches.slice(0, 100).map((match) => <li key={`${match.start}-${match.end}`}>
          <code className="review-token">{match.token}</code>
          <span className="review-meta mr-auto">position {match.start + 1}</span>
          <button type="button" disabled={busy} className="pill pill-outline pill-sm" onClick={() => void review(row, { start: match.start, end: match.end, action: 'keep' })}>Keep original</button>
        </li>)}</ul>}
        <label className="block mt-4 text-sm font-semibold">Original text (private). Select something to hide it.
          <textarea aria-label={`Private source file ${row.id + 1}`} className="editor-textarea mt-2 rounded-xl" readOnly value={row.source} />
        </label>
        <button type="button" disabled={busy} className="pill pill-soft pill-sm mt-2" onClick={(event) => {
          const textarea = event.currentTarget.previousElementSibling?.querySelector('textarea');
          if (textarea && textarea.selectionEnd > textarea.selectionStart) void review(row, { start: textarea.selectionStart, end: textarea.selectionEnd, action: 'hide' });
        }}>Hide selected text in this file</button>
        {row.decisions.some(({ action }) => action === 'keep') && <p role="alert" className="text-sm text-[var(--warn)] mt-2">Kept originals will be included in the ZIP.</p>}
      </details>}
    </li>)}</ul>}

    {rows.length > 0 && <div className="action-bar">
      <p className="action-note">{completed} of {rows.length} files ready</p>
      <div className="action-buttons">
        {busy && <button type="button" className="pill pill-outline" onClick={cancel}>Cancel</button>}
        <button type="button" className="pill pill-outline" onClick={() => { cancel(); setRows([]); setError(''); }}><Trash2 size={16} /> Clear</button>
        <button type="button" className="pill pill-ink" disabled={busy || !rows.some((row) => row.status === 'complete')} onClick={() => void download()}><Download size={16} /> Download ZIP</button>
      </div>
    </div>}
  </section>;
}
