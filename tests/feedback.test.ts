import { describe, expect, test } from 'vitest';
import { FEEDBACK_EMAIL, feedbackMailto } from '../src/lib/feedback';

describe('feedback email', () => {
  test('addresses Poorvith with a subject for the kind of feedback', () => {
    const link = feedbackMailto('bug', 'Copy fails', '/text-scrubber', 'Firefox');
    expect(link.startsWith(`mailto:${FEEDBACK_EMAIL}?subject=AIScrubber%20bug&body=`)).toBe(true);
  });

  test('carries the message, page and browser, safely encoded', () => {
    const link = feedbackMailto('idea', ' A & B? #1 ', '/docs', 'Chrome');
    const body = decodeURIComponent(link.split('&body=')[1]);
    expect(body).toBe('A & B? #1\n\n---\nPage: /docs\nBrowser: Chrome');
    expect(link).not.toMatch(/[ #]/);
  });
});
