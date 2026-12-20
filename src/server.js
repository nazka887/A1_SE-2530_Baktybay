const http = require('http');
const { URL } = require('url');
const { findRoute } = require('./router');
const { HttpError, sendError } = require('./utils');

const PORT = process.env.PORT || 3000;

function logRequest(req, res) {
  const startedAt = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`,
    );
  });
}

function respondWithError(res, error) {
  if (res.headersSent) {
    res.end();
    return;
  }
  if (error instanceof HttpError) {
    sendError(res, error.status, error.message, error.details);
    return;
  }
  console.error(error);
  sendError(res, 500, 'Internal server error');
}

async function handleRequest(req, res) {
  logRequest(req, res);

  try {
    const url = new URL(req.url, 'http://localhost');
    const match = findRoute(req.method, url.pathname);

    if (!match) {
      throw new HttpError(404, 'Route not found');
    }
    if (match.allowed) {
      sendError(res, 405, 'Method not allowed', undefined, { Allow: match.allowed.join(', ') });
      return;
    }

    await match.handler(req, res, { params: match.params, query: url.searchParams });
  } catch (error) {
    respondWithError(res, error);
  }
}

const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
