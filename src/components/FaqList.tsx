import { Plus } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import type { Faq } from '../lib/seo';

/** Accordion FAQ. The same list is published as FAQPage data (src/lib/seo.ts), so keep the text in sync there. */
export function FaqList({ faqs, title = 'FAQs', children }: { faqs: Faq[]; title?: string; children?: ReactNode }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  return (
    <section className="faq">
      <h2 className="title-1">{title}</h2>
      <div>
        <ul className="faq-list">
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <li key={faq.q}>
                <h3>
                  <button type="button" aria-expanded={isOpen} aria-controls={`${id}-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                    <span>{faq.q}</span>
                    <Plus size={20} className={`faq-icon ${isOpen ? 'is-open' : ''}`} />
                  </button>
                </h3>
                <div id={`${id}-${i}`} className="faq-answer" hidden={!isOpen}>
                  <p>{faq.a}</p>
                </div>
              </li>
            );
          })}
        </ul>
        {children}
      </div>
    </section>
  );
}
