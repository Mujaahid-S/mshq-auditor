export default async function handler(req, res) {
  // Allow all origins (your own frontend calls this)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-rapidapi-key');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const { action, query, asin } = req.query;
  const apiKey = req.headers['x-rapidapi-key'];

  if (!apiKey) return res.status(400).json({ error: 'Missing RapidAPI key in request header.' });
  if (!action) return res.status(400).json({ error: 'Missing action parameter.' });

  const BASE = 'https://real-time-amazon-data.p.rapidapi.com';
  const HEADERS = {
    'x-rapidapi-host': 'real-time-amazon-data.p.rapidapi.com',
    'x-rapidapi-key': apiKey,
  };

  try {
    let url;

    if (action === 'search') {
      if (!query) return res.status(400).json({ error: 'Missing query parameter.' });
      url = `${BASE}/search?query=${encodeURIComponent(query)}&page=1&country=US&sort_by=RELEVANCE`;
    } else if (action === 'details') {
      if (!asin) return res.status(400).json({ error: 'Missing asin parameter.' });
      url = `${BASE}/product-details?asin=${asin}&country=US`;
    } else if (action === 'reviews') {
      if (!asin) return res.status(400).json({ error: 'Missing asin parameter.' });
      url = `${BASE}/product-reviews?asin=${asin}&country=US&sort_by=TOP_REVIEWS&filter_by_star=ALL_STARS&page=1`;
    } else {
      return res.status(400).json({ error: `Unknown action: ${action}` });
    }

    const upstream = await fetch(url, { headers: HEADERS });
    const data = await upstream.json();

    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: data?.message || `Upstream error ${upstream.status}` });
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error contacting RapidAPI.' });
  }
}
