import {
  Check,
  Clipboard,
  Code2,
  Download,
  Eraser,
  EyeOff,
  FileCode2,
  FileUp,
  HelpCircle,
  ListChecks,
  MessageSquareText,
  Plus,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import type { ReviewDecision } from '../lib/scrubCore.js';
import type { WorkflowSuccessKind } from '../lib/sponsorship';
import { useTextJob } from '../lib/useTextJob';
import { CLEANING_PROFILES, cleaningProfileConfig, type CleaningProfile } from '../lib/cleaningProfiles';
import { BUILTIN_PACKS, parseRulesPayload, resolveMergedConfig, validateConfig, type AiscrubConfig } from '../lib/rulesConfig';
import { buildTextExport, type TextExportFormat } from '../lib/textExport';
import { downloadBlob } from '../lib/download';
import { demoIdFromLocation, getDemoScenario } from '../lib/demoScenarios';
import { TextBatchPanel } from './TextBatchPanel';
import { RestorePanel } from './RestorePanel';
import { formatEnhancedPrompt, type EnhancementGoal } from '../lib/promptEnhancer';
import { ChoiceCards, MenuButton, Segmented, SettingsSection, Sheet, Steps, SwitchRow, Tabs, ToolHeader } from './ui';
import {
  defaultDetectors,
  type ScrubResult,
  type CustomRule,
  type DetectorId,

} from '../lib/scrub';

const sampleText = `Please email customer reports to mina.patel@acme-corp.com or reach out at +1 (415) 890-1244.
The internal API endpoint is https://api.internal.acme.com/v1/auth with token sk-live-9988112233445566.
Account ref: CUST-88392 on server 192.168.1.105. Card on file: 4532 8912 3456 7890.`;

export type ScrubberTab = 'paste' | 'files' | 'restore';

const PROMPT_TEMPLATES: Array<{ value: 'off' | EnhancementGoal; label: string }> = [
  { value: 'off', label: 'Off: copy the text as it is' },
  { value: 'coding', label: 'Writing code' },
  { value: 'debugging', label: 'Fixing a bug' },
  { value: 'analysis', label: 'Analysing data' },
  { value: 'writing', label: 'Drafting text' },
  { value: 'general', label: 'Anything else' },
];

export function ScrubberWorkspace({ onWorkflowSuccess, initialTab = 'paste' }: { onWorkflowSuccess: (kind: WorkflowSuccessKind) => void; initialTab?: ScrubberTab }) {
  const [raw, setRaw] = useState(() => getDemoScenario(demoIdFromLocation(window.location))?.input || '');
  const [profile, setProfile] = useState<CleaningProfile['id']>('everyday');
  const [packs, setPacks] = useState<string[]>([]);
  const [allowlist, setAllowlist] = useState<AiscrubConfig['allowlist']>([]);
  const [error, setError] = useState('');
  const [enabled, setEnabled] = useState<Set<DetectorId>>(
    () => new Set(resolveMergedConfig(cleaningProfileConfig('everyday')).enabledDetectorIds)
  );
  const RULES_STORAGE_KEY = 'aiscrubber.rules.v1';

  const [customRules, setCustomRules] = useState<CustomRule[]>([]);
  const [decisions, setDecisions] = useState<ReviewDecision[]>([]);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const [reviewLimit, setReviewLimit] = useState(100);
  const [copied, setCopied] = useState(false);
  const [liveScrub, setLiveScrub] = useState(true);
  const [viewMode, setViewMode] = useState<'plain' | 'diff'>('diff');
  const [tab, setTab] = useState<ScrubberTab>(initialTab);
  const [template, setTemplate] = useState<'off' | EnhancementGoal>('off');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  // New rule form state
  const [newLabel, setNewLabel] = useState('');
  const [newPattern, setNewPattern] = useState('');
  const [newToken, setNewToken] = useState('');
  const [newIsRegex, setNewIsRegex] = useState(false);

  const customRuleId = useId();

  const config = useMemo<AiscrubConfig>(() => ({
    version: 1, detectors: { disable: defaultDetectors.filter(({ id }) => !enabled.has(id)).map(({ id }) => id) },
    customRules, allowlist, extends: packs,
  }), [enabled, customRules, allowlist, packs]);
  const context = JSON.stringify({ raw, config });
  const [manualContext, setManualContext] = useState('');
  const [reviewContext, setReviewContext] = useState('');
  const currentDecisions = reviewContext === context ? decisions : [];
  const tooLarge = new TextEncoder().encode(raw).byteLength > 5 * 1024 * 1024;
  const job = useTextJob<ScrubResult>(raw && !tooLarge && (liveScrub || manualContext === context)
    ? { operation: 'scrub', source: raw, config, decisions: currentDecisions } : null);
  const cleaned = job.result?.text || '';
  const shared = cleaned && template !== 'off' ? formatEnhancedPrompt(cleaned, template) : cleaned;
  const counts = job.result?.counts || {};
  const mappings = job.result?.mappings || [];
  const diffSegments = job.result?.diffSegments || [];
  const acceptedMatches = job.result?.acceptedMatches || [];
  const executeScrub = () => setManualContext(context);
  useEffect(() => { setCopied(false); setSelection({ start: 0, end: 0 }); setReviewLimit(100); }, [context]);

  function applyConfig(next: AiscrubConfig) {
    const resolved = resolveMergedConfig(validateConfig(next));
    setEnabled(new Set(resolved.enabledDetectorIds));
    setCustomRules((next.customRules || []) as CustomRule[]);
    setAllowlist(next.allowlist || []);
    setPacks(next.extends || []);
    setDecisions([]);
    setError('');
  }

  function downloadText(format: TextExportFormat) {
    if (!job.result) return;
    const file = buildTextExport(shared, format);
    downloadBlob(new Blob([file.contents], { type: file.mime }), file.filename);
    if ((job.result?.totalRedactions || 0) > 0) onWorkflowSuccess('text-download');
  }

  function addDecision(decision: ReviewDecision) {
    setReviewContext(context);
    setDecisions([...currentDecisions.filter((item) => item.start !== decision.start || item.end !== decision.end), decision]);
  }

  function hideSelection() {
    if (selection.end > selection.start) addDecision({ ...selection, action: 'hide' });
  }

  function decideAll(value: string, action: ReviewDecision['action']) {
    if (!value) return;
    const spans: ReviewDecision[] = [];
    let start = 0;
    while ((start = raw.indexOf(value, start)) !== -1) {
      spans.push({ start, end: start + value.length, action });
      if (spans.length > 1000) break;
      start += value.length;
    }
    if (spans.length > 1000) { setError('Review supports at most 1000 decisions. Narrow the selection.'); return; }
    setReviewContext(context);
    setDecisions([...currentDecisions.filter((decision) => !spans.some((span) => span.start === decision.start && span.end === decision.end)), ...spans]);
  }

  function toggleDetector(id: DetectorId) {
    setProfile('custom');
    setEnabled((curr) => {
      const next = new Set(curr);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function addCustomRule(e: React.FormEvent) {
    e.preventDefault();
    if (!newPattern.trim()) return;

    const rule: CustomRule = {
      id: `rule_${Date.now().toString(36)}`,
      label: newLabel.trim() || 'Custom Rule',
      patternString: newPattern.trim(),
      token: (newToken.trim() || 'CUSTOM').toUpperCase().replace(/[^A-Z0-9_]/g, '_'),
      isRegex: newIsRegex,
      enabled: true,
    };

    try { validateConfig({ ...config, customRules: [...customRules, rule] }); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Invalid custom rule.'); return; }
    setProfile('custom');
    setCustomRules((prev) => [...prev, rule]);
    setNewLabel('');
    setNewPattern('');
    setNewToken('');
  }

  function removeCustomRule(id: string) {
    setCustomRules((prev) => prev.filter((r) => r.id !== id));
  }

  function toggleCustomRule(id: string) {
    setCustomRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  }

  async function handleCopy() {
    if (!cleaned) return;
    try { await navigator.clipboard.writeText(shared); }
    catch { setError('Copy failed. Clipboard access was denied.'); return; }
    setCopied(true);
    if ((job.result?.totalRedactions || 0) > 0) onWorkflowSuccess('text-copy');
    setTimeout(() => setCopied(false), 1800);
  }

  function handleClear() {
    setRaw('');
    setDecisions([]);
    setCopied(false);
    setSelection({ start: 0, end: 0 });
  }

  function exportDictionary() {
    if (!window.confirm('This private session key contains original sensitive values. Save it locally and never send it to an AI service. Export?')) return;
    const payload = {
      format: 'aiscrubber-session', version: 2,
      variables: mappings.map(({ token, original, detectorId }) => ({ placeholder: token, original, detectorId })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    downloadBlob(blob, 'session.aiscrub.json');
  }

  function exportRules() {
    const payload = validateConfig(config);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aiscrubber-rules-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importRules(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      if (file.size > 1024 * 1024) throw new Error('Rules file exceeds 1 MiB.');
      applyConfig(parseRulesPayload(JSON.parse(await file.text())));
      setProfile('custom');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Invalid rules file.'); }
  }

  function clearAllRules() {
    if (window.confirm('Clear all custom rules?')) {
      setCustomRules([]);
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(RULES_STORAGE_KEY);
      }
    }
  }

  const totalReplacements = useMemo(
    () => Object.values(counts).reduce((a, b) => a + b, 0),
    [counts]
  );

  const keptDecisions = currentDecisions.filter(({ action }) => action === 'keep');
  const activeChecks = enabled.size + customRules.filter((r) => r.enabled).length;
  const foundByDetector = defaultDetectors.filter(({ id }) => (counts[id] || 0) > 0);
  const customFound = Object.entries(counts).filter(([key, n]) => n > 0 && key !== 'entropy-suppressed' && !defaultDetectors.some(({ id }) => id === key));
  const selectedText = raw.slice(selection.start, selection.end);
  const status = tooLarge
    ? 'Input exceeds 5 MiB. Reduce the input or use the local CLI.'
    : job.error || error || (job.busy ? 'Processing locally…' : job.cancelled ? 'Processing cancelled. Edit the input to retry.' : '');

  function chooseProfile(id: CleaningProfile['id']) {
    setProfile(id);
    if (id !== 'custom') applyConfig(cleaningProfileConfig(id));
  }

  return (
    <div className="tool">
      <ToolHeader icon={FileCode2} title="Text Scrubber" description="Hide emails, keys and other private details before you share text.">
        <button type="button" className="pill pill-soft" onClick={() => setHelpOpen(true)}>
          <HelpCircle size={16} /> How it works
        </button>
        <button type="button" className="pill pill-outline" onClick={() => setSettingsOpen(true)}>
          <Settings2 size={16} /> Settings
          <span className="pill-count">{activeChecks}</span>
        </button>
      </ToolHeader>

      <div className="tool-bar">
        <Tabs<ScrubberTab>
          label="Input type"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'paste', label: 'Paste text', icon: MessageSquareText },
            { value: 'files', label: 'Clean files', icon: FileUp },
            { value: 'restore', label: 'Restore a reply', icon: Undo2 },
          ]}
        />
        {tab === 'paste' && (
          <Segmented
            label="Cleaning profile"
            value={profile}
            onChange={chooseProfile}
            items={Object.values(CLEANING_PROFILES).map(({ id, label }) => ({ value: id, label }))}
          />
        )}
      </div>

      {status && (
        <div role="status" aria-live="polite" className={`tool-status ${error || job.error || tooLarge ? 'is-error' : ''}`}>
          <span>{status}</span>
          {job.busy && <button type="button" className="pill pill-outline pill-sm" onClick={job.cancel}>Cancel</button>}
        </div>
      )}

      {tab === 'files' ? (
        <TextBatchPanel key={JSON.stringify(config)} config={config} onWorkflowSuccess={onWorkflowSuccess} />
      ) : tab === 'restore' ? (
        <RestorePanel config={config} mappings={mappings} onWorkflowSuccess={onWorkflowSuccess} />
      ) : (
        <>
          <div className="panes">
            {/* Input */}
            <section className="pane" aria-label="Your text">
              <div className="pane-head">
                <h2>Your text</h2>
                <span className="pane-meta">{raw.length.toLocaleString()} characters</span>
                {raw && (
                  <button type="button" className="pane-link" onClick={handleClear}>
                    <Eraser size={14} /> Clear
                  </button>
                )}
              </div>
              <textarea
                aria-label="Source text"
                value={raw}
                onChange={(e) => { setRaw(e.target.value); setDecisions([]); }}
                onSelect={(e) => setSelection({ start: e.currentTarget.selectionStart, end: e.currentTarget.selectionEnd })}
                placeholder="Paste a log, an email or any text here."
                className="pane-textarea"
                spellCheck="false"
              />
              {selection.end > selection.start && (
                <div className="selection-bar">
                  <span className="truncate">Hide “{selectedText.length > 28 ? `${selectedText.slice(0, 28)}…` : selectedText}”</span>
                  <button type="button" className="pill pill-ink pill-sm" onClick={hideSelection}>Here</button>
                  <button type="button" className="pill pill-soft pill-sm" onClick={() => decideAll(selectedText, 'hide')}>Everywhere</button>
                </div>
              )}
            </section>

            {/* Output, or onboarding while empty */}
            <section className="pane pane-out" aria-label="Safe to share">
              <div className="pane-head">
                <h2>Safe to share</h2>
                {diffSegments.length > 0 && <span className="pane-meta">{totalReplacements} hidden</span>}
                {diffSegments.length > 0 && (
                  <Segmented<'plain' | 'diff'>
                    label="Output view"
                    value={viewMode}
                    onChange={setViewMode}
                    items={[{ value: 'diff', label: 'Highlighted' }, { value: 'plain', label: 'Plain' }]}
                  />
                )}
              </div>

              {!raw ? (
                <div className="onboard">
                  <Steps
                    steps={[
                      { title: 'Paste your text', body: 'A log, an email, a prompt. It stays in this tab.' },
                      { title: 'Check what was found', body: 'Private values are swapped for tokens like [EMAIL_1].' },
                      { title: 'Copy the safe version', body: 'Or download it as a text or Markdown file.' },
                    ]}
                  />
                  <button type="button" className="pill pill-lav" onClick={() => { setRaw(sampleText); setDecisions([]); }}>
                    <Sparkles size={16} /> Try a sample
                  </button>
                </div>
              ) : viewMode === 'plain' ? (
                <textarea aria-label="Sanitized output" value={cleaned} readOnly className="pane-textarea" spellCheck="false" />
              ) : (
                <div className="pane-diff">
                  {diffSegments.length > 0 ? (
                    diffSegments.map((segment, idx) =>
                      segment.type === 'unchanged'
                        ? <span key={idx}>{segment.text}</span>
                        : <mark key={idx} className="diff-mark" title={`Hidden ${segment.detector || 'value'}`}>{segment.text}</mark>,
                    )
                  ) : (
                    <span className="text-[var(--muted)]">{job.busy ? 'Scrubbing…' : liveScrub ? 'Nothing to hide yet.' : 'Press Scrub now to clean this text.'}</span>
                  )}
                </div>
              )}

              {(foundByDetector.length > 0 || customFound.length > 0) && (
                <div className="found-strip">
                  <div className="found-chips">
                    {foundByDetector.map((d) => <span key={d.id}>{d.label} <b>{counts[d.id]}</b></span>)}
                    {customFound.map(([key, n]) => <span key={key}>{key} <b>{n}</b></span>)}
                  </div>
                  {acceptedMatches.length > 0 && (
                    <button type="button" className="pane-link" onClick={() => setReviewOpen(true)}>
                      <ListChecks size={14} /> Review {acceptedMatches.length}
                    </button>
                  )}
                </div>
              )}
              {counts['entropy-suppressed'] && counts['entropy-suppressed'] > 0 ? (
                <p className="pane-note" data-testid="suppression-notice">
                  {counts['entropy-suppressed']} low-confidence {counts['entropy-suppressed'] === 1 ? 'match' : 'matches'} left unchanged.
                </p>
              ) : null}
              {keptDecisions.length > 0 && (
                <p role="alert" className="pane-note pane-warn">
                  You kept {keptDecisions.length} original {keptDecisions.length === 1 ? 'value' : 'values'}. They will be in what you copy or download.
                </p>
              )}
              {cleaned && template !== 'off' && (
                <p className="pane-note">Copy and download add the "{PROMPT_TEMPLATES.find(({ value }) => value === template)?.label}" prompt template around this text.</p>
              )}
            </section>
          </div>

          <div className="action-bar">
            <p className="action-note"><ShieldCheck size={16} /> Processed in this tab. Nothing is uploaded.</p>
            <div className="action-buttons">
              {!liveScrub && (
                <button type="button" onClick={executeScrub} disabled={!raw} className="pill pill-lav">
                  <Sparkles size={16} /> Scrub now
                </button>
              )}
              <MenuButton
                label="Download"
                icon={Download}
                disabled={!cleaned}
                items={[
                  { label: 'Text file', detail: '.txt', onSelect: () => downloadText('txt') },
                  { label: 'Markdown', detail: '.md', onSelect: () => downloadText('md') },
                  ...(mappings.length > 0 ? [{ label: 'Private session key', detail: `Restores ${mappings.length} values. Keep it to yourself.`, onSelect: exportDictionary }] : []),
                ]}
              />
              <button type="button" onClick={handleCopy} disabled={!cleaned} className="pill pill-ink">
                {copied ? <Check size={16} /> : <Clipboard size={16} />}
                {copied ? 'Copied' : template === 'off' ? 'Copy safe text' : 'Copy as prompt'}
              </button>
            </div>
          </div>
        </>
      )}

      {/* How it works */}
      <Sheet open={helpOpen} onClose={() => setHelpOpen(false)} side="center" title="How the Text Scrubber works" description="Three steps, all inside this browser tab.">
        <Steps
          steps={[
            { title: 'Paste your text', body: 'Up to 5 MiB. For bigger files, use the Clean files tab or the CLI.' },
            { title: 'Check what was found', body: 'Each private value becomes a token. The same value always gets the same token. Select text to hide anything that was missed.' },
            { title: 'Copy or download', body: 'Copy the safe text, or download it. Automatic detection cannot find every secret, so read it first.' },
          ]}
        />
        <p className="text-sm text-[var(--muted)] mt-6">Change what gets checked in Settings: choose a profile, switch detectors on or off, add rule packs or your own words.</p>
      </Sheet>

      {/* Review occurrences */}
      <Sheet open={reviewOpen} onClose={() => setReviewOpen(false)} title={`Review ${acceptedMatches.length} hidden values`} description="Keep an original value only when you are sure it is safe to share.">
        <ul className="review-list" aria-label="Detected occurrences">
          {acceptedMatches.slice(0, reviewLimit).map((match) => (
            <li key={`${match.start}-${match.end}`}>
              <div className="min-w-0">
                <code className="review-token">{match.token}</code>
                <p className="review-meta">{match.detectorId}, position {match.start + 1}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button type="button" className="pill pill-outline pill-sm" onClick={() => addDecision({ start: match.start, end: match.end, action: 'keep' })}>Keep</button>
                <button type="button" className="pill pill-soft pill-sm" onClick={() => decideAll(match.value, 'keep')}>Keep all</button>
              </div>
            </li>
          ))}
        </ul>
        {acceptedMatches.length > reviewLimit && (
          <button type="button" className="pill pill-outline mt-4" onClick={() => setReviewLimit((limit) => limit + 100)}>Show next 100</button>
        )}
        {keptDecisions.length > 0 && (
          <SettingsSection title="Kept values" description="These originals will be in your output.">
            <div className="flex flex-wrap gap-2">
              {keptDecisions.map((decision) => (
                <button key={`${decision.start}-${decision.end}`} type="button" className="pill pill-outline pill-sm" onClick={() => addDecision({ ...decision, action: 'hide' })}>
                  <EyeOff size={14} /> Hide again at {decision.start + 1}
                </button>
              ))}
            </div>
          </SettingsSection>
        )}
        {currentDecisions.length > 0 && (
          <button type="button" className="pill pill-outline mt-6" onClick={() => setDecisions([])}>Reset all review decisions</button>
        )}
      </Sheet>

      {/* Settings */}
      <Sheet open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Scrubber settings" description="Choose what to look for. Changes apply right away.">
        <SettingsSection title="What are you cleaning?">
          <ChoiceCards
            label="Cleaning profile"
            value={profile}
            onChange={chooseProfile}
            items={[
              { value: 'everyday', title: CLEANING_PROFILES.everyday.label, body: CLEANING_PROFILES.everyday.description, icon: MessageSquareText },
              { value: 'developer', title: CLEANING_PROFILES.developer.label, body: CLEANING_PROFILES.developer.description, icon: Code2 },
              { value: 'custom', title: CLEANING_PROFILES.custom.label, body: CLEANING_PROFILES.custom.description, icon: Settings2 },
            ]}
          />
        </SettingsSection>

        <SettingsSection title="Prompt template" description="Wrap the safe text in instructions for an AI when you copy or download it. The tokens stay as they are.">
          <select aria-label="Prompt template" className="input-field w-full rounded-xl" value={template} onChange={(event) => setTemplate(event.target.value as 'off' | EnhancementGoal)}>
            {PROMPT_TEMPLATES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </SettingsSection>

        <SettingsSection title="Scrub as you type">
          <SwitchRow checked={liveScrub} onChange={() => setLiveScrub(!liveScrub)} label="Live scrubbing" detail="Off: nothing runs until you press Scrub now." />
        </SettingsSection>

        <SettingsSection
          title="What to look for"
          description={`${enabled.size} of ${defaultDetectors.length} checks on.`}
          action={
            <div className="flex gap-3 text-sm">
              <button type="button" className="text-link" onClick={() => setEnabled(new Set(defaultDetectors.map(({ id }) => id)))}>All on</button>
              <button type="button" className="text-link" onClick={() => setEnabled(new Set())}>All off</button>
            </div>
          }
        >
          {defaultDetectors.map((detector) => (
            <SwitchRow
              key={detector.id}
              checked={enabled.has(detector.id)}
              onChange={() => toggleDetector(detector.id)}
              label={detector.label}
              detail={detector.description}
              meta={(counts[detector.id] || 0) > 0 ? <span className="count-pill">{counts[detector.id]}</span> : undefined}
            />
          ))}
        </SettingsSection>

        <SettingsSection title="Rule packs" description="Ready-made rules for common formats.">
          {Object.keys(BUILTIN_PACKS).map((name) => (
            <SwitchRow
              key={name}
              checked={packs.includes(name)}
              onChange={() => {
                setProfile('custom');
                setPacks(packs.includes(name) ? packs.filter((pack) => pack !== name) : [...packs, name]);
              }}
              label={name}
              detail={(BUILTIN_PACKS[name] as { description?: string }).description}
            />
          ))}
        </SettingsSection>

        <SettingsSection title="Your words and patterns" description="Rules stay in this tab unless you save them.">
          <form onSubmit={addCustomRule} className="rule-form">
            <input type="text" aria-label="Rule name" placeholder="Name, e.g. Project name" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} className="input-field" />
            <input type="text" aria-label="Word or pattern" placeholder="Word or regex pattern" value={newPattern} onChange={(e) => setNewPattern(e.target.value)} className="input-field font-mono" required />
            <div className="rule-form-row">
              <input type="text" aria-label="Token" placeholder="Token, e.g. ORG" value={newToken} onChange={(e) => setNewToken(e.target.value)} className="input-field font-mono" />
              <label className="rule-regex"><input type="checkbox" checked={newIsRegex} onChange={(e) => setNewIsRegex(e.target.checked)} /> Regex</label>
              <button type="submit" className="pill pill-ink"><Plus size={16} /> Add</button>
            </div>
          </form>
          {customRules.length > 0 ? (
            <ul className="rule-list">
              {customRules.map((rule) => (
                <li key={rule.id}>
                  <button type="button" role="switch" aria-checked={rule.enabled} aria-label={`Use rule ${rule.label}`} className="switch" onClick={() => toggleCustomRule(rule.id)}><span /></button>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm">{rule.label}</p>
                    <p className="text-xs text-[var(--muted)] truncate"><code>{rule.patternString}</code> becomes [{rule.token}_N]</p>
                  </div>
                  <button type="button" className="icon-button" aria-label={`Delete rule ${rule.label}`} onClick={() => removeCustomRule(rule.id)}><Trash2 size={16} /></button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--muted)]">No rules yet.</p>
          )}
        </SettingsSection>

        <SettingsSection title="Keep your rules" description="Save on this device, or share as a JSON file. Allowlists travel in the same file.">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="pill pill-outline pill-sm" onClick={() => {
              try { localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(validateConfig(config))); }
              catch { setError('Could not save rules in browser storage.'); }
            }}>Save on this device</button>
            <button type="button" className="pill pill-outline pill-sm" onClick={() => {
              try {
                const saved = localStorage.getItem(RULES_STORAGE_KEY);
                if (!saved) throw new Error('No saved rules on this device.');
                applyConfig(parseRulesPayload(JSON.parse(saved)));
                setProfile('custom');
              } catch (cause) { setError(cause instanceof Error ? cause.message : 'Invalid saved rules.'); }
            }}>Load saved</button>
            <label className="pill pill-outline pill-sm cursor-pointer">
              <Upload size={14} /> Import
              <input type="file" accept=".json" onChange={importRules} className="sr-only" />
            </label>
            <button type="button" className="pill pill-outline pill-sm" onClick={exportRules}><Download size={14} /> Export</button>
            <button type="button" className="pill pill-outline pill-sm pill-danger" disabled={customRules.length === 0} onClick={clearAllRules}><Trash2 size={14} /> Delete all</button>
          </div>
        </SettingsSection>
      </Sheet>
    </div>
  );
}
