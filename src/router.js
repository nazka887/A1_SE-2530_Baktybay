const handlers = require('./handlers');

const routes = [
  { method: 'GET', path: '/', handler: handlers.getInfo },
  { method: 'GET', path: '/api/expenses', handler: handlers.listExpenses },
  { method: 'POST', path: '/api/expenses', handler: handlers.createExpense },
  { method: 'GET', path: '/api/expenses/:id', handler: handlers.getExpense },
  { method: 'PUT', path: '/api/expenses/:id', handler: handlers.replaceExpense },
  { method: 'PATCH', path: '/api/expenses/:id', handler: handlers.patchExpense },
  { method: 'DELETE', path: '/api/expenses/:id', handler: handlers.deleteExpense },
];

function normalizePath(pathname) {
  return pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

function matchPath(pattern, pathname) {
  const patternParts = pattern.split('/');
  const pathParts = pathname.split('/');
  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    if (patternParts[i].startsWith(':')) {
      if (pathParts[i] === '') {
        return null;
      }
      params[patternParts[i].slice(1)] = pathParts[i];
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

function findRoute(method, rawPathname) {
  const pathname = normalizePath(rawPathname);
  const allowed = [];

  for (const route of routes) {
    const params = matchPath(route.path, pathname);
    if (!params) {
      continue;
    }
    if (route.method === method) {
      return { handler: route.handler, params };
    }
    allowed.push(route.method);
  }

  return allowed.length > 0 ? { allowed } : null;
}

module.exports = { findRoute };