const crypto = require('crypto');
const storage = require('./storage');
const { validateExpense } = require('./validate');
const {
  HttpError,
  sendJson,
  sendNoContent,
  readBody,
  parseJsonObject,
} = require('./utils');

const BASE_PATH = '/api/expenses';

function notFound() {
  return new HttpError(404, 'Expense not found');
}

function validationFailed(errors) {
  return new HttpError(400, 'Validation failed', errors);
}

function findIndex(records, id) {
  return records.findIndex((record) => record.id === id);
}

function getInfo(req, res) {
  sendJson(res, 200, {
    data: {
      fullName: 'Nazar Baktybay',
      group: 'SE-2530',
      variant: 9,
      resource: 'Expenses',
      endpoints: [
        'GET /',
        `GET ${BASE_PATH}?category=<value>`,
        `GET ${BASE_PATH}/:id`,
        `POST ${BASE_PATH}`,
        `PUT ${BASE_PATH}/:id`,
        `PATCH ${BASE_PATH}/:id`,
        `DELETE ${BASE_PATH}/:id`,
      ],
    },
  });
}

async function listExpenses(req, res, { query }) {
  let records = await storage.readAll();
  const category = query.get('category');
  if (category !== null) {
    const wanted = category.toLowerCase();
    records = records.filter((record) => record.category.toLowerCase() === wanted);
  }
  sendJson(res, 200, { count: records.length, data: records });
}

async function getExpense(req, res, { params }) {
  const records = await storage.readAll();
  const record = records[findIndex(records, params.id)];
  if (!record) {
    throw notFound();
  }
  sendJson(res, 200, { data: record });
}

async function createExpense(req, res) {
  const body = parseJsonObject(await readBody(req));
  const { errors, data } = validateExpense(body);
  if (errors.length > 0) {
    throw validationFailed(errors);
  }

  const now = new Date().toISOString();
  const expense = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };

  await storage.withLock(async () => {
    const records = await storage.readAll();
    records.push(expense);
    await storage.writeAll(records);
  });

  sendJson(res, 201, { data: expense }, { Location: `${BASE_PATH}/${expense.id}` });
}

function updateExpense({ partial }) {
  return async (req, res, { params }) => {
    const raw = await readBody(req);

    const updated = await storage.withLock(async () => {
      const records = await storage.readAll();
      const index = findIndex(records, params.id);
      if (index === -1) {
        throw notFound();
      }

      const body = parseJsonObject(raw);
      const { errors, data } = validateExpense(body, { partial });
      if (errors.length > 0) {
        throw validationFailed(errors);
      }

      const current = records[index];
      const record = partial
        ? { ...current, ...data, updatedAt: new Date().toISOString() }
        : {
            id: current.id,
            ...data,
            createdAt: current.createdAt,
            updatedAt: new Date().toISOString(),
          };
      records[index] = record;
      await storage.writeAll(records);
      return record;
    });

    sendJson(res, 200, { data: updated });
  };
}

async function deleteExpense(req, res, { params }) {
  await storage.withLock(async () => {
    const records = await storage.readAll();
    const index = findIndex(records, params.id);
    if (index === -1) {
      throw notFound();
    }
    records.splice(index, 1);
    await storage.writeAll(records);
  });
  sendNoContent(res);
}

module.exports = { getInfo,
  listExpenses,
  getExpense,
  createExpense,
  replaceExpense: updateExpense({ partial: false }),
  patchExpense: updateExpense({ partial: true }),
  deleteExpense,
};