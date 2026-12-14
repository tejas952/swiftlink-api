'use strict';

const express = require('express');
const rateLimit = require('express-rate-limit');

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch (err) {
    return false;
  }
}

function createApp(store) {
  const app = express();
  app.use(express.json());
  app.disable('x-powered-by');

  const writeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many links created. Try again in 15 minutes.' }
  });

  app.get('/', (req, res) => {
    res.json({
      name: 'SwiftLink API',
      endpoints: {
        'POST /api/links': 'Create a short link { "url": "https://example.com" }',
        'GET /api/links': 'List all links',
        'GET /api/links/:code': 'Get metadata for a code',
        'GET /:code': 'Redirect to the original URL'
      },
      stats: store.stats()
    });
  });

  app.post('/api/links', writeLimiter, (req, res) => {
    const url = req.body && req.body.url;
    if (typeof url !== 'string' || !isValidUrl(url)) {
      return res.status(400).json({ error: 'A valid http(s) URL is required.' });
    }
    const link = store.create(url.trim());
    const base = process.env.BASE_URL || req.protocol + '://' + req.get('host');
    res.status(201).json({
      code: link.code,
      shortUrl: base + '/' + link.code,
      url: link.url,
      createdAt: link.createdAt
    });
  });

  app.get('/api/links', (req, res) => {
    res.json({ links: store.list(), stats: store.stats() });
  });

  app.get('/api/links/:code', (req, res) => {
    const link = store.get(req.params.code);
    if (!link) return res.status(404).json({ error: 'Link not found.' });
    res.json(link);
  });

  app.get('/:code', (req, res) => {
    const link = store.recordClick(req.params.code);
    if (!link) return res.status(404).type('text/plain').send('Link not found.');
    res.redirect(302, link.url);
  });

  app.use((req, res) => res.status(404).json({ error: 'Not found.' }));

  return app;
}

module.exports = { createApp, isValidUrl };
