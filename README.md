# WhatsApp Lead Alert — Visual Prototype

A clickable, front-end-only visual prototype built by **The Dot** to demonstrate a WhatsApp Lead Alert workflow before backend development.

> **Demo with sample data. No real messages are sent.**  
> All data lives in local React state (no backend, no database, no API calls, no localStorage).

## What is included

- **Enquiry Form** — Customer-facing **Enquiry Form Submission** with Name (required, ≤ 60 chars), Mobile Number (required, 10–15 digits), Email Address (required, valid email), Subject (required, ≤ 80 chars), Message (optional, ≤ 300 chars), hidden spam honeypot field, and normalized duplicate phone protection (`9876543210`, `+91 98765 43210`, `919876543210`, and `09876543210` are treated as the same number and show `"We already have your enquiry"`). Form drafts are preserved while switching tabs and cleared on submit or reset.
- **PDF Preview Card** — On submit, generates a unique Enquiry ID (`ENQ-0001`, …) and shows an **Enquiry Form Submission** PDF preview card with all 5 fields, Enquiry ID, date/time, and a **View 5 Owner Phones** button.
- **Owner Phones (5)** — Five realistic WhatsApp-style phone frames (`Owner 1` to `Owner 5` with sample numbers). Submitting a valid enquiry triggers a brief `"Sent"` / typing state (~1.5s), followed by `"Delivered"` alerts with a clickable PDF attachment card and a full-width **Claim lead** quick-reply button.
- **Atomic Claim Flow** — First tap wins (`"ENQ-0001 is assigned to you"`), and the other 4 owners see `"ENQ-0001 is already taken by Owner N at <time>"`. Once claimed, the Claim button and prompt hint are hidden on all 5 phones.
- **Delivery Log** — Per-owner live status (`Sent` → `Delivered` → `Claimed`) and winner timestamp shown below the 5 owner phones.
- **Reset demo** — Clears enquiries, chats, delivery logs, form draft, and duplicate-phone memory back to the starting state.
- **The Dot Branding** — Logo in the header and footers, faint diagonal repeating logo watermark (3% opacity) on the page and inside every phone frame, and `"Prototype by The Dot"` footer on every page and inside every phone frame.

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
