// Serves approved reviews to the homepage from our own domain.
// The browser never talks to Sanity directly, so Sanity's CORS list doesn't matter, and this
// keeps working on any address (Netlify URL, custom domain, deploy previews).
// Only approved, published reviews are returned, and only the fields the page shows.
const fetchImpl = typeof fetch === 'function' ? fetch : require('node-fetch');

const QUERY = `*[_type == "review" && approved == true && !(_id in path("drafts.**"))]
  | order(_createdAt desc)[0...200]{ author, rating, comment, _createdAt }`;

exports.handler = async () => {
  const { SANITY_PROJECT_ID, SANITY_DATASET, SANITY_API_TOKEN } = process.env;
  if (!SANITY_PROJECT_ID || !SANITY_DATASET) {
    console.error('reviews: missing SANITY_PROJECT_ID or SANITY_DATASET');
    return { statusCode: 500, body: JSON.stringify({ error: 'Reviews are unavailable.' }) };
  }

  const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2021-10-21/data/query/${SANITY_DATASET}` +
    `?query=${encodeURIComponent(QUERY)}`;
  // The token (server-side only) lets this keep working if the dataset is made private later.
  const headers = SANITY_API_TOKEN ? { Authorization: `Bearer ${SANITY_API_TOKEN}` } : {};

  try {
    const response = await fetchImpl(url, { headers });
    if (!response.ok) {
      console.error('reviews: Sanity responded', response.status);
      return { statusCode: 502, body: JSON.stringify({ error: 'Reviews are unavailable.' }) };
    }
    const { result } = await response.json();
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        // Browsers and Netlify's CDN may reuse the list for a minute.
        'Cache-Control': 'public, max-age=60',
      },
      body: JSON.stringify({ result: Array.isArray(result) ? result : [] }),
    };
  } catch (error) {
    console.error('reviews: fetch failed', error);
    return { statusCode: 502, body: JSON.stringify({ error: 'Reviews are unavailable.' }) };
  }
};
