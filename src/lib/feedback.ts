export const FEEDBACK_EMAIL = 'contact@poorvithmp.com';

export type FeedbackKind = 'idea' | 'bug' | 'other';

const SUBJECTS: Record<FeedbackKind, string> = {
  idea: 'AIScrubber idea',
  bug: 'AIScrubber bug',
  other: 'AIScrubber feedback',
};

/**
 * A mailto: link that opens the visitor's own email app with the message filled in.
 * Nothing is sent from the site; the page and browser go along so a bug can be reproduced.
 */
export function feedbackMailto(kind: FeedbackKind, message: string, page: string, browser: string): string {
  const body = `${message.trim()}\n\n---\nPage: ${page}\nBrowser: ${browser}`;
  return `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(SUBJECTS[kind])}&body=${encodeURIComponent(body)}`;
}
