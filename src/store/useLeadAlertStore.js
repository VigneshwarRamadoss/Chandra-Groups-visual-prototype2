import { useState, useRef, useCallback, useEffect } from 'react';

export const OWNERS = [
  { id: 'owner-1', label: 'Owner 1', phone: '+91 90000 00001' },
  { id: 'owner-2', label: 'Owner 2', phone: '+91 90000 00002' },
  { id: 'owner-3', label: 'Owner 3', phone: '+91 90000 00003' },
  { id: 'owner-4', label: 'Owner 4', phone: '+91 90000 00004' },
  { id: 'owner-5', label: 'Owner 5', phone: '+91 90000 00005' },
];

function createEmptyChats() {
  return OWNERS.reduce((acc, owner) => {
    acc[owner.id] = [];
    return acc;
  }, {});
}

function createInitialDeliveryMap(time) {
  return OWNERS.reduce((acc, owner) => {
    acc[owner.id] = {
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
  let digits = normalizePhone(rawPhone);
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits.length >= 10 ? digits.slice(-10) : digits;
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
  const [leads, setLeads] = useState([]);
  const [chats, setChats] = useState(createEmptyChats);
  const [deliveryLogs, setDeliveryLogs] = useState({});
  const [isTyping, setIsTyping] = useState(false);
  const [lastSubmittedLead, setLastSubmittedLead] = useState(null);

  const nextEnquiryNumRef = useRef(1);
  const submittedPhonesRef = useRef(new Set());
  // Synchronous map for atomic single check-and-set claim logic: enquiryId -> { winner, claimedAt }
  const claimedByRef = useRef(new Map());
  const pendingTimersRef = useRef([]);

  const clearAllTimers = useCallback(() => {
    pendingTimersRef.current.forEach((timerId) => clearTimeout(timerId));
    pendingTimersRef.current = [];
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
    };

    setLeads((prev) => [newLead, ...prev]);
    setLastSubmittedLead(newLead);
    setDeliveryLogs((prev) => ({
      ...prev,
      [enquiryId]: {
        enquiryId,
        claimedBy: null,
        claimedAt: null,
        perOwner: createInitialDeliveryMap(receivedTime),
      },
    }));
    setIsTyping(true);

    // 1.5-second typing / "Sent" window before alerts arrive as "Delivered" on all 5 owner phones
    const deliverTimerId = setTimeout(() => {
      const deliveredTime = formatCurrentTime();
      setIsTyping(false);

      setDeliveryLogs((prev) => {
        const current = prev[enquiryId];
        if (!current) return prev;
        const nextPerOwner = { ...current.perOwner };
        for (const owner of OWNERS) {
          if (nextPerOwner[owner.id]?.status === 'Sent') {
            nextPerOwner[owner.id] = {
              status: 'Delivered',
              updatedAt: deliveredTime,
            };
          }
        }
        return {
          ...prev,
          [enquiryId]: {
            ...current,
            perOwner: nextPerOwner,
          },
        };
      });

      setChats((prevChats) => {
        const nextChats = { ...prevChats };
        for (const owner of OWNERS) {
          nextChats[owner.id] = [
            ...prevChats[owner.id],
            {
              id: `alert-${enquiryId}-${owner.id}`,
              type: 'template',
              leadId: enquiryId,
              lead: newLead,
              time: deliveredTime,
            },
          ];
        }
        return nextChats;
      });
    }, 1500);

    pendingTimersRef.current.push(deliverTimerId);

    return { ok: true, lead: newLead };
  }, []);

  // Atomic check-and-set: checks if claimed and sets the winner in the exact same synchronous step
  const claimLead = useCallback((enquiryId, ownerId) => {
    const owner = OWNERS.find((o) => o.id === ownerId);
    if (!owner) return { won: false, winner: null };

    const time = formatCurrentTime();
    const existingClaim = claimedByRef.current.get(enquiryId);

    if (existingClaim) {
      const { winner, claimedAt } = existingClaim;
      setChats((prevChats) => {
        const currentMessages = prevChats[ownerId] || [];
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
            id: `out-${enquiryId}-${ownerId}-${Date.now()}`,
            type: 'outgoing',
            leadId: enquiryId,
            text: 'Claim lead',
            time,
          });
        }
        if (!alreadyHasTakenNotice) {
          additions.push({
            id: `taken-${enquiryId}-${ownerId}-${Date.now()}`,
            type: 'incoming',
            leadId: enquiryId,
            text: takenText,
            time,
          });
        }

        if (additions.length === 0) return prevChats;
        return {
          ...prevChats,
          [ownerId]: [...currentMessages, ...additions],
        };
      });

      return { won: false, winner, claimedAt };
    }

    // Winner: set synchronously before any state update
    claimedByRef.current.set(enquiryId, { winner: owner.label, claimedAt: time });

    setLeads((prevLeads) =>
      prevLeads.map((lead) =>
        lead.id === enquiryId
          ? {
              ...lead,
              status: 'Assigned',
              claimedBy: owner.label,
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
          claimedBy: owner.label,
          claimedAt: time,
          perOwner: {
            ...current.perOwner,
            [ownerId]: {
              status: 'Claimed',
              updatedAt: time,
            },
          },
        },
      };
    });

    setChats((prevChats) => {
      const nextChats = { ...prevChats };
      for (const member of OWNERS) {
        const existing = prevChats[member.id] || [];
        if (member.id === ownerId) {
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
          const takenText = `${enquiryId} is already taken by ${owner.label} at ${time}`;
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

    return { won: true, winner: owner.label, claimedAt: time };
  }, []);

  const resetDemo = useCallback(() => {
    clearAllTimers();
    nextEnquiryNumRef.current = 1;
    submittedPhonesRef.current = new Set();
    claimedByRef.current = new Map();
    setLeads([]);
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
