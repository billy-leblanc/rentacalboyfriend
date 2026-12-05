const fetch = require('node-fetch');

// Limits match the review form's maxlength attributes. The browser enforces them too,
// but anyone can bypass the browser, so the server enforces them again here.
const MAX_AUTHOR = 50;
const MAX_COMMENT = 300;

// Invisible/control characters (zero-width spaces, text-direction overrides, tabs, etc.).
// Line breaks (\n, \r) are kept and normalized below.
const CONTROL_CHARS = new RegExp('[\\u0000-\\u0009\\u000B\\u000C\\u000E-\\u001F\\u007F\\u200B-\\u200F\\u2028-\\u202E\\u2060-\\u206F\\uFEFF]', 'g');

// Trim, drop invisible control characters (keeps normal line breaks), collapse runs of
// blank lines, and cap the length.
function cleanText(value, maxLength) {
  return String(value ?? '')
    .replace(CONTROL_CHARS, '')
    .replace(/\r\n?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLength);
}

// Obvious code-injection attempts. Messages are always shown as plain text, so these could
// never run anyway; this just keeps junk out of the chat if someone bypasses the website.
// Keep in sync with INJECTION_PATTERNS in site/main.js (which shows the "nice try bozo" popup).
const INJECTION_PATTERNS = [
  /<\/?[a-z][a-z0-9-]*(\s[^<>]*)?>/i,
  /<\s*(script|iframe|img|svg|object|embed|style)\b/i,
  /javascript\s*:/i,
  /\bon(error|load|click|dblclick|mouse\w*|pointer\w*|focus\w*|blur|key\w*|submit|change|input|toggle|begin|end|animation\w*|transition\w*|scroll|wheel|drag\w*|copy|paste|touch\w*)\s*=/i,
  /\b(document\.cookie|alert\s*\(|eval\s*\(|fetch\s*\()/i,
  /\$\{[^}]*\}|\{\{[^}]*\}\}/,
  /['"]\s*(or|and)\s+['"]?\w+['"]?\s*=\s*['"]?\w+/i,
  /;\s*(drop|delete|truncate|insert|update)\s+(table|from|into)\b/i,
  /\bunion\s+(all\s+)?select\b/i,
  /['"]\s*(--|#)\s*$|\/\*.*\*\//
];
const looksLikeInjection = (text) => INJECTION_PATTERNS.some((re) => re.test(text));

// Whole number from 1 to 5, whatever was submitted.
function cleanRating(value) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return 5;
  return Math.min(5, Math.max(1, n));
}

exports.handler = async (event) => {
  try {
    const { payload } = JSON.parse(event.body);

    // Only process submissions from the review-form (skip booking and application forms)
    if (!payload || payload.form_name !== 'review-form') {
      return {
        statusCode: 200,
        body: JSON.stringify({ message: 'Not a review submission, skipping Sanity.' })
      };
    }

    const { SANITY_PROJECT_ID, SANITY_DATASET, SANITY_API_TOKEN } = process.env;
    const missing = ['SANITY_PROJECT_ID', 'SANITY_DATASET', 'SANITY_API_TOKEN'].filter(
      (key) => !process.env[key]
    );
    if (missing.length) {
      throw new Error(`Missing environment variable(s) in Netlify: ${missing.join(', ')}`);
    }

    const data = payload.data || {};
    // A filled-in honeypot means a bot. Netlify usually filters these first; this is a backstop.
    if (cleanText(data['bot-field'], 200)) {
      return { statusCode: 200, body: JSON.stringify({ message: 'Ignored.' }) };
    }

    const author = cleanText(data.author || data.name, MAX_AUTHOR) || 'Anonymous';
    const comment = cleanText(data.comment, MAX_COMMENT);
    if (!comment) {
      return { statusCode: 200, body: JSON.stringify({ message: 'Empty review, skipped.' }) };
    }
    if (looksLikeInjection(author) || looksLikeInjection(comment)) {
      return { statusCode: 200, body: JSON.stringify({ message: 'Nice try. Skipped.' }) };
    }

    const mutations = [
      {
        create: {
          _type: 'review',
          author,
          rating: cleanRating(data.rating),
          comment,
          approved: true // the chat auto-approves; Billy moderates by deleting in Sanity Studio
        }
      }
    ];

    const response = await fetch(
      `https://${SANITY_PROJECT_ID}.api.sanity.io/v2021-10-21/data/mutate/${SANITY_DATASET}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${SANITY_API_TOKEN}`
        },
        body: JSON.stringify({ mutations })
      }
    );

    const result = await response.json();
    if (!response.ok) {
      throw new Error(JSON.stringify(result));
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Review saved to Sanity!' })
    };
  } catch (error) {
    console.error('Error submitting review to Sanity:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Review could not be saved.' })
    };
  }
};
