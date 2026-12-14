# SwiftLink API

A small URL shortener REST API built with Express and a JSON-file store. No database server required — good for learning routing, validation, rate limiting, and testing.

## Features

- 🔗 Shorten any `http(s)` URL into a 6-character code
- ↪️ Redirect endpoint that records click counts
- 📈 Stats: total links and total clicks
- 🛡️ Input validation and rate limiting (30 creates / 15 min)
- ✅ Unit tests using Node's built-in `node:test` runner

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | API info and stats |
| POST | `/api/links` | Create link, body `{ "url": "https://example.com" }` |
| GET | `/api/links` | List links and stats |
| GET | `/api/links/:code` | Get link metadata |
| GET | `/:code` | Redirect to target URL |

## Run locally

```bash
npm install
npm start
# http://localhost:3000
```

Set `PORT`, `BASE_URL`, or `DATA_FILE` via environment variables to customize.

## Test

```bash
npm test
```

## License

MIT © Tejas Garad
