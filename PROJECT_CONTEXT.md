# PROJECT_CONTEXT.md: WhatsApp Lead Alert (visual prototype)

Read this file first. It is the goal and context for everything you build in this repo. If a later instruction conflicts with this file, stop and ask.

## 1. What we are building

A clickable, front-end-only visual prototype of a "WhatsApp Lead Alert" system. It is made by The Dot to show a client how the real product will work, before we build the real thing.

Nothing is really sent. No backend, no database, no API calls. All data lives in local React state.

It has to look like real WhatsApp so the client understands the flow in seconds. It is a screenshot-quality demo, not a toy.

## 2. The client's problem

The client gets customer enquiries from a web form. Today owners find out late, and nobody knows who is handling which enquiry. They want:

- A customer fills the **Enquiry Form** (**Enquiry Form Submission**).
- A unique Enquiry ID (e.g. `ENQ-0001`) and PDF summary are generated.
- 5 owners (`Owner 1` to `Owner 5`) get a WhatsApp alert with the PDF card attached.
- The first owner to tap "Claim lead" locks that Enquiry ID. The other 4 are told it is already taken, with who took it and when.
- A live Delivery Log shows per-owner status (`Sent`, `Delivered`, `Claimed`) and who claimed.

## 3. What the real product will be (context only, do NOT build this)

So you understand why the prototype is shaped this way:

- Backend: Node.js + Express + SQLite.
- WhatsApp: Meta's official WhatsApp Cloud API.
- Alert is a Utility message template called `new_lead_alert` with a quick reply button "Claim lead". Templates are used because owners will not have messaged the business number in the last 24 hours, and Meta only allows free-form messages inside that 24 hour window.
- Meta rules: the template and the sender number must be approved, and owners must have opted in to receive these messages.
- Claim is one atomic database update, so two owners tapping together cannot both win.
- Duplicate protection (same mobile number across `9876543210`, `+91 98765 43210`, `919876543210`, `09876543210`) and spam protection (hidden field).
- Delivery status (`Sent`, `Delivered`, `Claimed`) comes from the real API.
- 1 enquiry = 5 template messages (one per owner).
- Data rules: India's DPDP Act applies to the customer data collected.

This repo is only the visual prototype. Do not build any of the above backend parts. Do not fake them as if they work.

## 4. Scope

In scope:
1. **Enquiry Form** page (**Enquiry Form Submission** with PDF preview card).
2. **Owner Phones (5)** side by side (`Owner 1` to `Owner 5`), each showing a WhatsApp chat with PDF attachment and Claim lead button.
3. Delivery Log panel below the 5 owner phones.
4. Reset demo button.
5. The Dot branding, logo, and watermark.

Out of scope: login, real WhatsApp, real storage, payments, admin settings, analytics, any server.

## 5. The flow (keep exactly this logic)

1. **Enquiry Form.** Fields: Name (required, ≤ 60 chars), Mobile Number (required, 10 to 15 digits), Email Address (required, valid email, ≤ 100 chars), Subject (required, ≤ 80 chars), Message (optional, ≤ 300 chars). Add a hidden spam field. If it is filled, silently reject (look like success, create nothing). Normalize mobile numbers (strip spaces/dashes/`+`, drop leading `91` on 12 digits or `0` on 11 digits, compare last 10 digits) so duplicate submissions create no second PDF or alert and show `"We already have your enquiry"`. Draft values persist when switching tabs and clear on successful submit or Reset demo.
2. **PDF Preview & New Enquiry.** Save with sequential Enquiry ID (`ENQ-0001`, …) and show an **Enquiry Form Submission** PDF preview card with all 5 fields, Enquiry ID, date/time, and a **View 5 Owner Phones** button.
3. **Alert message** (template `new_lead_alert`). After a ~1.5 second `"Sent"` / typing state, all 5 **Owner Phones (5)** receive the alert as `"Delivered"` with a clickable PDF attachment card (`ENQ-0001.pdf`) and a full-width quick reply button `"Claim lead"`.
4. **Claim.** First owner to tap wins. Their chat gets `"ENQ-0001 is assigned to you"`. The other 4 phones get `"ENQ-0001 is already taken by Owner N at <time>"`. The claim is a single synchronous check-and-set so two near-simultaneous taps cannot both win. After a claim, hide the Claim button and prompt hint on all 5 phones.
5. **Delivery Log.** Shows per-owner status (`Sent`, `Delivered`, `Claimed`) for `Owner 1` to `Owner 5` and who claimed with timestamp.
6. **Reset demo** button: clears enquiries, chats, delivery logs, form draft, and duplicate memory back to the starting state.

Owners are `Owner 1` to `Owner 5` with sample numbers (`+91 90000 00001` to `+91 90000 00005`).

## 6. Visual design: must look like real WhatsApp

- Phone frame with a status bar (time, signal, battery).
- Chat header: green `#075E54`, back arrow, round avatar, business name, `"online"` / `"typing..."`.
- Chat background: beige `#ECE5DD` with a faint doodle pattern.
- Incoming bubbles: white with a small tail. Outgoing bubbles: light green `#DCF8C6`. 14px text. Time at the bottom right of every bubble. Double ticks on outgoing.
- Template bubble: clickable PDF attachment card, bold title line (`New enquiry ENQ-0001`), short details, and a full-width `"Claim lead"` button with reply arrow icon, WhatsApp blue `#00A5F4` on white.
- Date chip `"Today"` at the top of the chat.
- Typing animation before the alert appears. Soft pop animation for new bubbles.
- System font stack, rounded corners, real WhatsApp spacing.
- Responsive: works at 390px (phones scroll sideways cleanly, zero page overflow) and at 1280px (5 owner phones side by side).

## 7. Branding and watermark

- "The Dot" logo and name visible everywhere so it cannot be cropped out of a screenshot.
- Footer on every page and inside every phone frame: `"Prototype by The Dot"` with The Dot logo.
- Faint diagonal repeating logo watermark (~3% opacity) over the page background and inside each phone frame.
- Small label on the page: `"Demo with sample data. No real messages are sent."`

## 8. Tech rules

- React + Vite + Tailwind. No backend. Local state only (no localStorage needed).
- Keep code simple and readable: focused components (`EnquiryForm`, `PdfPreviewCard`, `PhoneFrame`, `ChatBubble`, `TemplateBubble`, `DeliveryLogPanel`, `Logo`, `Watermark`) and one small store hook (`useLeadAlertStore`).
- Put the claim logic in one atomic check-and-set function.
- Keyboard accessible, visible focus, labelled inputs, ≥ 44px mobile tap targets.

## 9. Do not

- Do not add features not listed here.
- Do not claim anything works that is not running.
- Do not show prices, real client names, real emails, or real phone numbers.
- Do not copy WhatsApp's logo or trademark artwork. Match the look, not the brand assets.
- Do not change the flow in section 5.
