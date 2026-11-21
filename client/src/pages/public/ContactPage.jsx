import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle, Clock } from 'lucide-react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import PublicFooter from '../../components/layout/PublicFooter';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#f5f8f8] flex flex-col text-[#18393d]">
      <PublicNavbar />

      <main className="flex-1 py-14 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-[#41767d]">Get in Touch</span>
          <h1 className="font-['Manrope'] text-3xl sm:text-4xl font-extrabold text-[#0b2e33] mt-1">
            Contact the ESTAVO Team
          </h1>
          <p className="text-sm text-[#66878b] mt-2">
            Have questions about managing your buildings or need an enterprise demonstration? We're here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Info Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#0b2e33] text-white p-8 rounded-3xl space-y-6 shadow-xl">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#8fe2eb]">Direct Support</span>
                <h3 className="font-['Manrope'] text-2xl font-bold mt-1">SOFOTONIC Headquarters</h3>
                <p className="text-xs text-[#a3c9cc] mt-1">ESTAVO Engineering & Operations Team</p>
              </div>

              <div className="space-y-4 text-sm text-[#c6e2e5]">
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-[#8fe2eb] shrink-0 mt-0.5" />
                  <div>
                    <b>Karachi Office</b>
                    <p className="text-xs text-[#a3c9cc] mt-0.5">Suite 402, Business Bay, Main Shahrah-e-Faisal, Karachi, Pakistan</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone size={18} className="text-[#8fe2eb] shrink-0 mt-0.5" />
                  <div>
                    <b>Phone & WhatsApp</b>
                    <p className="text-xs text-[#a3c9cc] mt-0.5">+92 (21) 3456-7890 / +92 300 1234567</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail size={18} className="text-[#8fe2eb] shrink-0 mt-0.5" />
                  <div>
                    <b>Email Support</b>
                    <p className="text-xs text-[#a3c9cc] mt-0.5">support@estavo.sofotonic.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock size={18} className="text-[#8fe2eb] shrink-0 mt-0.5" />
                  <div>
                    <b>Business Hours</b>
                    <p className="text-xs text-[#a3c9cc] mt-0.5">Monday – Saturday: 9:00 AM – 6:00 PM PKT</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-3xl border border-[#e3eded] shadow-sm">
            {submitted ? (
              <div className="text-center py-12 space-y-3">
                <CheckCircle size={48} className="mx-auto text-emerald-600" />
                <h3 className="font-['Manrope'] text-xl font-bold text-[#0b2e33]">Thank You for Reaching Out!</h3>
                <p className="text-sm text-[#66878b] max-w-sm mx-auto">
                  Your message has been delivered to our team. A representative will contact you within 24 business hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-[#0b2e33] text-white text-xs font-bold"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#355b60] mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Asad Siddiqui"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#355b60] mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. asad@gmail.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#355b60] mb-1">Phone Number</label>
                    <input
                      type="tel"
                      placeholder="e.g. +92 300 1234567"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#355b60] mb-1">Subject</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Inquiry about Building Management"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#355b60] mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Tell us how we can help..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-[#0b2e33] text-white font-bold text-sm hover:bg-[#15464c] transition shadow-md flex items-center justify-center gap-2"
                >
                  <Send size={15} /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
