const fetch = require('node-fetch');

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body);
    const { payload } = body;

    // Only process submissions from the review-form (skip consultation-form)
    if (payload.form_name !== 'review-form') {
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

    const authorName = payload.data.author || payload.data.name || 'Anonymous';

    const mutations = [
      {
        create: {
          _type: 'review',
          author: authorName,
          name: authorName,
          rating: Number(payload.data.rating) || 5,
          comment: payload.data.comment || '',
          approved: false,
          createdAt: new Date().toISOString()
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
      body: JSON.stringify({ message: 'Review saved to Sanity!', result })
    };
  } catch (error) {
    console.error('Error submitting review to Sanity:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
