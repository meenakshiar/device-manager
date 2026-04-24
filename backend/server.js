const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const { body, query, validationResult } = require('express-validator');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(cors({ origin: '*' }));

const VALID_PLATFORMS = ['android', 'ios', 'web'];
const ITEMS_PER_PAGE = 5;

// ─── Auth Middleware ───────────────────────────────────────────────────────────
function requireAuth(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(token);
  if (!user) return res.status(401).json({ error: 'Invalid session' });

  req.user = user;
  next();
}

// ─── Auth Routes ──────────────────────────────────────────────────────────────
app.post('/auth/login',
  body('username').notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { username, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE username = ? AND password = ?').get(username, password);

    if (!user) return res.status(401).json({ error: 'Invalid username or password' });

    res.json({ token: user.id, username: user.username });
  }
);

// ─── Device Routes ────────────────────────────────────────────────────────────

// GET /devices - list with search, filter, sort, pagination
app.get('/devices', requireAuth,
  query('platform').optional().isIn([...VALID_PLATFORMS, '']),
  query('name').optional().isString(),
  query('sortBy').optional().isIn(['created_at', 'name']),
  query('sortOrder').optional().isIn(['asc', 'desc']),
  query('page').optional().isInt({ min: 1 }),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const {
      platform = '',
      name = '',
      sortBy = 'created_at',
      sortOrder = 'desc',
      page = 1
    } = req.query;

    let conditions = ['user_id = ?'];
    let params = [req.user.id];

    if (platform) {
      conditions.push('platform = ?');
      params.push(platform);
    }

    if (name) {
      conditions.push('name LIKE ?');
      params.push(`%${name}%`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const order = `ORDER BY ${sortBy} ${sortOrder.toUpperCase()}`;
    const offset = (parseInt(page) - 1) * ITEMS_PER_PAGE;

    const total = db.prepare(`SELECT COUNT(*) as count FROM devices ${where}`).get(...params).count;
    const devices = db.prepare(`SELECT * FROM devices ${where} ${order} LIMIT ? OFFSET ?`).all(...params, ITEMS_PER_PAGE, offset);

    res.json({
      devices,
      pagination: {
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / ITEMS_PER_PAGE),
        perPage: ITEMS_PER_PAGE
      }
    });
  }
);

// POST /devices - add device
app.post('/devices', requireAuth,
  body('name').notEmpty().withMessage('Device name is required').trim(),
  body('platform').isIn(VALID_PLATFORMS).withMessage(`Platform must be one of: ${VALID_PLATFORMS.join(', ')}`),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, platform } = req.body;
    const id = uuidv4();
    const created_at = new Date().toISOString();

    db.prepare('INSERT INTO devices (id, name, platform, user_id, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(id, name.trim(), platform, req.user.id, created_at);

    const device = db.prepare('SELECT * FROM devices WHERE id = ?').get(id);
    res.status(201).json(device);
  }
);

// DELETE /devices/:id
app.delete('/devices/:id', requireAuth, (req, res) => {
  const device = db.prepare('SELECT * FROM devices WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!device) return res.status(404).json({ error: 'Device not found' });

  db.prepare('DELETE FROM devices WHERE id = ?').run(req.params.id);
  res.json({ message: 'Device deleted successfully' });
});

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
