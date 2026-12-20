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

module.exports = { getInfo };