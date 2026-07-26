// Catches anything that slips past the controller's own try/catch —
// keeps a raw stack trace from ever reaching the client.
export function errorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Unexpected server error.' } });
}
