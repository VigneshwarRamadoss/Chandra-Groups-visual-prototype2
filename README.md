# WhatsApp Lead Alert — Visual Prototype

A clickable, front-end-only visual prototype built by **The Dot** to demonstrate a WhatsApp Lead Alert workflow before backend development.

> **Demo with sample data. No real messages are sent.**  
> All data lives in local React state (no backend, no database, no API calls, no localStorage).

## What is included

- **Enquiry Form** — Customer-facing form with validation for name (required) and phone (required, 10–15 digits), service dropdown, message field, hidden spam honeypot field, and duplicate phone detection (`"We already have your enquiry"`).
- **Staff Phones (4)** — Four realistic WhatsApp-style phone frames (`Staff 1` to `Staff 4` with sample names and numbers). Submitting a valid enquiry triggers a 1-second typing animation across all four phones, followed by the `new_lead_alert` template bubble with a full-width **Claim lead** quick-reply button.
- **Atomic Claim Flow** — First tap wins (`"Lead #105 is assigned to you"`), and all other staff see `"Lead #105 is already taken by Staff N"` with all claim buttons disabled.
- **Lead List** — Live table showing ID, Name, Service, Status (`Notified` / `Assigned`), Claimed by, and Time, seeded with two sample older leads (`#103` and `#104`).
- **Reset demo** — Clears new leads, phone chats, and duplicate-phone memory back to the starting state.
- **The Dot Branding** — Faint diagonal repeating `"The Dot"` watermark on the page and inside every phone frame, plus the `"Prototype by The Dot"` footer on every page and inside every phone frame.

## Tech Stack

- React 19
- Vite 6
- Tailwind CSS 4

## How to run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open the local URL shown in the terminal (by default `http://localhost:5173`).

4. Build for production (optional):

   ```bash
   npm run build
   npm run preview
   ```

---

*Prototype by The Dot*

