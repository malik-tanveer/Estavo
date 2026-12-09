'use client';

import { useEffect, useRef, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, LoaderCircle, Send } from 'lucide-react';
import { db } from '../../lib/firebase';
import { useCurrentUser } from './AuthProvider';

const SUBJECTS = [
  'General Inquiry',
  'Technical Support',
  'Property Marketplace',
  'Business & Partnerships',
];

export default function ContactFormClient() {
  const { user, profile } = useCurrentUser();
  const prefilled = useRef(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: SUBJECTS[0],
    message: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (prefilled.current) return;
    const defaultName = profile?.name || user?.displayName || '';
    const defaultEmail = user?.email || '';
    if (defaultName || defaultEmail) {
      prefilled.current = true;
      setForm((prev) => ({
        ...prev,
        name: prev.name || defaultName,
        email: prev.email || defaultEmail,
      }));
    }
  }, [profile, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (!db) {
        throw new Error('Contact submission is currently unavailable. Please email mtanveerdev@gmail.com.');
      }

      const senderName = form.name.trim();
      const senderEmail = form.email.trim();
      const msgText = form.message.trim();

      if (senderName.length < 2) {
        throw new Error('Please enter your full name (at least 2 characters).');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
        throw new Error('Please enter a valid email address.');
      }
      if (msgText.length < 10) {
        throw new Error('Please enter a message of at least 10 characters.');
      }

      await addDoc(collection(db, 'contactMessages'), {
        name: senderName,
        email: senderEmail,
        phone: '',
        subject: form.subject,
        message: msgText,
        userUid: user?.uid || null,
        createdAt: serverTimestamp(),
      });

      setSent(true);
      setForm((prev) => ({
        ...prev,
        subject: SUBJECTS[0],
        message: '',
      }));
    } catch (err) {
      setError(
        err.message ||
          'We could not submit your message at this time. Please try again or contact us through the available support email.'
      );
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="estavo-contact-success">
        <div className="estavo-contact-success__icon" aria-hidden="true">
          <CheckCircle2 size={26} />
        </div>
        <h3>Message received</h3>
        <p>
          Thank you for contacting ESTAVO. Your message has been submitted successfully and we will
          get back to you soon.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="estavo-contact-submit"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="estavo-contact-form">
      <div className="estavo-contact-form__head">
        <span className="estavo-contact-form__kicker">DIRECT MESSAGE</span>
        <h3>Send us a message.</h3>
        <p>
          Share your question or request and provide enough information for us to understand how we
          can help.
        </p>
      </div>

      <div className="estavo-form-grid">
        <label className="estavo-field">
          <span>Full Name</span>
          <input
            type="text"
            required
            minLength={2}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your full name"
          />
        </label>

        <label className="estavo-field">
          <span>Email Address</span>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
        </label>

        <label className="estavo-field estavo-field--wide">
          <span>Subject</span>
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

        <label className="estavo-field estavo-field--wide">
          <span>Message</span>
          <textarea
            rows={5}
            required
            minLength={10}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="How can we help with your property management needs?"
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="estavo-contact-error">
          {error}
        </p>
      )}

      <div className="estavo-contact-form__actions">
        <button type="submit" className="estavo-contact-submit" disabled={busy}>
          {busy ? <LoaderCircle size={17} className="estavo-spin" /> : <Send size={16} />}
          {busy ? 'Sending...' : 'Send Message'}
        </button>
      </div>
    </form>
  );
}
