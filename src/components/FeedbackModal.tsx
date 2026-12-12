import { Bug, Lightbulb, Mail, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { FEEDBACK_EMAIL, feedbackMailto, type FeedbackKind } from '../lib/feedback';
import { ChoiceCards, Sheet } from './ui';

// Feedback goes to Poorvith by email from the visitor's own mail app. The site stores and sends nothing.
export function FeedbackModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [kind, setKind] = useState<FeedbackKind>('idea');
  const [message, setMessage] = useState('');

  function send(event: React.FormEvent) {
    event.preventDefault();
    if (!message.trim()) return;
    window.location.href = feedbackMailto(kind, message, window.location.pathname, navigator.userAgent);
    setMessage('');
    onClose();
  }

  return (
    <Sheet open={isOpen} onClose={onClose} side="center" title="Send feedback" description={`It opens your email app with a message to ${FEEDBACK_EMAIL}.`}>
      <form onSubmit={send} className="feedback-form">
        <ChoiceCards<FeedbackKind>
          label="What is it about?"
          value={kind}
          onChange={setKind}
          items={[
            { value: 'idea', title: 'An idea', body: "Something you'd like it to do", icon: Lightbulb },
            { value: 'bug', title: 'Something broke', body: 'It did the wrong thing', icon: Bug },
            { value: 'other', title: 'Something else', body: 'Anything on your mind', icon: MessageSquare },
          ]}
        />
        <label className="feedback-field">
          <span>Your message</span>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={kind === 'bug' ? 'What did you do, and what happened?' : 'Tell me what you think.'}
            required
            rows={5}
          />
        </label>
        <p className="feedback-note">Don't paste private text here. The page you're on and your browser name are added so I can reproduce bugs.</p>
        <button type="submit" className="pill pill-ink pill-lg" disabled={!message.trim()}>
          <Mail size={18} /> Write the email
        </button>
      </form>
    </Sheet>
  );
}
