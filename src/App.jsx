import React, { useState, useMemo, useEffect } from 'react';
import { STAFF_MEMBERS, useLeadAlertStore } from './store/useLeadAlertStore';
import EnquiryForm from './components/EnquiryForm';
import PhoneFrame from './components/PhoneFrame';
import LeadList from './components/LeadList';
import DeliveryLogPanel from './components/DeliveryLogPanel';
import PdfPreviewCard from './components/PdfPreviewCard';
import Logo from './components/Logo';
import Watermark from './components/Watermark';

const TABS = [
  { id: 'form', label: 'Google Form' },
  { id: 'phones', label: 'Staff Phones (5)' },
  { id: 'leads', label: 'Owner View' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('form');
  const [formKey, setFormKey] = useState(0);
  const [modalPdfLead, setModalPdfLead] = useState(null);

  const {
    leads,
    chats,
    deliveryLogs,
    isTyping,
    lastSubmittedLead,
    submitEnquiry,
    claimLead,
    resetDemo,
  } = useLeadAlertStore();

  useEffect(() => {
    if (!modalPdfLead) return;
    function handleKeyDown(e) {
      if (e.key === 'Escape') setModalPdfLead(null);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalPdfLead]);

  const leadsById = useMemo(() => {
    const map = {};
    for (const lead of leads) {
      map[lead.id] = lead;
    }
    return map;
  }, [leads]);

  const unclaimedCount = useMemo(
    () => leads.filter((l) => l.status !== 'Assigned').length,
    [leads]
  );

  const escalatedLeads = useMemo(
    () => leads.filter((l) => l.ownerAlerted && l.status !== 'Assigned'),
    [leads]
  );

  const activeLeadForLog = useMemo(() => {
    if (!lastSubmittedLead) return null;
    return leadsById[lastSubmittedLead.id] || lastSubmittedLead;
  }, [lastSubmittedLead, leadsById]);

  const activeDeliveryLog = activeLeadForLog
    ? deliveryLogs[activeLeadForLog.id]
    : null;

  function handleGoToPhones() {
    setActiveTab('phones');
  }

  function handleReset() {
    resetDemo();
    setModalPdfLead(null);
    setFormKey((k) => k + 1);
    setActiveTab('form');
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#f4f6f5] text-slate-900">
      {/* Page-wide faint diagonal repeating logo watermark (~3% opacity) */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <Watermark fixed tile={170} />
      </div>

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          {/* Brand + sample data label */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-slate-900">
              <Logo height={28} />
              The Dot
            </span>
            <div>
              <p className="text-sm font-bold leading-tight text-slate-900">
                WhatsApp Lead Alert
              </p>
              <p className="text-[11px] leading-tight text-slate-600">
                Demo with sample data. No real messages are sent.
              </p>
            </div>
          </div>

          {/* Navigation Tabs + Reset demo */}
          <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
            <nav
              aria-label="Prototype views"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex min-h-[44px] cursor-pointer items-center justify-center rounded-md px-2.5 py-2 text-xs font-semibold transition-colors sm:min-h-[36px] sm:px-3 sm:py-1.5 sm:text-sm ${
                      isActive
                        ? 'bg-[#075E54] text-white shadow-2xs'
                        : 'text-slate-700 hover:bg-white/70 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                    {tab.id === 'phones' && unclaimedCount > 0 && (
                      <span
                        aria-label={`${unclaimedCount} unclaimed`}
                        className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-slate-900"
                      >
                        {unclaimedCount}
                      </span>
                    )}
                    {tab.id === 'leads' && escalatedLeads.length > 0 && (
                      <span
                        aria-label={`${escalatedLeads.length} owner alerted`}
                        className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white"
                      >
                        !
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 sm:min-h-[36px] sm:py-1.5 sm:text-sm"
            >
              Reset demo
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {activeTab === 'form' && (
          <EnquiryForm
            key={formKey}
            onSubmitEnquiry={submitEnquiry}
            onGoToPhones={handleGoToPhones}
            latestPdfLead={activeLeadForLog}
          />
        )}

        {activeTab === 'phones' && (
          <div className="space-y-4">
            {escalatedLeads.length > 0 && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-950 shadow-2xs"
              >
                <p className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">
                  <span className="font-bold text-red-800">
                    No one claimed, owner alerted:
                  </span>{' '}
                  {escalatedLeads.map((l) => l.id).join(', ')} went unclaimed
                  for 10 seconds.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('leads')}
                  className="min-h-[44px] cursor-pointer rounded-md bg-white px-3 py-2 text-xs font-semibold text-red-800 ring-1 ring-red-300 hover:bg-red-100/60 sm:min-h-[32px] sm:px-2.5 sm:py-1"
                >
                  Open Owner View
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h1 className="text-lg font-bold text-slate-900">
                  Staff WhatsApp Phones (5 Sample Staff)
                </h1>
                <p className="text-xs text-slate-600">
                  First staff member to tap &ldquo;Claim lead&rdquo; locks the
                  Enquiry ID. The other 4 see who took it and when.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-xs text-slate-600 lg:hidden">
                  Swipe sideways to view all 5 phones &rarr;
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('form')}
                  className="min-h-[44px] cursor-pointer rounded-md bg-white px-3 py-2 text-xs font-semibold text-[#075E54] ring-1 ring-emerald-300 hover:bg-emerald-50 sm:min-h-[32px] sm:px-2.5 sm:py-1"
                >
                  New Google Form
                </button>
              </div>
            </div>

            {/* Responsive: horizontal scroll on 390px, 5 phones side by side on 1280px */}
            <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-3 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
              {STAFF_MEMBERS.map((staff) => (
                <PhoneFrame
                  key={staff.id}
                  staff={staff}
                  messages={chats[staff.id] || []}
                  leadsById={leadsById}
                  isTyping={isTyping}
                  onClaim={claimLead}
                  onOpenPdf={setModalPdfLead}
                />
              ))}
            </div>

            {/* Delivery Log Panel directly below the 5 phones */}
            <DeliveryLogPanel
              deliveryLog={activeDeliveryLog}
              lead={activeLeadForLog}
            />
          </div>
        )}

        {activeTab === 'leads' && <LeadList leads={leads} />}
      </main>

      {/* PDF Attachment Preview Modal (when tapping a PDF card inside any phone) */}
      {modalPdfLead && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`PDF attachment ${modalPdfLead.id}`}
          onClick={() => setModalPdfLead(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-2xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto"
          >
            <PdfPreviewCard
              lead={modalPdfLead}
              onClose={() => setModalPdfLead(null)}
            />
          </div>
        </div>
      )}

      {/* Mandatory Footer on every page */}
      <footer className="relative z-20 border-t border-slate-200 bg-white/95 py-3 text-center text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
          <Logo height={18} />
          <span>
            Prototype by <span className="text-[#075E54]">The Dot</span>
          </span>
        </span>
        <span className="mx-2 text-slate-300">|</span>
        <span>Demo with sample data. No real messages are sent.</span>
      </footer>
    </div>
  );
}
