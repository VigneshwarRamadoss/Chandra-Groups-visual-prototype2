import React from 'react';

function getStatusBadgeClasses(status) {
  if (status === 'Assigned') {
    return 'bg-emerald-50 text-[#075E54] ring-1 ring-emerald-200';
  }
  if (status === 'Owner Alerted') {
    return 'bg-red-50 text-red-700 ring-1 ring-red-200';
  }
  return 'bg-amber-50 text-amber-800 ring-1 ring-amber-200';
}

export default function LeadList({ leads }) {
  const escalatedLeads = leads.filter(
    (lead) => lead.ownerAlerted && lead.status !== 'Assigned'
  );

  return (
    <div className="space-y-4">
      {/* Owner Escalation Alert (10-second unclaimed timeout) */}
      {escalatedLeads.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 p-4 text-red-950 shadow-xs"
        >
          <p className="text-sm font-bold text-red-800">
            No one claimed, owner alerted
          </p>
          <p className="mt-1 text-xs text-red-900">
            {escalatedLeads
              .map(
                (lead) =>
                  `${lead.id} (${lead.name}) was unclaimed for 10 seconds — owner alerted at ${lead.ownerAlertedAt}.`
              )
              .join(' ')}
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200/90 bg-white/95 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-4 sm:px-5">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Owner View &amp; Lead List
            </h1>
            <p className="text-xs text-slate-600">
              Live status of all enquiries. Updates immediately when claimed or
              if escalated to the owner after 10 seconds.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            {leads.length} {leads.length === 1 ? 'enquiry' : 'enquiries'}
          </span>
        </div>

        {/* Mobile card list (390px / < md): no sideways scrolling */}
        <div className="divide-y divide-slate-100 p-3 md:hidden">
          <div className="space-y-3">
            {leads.map((lead) => (
              <article
                key={lead.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-600">
                      {lead.id}
                    </p>
                    <h2 className="mt-0.5 break-words [overflow-wrap:anywhere] text-sm font-bold text-slate-900">
                      {lead.name}
                    </h2>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClasses(
                      lead.status
                    )}`}
                  >
                    {lead.status}
                  </span>
                </div>

                <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-slate-100 pt-2.5 text-xs">
                  <div className="min-w-0">
                    <dt className="text-slate-600">Subject</dt>
                    <dd className="break-words [overflow-wrap:anywhere] font-medium text-slate-900">
                      {lead.subject}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-slate-600">Claimed by</dt>
                    <dd className="font-medium text-slate-900">
                      {lead.claimedBy
                        ? `${lead.claimedBy}${lead.claimedAt ? ` (${lead.claimedAt})` : ''}`
                        : '—'}
                    </dd>
                  </div>
                  <div className="col-span-2 min-w-0">
                    <dt className="text-slate-600">Time</dt>
                    <dd className="font-medium text-slate-700">{lead.time}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>

        {/* Desktop table (md+) */}
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50/90 text-xs font-semibold tracking-wide text-slate-600 uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Enquiry ID
                </th>
                <th scope="col" className="px-4 py-3">
                  Name
                </th>
                <th scope="col" className="px-4 py-3">
                  Subject
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="px-4 py-3">
                  Claimed by
                </th>
                <th scope="col" className="px-4 py-3">
                  Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white/80">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-slate-50/80">
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                    {lead.id}
                  </td>
                  <td className="max-w-[200px] break-words [overflow-wrap:anywhere] px-4 py-3 font-medium text-slate-800">
                    {lead.name}
                  </td>
                  <td className="max-w-[200px] break-words [overflow-wrap:anywhere] px-4 py-3 text-slate-700">
                    {lead.subject}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClasses(
                        lead.status
                      )}`}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                    {lead.claimedBy
                      ? `${lead.claimedBy}${lead.claimedAt ? ` (${lead.claimedAt})` : ''}`
                      : '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {lead.time}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
