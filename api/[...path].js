// Vercel serverless entry.
// Catch-all under /api/* — Vercel routes every /api/... request here with the
// original path preserved (req.url === '/api/tickets', etc.), so the Express
// app's existing '/api/*' routes match unchanged.
import app from '../server/index.js'

export default app
