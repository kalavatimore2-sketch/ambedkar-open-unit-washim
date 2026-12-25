const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const ALLOWED_AGEGROUPS = ['१८ वर्षांखालील', '१८ वर्षे किंवा अधिक'];
const ALLOWED_INTERESTS = [
  'स्वयंसेवक',
  'कार्यक्रम सहभागी',
  'स्काऊटिंग शिकण्याची इच्छा',
  'इतर'
];
const ALLOWED_TRAINING = ['नाही', 'होय'];
const ALLOWED_STATUSES = ['प्रलंबित', 'मंजूर', 'नाकारले'];

const LOCAL_DATA_DIR = path.join(process.cwd(), '.data');
const LOCAL_DATA_FILE = path.join(LOCAL_DATA_DIR, 'applications.json');

class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      'Database is not configured. Connect Neon / Vercel Postgres in Vercel Storage or set DATABASE_URL in Environment Variables.'
    );
    this.name = 'DatabaseNotConfiguredError';
    this.statusCode = 503;
  }
}

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
  }
}

function getDatabaseUrl() {
  const candidates = [
    process.env.POSTGRES_URL,
    process.env.DATABASE_URL,
    process.env.POSTGRES_PRISMA_URL
  ];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
  }
  return '';
}

function getStorageInfo() {
  const url = getDatabaseUrl();
  if (url) {
    return {
      driver: 'postgresql',
      label: 'PostgreSQL Database (applications table)',
      persistent: true
    };
  }
  if (process.env.VERCEL === '1') {
    return {
      driver: 'unconfigured',
      label: 'PostgreSQL not connected (set DATABASE_URL / POSTGRES_URL)',
      persistent: false
    };
  }
  return {
    driver: 'local-json',
    label: 'Local Dev Store (.data/applications.json)',
    persistent: true
  };
}

function shouldUseSsl(connectionString) {
  const lower = connectionString.toLowerCase();
  if (lower.includes('sslmode=disable')) return false;
  if (lower.includes('localhost') || lower.includes('127.0.0.1')) return false;
  return { rejectUnauthorized: false };
}

function getPgPool() {
  const connectionString = getDatabaseUrl();
  if (!connectionString) return null;

  if (!globalThis.__wsmPgPool || globalThis.__wsmPgUrl !== connectionString) {
    globalThis.__wsmPgPool = new Pool({
      connectionString,
      ssl: shouldUseSsl(connectionString),
      max: 5,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 10000
    });
    globalThis.__wsmPgUrl = connectionString;
    globalThis.__wsmSchemaReady = false;
  }
  return globalThis.__wsmPgPool;
}

async function ensurePgSchema(pool) {
  if (globalThis.__wsmSchemaReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS applications (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(90) NOT NULL,
      phone VARCHAR(10) NOT NULL,
      agegroup VARCHAR(40) NOT NULL,
      place VARCHAR(100) NOT NULL DEFAULT '',
      interest VARCHAR(60) NOT NULL,
      training VARCHAR(20) NOT NULL DEFAULT 'नाही',
      note VARCHAR(500) NOT NULL DEFAULT '',
      status VARCHAR(30) NOT NULL DEFAULT 'प्रलंबित',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);`);
  await pool.query(
    `CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications(created_at DESC);`
  );
  globalThis.__wsmSchemaReady = true;
}

function mapRow(row) {
  return {
    id: Number(row.id),
    name: row.name,
    phone: row.phone,
    agegroup: row.agegroup,
    place: row.place || '',
    interest: row.interest,
    training: row.training || 'नाही',
    note: row.note || '',
    status: row.status || 'प्रलंबित',
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at
  };
}

function readLocalStore() {
  if (!fs.existsSync(LOCAL_DATA_FILE)) {
    return { nextId: 1, items: [] };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(LOCAL_DATA_FILE, 'utf8'));
    const items = Array.isArray(parsed.items) ? parsed.items : [];
    const maxId = items.reduce((m, item) => Math.max(m, Number(item.id) || 0), 0);
    const nextId = Math.max(Number(parsed.nextId) || 1, maxId + 1);
    return { nextId, items };
  } catch {
    return { nextId: 1, items: [] };
  }
}

function writeLocalStore(store) {
  fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
  const tmpFile = `${LOCAL_DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpFile, LOCAL_DATA_FILE);
}

function cleanText(val, maxLen) {
  return String(val ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, maxLen);
}

function validateCreateInput(body) {
  if (!body || typeof body !== 'object') {
    throw new ValidationError('अवैध अर्ज माहिती.');
  }

  const name = cleanText(body.name, 90);
  if (name.length < 2) {
    throw new ValidationError('कृपया किमान २ अक्षरांचे पूर्ण नाव भरा.');
  }

  const phone = String(body.phone ?? '').replace(/\D/g, '');
  if (!/^[0-9]{10}$/.test(phone)) {
    throw new ValidationError('कृपया १० अंकी वैध मोबाईल नंबर भरा.');
  }

  const agegroup = cleanText(body.agegroup, 40);
  if (!ALLOWED_AGEGROUPS.includes(agegroup)) {
    throw new ValidationError('कृपया वैध वयोगट निवडा.');
  }

  const place = cleanText(body.place, 100);

  const interest = cleanText(body.interest, 60);
  if (!ALLOWED_INTERESTS.includes(interest)) {
    throw new ValidationError('कृपया सहभागाची आवड निवडा.');
  }

  const trainingRaw = cleanText(body.training || 'नाही', 20);
  const training = ALLOWED_TRAINING.includes(trainingRaw) ? trainingRaw : 'नाही';

  const note = String(body.note ?? '').trim().slice(0, 500);

  if (body.consent !== true) {
    throw new ValidationError('कृपया माहिती तपासणी संमती बॉक्सवर टिक करा.');
  }

  return {
    name,
    phone,
    agegroup,
    place,
    interest,
    training,
    note,
    status: 'प्रलंबित'
  };
}

function validateUpdateInput(body) {
  if (!body || typeof body !== 'object') {
    throw new ValidationError('अवैध अपडेट माहिती.');
  }

  const patch = {};

  if ('name' in body) {
    const name = cleanText(body.name, 90);
    if (name.length < 2) throw new ValidationError('पूर्ण नाव किमान २ अक्षरांचे असावे.');
    patch.name = name;
  }

  if ('phone' in body) {
    const phone = String(body.phone ?? '').replace(/\D/g, '');
    if (!/^[0-9]{10}$/.test(phone)) throw new ValidationError('मोबाईल नंबर १० अंकी असावा.');
    patch.phone = phone;
  }

  if ('agegroup' in body) {
    const agegroup = cleanText(body.agegroup, 40);
    if (!ALLOWED_AGEGROUPS.includes(agegroup)) throw new ValidationError('अवैध वयोगट.');
    patch.agegroup = agegroup;
  }

  if ('place' in body) {
    patch.place = cleanText(body.place, 100);
  }

  if ('interest' in body) {
    const interest = cleanText(body.interest, 60);
    if (!ALLOWED_INTERESTS.includes(interest)) throw new ValidationError('अवैध सहभाग पर्याय.');
    patch.interest = interest;
  }

  if ('training' in body) {
    const training = cleanText(body.training, 20);
    if (!ALLOWED_TRAINING.includes(training)) throw new ValidationError('अवैध प्रशिक्षण पर्याय.');
    patch.training = training;
  }

  if ('note' in body) {
    patch.note = String(body.note ?? '').trim().slice(0, 500);
  }

  if ('status' in body) {
    const status = cleanText(body.status, 30);
    if (!ALLOWED_STATUSES.includes(status)) throw new ValidationError('अवैध स्थिती.');
    patch.status = status;
  }

  if (Object.keys(patch).length === 0) {
    throw new ValidationError('बदलण्यासाठी कोणतीही माहिती दिली नाही.');
  }

  return patch;
}

function assertBackendAvailable() {
  const pool = getPgPool();
  if (pool) return pool;
  if (process.env.VERCEL === '1') {
    throw new DatabaseNotConfiguredError();
  }
  return null;
}

async function createApplication(rawBody) {
  const data = validateCreateInput(rawBody);
  const pool = assertBackendAvailable();

  if (pool) {
    await ensurePgSchema(pool);
    const result = await pool.query(
      `INSERT INTO applications (name, phone, agegroup, place, interest, training, note, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, phone, agegroup, place, interest, training, note, status, created_at, updated_at`,
      [
        data.name,
        data.phone,
        data.agegroup,
        data.place,
        data.interest,
        data.training,
        data.note,
        data.status
      ]
    );
    return mapRow(result.rows[0]);
  }

  const store = readLocalStore();
  const now = new Date().toISOString();
  const record = {
    id: store.nextId,
    ...data,
    createdAt: now,
    updatedAt: now
  };
  store.nextId += 1;
  store.items.unshift(record);
  writeLocalStore(store);
  return record;
}

async function listApplications() {
  const pool = assertBackendAvailable();

  if (pool) {
    await ensurePgSchema(pool);
    const result = await pool.query(
      `SELECT id, name, phone, agegroup, place, interest, training, note, status, created_at, updated_at
       FROM applications
       ORDER BY id DESC`
    );
    return result.rows.map(mapRow);
  }

  const store = readLocalStore();
  return [...store.items].sort((a, b) => Number(b.id) - Number(a.id));
}

async function updateApplication(idRaw, rawBody) {
  const id = Number(idRaw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ValidationError('अवैध अर्ज क्रमांक (ID).');
  }
  const patch = validateUpdateInput(rawBody);
  const pool = assertBackendAvailable();

  if (pool) {
    await ensurePgSchema(pool);
    const keys = Object.keys(patch);
    const setClauses = keys.map((k, idx) => `${k} = $${idx + 1}`);
    setClauses.push('updated_at = NOW()');
    const values = keys.map((k) => patch[k]);
    values.push(id);

    const result = await pool.query(
      `UPDATE applications
       SET ${setClauses.join(', ')}
       WHERE id = $${values.length}
       RETURNING id, name, phone, agegroup, place, interest, training, note, status, created_at, updated_at`,
      values
    );
    if (result.rows.length === 0) return null;
    return mapRow(result.rows[0]);
  }

  const store = readLocalStore();
  const idx = store.items.findIndex((item) => Number(item.id) === id);
  if (idx === -1) return null;
  const updated = {
    ...store.items[idx],
    ...patch,
    updatedAt: new Date().toISOString()
  };
  store.items[idx] = updated;
  writeLocalStore(store);
  return updated;
}

async function deleteApplication(idRaw) {
  const id = Number(idRaw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ValidationError('अवैध अर्ज क्रमांक (ID).');
  }
  const pool = assertBackendAvailable();

  if (pool) {
    await ensurePgSchema(pool);
    const result = await pool.query('DELETE FROM applications WHERE id = $1 RETURNING id', [id]);
    return result.rowCount > 0;
  }

  const store = readLocalStore();
  const before = store.items.length;
  store.items = store.items.filter((item) => Number(item.id) !== id);
  if (store.items.length === before) return false;
  writeLocalStore(store);
  return true;
}

async function clearAllApplications() {
  const pool = assertBackendAvailable();

  if (pool) {
    await ensurePgSchema(pool);
    await pool.query('DELETE FROM applications');
    return;
  }

  writeLocalStore({ nextId: 1, items: [] });
}

module.exports = {
  ALLOWED_AGEGROUPS,
  ALLOWED_INTERESTS,
  ALLOWED_TRAINING,
  ALLOWED_STATUSES,
  DatabaseNotConfiguredError,
  ValidationError,
  getStorageInfo,
  createApplication,
  listApplications,
  updateApplication,
  deleteApplication,
  clearAllApplications
};
