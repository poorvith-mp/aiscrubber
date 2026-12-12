import { Check, Clipboard, KeyRound, Upload, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { parseSessionKey } from '../lib/sessionCore.js';
import type { WorkflowSuccessKind } from '../lib/sponsorship';
import type { AiscrubConfig } from '../lib/rulesConfig';
import { useTextJob } from '../lib/useTextJob';
import { Steps } from './ui';

type Mapping = { token: string; original: string; detectorId: string };
type RestoreResult = { text: string; restoredCount: number; unresolvedPlaceholders: string[] };

const MAX_TEXT = 5 * 1024 * 1024;
const MAX_KEY = 16 * 1024 * 1024;

/**
 * Puts original values back into an AI reply. The key comes from the scrub in
 * this tab, or from a session key file the person saved earlier.
 */
export function RestorePanel({ config, mappings, onWorkflowSuccess }: {
  config: AiscrubConfig;
  mappings: Mapping[];
  onWorkflowSuccess: (kind: WorkflowSuccessKind) => void;
}) {
  const [reply, setReply] = useState('');
  const [imported, setImported] = useState<{ name: string; raw: string } | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const key = useMemo(() => {
    if (imported) {
      try { return parseSessionKey(imported.raw); } catch { return null; }
    }
    if (!mappings.length) return null;
    return { format: 'aiscrubber-session' as const, version: 2 as const, variables: mappings.map(({ token, original, detectorId }) => ({ placeholder: token, original, detectorId })) };
  }, [imported, mappings]);

  const tooLarge = new TextEncoder().encode(reply).byteLength > MAX_TEXT;
  const job = useTextJob<RestoreResult>(key && reply && !tooLarge ? { operation: 'restore', source: reply, config, sessionKey: key } : null);
  const restored = job.result?.text || '';
  const restoredCount = job.result?.restoredCount ?? 0;
  const unresolved = job.result?.unresolvedPlaceholders || [];

  async function importKey(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      if (file.size > MAX_KEY) throw new Error('too large');
      const raw = await file.text();
      parseSessionKey(raw);
      setImported({ name: file.name, raw });
      setError('');
    } catch {
      setError('That file is not an AIScrubber session key, or it is larger than 16 MiB.');
    }
  }

  async function copy() {
    if (!restored) return;
    try { await navigator.clipboard.writeText(restored); }
    catch { setError('Copy failed. Clipboard access was denied.'); return; }
    setCopied(true);
    if (restoredCount > 0) onWorkflowSuccess('restored-copy');
    setTimeout(() => setCopied(false), 1800);
  }

  const keyLabel = imported
    ? `Key file: ${imported.name} (${key?.variables.length ?? 0} values)`
    : key ? `Key from your scrub above (${key.variables.length} values)` : 'No key yet';

  return (
    <>
      <div className={`key-bar ${key ? 'has-key' : ''}`}>
        <span className="tool-tile is-sm"><KeyRound size={22} strokeWidth={1.75} /></span>
        <span className="key-bar-text">
          <span className="font-semibold">{keyLabel}</span>
          <span className="text-sm text-[var(--muted)]">{key ? 'Tokens in the reply that match this key get their original values back.' : 'Scrub something in the Paste text tab, or import the session key you saved.'}</span>
        </span>
        {imported && <button type="button" className="pill pill-outline pill-sm" onClick={() => setImported(null)}><X size={14} /> Use my scrub</button>}
        <label className="pill pill-outline pill-sm cursor-pointer">
          <Upload size={14} /> Import key
          <input type="file" accept=".json,.aiscrub" className="sr-only" aria-label="Session key file" onChange={importKey} />
        </label>
      </div>

      {(error || job.error || tooLarge) && <div role="alert" className="tool-status is-error">{error || job.error || 'The reply is larger than 5 MiB.'}</div>}

      <div className="panes">
        <section className="pane" aria-label="AI reply">
          <div className="pane-head"><h2>AI reply</h2><span className="pane-meta">{reply.length.toLocaleString()} characters</span></div>
          <textarea
            aria-label="AI reply with tokens"
            className="pane-textarea"
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            placeholder="Paste the answer you got back. It still has tokens like [EMAIL_1] in it."
            spellCheck={false}
          />
        </section>
        <section className="pane pane-out" aria-label="Restored reply">
          <div className="pane-head">
            <h2>With your values back</h2>
            {job.result && <span className="pane-meta">{restoredCount} restored</span>}
          </div>
          {restored ? (
            <>
              <pre className="pane-diff" aria-label="Restored text">{restored}</pre>
              {unresolved.length > 0 && <p className="pane-note pane-warn">Not in the key, left as they were: {unresolved.slice(0, 8).join(', ')}{unresolved.length > 8 ? '…' : ''}</p>}
              <p className="pane-note">This text has your private values in it. Keep it on your side.</p>
            </>
          ) : (
            <div className="onboard">
              <Steps
                steps={[
                  { title: 'Scrub your prompt', body: 'Use the Paste text tab. Each private value becomes a token like [EMAIL_1].' },
                  { title: 'Ask the AI', body: 'Copy the safe text into ChatGPT, Claude or any other assistant.' },
                  { title: 'Paste the answer here', body: 'The tokens it used are swapped back for your real values, in this tab.' },
                ]}
              />
            </div>
          )}
        </section>
      </div>

      <div className="action-bar">
        <p className="action-note"><KeyRound size={16} /> Your key never leaves this tab.</p>
        <div className="action-buttons">
          <button type="button" className="pill pill-ink" disabled={!restored} onClick={copy}>
            {copied ? <Check size={16} /> : <Clipboard size={16} />}
            {copied ? 'Copied' : 'Copy restored text'}
          </button>
        </div>
      </div>
    </>
  );
}
