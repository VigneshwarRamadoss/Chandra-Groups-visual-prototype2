import React from 'react';

export default function LeadList({ leads }) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white/95 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-4 sm:px-5">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Lead List</h1>
          <p className="text-xs text-slate-600">
            Live status of all enquiries. Updates immediately when a staff member
            claims a lead.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
          {leads.length} {leads.length === 1 ? 'lead' : 'leads'}
        </span>
      </div>

      {/* Mobile card list (390px / < md): no sideways scrolling */}
      <div className="divide-y divide-slate-100 p-3 md:hidden">
        <div className="space-y-3">
          {leads.map((lead) => {
            const isAssigned = lead.status === 'Assigned';
            return (
              <article
                key={lead.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-600">
                      Lead #{lead.id}
                    </p>
                    <h2 className="mt-0.5 break-words text-sm font-bold text-slate-900">
                      {lead.name}
                    </h2>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isAssigned
                        ? 'bg-emerald-50 text-[#075E54] ring-1 ring-emerald-200'
                        : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                    }`}
                  >
                    {lead.status}
                  </span>
                </div>

                <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-slate-100 pt-2.5 text-xs">
                  <div className="min-w-0">
                    <dt className="text-slate-600">Service</dt>
                    <dd className="break-words font-medium text-slate-900">
                      {lead.service}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-slate-600">Claimed by</dt>
                    <dd className="font-medium text-slate-900">
                      {lead.claimedBy || '—'}
                    </dd>
                  </div>
                  <div className="col-span-2 min-w-0">
                    <dt className="text-slate-600">Time</dt>
                    <dd className="font-medium text-slate-700">{lead.time}</dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      </div>

      {/* Desktop table (md+) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50/90 text-xs font-semibold tracking-wide text-slate-600 uppercase">
            <tr>
              <th scope="col" className="px-4 py-3">
                ID
              </th>
              <th scope="col" className="px-4 py-3">
                Name
              </th>
              <th scope="col" className="px-4 py-3">
                Service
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
            {leads.map((lead) => {
              const isAssigned = lead.status === 'Assigned';
              return (
                <tr key={lead.id} className="hover:bg-slate-50/80">
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                    #{lead.id}
                  </td>
                  <td className="max-w-[220px] break-words px-4 py-3 font-medium text-slate-800">
                    {lead.name}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                    {lead.service}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isAssigned
                          ? 'bg-emerald-50 text-[#075E54] ring-1 ring-emerald-200'
                          : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                      }`}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                    {lead.claimedBy || '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {lead.time}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
