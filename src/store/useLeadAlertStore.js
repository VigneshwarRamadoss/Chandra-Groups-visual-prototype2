import { useState, useRef, useCallback, useEffect } from 'react';

export const STAFF_MEMBERS = [
  { id: 'staff-1', label: 'Staff 1', name: 'Aarav Mehta', phone: '+91 90000 00001' },
  { id: 'staff-2', label: 'Staff 2', name: 'Priya Nair', phone: '+91 90000 00002' },
  { id: 'staff-3', label: 'Staff 3', name: 'Rohan Verma', phone: '+91 90000 00003' },
  { id: 'staff-4', label: 'Staff 4', name: 'Sneha Iyer', phone: '+91 90000 00004' },
];

export const SERVICE_OPTIONS = [
  'Home Consultation',
  'Product Demo',
  'Site Visit',
  'General Enquiry',
];

const INITIAL_LEADS = [
  {
    id: 104,
    name: 'Kabir Sharma',
    phone: '+91 90000 10104',
    service: 'Product Demo',
    message: 'Please share details for a product walkthrough.',
    status: 'Assigned',
    claimedBy: 'Staff 1',
    time: 'Today, 9:40 AM',
  },
  {
    id: 103,
    name: 'Meera Kapoor',
    phone: '+91 90000 10103',
    service: 'Home Consultation',
    message: 'Looking for a weekend consultation slot.',
    status: 'Assigned',
    claimedBy: 'Staff 2',
    time: 'Yesterday, 4:15 PM',
  },
];

function createEmptyChats() {
  return STAFF_MEMBERS.reduce((acc, staff) => {
    acc[staff.id] = [];
    return acc;
  }, {});
}

export function formatCurrentTime() {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function normalizePhone(rawPhone) {
  return rawPhone.replace(/\D/g, '');
}

export function canonicalPhoneKey(rawPhone) {
  const digits = normalizePhone(rawPhone);
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
}

export function validateEnquiry({ name, phone, message }) {
  const errors = {};
  const trimmedName = (name || '').trim();
  const trimmedPhone = (phone || '').trim();
  const trimmedMessage = (message || '').trim();

  if (!trimmedName) {
    errors.name = 'Please enter your name.';
  } else if (trimmedName.length > 60) {
    errors.name = 'Name must be 60 characters or fewer.';
  }

  if (!trimmedPhone) {
    errors.phone = 'Please enter your phone number.';
  } else if (/[^0-9+\s\-()]/.test(trimmedPhone)) {
    errors.phone = 'Phone number can only include digits, spaces, +, - or parentheses.';
  } else {
    const digits = normalizePhone(trimmedPhone);
    if (digits.length < 10 || digits.length > 15) {
      errors.phone = 'Phone number must be between 10 and 15 digits.';
    }
  }

  if (trimmedMessage.length > 300) {
    errors.message = 'Message must be 300 characters or fewer.';
  }

  return errors;
}

export function useLeadAlertStore() {
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [chats, setChats] = useState(createEmptyChats);
  const [isTyping, setIsTyping] = useState(false);
  const [lastSubmittedLead, setLastSubmittedLead] = useState(null);

  const nextLeadIdRef = useRef(105);
  const submittedPhonesRef = useRef(new Set());
  // Synchronous map for atomic single check-and-set claim logic
  const claimedByRef = useRef(new Map());
  const pendingTimersRef = useRef([]);

  useEffect(() => {
    return () => {
      pendingTimersRef.current.forEach((timerId) => clearTimeout(timerId));
    };
  }, []);

  const submitEnquiry = useCallback(({ name, phone, service, message, spamField }) => {
    const errors = validateEnquiry({ name, phone, message });
    if (Object.keys(errors).length > 0) {
      return { ok: false, errors };
    }

    // Hidden spam field (honeypot): silently reject — look like success, create nothing
    if ((spamField || '').trim().length > 0) {
      return { ok: true, silentReject: true };
    }

    const phoneKey = canonicalPhoneKey(phone);
    if (submittedPhonesRef.current.has(phoneKey)) {
      return {
        ok: false,
        duplicate: true,
        duplicateMessage: 'We already have your enquiry',
      };
    }

    submittedPhonesRef.current.add(phoneKey);

    const leadId = nextLeadIdRef.current;
    nextLeadIdRef.current += 1;

    const receivedTime = formatCurrentTime();
    const newLead = {
      id: leadId,
      name: name.trim(),
      phone: phone.trim(),
      service: service || SERVICE_OPTIONS[0],
      message: (message || '').trim() || 'No additional message',
      status: 'Notified',
      claimedBy: null,
      time: receivedTime,
    };

    setLeads((prev) => [newLead, ...prev]);
    setLastSubmittedLead(newLead);
    setIsTyping(true);

    const timerId = setTimeout(() => {
      setIsTyping(false);
      setChats((prevChats) => {
        const nextChats = { ...prevChats };
        for (const staff of STAFF_MEMBERS) {
          nextChats[staff.id] = [
            ...prevChats[staff.id],
            {
              id: `alert-${leadId}-${staff.id}`,
              type: 'template',
              leadId,
              lead: newLead,
              time: receivedTime,
            },
          ];
        }
        return nextChats;
      });
    }, 1000);

    pendingTimersRef.current.push(timerId);

    return { ok: true, lead: newLead };
  }, []);

  // Atomic check-and-set: checks if claimed and sets the winner in the exact same synchronous step
  const claimLead = useCallback((leadId, staffId) => {
    const staff = STAFF_MEMBERS.find((s) => s.id === staffId);
    if (!staff) return { won: false, winner: null };

    const time = formatCurrentTime();
    const existingWinner = claimedByRef.current.get(leadId);

    if (existingWinner) {
      // Already claimed (e.g. near-simultaneous tap) — do not overwrite winner
      setChats((prevChats) => {
        const currentMessages = prevChats[staffId] || [];
        const takenText = `Lead #${leadId} is already taken by ${existingWinner}`;
        const alreadyHasTakenNotice = currentMessages.some(
          (msg) => msg.type === 'incoming' && msg.leadId === leadId && msg.text === takenText
        );
        const alreadyTapped = currentMessages.some(
          (msg) => msg.type === 'outgoing' && msg.leadId === leadId
        );

        const additions = [];
        if (!alreadyTapped) {
          additions.push({
            id: `out-${leadId}-${staffId}-${Date.now()}`,
            type: 'outgoing',
            leadId,
            text: 'Claim lead',
            time,
          });
        }
        if (!alreadyHasTakenNotice) {
          additions.push({
            id: `taken-${leadId}-${staffId}-${Date.now()}`,
            type: 'incoming',
            leadId,
            text: takenText,
            time,
          });
        }

        if (additions.length === 0) return prevChats;
        return {
          ...prevChats,
          [staffId]: [...currentMessages, ...additions],
        };
      });

      return { won: false, winner: existingWinner };
    }

    // Winner: set synchronously before any state update
    claimedByRef.current.set(leadId, staff.label);

    setLeads((prevLeads) =>
      prevLeads.map((lead) =>
        lead.id === leadId
          ? { ...lead, status: 'Assigned', claimedBy: staff.label }
          : lead
      )
    );

    setChats((prevChats) => {
      const nextChats = { ...prevChats };
      for (const member of STAFF_MEMBERS) {
        const existing = prevChats[member.id] || [];
        if (member.id === staffId) {
          nextChats[member.id] = [
            ...existing,
            {
              id: `out-${leadId}-${member.id}`,
              type: 'outgoing',
              leadId,
              text: 'Claim lead',
              time,
            },
            {
              id: `win-${leadId}-${member.id}`,
              type: 'incoming',
              leadId,
              text: `Lead #${leadId} is assigned to you`,
              time,
            },
          ];
        } else {
          const takenText = `Lead #${leadId} is already taken by ${staff.label}`;
          const alreadyHasNotice = existing.some(
            (msg) => msg.type === 'incoming' && msg.leadId === leadId && msg.text === takenText
          );
          nextChats[member.id] = alreadyHasNotice
            ? existing
            : [
                ...existing,
                {
                  id: `taken-${leadId}-${member.id}`,
                  type: 'incoming',
                  leadId,
                  text: takenText,
                  time,
                },
              ];
        }
      }
      return nextChats;
    });

    return { won: true, winner: staff.label };
  }, []);

  const resetDemo = useCallback(() => {
    pendingTimersRef.current.forEach((timerId) => clearTimeout(timerId));
    pendingTimersRef.current = [];
    nextLeadIdRef.current = 105;
    submittedPhonesRef.current = new Set();
    claimedByRef.current = new Map();
    setLeads(INITIAL_LEADS);
    setChats(createEmptyChats());
    setIsTyping(false);
    setLastSubmittedLead(null);
  }, []);

  return {
    leads,
    chats,
    isTyping,
    lastSubmittedLead,
    submitEnquiry,
    claimLead,
    resetDemo,
  };
}

