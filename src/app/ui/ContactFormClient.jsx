'use client';

import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, LoaderCircle, Send } from 'lucide-react';
import { db } from '../../lib/firebase';
import { useCurrentUser } from './AuthProvider';

const SUBJECTS = [
  'General Inquiry',
  'Property Listing Support',
  'Buyer / Seller Assistance',
  'Agent or Broker Application',
  'Property Management Support',
  'Technical Support',
  'Feature Request',
];

export default function ContactFormClient() {
  const { user, profile } = useCurrentUser();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: SUBJECTS[0],
    message: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (!db) {
        throw new Error('Firebase Firestore is not configured. Please check .env.');
      }
      const senderName = (form.name || profile?.name || user?.displayName || '').trim();
      const senderEmail = (form.email || user?.email || '').trim();
      const msgText = form.message.trim();

      if (senderName.length < 2) {
        throw new Error('Please enter your full name.');
      }
      if (!senderEmail.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }
      if (msgText.length < 5) {
        throw new Error('Please enter a message of at least 5 characters.');
      }

      await addDoc(collection(db, 'contactMessages'), {
        name: senderName,
        email: senderEmail,
        phone: form.phone.trim(),
        subject: form.subject,
        message: msgText,
        userUid: user?.uid || null,
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: SUBJECTS[0], message: '' });
    } catch (err) {
      setError(err.message || 'Could not send your message. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="contact-success">
        <CheckCircle2 size={28} />
        <h3>Message received</h3>
        <p>
          Thank you for contacting ESTAVO. Your inquiry has been saved and our team will respond
          as soon as possible.
        </p>
        <button type="button" className="inline-cta" onClick={() => setSent(false)}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <h3>Send us a message</h3>
      <p>Fill in the form below and our team will get back to you.</p>

      <div className="contact-form__grid">
        <label>
          Full name *
          <input
            required
            minLength={2}
            value={form.name || profile?.name || user?.displayName || ''}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your full name"
          />
        </label>
        <label>
          Email address *
          <input
            type="email"
            required
            value={form.email || user?.email || ''}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </label>
        <label>
          Phone number (optional)
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+92 300 1234567"
          />
        </label>
        <label>
          Subject *
          <select
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          >
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="contact-form__wide">
          Message *
          <textarea
            rows={4}
            required
            minLength={5}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Tell us how we can help..."
          />
        </label>
      </div>

      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}

      <button className="account-submit" disabled={busy}>
        {busy ? <LoaderCircle size={17} className="spin-icon" /> : <Send size={16} />}
        Send Message
      </button>
    </form>
  );
}
