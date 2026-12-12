import {
  Camera,
  Download,
  Eraser,
  FileImage,
  HelpCircle,
  Image as ImageIcon,
  ListTree,
  MapPin,
  PenLine,
  Plus,
  ScanEye,
  Sparkles,
  SquareDashedMousePointer,
  Trash2,
  Undo2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { applyRedaction, exportRedactedImage, type RedactionBox, type RedactionType } from '../lib/mediaRedact';
import {
  applyMetadataEdits,
  parseFileMetadata,
  stripMetadataUniversal,
  type FileMetadataAnalysis,
  type MetadataEditPayload,
} from '../lib/metadata';
import { downloadBlob } from '../lib/download';
import type { WorkflowSuccessKind } from '../lib/sponsorship';
import { Segmented, Sheet, Steps, Tabs, ToolHeader } from './ui';

interface ImageItem {
  id: string;
  file: File;
  analysis: FileMetadataAnalysis | null;
  status: 'reading' | 'ready' | 'error';
  boxes: RedactionBox[];
  history: RedactionBox[][];
  edits: MetadataEditPayload | null;
}

type View = 'inside' | 'cover' | 'details';
const ACCEPTED = /^image\/(png|jpeg|webp)$/;
const EMPTY_EDITS: Required<MetadataEditPayload> = { Author: '', Title: '', Software: '', Copyright: '' };

function baseName(name: string) {
  return name.replace(/\.[^/.]+$/, '');
}

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image could not be read')); };
    img.src = url;
  });
}

/** One clean file per image: covered areas burned in, then metadata removed or replaced. */
async function buildOutput(item: ImageItem): Promise<{ blob: Blob; name: string }> {
  const base = baseName(item.file.name);
  if (item.boxes.length) {
    const png = await exportRedactedImage(await loadImage(item.file), item.boxes);
    if (!item.edits) return { blob: png, name: `${base}_clean.png` };
    const edited = await applyMetadataEdits(new File([png], `${base}.png`, { type: 'image/png' }), item.edits);
    return { blob: edited, name: `${base}_clean.png` };
  }
  const ext = item.file.name.split('.').pop() || 'png';
  const out = item.edits ? await applyMetadataEdits(item.file, item.edits) : await stripMetadataUniversal(item.file);
  if (out === item.file) throw new Error(item.edits ? 'Your own details can be saved into JPEG and PNG files only.' : 'This image could not be cleaned.');
  return { blob: out, name: `${base}_clean.${ext}` };
}

function CoverCanvas({ item, tool, onAdd }: { item: ImageItem; tool: RedactionType; onAdd: (box: RedactionBox) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [draft, setDraft] = useState<RedactionBox | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    let live = true;
    loadImage(item.file).then((img) => { if (live) setImage(img); }).catch(() => undefined);
    return () => { live = false; };
  }, [item.file]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(image, 0, 0);
    for (const box of item.boxes) applyRedaction(ctx, box);
    if (draft) {
      applyRedaction(ctx, draft);
      ctx.strokeStyle = '#6a63e6';
      ctx.lineWidth = Math.max(2, canvas.width / 400);
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(draft.x, draft.y, draft.width, draft.height);
    }
  }, [image, item.boxes, draft]);

  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * (canvas.width / rect.width), y: (event.clientY - rect.top) * (canvas.height / rect.height) };
  }

  return (
    <canvas
      ref={canvasRef}
      className="cover-canvas"
      aria-label="Image. Drag over an area to cover it."
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = point(event);
        setDraft({ id: `box_${Date.now().toString(36)}`, ...start.current, width: 0, height: 0, type: tool });
      }}
      onPointerMove={(event) => {
        if (!start.current || !draft) return;
        const p = point(event);
        setDraft({ ...draft, x: Math.min(start.current.x, p.x), y: Math.min(start.current.y, p.y), width: Math.abs(p.x - start.current.x), height: Math.abs(p.y - start.current.y), type: tool });
      }}
      onPointerUp={() => {
        if (draft && draft.width > 5 && draft.height > 5) onAdd(draft);
        start.current = null;
        setDraft(null);
      }}
    />
  );
}

function Finding({ icon: Icon, title, body, tone, children }: { icon: typeof MapPin; title: string; body: string; tone?: 'warn'; children?: React.ReactNode }) {
  return (
    <div className={`finding ${tone === 'warn' ? 'is-warn' : ''}`}>
      <span className="tool-tile is-md"><Icon size={28} strokeWidth={1.75} /></span>
      <div className="min-w-0 flex-1">
        <h3>{title}</h3>
        <p>{body}</p>
        {children}
      </div>
    </div>
  );
}

export function ImageWorkspace({ onWorkflowSuccess, initialView = 'inside' }: { onWorkflowSuccess: (kind: WorkflowSuccessKind) => void; initialView?: View }) {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<View>(initialView);
  const [tool, setTool] = useState<RedactionType>('blackout');
  const [form, setForm] = useState<Required<MetadataEditPayload>>(EMPTY_EDITS);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const active = items.find((item) => item.id === selectedId) || items[0] || null;
  const update = (id: string, change: (item: ImageItem) => ImageItem) => setItems((prev) => prev.map((item) => (item.id === id ? change(item) : item)));

  useEffect(() => {
    setForm({ ...EMPTY_EDITS, ...(active?.edits || {}) });
  }, [active?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function addFiles(list: FileList | File[]) {
    const files = Array.from(list).filter((file) => ACCEPTED.test(file.type) || /\.(png|jpe?g|webp)$/i.test(file.name));
    if (!files.length) { setMessage({ text: 'Choose JPEG, PNG or WebP images.', error: true }); return; }
    setMessage(null);
    const added: ImageItem[] = files.map((file) => ({ id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`, file, analysis: null, status: 'reading', boxes: [], history: [], edits: null }));
    setItems((prev) => [...prev, ...added]);
    setSelectedId((current) => current ?? added[0].id);
    for (const item of added) {
      try {
        const analysis = await parseFileMetadata(item.file);
        update(item.id, (it) => ({ ...it, analysis, status: 'ready' }));
      } catch {
        update(item.id, (it) => ({ ...it, status: 'error' }));
      }
    }
  }

  function remove(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (selectedId === id) setSelectedId(null);
  }

  async function downloadOne(item: ImageItem) {
    setBusy(true);
    try {
      const { blob, name } = await buildOutput(item);
      downloadBlob(blob, name);
      onWorkflowSuccess(item.boxes.length ? 'image-download' : 'metadata-download');
      setMessage({ text: `Saved ${name}.` });
    } catch (cause) {
      setMessage({ text: cause instanceof Error ? cause.message : 'This image could not be cleaned.', error: true });
    } finally {
      setBusy(false);
    }
  }

  async function downloadAll() {
    setBusy(true);
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    const failed: string[] = [];
    for (const item of items) {
      try {
        const { blob, name } = await buildOutput(item);
        zip.file(name, blob);
      } catch {
        failed.push(item.file.name);
      }
    }
    try {
      if (failed.length === items.length) throw new Error('None of the images could be cleaned.');
      downloadBlob(await zip.generateAsync({ type: 'blob' }), 'aiscrubber-images.zip');
      onWorkflowSuccess('metadata-download');
      setMessage(failed.length ? { text: `Saved ${items.length - failed.length} images. Left out: ${failed.join(', ')}.`, error: true } : { text: `Saved ${items.length} clean images in one ZIP.` });
    } catch (cause) {
      setMessage({ text: cause instanceof Error ? cause.message : 'The ZIP could not be made.', error: true });
    } finally {
      setBusy(false);
    }
  }

  function saveDetails(scope: 'one' | 'all') {
    const edits = Object.values(form).some((value) => value.trim()) ? { ...form } : null;
    setItems((prev) => prev.map((item) => (scope === 'all' || item.id === active?.id ? { ...item, edits } : item)));
    setMessage({ text: edits ? `Your details will be written into ${scope === 'all' ? 'every image' : 'this image'} when you download.` : 'Details cleared. Downloads will have no metadata at all.' });
  }

  const analysis = active?.analysis;
  const cameraFields = analysis?.fields.filter((field) => field.category === 'camera') || [];
  const softwareFields = analysis?.fields.filter((field) => field.category === 'ai' || field.category === 'author' || /software|creator/i.test(field.tag)) || [];

  return (
    <div className="tool">
      <ToolHeader icon={ImageIcon} title="Image Cleaner" description="Remove hidden location and camera data, and cover anything private, before you share an image.">
        <button type="button" className="pill pill-soft" onClick={() => setHelpOpen(true)}><HelpCircle size={16} /> How it works</button>
        {items.length > 0 && <button type="button" className="pill pill-outline" onClick={() => inputRef.current?.click()}><Plus size={16} /> Add images</button>}
      </ToolHeader>
      <input ref={inputRef} type="file" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" aria-label="Images to clean" onChange={(event) => { const files = Array.from(event.currentTarget.files || []); event.currentTarget.value = ''; void addFiles(files); }} />

      {message && <div role="status" className={`tool-status ${message.error ? 'is-error' : ''}`}><span>{message.text}</span><button type="button" className="icon-button" aria-label="Dismiss" onClick={() => setMessage(null)}><X size={16} /></button></div>}

      {!active ? (
        <div className="image-empty">
          <label
            className={`dropzone ${over ? 'is-over' : ''}`}
            onDragOver={(event) => { event.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(event) => { event.preventDefault(); setOver(false); void addFiles(event.dataTransfer.files); }}
            onClick={(event) => { event.preventDefault(); inputRef.current?.click(); }}
          >
            <span className="tool-tile is-xl"><UploadCloud size={46} strokeWidth={1.5} /></span>
            <h3>Drop images here, or choose them</h3>
            <p>JPEG, PNG or WebP. Add one photo or a whole folder's worth. They're opened in this tab and never uploaded.</p>
            <span className="pill pill-ink mt-2">Choose images</span>
          </label>
          <div className="image-empty-steps">
            <Steps
              steps={[
                { title: 'See what\'s hidden inside', body: 'GPS location, camera model, editing software and C2PA content markers.' },
                { title: 'Cover anything private', body: 'Drag over faces, names or keys. Blur, pixelate or black them out.' },
                { title: 'Download a clean copy', body: 'Metadata is removed and covered areas are burned in, so they can\'t be undone.' },
              ]}
            />
          </div>
        </div>
      ) : (
        <div className="image-layout">
          {items.length > 1 && (
            <aside className="image-list" aria-label="Images">
              <p className="image-list-head"><ListTree size={16} /> {items.length} images</p>
              <ul>
                {items.map((item) => (
                  <li key={item.id}>
                    <button type="button" className="image-list-row" aria-current={item.id === active.id} onClick={() => setSelectedId(item.id)}>
                      <FileImage size={18} />
                      <span className="truncate">{item.file.name}</span>
                      {(item.analysis?.gpsCoordinates || item.analysis?.c2pa?.hasManifest) && <span className="dot-warn" title="Has location or C2PA data" />}
                      {item.boxes.length > 0 && <span className="tab-badge">{item.boxes.length}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          <div className="image-main">
            <div className="tool-bar">
              <Tabs<View>
                label="Image tools"
                value={view}
                onChange={setView}
                items={[
                  { value: 'inside', label: 'What\'s inside', icon: ScanEye },
                  { value: 'cover', label: 'Cover areas', icon: SquareDashedMousePointer, badge: active.boxes.length || undefined },
                  { value: 'details', label: 'Your details', icon: PenLine },
                ]}
              />
              <span className="pane-meta truncate max-w-[40ch]">{active.file.name}, {(active.file.size / 1024).toFixed(0)} KB</span>
            </div>

            {view === 'inside' && (
              <div className="findings">
                {active.status === 'reading' && <p className="pane-meta">Reading the file…</p>}
                {active.status === 'error' && <Finding icon={X} tone="warn" title="This file could not be read" body="You can still cover areas and download a clean copy." />}
                {analysis && (
                  <>
                    {analysis.gpsCoordinates ? (
                      <Finding icon={MapPin} tone="warn" title="Location found" body={`Latitude ${analysis.gpsCoordinates.latitude.toFixed(5)}, longitude ${analysis.gpsCoordinates.longitude.toFixed(5)}. Anyone with the file can see where it was taken.`}>
                        <a className="text-link text-sm" href={analysis.gpsCoordinates.googleMapsUrl} target="_blank" rel="noreferrer">Open in Google Maps</a>
                      </Finding>
                    ) : (
                      <Finding icon={MapPin} title="No location" body="This file has no GPS coordinates." />
                    )}
                    <Finding icon={Camera} title={cameraFields.length ? 'Camera details' : 'No camera details'} body={cameraFields.length ? cameraFields.slice(0, 4).map((field) => `${field.label}: ${field.value}`).join('; ') : 'No camera make, model or serial number.'} />
                    {analysis.c2pa?.hasManifest ? (
                      <Finding icon={Sparkles} tone="warn" title="C2PA content marker found" body={`${analysis.c2pa.generator ? `It names ${analysis.c2pa.generator}. ` : ''}AIScrubber detects this marker but doesn't verify its signature. It's removed when you download.`} />
                    ) : (
                      <Finding icon={Sparkles} title="No C2PA content marker" body={softwareFields.length ? softwareFields.slice(0, 3).map((field) => `${field.label}: ${field.value}`).join('; ') : 'No editing software or AI tool recorded.'} />
                    )}
                    {analysis.fields.length > 0 && (
                      <details className="all-fields">
                        <summary>All {analysis.fields.length} fields</summary>
                        <dl>
                          {analysis.fields.map((field, i) => (
                            <div key={`${field.tag}-${i}`} className={field.isSensitive ? 'is-sensitive' : ''}>
                              <dt>{field.label}</dt>
                              <dd>{field.value}</dd>
                            </div>
                          ))}
                        </dl>
                      </details>
                    )}
                  </>
                )}
              </div>
            )}

            {view === 'cover' && (
              <div className="cover">
                <div className="cover-tools">
                  <Segmented<RedactionType> label="Cover style" value={tool} onChange={setTool} items={[{ value: 'blackout', label: 'Black out' }, { value: 'pixelate', label: 'Pixelate' }, { value: 'blur', label: 'Blur' }]} />
                  <div className="flex gap-2">
                    <button type="button" className="pill pill-outline pill-sm" disabled={!active.history.length} onClick={() => update(active.id, (it) => ({ ...it, boxes: it.history[it.history.length - 1], history: it.history.slice(0, -1) }))}><Undo2 size={14} /> Undo</button>
                    <button type="button" className="pill pill-outline pill-sm" disabled={!active.boxes.length} onClick={() => update(active.id, (it) => ({ ...it, boxes: [], history: [...it.history, it.boxes] }))}><Eraser size={14} /> Clear</button>
                  </div>
                </div>
                <div className="cover-stage">
                  <CoverCanvas item={active} tool={tool} onAdd={(box) => update(active.id, (it) => ({ ...it, boxes: [...it.boxes, box], history: [...it.history, it.boxes] }))} />
                </div>
                <p className="pane-note">Drag over anything you want hidden. Images with covered areas download as PNG.</p>
              </div>
            )}

            {view === 'details' && (
              <div className="details-form">
                <p className="text-[var(--muted)]">By default every download has no metadata at all. Fill these in only if you want your own credit in the file. JPEG and PNG only.</p>
                <div className="details-grid">
                  {(Object.keys(EMPTY_EDITS) as Array<keyof MetadataEditPayload>).map((key) => (
                    <label key={key} className="details-field">
                      <span>{key}</span>
                      <input className="input-field" value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} placeholder={key === 'Copyright' ? '© 2026 Your name' : ''} />
                    </label>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="pill pill-ink" onClick={() => saveDetails('one')}>Use for this image</button>
                  {items.length > 1 && <button type="button" className="pill pill-outline" onClick={() => saveDetails('all')}>Use for all {items.length} images</button>}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {active && (
        <div className="action-bar">
          <p className="action-note">
            {active.boxes.length ? `${active.boxes.length} covered ${active.boxes.length === 1 ? 'area' : 'areas'}` : 'No covered areas'}
            {active.edits ? ', your details added' : ', all metadata removed'}
          </p>
          <div className="action-buttons">
            <button type="button" className="pill pill-outline" onClick={() => remove(active.id)}><Trash2 size={16} /> Remove</button>
            {items.length > 1 && <button type="button" className="pill pill-outline" disabled={busy} onClick={() => void downloadAll()}><Download size={16} /> All as ZIP</button>}
            <button type="button" className="pill pill-ink" disabled={busy || active.status === 'reading'} onClick={() => void downloadOne(active)}><Download size={16} /> Download clean image</button>
          </div>
        </div>
      )}

      <Sheet open={helpOpen} onClose={() => setHelpOpen(false)} side="center" title="How the Image Cleaner works" description="Everything happens in this browser tab.">
        <Steps
          steps={[
            { title: 'Add images', body: 'JPEG, PNG or WebP. Nothing is uploaded.' },
            { title: 'Check what\'s inside', body: 'Location, camera details, editing software and C2PA content markers are listed. C2PA markers are detected, not verified.' },
            { title: 'Cover and download', body: 'Covered areas are burned into the pixels. Metadata is removed unless you add your own details.' },
          ]}
        />
      </Sheet>
    </div>
  );
}
