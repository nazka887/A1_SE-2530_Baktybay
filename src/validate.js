const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const FIELD_RULES = {
  description: {
    isValid: isNonEmptyString,
    message: 'description must be a non-empty string',
  },
  amount: {
    isValid: (value) => typeof value === 'number' && Number.isFinite(value) && value > 0,
    message: 'amount must be a number greater than 0',
  },
  category: {
    isValid: isNonEmptyString,
    message: 'category must be a non-empty string',
  },
  date: {
    isValid: isValidDate,
    message: 'date must be a valid date in YYYY-MM-DD format',
  },
};

function validateExpense(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  for (const [field, rule] of Object.entries(FIELD_RULES)) {
    if (!Object.hasOwn(body, field)) {
      if (!partial) {
        errors.push(`${field} is required`);
      }
      continue;
    }
    const value = body[field];
    if (!rule.isValid(value)) {
      errors.push(rule.message);
      continue;
    }
    data[field] = typeof value === 'string' ? value.trim() : value;
  }

  return { errors, data };
}

module.exports = { validateExpense };
