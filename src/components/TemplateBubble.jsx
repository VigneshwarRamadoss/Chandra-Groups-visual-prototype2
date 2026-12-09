import React from 'react';

export default function TemplateBubble({
  lead,
  time,
  isClaimed,
  claimedBy,
  staffLabel,
  onClaim,
  onOpenPdf,
}) {
  const isWinner = isClaimed && claimedBy === staffLabel;

  return (
    <div className="flex justify-start animate-bubble-pop">
      <div className="relative w-full max-w-[94%]">
        {/* Incoming white template message bubble */}
        <div className="relative rounded-lg rounded-tl-none rounded-b-none bg-white px-2.5 pt-2 pb-1.5 text-[14px] leading-[1.35] text-[#111b21] shadow-xs">
          {/* Bubble tail */}
          <svg
            aria-hidden="true"
            viewBox="0 0 8 13"
            className="absolute top-0 -left-[7px] h-[13px] w-[8px] fill-white"
          >
            <path d="M1.533 3.568L8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z" />
          </svg>

          {/* Compact WhatsApp-style PDF attachment card (click to view full 5-field preview) */}
          <button
            type="button"
            onClick={() => onOpenPdf && onOpenPdf(lead)}
            className="mb-2 flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-md border border-slate-200/90 bg-[#f5f6f6] px-2 py-1.5 text-left transition-colors hover:bg-[#ebeded]"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded bg-red-600 text-[10px] font-bold tracking-wide text-white">
              PDF
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-semibold text-[#111b21]">
                {lead.id}.pdf
              </p>
              <p className="truncate text-[11px] text-[#54656f]">
                Google Form submission &bull; Tap to view
              </p>
            </div>
          </button>

          <p className="break-words [overflow-wrap:anywhere] font-bold text-[#111b21]">
            New enquiry {lead.id}
          </p>

          <div className="mt-1 space-y-0.5 text-[13px] text-[#111b21]">
            <p className="break-words [overflow-wrap:anywhere] text-[#3b4a54]">
              Google Form submission (simulated) attached. Tap the PDF for full
              details or claim below.
            </p>
            <p className="pt-0.5 text-[12px] text-[#54656f]">
              Received: {time}
            </p>
          </div>

          <div className="mt-1 flex justify-end text-[10.5px] leading-none text-[#667781]">
            <span>{time}</span>
          </div>
        </div>

        {/* Full-width WhatsApp quick reply button */}
        <button
          type="button"
          disabled={isClaimed}
          onClick={onClaim}
          data-claim-lead={lead.id}
          data-staff-label={staffLabel}
          className={`flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-b-lg border-t border-[#e9edef] bg-white px-2.5 py-2.5 text-[13.5px] font-semibold shadow-xs transition-colors ${
            isClaimed
              ? 'cursor-not-allowed bg-[#f7f8f9] text-[#54656f]'
              : 'cursor-pointer text-[#00A5F4] hover:bg-[#f0f9ff] active:bg-[#e0f2fe]'
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4 shrink-0"
          >
            <path
              fillRule="evenodd"
              d="M7.793 2.232a.75.75 0 0 1-.025 1.06L3.622 7.25h10.003a5.375 5.375 0 0 1 0 10.75H10.75a.75.75 0 0 1 0-1.5h2.875a3.875 3.875 0 0 0 0-7.75H3.622l4.146 3.957a.75.75 0 0 1-1.036 1.085l-5.5-5.25a.75.75 0 0 1 0-1.085l5.5-5.25a.75.75 0 0 1 1.06.025Z"
              clipRule="evenodd"
            />
          </svg>
          <span>
            {isClaimed
              ? isWinner
                ? 'Claimed by you'
                : `Taken by ${claimedBy}`
              : 'Claim lead'}
          </span>
        </button>
      </div>
    </div>
  );
}
