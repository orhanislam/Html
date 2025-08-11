# Hadith Card Generator

A small web app that fetches hadith from Sunnah.com API via a secure backend and generates a modern, shareable PNG card in the browser.

## Tech stack
- Backend: Node.js + Express
- Frontend: Vanilla JS + Tailwind (CDN)
- Image export: html-to-image

## Getting started

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

- Copy `.env.example` to `.env` and set your Sunnah.com API key

```bash
cp .env.example .env
# edit .env and set SUNNAH_API_KEY
```

3. Run the server:

```bash
node server.js
# or with nodemon if you have it installed
```

Open http://localhost:3000 in your browser.

## API

GET `/api/hadith?collection=bukhari&book=1&num=2`

Response

```json
{
  "arabic": "...",
  "english": "...",
  "reference": "BUKHARI 1:2",
  "gradings": "Al-Albani: Sahih",
  "translator": "Muhsin Khan",
  "collection": "Sahih al-Bukhari"
}
```

Notes
- All hadith fetching is server-side. The API key is never exposed to the browser.
- We avoid copying Sunnah.com layout/images; this app uses an original design.

## Fonts
- Arabic: Amiri (Google Fonts)
- English: Inter (Google Fonts)

## License
MIT