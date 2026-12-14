import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, School } from 'lucide-react';
import { useRouter } from '../context/RouterContext';

export function AboutPage() {
  const { navigate } = useRouter();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
      <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">About DrawMagic</p>
      <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white [text-wrap:balance]">
        Creative tools built to run everywhere without heavy installs or paywalls
      </h1>
      <p className="mt-5 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
        DrawMagic was designed for students, families, teachers, and independent artists who want a dependable drawing and colouring workspace straight inside their web browser. By pairing HTML5 Canvas layers with local IndexedDB storage and Firebase Authentication, DrawMagic stays fast, privacy-respecting, and accessible on laptops, Chromebooks, tablets, and phones.
      </p>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <School className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Education First</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Original alphabets, numbers, fractions, and science diagrams let teachers print or project interactive activities in seconds.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Local-First Privacy</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Artwork stays in your browser&apos;s IndexedDB rather than sitting on public cloud buckets, with full export and JSON backup control.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <Mail className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Open to Feedback</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Schools and parents can request new colouring categories, printable worksheet layouts, and accessibility improvements anytime.
          </p>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap gap-4">
        <button
          type="button"
          onClick={() => navigate('/studio')}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg cursor-pointer"
        >
          Open Drawing Studio
        </button>
        <button
          type="button"
          onClick={() => navigate('/contact')}
          className="px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer"
        >
          Contact Our Team
        </button>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Support');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">Contact Us</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Get in touch with DrawMagic
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Questions about classroom usage, template suggestions, or custom domain setup? Send a message or reach us directly via email.
          </p>
          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3 text-sm text-slate-600 dark:text-slate-400">
            <p>
              <span className="font-semibold text-slate-900 dark:text-white">Support Email:</span>{' '}
              support@drawmagic.app
            </p>
            <p>
              <span className="font-semibold text-slate-900 dark:text-white">Response Window:</span>{' '}
              Within 1–2 business days
            </p>
          </div>
        </div>

        <div className="md:col-span-7">
          {submitted ? (
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 p-8">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
              <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">Message prepared</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                Thank you, {name}. Your inquiry regarding <strong>{topic}</strong> has been validated. Because DrawMagic operates on a ₹0 client-first architecture without paid mail servers, you can also send your message directly via your email client below.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={`mailto:support@drawmagic.app?subject=${encodeURIComponent(`[DrawMagic] ${topic}`)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`}
                  className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Open Email Draft
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="px-4 py-2 text-sm font-semibold border border-slate-300 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4"
            >
              {error ? (
                <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-3 py-2 rounded-lg">
                  {error}
                </p>
              ) : null}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={160}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Topic
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="General Support">General Support</option>
                  <option value="Schools & Classrooms">Schools & Classrooms</option>
                  <option value="Template Suggestion">Template Suggestion</option>
                  <option value="Account & Privacy">Account & Privacy</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Message
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={1000}
                  placeholder="Tell us how we can help..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
