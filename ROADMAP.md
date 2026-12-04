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

## Later

- [ ] Stripe Connect: all payments through the site with an automatic split.
- [ ] Paid student-verification service (SheerID-type) when scaling.
- [ ] Lawyer consult: contractor model, Berkeley/Palo Alto escort-ordinance question, terms.
- [ ] Make the Sanity dataset private and read reviews through a function (right now anyone can
      read every review via Sanity's API, including unapproved ones).
- [ ] Swap the personal phone number on the site for a Google Voice number.
- [ ] Drop the `node-fetch` dependency (Netlify's Node runtime has `fetch` built in).

Company-building plan (vision, market analysis, pitch deck, etc.): see `COMPANY_PLAN.md`.
