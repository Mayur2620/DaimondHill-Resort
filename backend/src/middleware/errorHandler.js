export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  })
}

// Centralized error handler — logs full details server-side but never leaks
// database errors, stack traces, or environment details to the client.
export function errorHandler(err, req, res, _next) {
  console.error('[error]', err)

  res.status(err.statusCode || 500).json({
    success: false,
    message: 'Something went wrong. Please try again later.',
  })
}
