// Vercel serverless entry.
// vercel.json rewrites every /api/* request (any depth) to this single function.
// Vercel preserves the original request path in req.url, but we normalize just
// in case so the Express app's '/api/*' routes always match.
import app from '../server/index.js'

export default function handler(req, res) {
  if (req.url && !req.url.startsWith('/api')) {
    req.url = '/api' + (req.url.startsWith('/') ? req.url : '/' + req.url)
  }
  return app(req, res)
}
