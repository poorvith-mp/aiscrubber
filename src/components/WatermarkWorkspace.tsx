import { Check, Clipboard, Download, Eraser, FileUp, HelpCircle, Info, Settings2, Sparkles, Tag } from 'lucide-react';
import { useMemo, useState } from 'react';
import { cleanTextWatermarks, type WatermarkCleaningOptions } from '../lib/watermark';
import { downloadBlob } from '../lib/download';
import type { WorkflowSuccessKind } from '../lib/sponsorship';
import { Segmented, SettingsSection, Sheet, Steps, SwitchRow, ToolHeader } from './ui';

type Mode = WatermarkCleaningOptions['mode'];
type SwitchKey = Exclude<keyof WatermarkCleaningOptions, 'mode'>;

const MODES: Array<{ value: Mode; label: string }> = [
  { value: 'all', label: 'Everything' },
  { value: 'claude_clean', label: 'Prose' },
  { value: 'code_safe', label: 'Code' },
  { value: 'invisible_only', label: 'Hidden characters only' },
];

const SWITCHES: Array<{ key: SwitchKey; label: string; detail: string }> = [
  { key: 'stripZeroWidth', label: 'Zero-width characters', detail: 'Invisible spaces and joiners such as U+200B.' },
  { key: 'stripTagPlane', label: 'Tag characters', detail: 'Invisible Unicode tags that can spell out hidden text.' },
  { key: 'stripVariationSelectors', label: 'Variation selectors', detail: 'Invisible modifiers attached to ordinary letters.' },
  { key: 'normalizeWhitespace', label: 'Unusual spaces', detail: 'Non-breaking and other odd spaces become normal spaces.' },
  { key: 'normalizeHomoglyphs', label: 'Look-alike letters', detail: 'Cyrillic and Greek letters that look Latin, and curly quotes.' },
  { key: 'disruptAiCadence', label: 'Stock AI phrases', detail: 'Rewrites phrases like "in today\'s fast-paced world". Changes your wording.' },
  { key: 'trimAiFooters', label: 'Sign-off lines', detail: 'Removes closings like "I hope this helps!".' },
];

const DEFAULT_SWITCHES: Record<SwitchKey, boolean> = {
  stripZeroWidth: true, stripTagPlane: true, stripVariationSelectors: true, normalizeWhitespace: true,
  normalizeHomoglyphs: true, disruptAiCadence: true, trimAiFooters: true,
};

const SAMPLE_PROSE = `In today's fast-paced digital world​, navigating the landscape of modern AI architecture plays a crucial role‌.\n\nThis section contains non-standard spaces‍ and Cyrillic homoglyph аuthors to delve into the rich tapestry of scalable pipelines.\n\nKey takeaways include:\n- Seamlessly integrates with existing cloud storage﻿\n- A testament to deterministic client-side privacy⁠\n\nI hope this helps! Feel free to ask if you have more questions.`;
const SAMPLE_TAGS = `Authorized user payload󠁁󠁉󠁓󠁃󠁒󠁕󠁂󠁂󠁅󠁒 with embedded hidden ASCII watermark tags.`;

export function WatermarkWorkspace({ onWorkflowSuccess }: { onWorkflowSuccess: (kind: WorkflowSuccessKind) => void }) {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>('all');
  const [switches, setSwitches] = useState(DEFAULT_SWITCHES);
  const [view, setView] = useState<'clean' | 'found'>('clean');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const result = useMemo(() => cleanTextWatermarks(input, { mode, ...switches }), [input, mode, switches]);
  const { stats } = result;
  const hidden = stats.zeroWidthRemoved + stats.tagPlaneRemoved + stats.variationSelectorsRemoved + stats.bidiControlsStripped;
  const found = [
    { label: 'Hidden characters', count: hidden },
    { label: 'Unusual spaces', count: stats.spacesNormalized },
    { label: 'Look-alike letters', count: stats.homoglyphsRestored },
    { label: 'AI phrases and sign-offs', count: stats.aiCadenceDisrupted + stats.aiFootersCleaned },
  ].filter(({ count }) => count > 0);
  const switchesOn = Object.values(switches).filter(Boolean).length;

  async function copy() {
    try { await navigator.clipboard.writeText(result.cleanedText); }
    catch { setError('Copy failed. Clipboard access was denied.'); return; }
    setCopied(true);
    onWorkflowSuccess('unicode-copy');
    setTimeout(() => setCopied(false), 1800);
  }

  function download() {
    downloadBlob(new Blob([result.cleanedText], { type: 'text/plain;charset=utf-8' }), 'cleaned.txt');
    onWorkflowSuccess('unicode-download');
  }

  async function openFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError('Choose a file under 5 MiB.'); return; }
    setInput(await file.text());
    setError('');
  }

  return (
    <div className="tool">
      <ToolHeader icon={Sparkles} title="Watermark Cleaner" description="Remove hidden characters and odd spacing from text you copied out of an AI chat.">
        <button type="button" className="pill pill-soft" onClick={() => setHelpOpen(true)}><HelpCircle size={16} /> How it works</button>
        <button type="button" className="pill pill-outline" onClick={() => setSettingsOpen(true)}>
          <Settings2 size={16} /> Settings <span className="pill-count">{switchesOn}</span>
        </button>
      </ToolHeader>

      <div className="tool-bar">
        <Segmented<Mode> label="What to clean" value={mode} onChange={setMode} items={MODES} />
        <label className="pill pill-outline cursor-pointer">
          <FileUp size={16} /> Open a file
          <input type="file" accept=".txt,.md,.json,.py,.js,.ts,.html,.css" className="sr-only" aria-label="Text file to clean" onChange={openFile} />
        </label>
      </div>

      {error && <div role="alert" className="tool-status is-error">{error}</div>}

      <div className="panes">
        <section className="pane" aria-label="Your text">
          <div className="pane-head">
            <h2>Your text</h2>
            <span className="pane-meta">{input.length.toLocaleString()} characters</span>
            {input && <button type="button" className="pane-link" onClick={() => setInput('')}><Eraser size={14} /> Clear</button>}
          </div>
          <textarea
            aria-label="Text to clean"
            className="pane-textarea"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Paste text you copied from ChatGPT, Claude or Gemini."
            spellCheck={false}
          />
        </section>

        <section className="pane pane-out" aria-label="Cleaned text">
          <div className="pane-head">
            <h2>Cleaned</h2>
            {input && (
              <Segmented<'clean' | 'found'>
                label="Output view"
                value={view}
                onChange={setView}
                items={[{ value: 'clean', label: 'Text' }, { value: 'found', label: `What was found (${result.detectedEntities.length})` }]}
              />
            )}
          </div>
          {!input ? (
            <div className="onboard">
              <Steps
                steps={[
                  { title: 'Paste AI text', body: 'Or open a .txt, .md or code file. It stays in this tab.' },
                  { title: 'See what was hiding', body: 'Invisible characters, odd spaces and look-alike letters are listed by position.' },
                  { title: 'Copy the clean version', body: 'Choose Code to keep indents exactly as they are.' },
                ]}
              />
              <div className="flex flex-wrap gap-2">
                <button type="button" className="pill pill-lav" onClick={() => setInput(SAMPLE_PROSE)}><Sparkles size={16} /> Try a sample</button>
                <button type="button" className="pill pill-outline" onClick={() => setInput(SAMPLE_TAGS)}><Tag size={16} /> Hidden tag sample</button>
              </div>
            </div>
          ) : view === 'clean' ? (
            <pre className="pane-diff" aria-label="Cleaned text output">{result.cleanedText || 'Nothing left after cleaning.'}</pre>
          ) : (
            <div className="pane-diff">
              {result.detectedEntities.length === 0 ? (
                <p className="text-[var(--muted)] font-sans">Nothing hidden in this text.</p>
              ) : (
                <ul className="entity-list">
                  {result.detectedEntities.slice(0, 300).map((entity, i) => (
                    <li key={i} className={`is-${entity.severity}`}>
                      <code>{entity.codePoint}</code>
                      <span>{entity.name}</span>
                      <span className="pane-meta">at {entity.index + 1}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {input && found.length > 0 && (
            <div className="found-strip">
              <div className="found-chips">{found.map(({ label, count }) => <span key={label}>{label} <b>{count}</b></span>)}</div>
            </div>
          )}
        </section>
      </div>

      <div className="action-bar">
        <p className="action-note"><Info size={16} /> This finds patterns. It can't tell you who or what wrote the text.</p>
        <div className="action-buttons">
          <button type="button" className="pill pill-outline" disabled={!input} onClick={download}><Download size={16} /> Download</button>
          <button type="button" className="pill pill-ink" disabled={!input} onClick={copy}>
            {copied ? <Check size={16} /> : <Clipboard size={16} />} {copied ? 'Copied' : 'Copy cleaned text'}
          </button>
        </div>
      </div>

      <Sheet open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Cleaner settings" description="Choose what gets removed. Changes apply right away.">
        <SettingsSection title="What to clean" description="The mode above sets the base. These switches fine-tune it.">
          {SWITCHES.map(({ key, label, detail }) => (
            <SwitchRow key={key} checked={switches[key]} onChange={() => setSwitches({ ...switches, [key]: !switches[key] })} label={label} detail={detail} />
          ))}
        </SettingsSection>
      </Sheet>

      <Sheet open={helpOpen} onClose={() => setHelpOpen(false)} side="center" title="How the Watermark Cleaner works" description="Everything runs in this browser tab.">
        <Steps
          steps={[
            { title: 'Look for hidden characters', body: 'Zero-width characters, Unicode tags and variation selectors can ride along when you copy text.' },
            { title: 'Fix spacing and letters', body: 'Odd spaces become normal ones, and look-alike letters from other alphabets are swapped back.' },
            { title: 'Optionally tidy the wording', body: 'Stock AI phrases and sign-offs can be removed. Switch this off in Settings to keep your wording.' },
          ]}
        />
        <p className="text-sm text-[var(--muted)] mt-6">
          It detects patterns. It doesn't prove which model wrote a text or verify a vendor watermark. Built on ideas from Guillaume Meyer's open-source{' '}
          <a className="text-link" href="https://github.com/guillaumemeyer/watermarks-remover" target="_blank" rel="noreferrer">watermarks-remover</a>.
        </p>
      </Sheet>
    </div>
  );
}
