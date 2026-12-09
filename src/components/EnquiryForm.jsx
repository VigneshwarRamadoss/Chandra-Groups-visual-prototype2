import React, { useState } from 'react';
import PdfPreviewCard from './PdfPreviewCard';

export default function EnquiryForm({
  onSubmitEnquiry,
  onGoToPhones,
  latestPdfLead,
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  // Hidden spam honeypot field
  const [spamField, setSpamField] = useState('');

  const [errors, setErrors] = useState({});
  const [duplicateMessage, setDuplicateMessage] = useState('');
  const [thankYou, setThankYou] = useState(null);
  const [generatedLead, setGeneratedLead] = useState(latestPdfLead || null);

  function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    setDuplicateMessage('');

    const result = onSubmitEnquiry({
      name,
      phone,
      email,
      subject,
      message,
      spamField,
    });

    if (!result.ok) {
      if (result.errors) {
        setErrors(result.errors);
      }
      if (result.duplicate) {
        setThankYou(null);
        setDuplicateMessage(result.duplicateMessage);
      }
      return;
    }

    // Success (or silent spam reject — looks like success to the customer)
    setThankYou({
      customerName: name.trim(),
      leadId: result.lead ? result.lead.id : null,
      silentReject: Boolean(result.silentReject),
    });

    if (!result.silentReject && result.lead) {
      setGeneratedLead(result.lead);
    }

    setName('');
    setPhone('');
    setEmail('');
    setSubject('');
    setMessage('');
    setSpamField('');
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {generatedLead && (
        <PdfPreviewCard
          lead={generatedLead}
          onViewPhones={() => onGoToPhones && onGoToPhones(generatedLead)}
        />
      )}

      <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-sm sm:p-8">
        <div className="mb-6">
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#075E54] ring-1 ring-emerald-200">
            Enquiry Form Submission
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Enquiry Form
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Simulates a new client filling out your WhatsApp Enquiry Form.
            Generates a unique Enquiry ID, PDF preview, and alerts 5 owner
            phones.
          </p>
        </div>

        {thankYou && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950"
          >
            <p className="break-words [overflow-wrap:anywhere] font-semibold text-[#075E54]">
              Thank you, {thankYou.customerName}!
            </p>
            <p className="mt-1 text-sm text-emerald-900">
              {thankYou.leadId
                ? `Your WhatsApp Enquiry Form submission (${thankYou.leadId}) has been recorded and a PDF summary was generated above.`
                : 'Your WhatsApp Enquiry Form submission has been received and our team will reach out shortly.'}
            </p>
          </div>
        )}

        {duplicateMessage && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950"
          >
            <p className="text-sm font-semibold">{duplicateMessage}</p>
            <p className="mt-0.5 text-xs text-amber-900">
              Duplicate submission blocked — no second PDF or WhatsApp alert was
              created.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Hidden spam protection field (honeypot) */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '-9999px',
              width: '1px',
              height: '1px',
              overflow: 'hidden',
            }}
          >
            <label htmlFor="enquiry-website">Website</label>
            <input
              id="enquiry-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={spamField}
              onChange={(e) => setSpamField(e.target.value)}
            />
          </div>

          {/* Name */}
          <div>
            <label
              htmlFor="enquiry-name"
              className="block text-sm font-medium text-slate-800"
            >
              Name <span className="text-red-600">*</span>
            </label>
            <input
              id="enquiry-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder="e.g. Ananya Rao"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'enquiry-name-error' : undefined}
              className={`mt-1 block min-h-[44px] w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                errors.name
                  ? 'border-red-500 bg-red-50/40'
                  : 'border-slate-300 bg-white focus:border-[#075E54]'
              }`}
            />
            {errors.name && (
              <p
                id="enquiry-name-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-600"
              >
                {errors.name}
              </p>
            )}
          </div>

          {/* Mobile Number */}
          <div>
            <label
              htmlFor="enquiry-phone"
              className="block text-sm font-medium text-slate-800"
            >
              Mobile Number <span className="text-red-600">*</span>
            </label>
            <input
              id="enquiry-phone"
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="e.g. +91 90000 12345"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: '' }));
                if (duplicateMessage) setDuplicateMessage('');
              }}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone ? 'enquiry-phone-error' : 'enquiry-phone-hint'
              }
              className={`mt-1 block min-h-[44px] w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                errors.phone
                  ? 'border-red-500 bg-red-50/40'
                  : 'border-slate-300 bg-white focus:border-[#075E54]'
              }`}
            />
            {errors.phone ? (
              <p
                id="enquiry-phone-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-600"
              >
                {errors.phone}
              </p>
            ) : (
              <p id="enquiry-phone-hint" className="mt-1 text-xs text-slate-600">
                Enter 10 to 15 digits (sample numbers only).
              </p>
            )}
          </div>

          {/* Email Address */}
          <div>
            <label
              htmlFor="enquiry-email"
              className="block text-sm font-medium text-slate-800"
            >
              Email Address <span className="text-red-600">*</span>
            </label>
            <input
              id="enquiry-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="e.g. ananya.sample@example.invalid"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'enquiry-email-error' : undefined}
              className={`mt-1 block min-h-[44px] w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                errors.email
                  ? 'border-red-500 bg-red-50/40'
                  : 'border-slate-300 bg-white focus:border-[#075E54]'
              }`}
            />
            {errors.email && (
              <p
                id="enquiry-email-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-600"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* Subject */}
          <div>
            <label
              htmlFor="enquiry-subject"
              className="block text-sm font-medium text-slate-800"
            >
              Subject <span className="text-red-600">*</span>
            </label>
            <input
              id="enquiry-subject"
              name="subject"
              type="text"
              required
              placeholder="e.g. Site Visit Request"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (errors.subject) {
                  setErrors((prev) => ({ ...prev, subject: '' }));
                }
              }}
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={
                errors.subject ? 'enquiry-subject-error' : undefined
              }
              className={`mt-1 block min-h-[44px] w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                errors.subject
                  ? 'border-red-500 bg-red-50/40'
                  : 'border-slate-300 bg-white focus:border-[#075E54]'
              }`}
            />
            {errors.subject && (
              <p
                id="enquiry-subject-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-600"
              >
                {errors.subject}
              </p>
            )}
          </div>

          {/* Message */}
          <div>
            <label
              htmlFor="enquiry-message"
              className="block text-sm font-medium text-slate-800"
            >
              Message
            </label>
            <textarea
              id="enquiry-message"
              name="message"
              rows={3}
              placeholder="Tell us briefly what you need..."
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message) {
                  setErrors((prev) => ({ ...prev, message: '' }));
                }
              }}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={
                errors.message ? 'enquiry-message-error' : undefined
              }
              className={`mt-1 block w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors ${
                errors.message
                  ? 'border-red-500 bg-red-50/40'
                  : 'border-slate-300 bg-white focus:border-[#075E54]'
              }`}
            />
            {errors.message && (
              <p
                id="enquiry-message-error"
                role="alert"
                className="mt-1 text-xs font-medium text-red-600"
              >
                {errors.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="min-h-[44px] w-full cursor-pointer rounded-lg bg-[#075E54] px-4 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#064e46] active:bg-[#05423b]"
          >
            Submit Enquiry Form
          </button>
        </form>
      </div>
    </div>
  );
}
