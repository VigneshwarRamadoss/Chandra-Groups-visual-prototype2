import React from 'react';

export default function ChatBubble({ type, text, time }) {
  const isOutgoing = type === 'outgoing';

  return (
    <div
      className={`flex ${isOutgoing ? 'justify-end' : 'justify-start'} animate-bubble-pop`}
    >
      <div
        className={`relative max-w-[85%] rounded-lg px-2.5 py-1.5 text-[14px] leading-[1.35] shadow-xs ${
          isOutgoing
            ? 'rounded-tr-none bg-[#DCF8C6] text-[#111b21]'
            : 'rounded-tl-none bg-white text-[#111b21]'
        }`}
      >
        {/* Bubble tail */}
        {isOutgoing ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 8 13"
            className="absolute top-0 -right-[7px] h-[13px] w-[8px] fill-[#DCF8C6]"
          >
            <path d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z" />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 8 13"
            className="absolute top-0 -left-[7px] h-[13px] w-[8px] fill-white"
          >
            <path d="M1.533 3.568L8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z" />
          </svg>
        )}

        <p className="break-words [overflow-wrap:anywhere] whitespace-pre-wrap">{text}</p>

        <div className="mt-0.5 flex items-center justify-end gap-1 text-[10.5px] leading-none text-[#667781]">
          <span>{time}</span>
          {isOutgoing && (
            <svg
              aria-label="Delivered"
              viewBox="0 0 16 11"
              className="h-[11px] w-[15px] fill-[#53bdeb]"
            >
              <path d="M11.071.653a.457.457 0 0 0-.304-.102.493.493 0 0 0-.381.178l-6.19 7.636-2.405-2.272a.463.463 0 0 0-.336-.146.47.47 0 0 0-.343.146l-.311.31a.445.445 0 0 0-.14.337c0 .136.047.25.14.343l2.996 2.996a.724.724 0 0 0 .501.203.697.697 0 0 0 .546-.266l6.646-8.417a.497.497 0 0 0 .108-.299.441.441 0 0 0-.19-.374l-.337-.273zm3.627 0a.457.457 0 0 0-.304-.102.493.493 0 0 0-.381.178l-6.19 7.636-1.2-1.134-.635.792 1.495 1.495a.724.724 0 0 0 .501.203.697.697 0 0 0 .546-.266l6.646-8.417a.497.497 0 0 0 .108-.299.441.441 0 0 0-.19-.374l-.336-.273z" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}

