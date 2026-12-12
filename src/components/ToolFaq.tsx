import { ChevronRight } from 'lucide-react';
import { guidePath, guidesForTool } from '../lib/guides';
import { TOOL_FAQS } from '../lib/seo';
import { FaqList } from './FaqList';

/** Below each tool: its FAQ (also published as FAQPage data) and the guides for it. */
export function ToolFaq({ tool }: { tool: keyof typeof TOOL_FAQS }) {
  const guides = guidesForTool(tool);
  return (
    <div className="tool-faq">
      <FaqList faqs={TOOL_FAQS[tool]}>
        {guides.length > 0 && (
          <div className="tool-guides">
            <h3>Guides</h3>
            <ul>
              {guides.map((guide) => (
                <li key={guide.slug}>
                  <a href={guidePath(guide.slug)} className="text-link inline-flex items-center gap-1.5">{guide.title} <ChevronRight size={16} /></a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </FaqList>
    </div>
  );
}
