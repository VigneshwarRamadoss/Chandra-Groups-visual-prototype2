import { useState, useRef, useCallback, useEffect } from 'react';

export const STAFF_MEMBERS = [
  { id: 'staff-1', label: 'Staff 1', name: 'Aarav Mehta', phone: '+91 90000 00001' },
  { id: 'staff-2', label: 'Staff 2', name: 'Priya Nair', phone: '+91 90000 00002' },
  { id: 'staff-3', label: 'Staff 3', name: 'Rohan Verma', phone: '+91 90000 00003' },
  { id: 'staff-4', label: 'Staff 4', name: 'Sneha Iyer', phone: '+91 90000 00004' },
  { id: 'staff-5', label: 'Staff 5', name: 'Kavya Menon', phone: '+91 90000 00005' },
];

export const ESCALATION_SECONDS = 10;

const INITIAL_LEADS = [
  {
    id: 'ENQ-0102',
    name: 'Kabir Sharma',
    phone: '+91 90000 10104',
    email: 'kabir.sample@example.invalid',
    subject: 'Product Demo',
    message: 'Please share details for a product walkthrough.',
    status: 'Assigned',
    claimedBy: 'Staff 1',
    claimedAt: 'Today, 9:41 AM',
    time: 'Today, 9:40 AM',
    dateTime: 'Today, 9:40 AM',
    ownerAlerted: false,
    ownerAlertedAt: null,
  },
  {
    id: 'ENQ-0101',
    name: 'Meera Kapoor',
    phone: '+91 90000 10103',
    email: 'meera.sample@example.invalid',
    subject: 'Home Consultation',
    message: 'Looking for a weekend consultation slot.',
    status: 'Assigned',
    claimedBy: 'Staff 2',
    claimedAt: 'Yesterday, 4:16 PM',
    time: 'Yesterday, 4:15 PM',
    dateTime: 'Yesterday, 4:15 PM',
    ownerAlerted: false,
    ownerAlertedAt: null,
  },
];

function createEmptyChats() {
  return STAFF_MEMBERS.reduce((acc, staff) => {
    acc[staff.id] = [];
    return acc;
  }, {});
}

function createInitialDeliveryMap(time) {
  return STAFF_MEMBERS.reduce((acc, staff) => {
    acc[staff.id] = {
      status: 'Sent',
      updatedAt: time,
    };
    return acc;
  }, {});
}

export function formatEnquiryId(num) {
  return `ENQ-${String(num).padStart(4, '0')}`;
}

export function formatCurrentTime() {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatCurrentDateTime() {
  const now = new Date();
  const datePart = now.toLocaleDateString([], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${datePart}, ${timePart}`;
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

const SIMPLE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEnquiry({ name, phone, email, subject, message }) {
  const errors = {};
  const trimmedName = (name || '').trim();
  const trimmedPhone = (phone || '').trim();
  const trimmedEmail = (email || '').trim();
  const trimmedSubject = (subject || '').trim();
  const trimmedMessage = (message || '').trim();

  if (!trimmedName) {
    errors.name = 'Please enter your name.';
  } else if (trimmedName.length > 60) {
    errors.name = 'Name must be 60 characters or fewer.';
  }

  if (!trimmedPhone) {
    errors.phone = 'Please enter your mobile number.';
  } else if (/[^0-9+\s\-()]/.test(trimmedPhone)) {
    errors.phone = 'Mobile number can only include digits, spaces, +, - or parentheses.';
  } else {
    const digits = normalizePhone(trimmedPhone);
    if (digits.length < 10 || digits.length > 15) {
      errors.phone = 'Mobile number must be between 10 and 15 digits.';
    }
  }

  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (trimmedEmail.length > 100) {
    errors.email = 'Email address must be 100 characters or fewer.';
  } else if (!SIMPLE_EMAIL_RE.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!trimmedSubject) {
    errors.subject = 'Please enter a subject.';
  } else if (trimmedSubject.length > 80) {
    errors.subject = 'Subject must be 80 characters or fewer.';
  }

  if (trimmedMessage.length > 300) {
    errors.message = 'Message must be 300 characters or fewer.';
  }

  return errors;
}

export function useLeadAlertStore() {
  const [leads, setLeads] = useState(INITIAL_LEADS);
  const [chats, setChats] = useState(createEmptyChats);
  const [deliveryLogs, setDeliveryLogs] = useState({});
  const [isTyping, setIsTyping] = useState(false);
  const [lastSubmittedLead, setLastSubmittedLead] = useState(null);

  const nextEnquiryNumRef = useRef(1);
  const submittedPhonesRef = useRef(new Set());
  // Synchronous map for atomic single check-and-set claim logic: enquiryId -> { winner, claimedAt }
  const claimedByRef = useRef(new Map());
  const pendingTimersRef = useRef([]);
  const escalationTimersRef = useRef(new Map());

  const clearAllTimers = useCallback(() => {
    pendingTimersRef.current.forEach((timerId) => clearTimeout(timerId));
    pendingTimersRef.current = [];
    escalationTimersRef.current.forEach((timerId) => clearTimeout(timerId));
    escalationTimersRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const submitEnquiry = useCallback(({ name, phone, email, subject, message, spamField }) => {
    const errors = validateEnquiry({ name, phone, email, subject, message });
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

    const enquiryId = formatEnquiryId(nextEnquiryNumRef.current);
    nextEnquiryNumRef.current += 1;

    const receivedTime = formatCurrentTime();
    const receivedDateTime = formatCurrentDateTime();
    const newLead = {
      id: enquiryId,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: (message || '').trim() || 'No additional message',
      status: 'Notified',
      claimedBy: null,
      claimedAt: null,
      time: receivedTime,
      dateTime: receivedDateTime,
      ownerAlerted: false,
      ownerAlertedAt: null,
    };

    setLeads((prev) => [newLead, ...prev]);
    setLastSubmittedLead(newLead);
    setDeliveryLogs((prev) => ({
      ...prev,
      [enquiryId]: {
        enquiryId,
        claimedBy: null,
        claimedAt: null,
        perStaff: createInitialDeliveryMap(receivedTime),
      },
    }));
    setIsTyping(true);

    // 1-second typing animation before alerts arrive on all 5 staff phones
    const deliverTimerId = setTimeout(() => {
      const deliveredTime = formatCurrentTime();
      setIsTyping(false);

      setDeliveryLogs((prev) => {
        const current = prev[enquiryId];
        if (!current) return prev;
        const nextPerStaff = { ...current.perStaff };
        for (const staff of STAFF_MEMBERS) {
          if (nextPerStaff[staff.id]?.status === 'Sent') {
            nextPerStaff[staff.id] = {
              status: 'Delivered',
              updatedAt: deliveredTime,
            };
          }
        }
        return {
          ...prev,
          [enquiryId]: {
            ...current,
            perStaff: nextPerStaff,
          },
        };
      });

      setChats((prevChats) => {
        const nextChats = { ...prevChats };
        for (const staff of STAFF_MEMBERS) {
          nextChats[staff.id] = [
            ...prevChats[staff.id],
            {
              id: `alert-${enquiryId}-${staff.id}`,
              type: 'template',
              leadId: enquiryId,
              lead: newLead,
              time: deliveredTime,
            },
          ];
        }
        return nextChats;
      });

      // Start 10-second demo escalation timer if still unclaimed
      if (!claimedByRef.current.has(enquiryId)) {
        const escalationTimerId = setTimeout(() => {
          escalationTimersRef.current.delete(enquiryId);
          if (claimedByRef.current.has(enquiryId)) return;

          const alertedAt = formatCurrentTime();
          setLeads((prevLeads) =>
            prevLeads.map((lead) =>
              lead.id === enquiryId && lead.status !== 'Assigned'
                ? {
                    ...lead,
                    status: 'Owner Alerted',
                    ownerAlerted: true,
                    ownerAlertedAt: alertedAt,
                  }
                : lead
            )
          );
        }, ESCALATION_SECONDS * 1000);

        escalationTimersRef.current.set(enquiryId, escalationTimerId);
      }
    }, 1000);

    pendingTimersRef.current.push(deliverTimerId);

    return { ok: true, lead: newLead };
  }, []);

  // Atomic check-and-set: checks if claimed and sets the winner in the exact same synchronous step
  const claimLead = useCallback((enquiryId, staffId) => {
    const staff = STAFF_MEMBERS.find((s) => s.id === staffId);
    if (!staff) return { won: false, winner: null };

    const time = formatCurrentTime();
    const existingClaim = claimedByRef.current.get(enquiryId);

    if (existingClaim) {
      const { winner, claimedAt } = existingClaim;
      setChats((prevChats) => {
        const currentMessages = prevChats[staffId] || [];
        const takenText = `${enquiryId} is already taken by ${winner} at ${claimedAt}`;
        const alreadyHasTakenNotice = currentMessages.some(
          (msg) => msg.type === 'incoming' && msg.leadId === enquiryId && msg.text === takenText
        );
        const alreadyTapped = currentMessages.some(
          (msg) => msg.type === 'outgoing' && msg.leadId === enquiryId
        );

        const additions = [];
        if (!alreadyTapped) {
          additions.push({
            id: `out-${enquiryId}-${staffId}-${Date.now()}`,
            type: 'outgoing',
            leadId: enquiryId,
            text: 'Claim lead',
            time,
          });
        }
        if (!alreadyHasTakenNotice) {
          additions.push({
            id: `taken-${enquiryId}-${staffId}-${Date.now()}`,
            type: 'incoming',
            leadId: enquiryId,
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

      return { won: false, winner, claimedAt };
    }

    // Winner: set synchronously before any state update
    claimedByRef.current.set(enquiryId, { winner: staff.label, claimedAt: time });

    // Cancel pending 10-second owner escalation timer if still running
    const pendingEscalation = escalationTimersRef.current.get(enquiryId);
    if (pendingEscalation) {
      clearTimeout(pendingEscalation);
      escalationTimersRef.current.delete(enquiryId);
    }

    setLeads((prevLeads) =>
      prevLeads.map((lead) =>
        lead.id === enquiryId
          ? {
              ...lead,
              status: 'Assigned',
              claimedBy: staff.label,
              claimedAt: time,
            }
          : lead
      )
    );

    setDeliveryLogs((prev) => {
      const current = prev[enquiryId];
      if (!current) return prev;
      return {
        ...prev,
        [enquiryId]: {
          ...current,
          claimedBy: staff.label,
          claimedAt: time,
          perStaff: {
            ...current.perStaff,
            [staffId]: {
              status: 'Claimed',
              updatedAt: time,
            },
          },
        },
      };
    });

    setChats((prevChats) => {
      const nextChats = { ...prevChats };
      for (const member of STAFF_MEMBERS) {
        const existing = prevChats[member.id] || [];
        if (member.id === staffId) {
          nextChats[member.id] = [
            ...existing,
            {
              id: `out-${enquiryId}-${member.id}`,
              type: 'outgoing',
              leadId: enquiryId,
              text: 'Claim lead',
              time,
            },
            {
              id: `win-${enquiryId}-${member.id}`,
              type: 'incoming',
              leadId: enquiryId,
              text: `${enquiryId} is assigned to you`,
              time,
            },
          ];
        } else {
          const takenText = `${enquiryId} is already taken by ${staff.label} at ${time}`;
          const alreadyHasNotice = existing.some(
            (msg) => msg.type === 'incoming' && msg.leadId === enquiryId && msg.text === takenText
          );
          nextChats[member.id] = alreadyHasNotice
            ? existing
            : [
                ...existing,
                {
                  id: `taken-${enquiryId}-${member.id}`,
                  type: 'incoming',
                  leadId: enquiryId,
                  text: takenText,
                  time,
                },
              ];
        }
      }
      return nextChats;
    });

    return { won: true, winner: staff.label, claimedAt: time };
  }, []);

  const resetDemo = useCallback(() => {
    clearAllTimers();
    nextEnquiryNumRef.current = 1;
    submittedPhonesRef.current = new Set();
    claimedByRef.current = new Map();
    setLeads(INITIAL_LEADS);
    setChats(createEmptyChats());
    setDeliveryLogs({});
    setIsTyping(false);
    setLastSubmittedLead(null);
  }, [clearAllTimers]);

  return {
    leads,
    chats,
    deliveryLogs,
    isTyping,
    lastSubmittedLead,
    submitEnquiry,
    claimLead,
    resetDemo,
  };
}
