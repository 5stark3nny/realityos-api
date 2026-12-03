const router = require('express').Router();
const bcrypt = require('bcryptjs');
const pool = require('../db');

const safeUser = (row) => ({
  id: row.id,
  name: row.full_name,
  email: row.email
});

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

router.post('/signup', async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({ error: 'Enter a name between 2 and 100 characters.' });
  }
  if (!validEmail(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }
  if (password.length < 8 || password.length > 72) {
    return res.status(400).json({ error: 'Password must be 8–72 characters.' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      'INSERT INTO users (full_name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, full_name, email',
      [name, email, passwordHash]
    );
    req.session.user = safeUser(result.rows[0]);
    res.status(201).json({ user: req.session.user });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    console.error('Signup error:', error.message);
    res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!validEmail(email) || !password) {
    return res.status(400).json({ error: 'Enter your email and password.' });
  }

  try {
    const result = await pool.query(
      'SELECT id, full_name, email, password_hash FROM users WHERE email = $1',
      [email]
    );
    const user = result.rows[0];
    const matches = user ? await bcrypt.compare(password, user.password_hash) : false;
    if (!matches) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }
    req.session.regenerate((err) => {
      if (err) return res.status(500).json({ error: 'Unable to start session.' });
      req.session.user = safeUser(user);
      res.json({ user: req.session.user });
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

router.get('/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'Not signed in.' });
  res.json({ user: req.session.user });
});

router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ error: 'Unable to sign out.' });
    res.clearCookie('realityos.sid', {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
});
    res.status(204).end();
  });
});

module.exports = router;
