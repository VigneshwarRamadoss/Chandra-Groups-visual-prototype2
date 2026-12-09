import React from 'react';
import Logo from './Logo';

export default function PdfPreviewCard({ lead, onViewPhones, onClose }) {
  if (!lead) return null;

  return (
    <div
      role="region"
      aria-label={`PDF preview for ${lead.id}`}
      className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm"
    >
      {/* Top PDF status strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 bg-emerald-50/90 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-600 text-[11px] font-bold tracking-wide text-white shadow-2xs">
            PDF
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-[#075E54] uppercase">
              PDF generated
            </p>
            <p className="truncate text-sm font-bold text-slate-900">
              {lead.id}.pdf
            </p>
          </div>
        </div>

        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#075E54] ring-1 ring-emerald-200">
          {lead.id}
        </span>
      </div>

      {/* Document body */}
      <div className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-1 border-b border-slate-100 pb-2.5 text-xs text-slate-600">
          <span className="font-medium text-slate-800">
            Google Form submission (simulated)
          </span>
          <span>{lead.dateTime || lead.time}</span>
        </div>

        <dl className="grid grid-cols-1 gap-2.5 text-sm sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-600">Enquiry ID</dt>
            <dd className="font-semibold text-slate-900">{lead.id}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-600">Date &amp; Time</dt>
            <dd className="font-medium text-slate-900">
              {lead.dateTime || lead.time}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-600">Name</dt>
            <dd className="break-words [overflow-wrap:anywhere] font-medium text-slate-900">
              {lead.name}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-600">Mobile Number</dt>
            <dd className="break-words [overflow-wrap:anywhere] font-medium text-slate-900">
              {lead.phone}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-600">Email Address</dt>
            <dd className="break-words [overflow-wrap:anywhere] font-medium text-slate-900">
              {lead.email}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-600">Subject</dt>
            <dd className="break-words [overflow-wrap:anywhere] font-medium text-slate-900">
              {lead.subject}
            </dd>
          </div>
          <div className="min-w-0 sm:col-span-2">
            <dt className="text-xs font-medium text-slate-600">Message</dt>
            <dd className="mt-0.5 rounded-lg bg-slate-50 px-3 py-2 break-words [overflow-wrap:anywhere] text-slate-800">
              {lead.message}
            </dd>
          </div>
        </dl>

        {/* Actions */}
        {(onViewPhones || onClose) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <Logo height={14} />
              Prototype by The Dot
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {onViewPhones && (
                <button
                  type="button"
                  onClick={onViewPhones}
                  className="min-h-[44px] cursor-pointer rounded-lg bg-[#075E54] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#064e46] active:bg-[#05423b]"
                >
                  View 5 Staff Phones
                </button>
              )}
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Close preview
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

