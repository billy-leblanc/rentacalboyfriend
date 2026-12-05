# Cal Boy Friend Roadmap

Mission and principles: see `CLAUDE.md`. Short version: an entertainment company selling a fun,
platonic Boy Friend rental, with the least possible friction and Steve Jobs-level detail.

## Now (Billy)

- [ ] **Reviews not showing:** add the site's real address in Sanity → sanity.io/manage → project →
      API → CORS origins → Add (no credentials). Add any future custom domain too.
- [ ] Buy back **rentacalboyfriend.com** (next paycheck). Use a yearly registrar (Cloudflare,
      Porkbun, or Netlify; about $10-15 a year), connect it to Netlify, and add it to Sanity CORS.
- [ ] Un-approve the "green card" and "Rebecca" reviews in Sanity Studio.
- [ ] Create the $5 Stripe Payment Link ("Cal Boy Friend booking fee").
- [ ] Turn on two-factor login for Netlify, GitHub, Sanity, Stripe, and Instagram. Netlify holds
      applicants' legal names, phones, and photos.
- [ ] Recruit and verify the first real companions, then set `SHOW_SAMPLE_PROFILES = false`.
- [ ] Delete student ID photos in Netlify Forms after verifying each customer.

## Next (build)

- [ ] **Unmoderated chat board** at the bottom of the homepage: messages post instantly (auto-approved).
      Billy moderates by deleting. Needs a Sanity "message" type, a small Netlify function, and basic
      automatic guards: length limit, rate limit per visitor, honeypot, and Billy's delete control.
      Decide whether to auto-block phone numbers and links (keeps deals and spam off the board).
- [ ] Homepage copy pass for the entertainment mission (the hero currently pitches "breaking the bubble").
- [ ] Tap-to-add interest chips on the companion application (less typing).
- [ ] Full detail pass on every page and on mobile: copy, spacing, empty, loading, and error states.

## Friction ideas (pick, then build)

Renters:
- [ ] **Text to book:** a "Text to book" button on each profile opens Messages with a prefilled
      note ("Hi! I'd like to book Tyler for coffee this Saturday"). Zero forms on a phone.
- [ ] **Verify once:** after a renter's first verified booking, skip the student-ID upload next time
      (remember name/phone/email on the device; Billy keeps a verified list).
- [ ] **Shorter booking form:** detect school from the email domain (drop the school dropdown),
      tap-chips for occasion, make "tell me more" optional.
- [ ] **Show the full price on every card:** "$20/hr + $5 booking fee". No surprises.
- [ ] **Sticky "Book" button on mobile** that follows you down the page.
- [ ] **Tap stars to rate** instead of typing a number; a one-tap review link texted after each hangout.
- [x] **Swap the three "Friendship Stories" for real quotes** from the interviews (done Dec 4: "Heard on Campus").
- [ ] Homepage says "platonic, fun, students only" within five seconds (interviews: people hear "dating").

Boy Friends:
- [ ] **Save the application as you go** on the device, so leaving halfway loses nothing.
- [ ] **"Coffee with Billy" sign-up:** apply = pick a time to meet Billy; the form shrinks to name,
      phone, school email, and photos. Everything else gets filled in after the meet.
- [ ] **Yes/No by text:** booking requests arrive as a text; reply YES or NO. No app, no login.
- [ ] **Tip handles on the profile** (Venmo/Cash App) so tips don't need a conversation.
- [ ] **Edit your profile by texting Billy** until there's a dashboard.

## Later

- [ ] Stripe Connect: all payments through the site with an automatic split.
- [ ] Paid student-verification service (SheerID-type) when scaling.
- [ ] Lawyer consult: contractor model, Berkeley/Palo Alto escort-ordinance question, terms.
- [ ] Make the Sanity dataset private and read reviews through a function (right now anyone can
      read every review via Sanity's API, including unapproved ones).
- [ ] Swap the personal phone number on the site for a Google Voice number.
- [ ] Drop the `node-fetch` dependency (Netlify's Node runtime has `fetch` built in).

Company-building plan (vision, market analysis, pitch deck, etc.): see `COMPANY_PLAN.md`.
