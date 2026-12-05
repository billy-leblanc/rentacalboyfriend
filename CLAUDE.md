# Cal Boy Friend

## Mission

**Cal Boy Friend is an entertainment company.** We don't exist to solve a problem; we sell a good time.
The entertainment is renting a Boy Friend: a fun, verified, always-platonic companion for a coffee,
a party, a formal, or an afternoon around the Bay. People book us the way they'd book a concert or an
escape room: because it's fun and it makes a great story.

It's a fun Berkeley project: do things that don't scale while we're small, and never let it get
corporate or boring. Kindness is the first thing we look for in a Boy Friend. Every piece of the
site must contribute to the experience: if something isn't fun or doesn't move someone toward a
hangout, make it fun or cut it.

Note the space: it's **Cal Boy Friend**, never "Cal Boyfriend", in all text.

## Principles (in priority order)

1. **Safe and platonic, always.** Non-negotiable; see `site/safety.html`.
2. **Least possible friction for both sides.** Every field, click, and step for customers *and*
   companions must earn its place. If something can be prefilled, defaulted, or removed, do that.
3. **Steve Jobs-level attention to detail.** Every word, pixel, empty state, loading state, error
   message, and mobile layout matters. Billy leads on detail and has final say on look and copy.
4. **Entertainment first in tone.** Playful, warm, confident. Describe it as social entertainment
   ("rent a Boy Friend for the day"), never as therapy or a fix for loneliness, and never as
   "adult entertainment".
5. **Collect the minimum personal data**, and delete verification photos once used.

## How the repo is laid out

- `site/` is the only public folder (Netlify publishes just this). Pages, `style.css`, scripts.
- `site/companions.js`: the one file to edit to add or remove companions.
- `netlify/functions/submission-created.js`: sends review-form submissions to Sanity (unapproved).
- `tools/pixel-avatars.js`: regenerates sample avatars into `site/images/samples/`.
- `tools/cloud-buttons.js`: draws the hand-drawn cloud buttons (`site/images/art/cloud-*.svg`).
- `ROADMAP.md`: what's next and the backlog.

## Rules for code changes

- Never hardcode secrets; Sanity values come from Netlify environment variables.
- Render any user-submitted text with `textContent`, never `innerHTML`.
- No inline `<script>` or `onclick=` attributes: the Content-Security-Policy in `netlify.toml`
  only allows script files from this site. Put JS in `site/*.js`.
- Adding a new outside service (fonts, APIs, images)? Add its domain to the CSP in `netlify.toml`.
- Check JS with `node --check` before committing. Commit and push to `main` deploys to Netlify.
