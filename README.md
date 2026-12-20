# Assignment 1 - Expenses API (Node.js, no frameworks)

- **Full name:** Nazar Baktybay
- **Group:** SE-2530
- **Last digit of student ID:** 9
- **Variant:** 9 - Expenses, `/api/expenses`, filter by `category`

A small JSON REST API built only with Node.js built-in modules (`http`, `fs/promises`, `path`, `url`, `crypto`). Data is stored in `data/expenses.json`.

## Install and run

Requires Node.js 22 or newer.

```bash
npm install
npm start
npm run dev
```

## Expense fields

| Field | Rules |
|-------|-------|
| `description` | string, not empty |
| `amount` | number, greater than 0 |
| `category` | string, not empty |
| `date` | valid date, `YYYY-MM-DD` |

The server sets `id` (`crypto.randomUUID()`), `createdAt` and `updatedAt`. Values for them sent by the client are ignored, and so are unknown fields.

## Endpoints

| Method | Path | Action | Success | Errors | Example |
|--------|------|--------|---------|--------|---------|
| GET | `/` | API info | 200 | - | `curl http://localhost:3000/` |
| GET | `/api/expenses` | List, optional `?category=` (case-insensitive exact match) | 200 | - | `curl "http://localhost:3000/api/expenses?category=food"` |
| GET | `/api/expenses/:id` | Get one | 200 | 404 | `curl http://localhost:3000/api/expenses/<id>` |
| POST | `/api/expenses` | Create | 201 + `Location` | 400 | `curl -X POST http://localhost:3000/api/expenses -H "Content-Type: application/json" -d '{"description":"Coffee","amount":1200,"category":"Food","date":"2027-01-15"}'` |
| PUT | `/api/expenses/:id` | Replace (all fields required) | 200 | 400, 404 | `curl -X PUT http://localhost:3000/api/expenses/<id> -H "Content-Type: application/json" -d '{"description":"Tea","amount":900,"category":"Food","date":"2027-01-16"}'` |
| PATCH | `/api/expenses/:id` | Update only the fields sent | 200 | 400, 404 | `curl -X PATCH http://localhost:3000/api/expenses/<id> -H "Content-Type: application/json" -d '{"amount":950}'` |
| DELETE | `/api/expenses/:id` | Delete | 204, empty body | 404 | `curl -X DELETE http://localhost:3000/api/expenses/<id>` |

An unknown path returns 404. A known path with an unsupported method returns 405 with an `Allow` header. Unexpected errors return 500 with a generic message.

## Response format

```json
{ "data": { "...": "one record" } }
{ "count": 2, "data": [ "..." ] }
{ "error": { "status": 400, "message": "Validation failed", "details": ["amount must be a number greater than 0"] } }
```

`details` appears only for validation errors.

## Project structure

```
src/server.js     creates the server, logger, top-level error handling
src/router.js     matches method + path (with :id) to a handler
src/handlers.js   one function per endpoint
src/storage.js    readAll() / writeAll() with fs/promises
src/validate.js   validation rules for expenses
src/utils.js      sendJson(), readBody(), parseJsonObject()
data/expenses.json                        sample records
postman/assignment1.postman_collection.json   Postman Collection v2.1
```

## Testing

Import `postman/assignment1.postman_collection.json` into Postman. It contains the 7 endpoint requests and 4 error cases (invalid JSON, validation error, 404, 405). Run "POST create" before the requests that use `{{expenseId}}`.