const path = require('path');
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const SUNNAH_API_KEY = process.env.SUNNAH_API_KEY;
const API_BASE = 'https://api.sunnah.com/v1';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function normalizeHadith(collection, book, num, apiResponse) {
  // apiResponse expected from /collections/:collection/books/:book/hadiths
  const hadiths = apiResponse.hadiths || [];
  const desiredNum = num ? String(num) : null;

  const match = desiredNum
    ? hadiths.find(h => String(h.hadithnumber || h.hadithNumber) === desiredNum)
    : hadiths[0];

  if (!match) return null;

  // Field variations handling with fallbacks
  const arabic = match.arabic || match.arab || match.arabicText || '';
  const english = match.english || match.englishText || (Array.isArray(match.translations) ? (match.translations.find(t => (t.language || t.lang || '').toLowerCase().startsWith('en'))?.text || '') : '');

  const gradingsArr = match.grades || match.gradings || match.gradingsList || [];
  const gradings = Array.isArray(gradingsArr)
    ? gradingsArr.map(g => `${g.name || g.graderName || 'Unknown'}: ${g.grade || g.value || ''}`.trim()).filter(Boolean).join(', ')
    : '';

  const translator = (Array.isArray(match.translations) ? (match.translations.find(t => (t.language || t.lang || '').toLowerCase().startsWith('en'))?.translator || match.translations[0]?.translatorName) : null) || 'Unknown';

  const collectionName = (apiResponse.metadata && (apiResponse.metadata.collection?.name || apiResponse.collection?.name)) || collection;
  const hadithNumber = String(match.hadithnumber || match.hadithNumber || num || '');

  return {
    arabic,
    english,
    reference: `${String(collection).toUpperCase()} ${book}:${hadithNumber}`,
    gradings,
    translator,
    collection: collectionName
  };
}

app.get('/api/hadith', async (req, res) => {
  try {
    const collection = String(req.query.collection || '').trim();
    const book = String(req.query.book || '').trim();
    const num = req.query.num ? String(req.query.num).trim() : '';

    if (!collection || !book) {
      return res.status(400).json({ error: 'Missing required query params: collection, book' });
    }

    if (!SUNNAH_API_KEY) {
      return res.status(500).json({ error: 'Server not configured: missing SUNNAH_API_KEY' });
    }

    const url = `${API_BASE}/collections/${encodeURIComponent(collection)}/books/${encodeURIComponent(book)}/hadiths`;
    const response = await fetch(url, {
      headers: {
        'X-API-KEY': SUNNAH_API_KEY
      }
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: `Upstream error ${response.status}: ${text}` });
    }

    const data = await response.json();
    const normalized = normalizeHadith(collection, book, num, data);
    if (!normalized) {
      return res.status(404).json({ error: 'Hadith not found for given number' });
    }

    res.json(normalized);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fallback to index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});