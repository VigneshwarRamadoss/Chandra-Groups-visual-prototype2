import React from 'react';
import { STAFF_MEMBERS } from '../store/useLeadAlertStore';

const STATUS_STYLES = {
  Sent: 'bg-slate-100 text-slate-700 ring-slate-200',
  Delivered: 'bg-sky-50 text-sky-800 ring-sky-200',
  Claimed: 'bg-emerald-50 text-[#075E54] ring-emerald-200',
};

export default function DeliveryLogPanel({ deliveryLog, lead }) {
  if (!deliveryLog || !lead) {
    return (
      <section
        aria-label="Delivery log"
        className="rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Delivery Log</h2>
            <p className="text-xs text-slate-600">
              Submit a Google Form submission (simulated) to track Sent,
              Delivered, and Claimed status across all 5 staff phones.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={`Delivery log for ${lead.id}`}
      className="rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Delivery Log — {lead.id}
          </h2>
          <p className="text-xs text-slate-600">
            Per-staff alert status for this enquiry (simulated).
          </p>
        </div>

        <div className="text-xs font-semibold">
          {deliveryLog.claimedBy ? (
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-[#075E54] ring-1 ring-emerald-200">
              Claimed by {deliveryLog.claimedBy} at {deliveryLog.claimedAt}
            </span>
          ) : lead.ownerAlerted ? (
            <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-1 text-red-700 ring-1 ring-red-200">
              No one claimed, owner alerted ({lead.ownerAlertedAt})
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-amber-800 ring-1 ring-amber-200">
              Unclaimed — waiting for first tap
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {STAFF_MEMBERS.map((staff) => {
          const entry = deliveryLog.perStaff?.[staff.id] || {
            status: 'Sent',
            updatedAt: lead.time,
          };
          const badgeClass =
            STATUS_STYLES[entry.status] || STATUS_STYLES.Sent;

          return (
            <div
              key={staff.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {staff.label}
                </p>
                <p className="truncate text-[11px] text-slate-600">
                  {staff.name}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${badgeClass}`}
                >
                  {entry.status}
                </span>
                <p className="mt-0.5 text-[10px] text-slate-600">
                  {entry.updatedAt}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

