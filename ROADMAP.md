# Cal Boy Friend Roadmap

Mission and principles: see `CLAUDE.md`. Short version: an entertainment company selling a fun,
platonic Boy Friend rental, with the least possible friction and Steve Jobs-level detail.

## Go-live checklist (Dec 5, 2026: "almost done")

Blockers (can't launch without):
- [ ] At least 3 real, verified Boy Friends on the board; set `SHOW_SAMPLE_PROFILES = false`.
- [ ] $5 Stripe Payment Link created and tested end to end (book → confirm → pay).
- [ ] rentacalboyfriend.com bought and connected.
- [ ] Two-factor login on Netlify, GitHub, Sanity, Stripe, Instagram.
- [ ] One full test booking on an iPhone, start to finish, by someone who isn't Billy.

Decisions for Billy (see the experience audit in chat, Dec 5):
- [x] Cloud buttons: Billy's own cloud style (bumps all around, inward hooks), golden-ratio
      shapes. Boys tab filters are a row of five clouds: Saved · Height · Hair · Eyes · Poof.
- [x] Hero headline: "Rent a Boy Friend for the day." / "Fun, verified, always platonic. Cal & Stanford students only."
- [x] Bees: counters (🔥 🌸 🐝 👑) removed; bees kept. They float lazily on slow overlapping
      waves; the middle of their drift leans a little toward the Boys button (about 2× chance
      nearby, never on it, never over the tab bar). Tap one: buzz sound + real vibration.
- [x] Nice-message popups slowed down (first after 90s, then every 3 min).
- [x] Cut "Need a Friend For..." cards (now occasion chips in the booking form), Pilot Program block
      (now one fee line at the top of Book), and the light-blue social-proof strip.
- [x] Play tab removed (idea generator + quiz). The pixel sky moved to Home with the wavy
      "Rent a Boy Friend for the day." headline; tap the sky fast for the Twinkle Twinkle easter egg.
- [ ] Booking flow: school from email, student ID only the first time. (Occasion chips done.)

- [ ] Check iPhone vibration on Billy's phone (uses the iOS 18 switch-haptic trick; older iOS
      can't vibrate from a website). Fuller haptics come with the App Store app.

- [ ] Ask the Boy Friends whether they're OK putting their numbers online, then decide who does
      vibe checks and how (site copy only promises "we reach out within 24 hours").

## Now (Billy)

- [ ] Buy back **rentacalboyfriend.com** (next paycheck). Use a yearly registrar (Cloudflare,
      Porkbun, or Netlify; about $10-15 a year), connect it to Netlify, and add it to Sanity CORS.
- [ ] Create the $5 Stripe Payment Link ("Cal Boy Friend booking fee").
- [ ] Turn on two-factor login for Netlify, GitHub, Sanity, Stripe, and Instagram. Netlify holds
      applicants' legal names, phones, and photos.
- [ ] Recruit and verify the first real companions, then set `SHOW_SAMPLE_PROFILES = false`.
- [ ] Delete student ID photos in Netlify Forms after verifying each customer.

## Next (build)

- [x] **Group chat** (Dec 4): reviews became a chat. Messages post instantly (auto-approved) with
      5-heart ratings; Billy moderates by deleting in Sanity Studio. Netlify's spam filter, a
      honeypot, and length limits are the automatic guards.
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

## Phone app (almost every visitor is on a phone)

- [x] **App mode on phones** (Dec 4): bottom tab bar (Home, Boys, Chat, Play, Book), one short
      screen per tab, Pinterest-style vision board of Boy Friends
      (tap a pin for his profile, ♡ to save, "Saved" board), chat unread badge, tap sounds/haptics. (Daily streak removed Dec 5.)
- [x] **Installable:** "Add to Home Screen" opens full-screen with the sailboat icon.
- [ ] Show an "Add Cal Boy Friend to your Home Screen" tip to iPhone visitors on their 2nd visit.
- [ ] Real App Store / Play Store app: wrap this site with Capacitor (fastest) or rebuild in
      React Native/Expo once there are real users. Push notifications for chat replies and bookings.

## Later

- [ ] Stripe Connect: all payments through the site with an automatic split.
- [ ] Paid student-verification service (SheerID-type) when scaling.
- [ ] Lawyer consult: contractor model, Berkeley/Palo Alto escort-ordinance question, terms.
- [ ] Make the Sanity dataset private and read reviews through a function (right now anyone can
      read every review via Sanity's API, including unapproved ones).
- [ ] Swap the personal phone number on the site for a Google Voice number.
- [ ] Drop the `node-fetch` dependency (Netlify's Node runtime has `fetch` built in).

Company-building plan (vision, market analysis, pitch deck, etc.): see `COMPANY_PLAN.md`.
