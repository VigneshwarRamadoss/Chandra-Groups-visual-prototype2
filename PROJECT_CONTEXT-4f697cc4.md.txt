# PROJECT_CONTEXT.md: WhatsApp Lead Alert (visual prototype)

Read this file first. It is the goal and context for everything you build in this repo. If a later instruction conflicts with this file, stop and ask.

## 1. What we are building

A clickable, front-end-only visual prototype of a "WhatsApp Lead Alert" system. It is made by The Dot to show a client how the real product will work, before we build the real thing.

Nothing is really sent. No backend, no database, no API calls. All data lives in local React state.

It has to look like real WhatsApp so the client understands the flow in seconds. It is a screenshot-quality demo, not a toy.

## 2. The client's problem

The client gets customer enquiries from a web form. Today staff find out late, and nobody knows who is handling which lead. They want:

- A customer fills the enquiry form.
- The lead is saved.
- 4 staff members get a WhatsApp message within seconds.
- The first staff member to tap "Claim lead" owns the lead. Everyone else is told it is taken.
- A lead list shows every lead, its status and who claimed it.

## 3. What the real product will be (context only, do NOT build this)

So you understand why the prototype is shaped this way:

- Backend: Node.js + Express + SQLite.
- WhatsApp: Meta's official WhatsApp Cloud API.
- Alert is a Utility message template called `new_lead_alert` with a quick reply button "Claim lead". Templates are used because staff will not have messaged the business number in the last 24 hours, and Meta only allows free-form messages inside that 24 hour window.
- Meta rules: the template and the sender number must be approved, and staff must have opted in to receive these messages.
- Claim is one atomic database update, so two staff tapping together cannot both win.
- Duplicate protection (same phone twice) and spam protection (hidden field).
- Delivery status (sent, delivered, failed) comes from the real API.
- 1 lead = 4 template messages (one per staff member).
- Data rules: India's DPDP Act applies to the customer data collected.
- 10 automated tests, 2 week plan: prototype day 1 to 2, claim and tracking day 3 to 4, go live in week 2 (go live depends on Meta approvals, so it is not fully in our hands).
- A Google Form + Apps Script version is only a demo option. It cannot do Claim lead or delivery status.

This repo is only the visual prototype. Do not build any of the above backend parts. Do not fake them as if they work.

## 4. Scope

In scope:
1. Enquiry form page (the customer side).
2. Four staff phones side by side, each showing a WhatsApp chat (the staff side).
3. Lead list page.
4. Reset demo button.
5. The Dot branding and watermark.

Out of scope: login, real WhatsApp, real storage, payments, admin settings, analytics, any server.

## 5. The flow (keep exactly this logic)

1. **Enquiry form.** Fields: name (required), phone (required, 10 to 15 digits), service (dropdown), message. Add a hidden spam field. If it is filled, silently reject (look like success, create nothing). If the same phone is submitted again, do not create a new lead and show "We already have your enquiry". On success show a thank you message to the customer. Show clear inline errors for missing name and bad phone.
2. **New lead.** Save it with the next number (first new one is Lead #105), status "Notified". Show the 4 staff phones. Each phone gets the alert at the same time, after a 1 second typing animation.
3. **Alert message** (template `new_lead_alert`). Bold title "New lead #105", then Name, Phone, Service, Message, "Received: time". Under the bubble, a full width quick reply button "Claim lead".
4. **Claim.** First staff to tap wins. Their chat gets "Lead #105 is assigned to you". Everyone else who taps gets "Lead #105 is already taken by Staff N" (N is the winner). The claim is a single check-and-set so it cannot be claimed twice, even with two near-simultaneous taps. After a claim, disable the Claim button on all phones.
5. **Lead list.** Columns: id, name, service, status (Notified or Assigned), claimed by, time. Include 2 made-up older leads (#103 and #104). Status updates live when a lead is claimed.
6. **Reset demo** button: clears new leads, chats and the duplicate memory, back to the starting state.

Staff are Staff 1 to Staff 4 with made-up names and numbers. Mark them as sample data.

## 6. Visual design: must look like real WhatsApp

- Phone frame with a status bar (time, signal, battery).
- Chat header: green #075E54, back arrow, round avatar, business name, "online".
- Chat background: beige #ECE5DD with a faint doodle pattern.
- Incoming bubbles: white with a small tail. Outgoing bubbles: light green #DCF8C6. 14px text. Time at the bottom right of every bubble. Double ticks on outgoing.
- Template bubble: bold title line, then the details, then a full width "Claim lead" button with a small reply arrow icon, WhatsApp blue #00A5F4 on white, like the real quick reply button.
- Date chip "Today" at the top of the chat.
- Typing animation for 1 second before the alert appears. Soft pop animation for new bubbles.
- System font stack, rounded corners, real WhatsApp spacing.
- Customer form page: clean, modern, same green as the accent.
- Responsive: works at 390px (phones stack or scroll sideways) and at 1280px (4 phones side by side).

## 7. Branding and watermark

- "The Dot" must be visible everywhere so it cannot be cropped out of a screenshot.
- Footer on every page: "Prototype by The Dot".
- A faint diagonal repeating "The Dot" watermark, about 6% opacity, over the page background and inside each phone frame.
- If there is a logo file in the repo, use it. Otherwise use clean text "The Dot".
- A small label on the page: "Demo with sample data. No real messages are sent."

## 8. Tech rules

- React + Vite + Tailwind. No backend. Local state only (no localStorage needed).
- Keep code simple and readable: a few components (EnquiryForm, PhoneFrame, ChatBubble, TemplateBubble, LeadList), one small store/hook for leads and chats.
- Put the claim logic in one function that checks "is this lead already claimed" and sets the winner in the same step.
- Keyboard accessible, visible focus, labelled inputs.

## 9. Do not

- Do not add features not listed here.
- Do not claim anything works that is not running.
- Do not show prices, real client names or real phone numbers.
- Do not copy WhatsApp's logo or trademark artwork. Match the look, not the brand assets.
- Do not change the flow in section 5.

## 10. Definition of done

- Everything in sections 5, 6 and 7 is present and working.
- No console errors.
- Checked in a browser at 390px and 1280px.
- Tested: valid submit, missing name, bad phone, spam field filled, duplicate phone, two staff claiming at nearly the same time, Reset demo.
- README.md with how to run it.
- Pushed to the repo.
- A plain English report: what you built, what you tested, what is not working. Do not say it is done without running it.
