// Small shared UI kit for the tool pages. Patterns follow common 21st.dev / shadcn
// components, rebuilt here without new dependencies.
import { ChevronDown, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

type IconType = React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;

/* Tool header: a large icon tile, the tool name, one line, and actions. */
export function ToolHeader({ icon: Icon, title, description, children }: {
  icon: IconType; title: string; description: string; children?: React.ReactNode;
}) {
  return (
    <header className="tool-head">
      <span className="tool-tile" aria-hidden="true"><Icon size={34} strokeWidth={1.75} /></span>
      <div className="tool-head-text">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="tool-head-actions">{children}</div>}
    </header>
  );
}

/* Sheet / dialog on the native <dialog> element: focus trap, Escape and backdrop for free. */
export function Sheet({ open, onClose, title, description, side = 'right', footer, children }: {
  open: boolean; onClose: () => void; title: string; description?: string; side?: 'right' | 'center';
  footer?: React.ReactNode; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`sheet sheet-${side}`}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => { if (event.target === ref.current) onClose(); }}
    >
      <div className="sheet-inner">
        <div className="sheet-head">
          <div>
            <h2 id={titleId}>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </dialog>
  );
}

/* Tabs with arrow-key movement. */
export function Tabs<T extends string>({ value, onChange, items, label }: {
  value: T; onChange: (value: T) => void; label: string;
  items: Array<{ value: NoInfer<T>; label: string; icon?: IconType; badge?: string | number }>;
}) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  return (
    <div role="tablist" aria-label={label} className="tabs">
      {items.map((item, i) => {
        const Icon = item.icon;
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
              const next = (i + (event.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length;
              onChange(items[next].value);
              refs.current[next]?.focus();
            }}
          >
            {Icon && <Icon size={16} />}
            {item.label}
            {item.badge !== undefined && item.badge !== 0 && <span className="tab-badge">{item.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* Segmented control for two or three mutually exclusive views. */
export function Segmented<T extends string>({ value, onChange, items, label }: {
  value: T; onChange: (value: T) => void; label: string; items: Array<{ value: NoInfer<T>; label: string }>;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="segmented">
      {items.map((item) => (
        <button key={item.value} type="button" role="radio" aria-checked={item.value === value} onClick={() => onChange(item.value)}>
          {item.label}
        </button>
      ))}
    </div>
  );
}

/* Switch row: label, optional detail, a switch on the right. */
export function SwitchRow({ checked, onChange, label, detail, meta }: {
  checked: boolean; onChange: () => void; label: string; detail?: string; meta?: React.ReactNode;
}) {
  const id = useId();
  return (
    <div className="switch-row">
      <div className="switch-row-text">
        <label htmlFor={id}>{label}</label>
        {detail && <p>{detail}</p>}
      </div>
      {meta}
      <button id={id} type="button" role="switch" aria-checked={checked} onClick={onChange} className="switch">
        <span />
      </button>
    </div>
  );
}

/* Dropdown menu button. */
export function MenuButton({ label, icon: Icon, disabled, items, align = 'right' }: {
  label: string; icon?: IconType; disabled?: boolean; align?: 'left' | 'right';
  items: Array<{ label: string; detail?: string; onSelect: () => void; disabled?: boolean }>;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false); };
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onPointer); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div className="menu-wrap" ref={ref}>
      <button type="button" className="pill pill-outline" disabled={disabled} aria-haspopup="menu" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen((v) => !v)}>
        {Icon && <Icon size={16} />}
        {label}
        <ChevronDown size={14} />
      </button>
      {open && (
        <div id={menuId} role="menu" className={`menu menu-${align}`}>
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => { setOpen(false); item.onSelect(); }}
            >
              <span className="font-medium">{item.label}</span>
              {item.detail && <span className="menu-detail">{item.detail}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* Numbered onboarding steps. Only for content that really is a sequence. */
export function Steps({ steps }: { steps: Array<{ title: string; body: string }> }) {
  return (
    <ol className="steps">
      {steps.map((step, i) => (
        <li key={step.title}>
          <span className="step-num" aria-hidden="true">{i + 1}</span>
          <div>
            <p className="step-title">{step.title}</p>
            <p className="step-body">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* Big choice cards (radio semantics). */
export function ChoiceCards<T extends string>({ value, onChange, items, label }: {
  value: T; onChange: (value: T) => void; label: string;
  items: Array<{ value: NoInfer<T>; title: string; body: string; icon: IconType }>;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="choice-cards">
      {items.map(({ value: v, title, body, icon: Icon }) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} onClick={() => onChange(v)} className="choice-card">
          <span className="product-tile product-tile-lg"><Icon size={22} /></span>
          <span className="choice-title">{title}</span>
          <span className="choice-body">{body}</span>
        </button>
      ))}
    </div>
  );
}

export function SettingsSection({ title, description, action, children }: {
  title: string; description?: string; action?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <section className="settings-section">
      <div className="settings-section-head">
        <div>
          <h3>{title}</h3>
          {description && <p>{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
