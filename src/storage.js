const fs = require('fs/promises');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'expenses.json');

let queue = Promise.resolve();

function withLock(task) {
  const run = queue.then(task);
  queue = run.catch(() => {});
  return run;
}

async function writeAll(records) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, `${JSON.stringify(records, null, 2)}\n`);
  await fs.rename(tempFile, DATA_FILE);
}

async function readAll() {
  try {
    const text = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(text);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeAll([]);
      return [];
    }
    throw error;
  }
}

module.exports = { readAll, writeAll, withLock };
