import React, { useEffect, useRef } from 'react';
import ChatBubble from './ChatBubble';
import TemplateBubble from './TemplateBubble';
import Logo from './Logo';
import Watermark from './Watermark';

export default function PhoneFrame({
  staff,
  messages,
  leadsById,
  isTyping,
  onClaim,
  onOpenPdf,
}) {
  const scrollRef = useRef(null);
  const hasTemplateMessages = messages.some((m) => m.type === 'template');
  const hasUnclaimedLead = messages.some(
    (m) => m.type === 'template' && (leadsById[m.leadId] || m.lead).status !== 'Assigned'
  );
  const showClaimHint = !hasTemplateMessages || hasUnclaimedLead;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, isTyping]);

  return (
    <section
      aria-label={`${staff.label} phone — ${staff.name}`}
      className="flex w-[275px] shrink-0 flex-col lg:w-full lg:min-w-0"
    >
      {/* Staff identity label above phone */}
      <div className="mb-2 flex items-center justify-between gap-1 px-0.5">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-slate-900 xl:text-sm">
            {staff.label}: {staff.name}
          </p>
          <p className="truncate text-[11px] text-slate-600">
            {staff.phone} (sample)
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-[#075E54] ring-1 ring-emerald-200">
          {staff.label}
        </span>
      </div>

      {/* Phone outer bezel */}
      <div className="relative flex h-[520px] flex-col overflow-hidden rounded-[26px] border-[5px] border-slate-800 bg-[#ECE5DD] shadow-lg">
        {/* Faint diagonal repeating logo watermark inside every phone frame */}
        <div className="pointer-events-none absolute inset-0 z-20">
          <Watermark tile={110} />
        </div>

        {/* Phone status bar */}
        <div className="relative z-10 flex items-center justify-between bg-[#054c44] px-3.5 py-1 text-[11px] font-medium text-white/95">
          <span>9:41</span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {/* Signal bars */}
            <svg viewBox="0 0 16 12" className="h-2.5 w-3.5 fill-current">
              <rect x="0" y="8" width="2.5" height="4" rx="0.5" />
              <rect x="4" y="6" width="2.5" height="6" rx="0.5" />
              <rect x="8" y="3.5" width="2.5" height="8.5" rx="0.5" />
              <rect x="12" y="1" width="2.5" height="11" rx="0.5" />
            </svg>
            {/* Wi-Fi */}
            <svg viewBox="0 0 16 12" className="h-2.5 w-3.5 fill-current">
              <path d="M8 9.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zm-3.1-1.9a4.4 4.4 0 0 1 6.2 0l1.1-1.1a6 6 0 0 0-8.4 0l1.1 1.1zm-2.5-2.5a8 8 0 0 1 11.2 0l1.1-1.1a9.6 9.6 0 0 0-13.4 0l1.1 1.1z" />
            </svg>
            {/* Battery */}
            <div className="flex items-center">
              <div className="flex h-[10px] w-[18px] items-center rounded-[2px] border border-white/80 p-[1px]">
                <div className="h-full w-[78%] rounded-[1px] bg-white" />
              </div>
              <div className="h-[4px] w-[1.5px] rounded-r bg-white/80" />
            </div>
          </div>
        </div>

        {/* WhatsApp Chat Header (#075E54) */}
        <div className="relative z-10 flex items-center gap-2 bg-[#075E54] px-2.5 py-2 text-white shadow-xs">
          {/* Back arrow */}
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 shrink-0 text-white/95"
          >
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>

          {/* Round business avatar */}
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#128C7E] text-[11px] font-bold text-white ring-1 ring-white/25">
            LA
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold leading-tight">
              Lead Alerts Desk
            </p>
            <p className="text-[11px] leading-tight text-emerald-100">
              {isTyping ? 'typing...' : 'online'}
            </p>
          </div>
        </div>

        {/* Chat Wallpaper & Messages */}
        <div
          ref={scrollRef}
          className="wa-chat-bg relative z-10 flex-1 space-y-2.5 overflow-y-auto px-2 py-2.5"
        >
          {/* Date chip */}
          <div className="flex justify-center">
            <span className="rounded-md bg-[#e1f2fb] px-2.5 py-0.5 text-[11px] font-medium text-[#54656f] shadow-2xs">
              Today
            </span>
          </div>

          {messages.length === 0 && !isTyping && (
            <div className="mt-10 flex justify-center">
              <p className="max-w-[90%] rounded-lg bg-[#fff5c4]/90 px-2.5 py-2 text-center text-[12px] text-[#54656f] shadow-2xs">
                Waiting for alerts. Submit the Google Form to see the PDF alert
                arrive here.
              </p>
            </div>
          )}

          {messages.map((msg) => {
            if (msg.type === 'template') {
              const liveLead = leadsById[msg.leadId] || msg.lead;
              const isClaimed = liveLead.status === 'Assigned';
              return (
                <TemplateBubble
                  key={msg.id}
                  lead={liveLead}
                  time={msg.time}
                  isClaimed={isClaimed}
                  claimedBy={liveLead.claimedBy}
                  staffLabel={staff.label}
                  onClaim={() => onClaim(msg.leadId, staff.id)}
                  onOpenPdf={onOpenPdf}
                />
              );
            }
            return (
              <ChatBubble
                key={msg.id}
                type={msg.type}
                text={msg.text}
                time={msg.time}
              />
            );
          })}

          {/* 1 second typing indicator */}
          {isTyping && (
            <div
              aria-label="Incoming message typing indicator"
              className="flex justify-start animate-bubble-pop"
            >
              <div className="relative flex items-center gap-1 rounded-lg rounded-tl-none bg-white px-3 py-2.5 shadow-xs">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 8 13"
                  className="absolute top-0 -left-[7px] h-[13px] w-[8px] fill-white"
                >
                  <path d="M1.533 3.568L8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z" />
                </svg>
                <span className="typing-dot-1 h-1.5 w-1.5 rounded-full bg-[#667781]" />
                <span className="typing-dot-2 h-1.5 w-1.5 rounded-full bg-[#667781]" />
                <span className="typing-dot-3 h-1.5 w-1.5 rounded-full bg-[#667781]" />
              </div>
            </div>
          )}
        </div>

        {/* Bottom message bar (visual only) */}
        <div className="relative z-10 flex items-center gap-1.5 bg-[#f0f2f5] px-2 py-1.5">
          <div className="flex-1 truncate rounded-full bg-white px-2.5 py-1.5 text-[11px] text-[#54656f]">
            {showClaimHint ? 'Tap "Claim lead" above' : '\u00A0'}
          </div>
          <div
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#075E54] text-white"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
              <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
          </div>
        </div>

        {/* Mandatory "Prototype by The Dot" footer inside every phone frame */}
        <div className="relative z-30 flex items-center justify-center gap-1 border-t border-slate-200 bg-white/95 py-1 text-[10px] font-medium tracking-wide text-slate-600">
          <Logo height={12} />
          <span>
            Prototype by <span className="font-bold text-[#075E54]">The Dot</span>
          </span>
        </div>
      </div>
    </section>
  );
}
