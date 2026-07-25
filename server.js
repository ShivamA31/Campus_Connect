const express = require('express');
const path = require('path');
const crypto = require('crypto');
const events = require('./events');

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());
app.use(express.static(__dirname, { dotfiles: 'deny' }));

const validEventNames = new Set(events.map((event) => event.name));
let nextRegistrationNumber = 1001;
const accounts = new Map();

function normaliseEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function hashPassword(password) {
  return crypto.scryptSync(password, 'campusconnect-demo-salt', 64).toString('hex');
}

function passwordsMatch(password, passwordHash) {
  const suppliedHash = hashPassword(password);
  return crypto.timingSafeEqual(Buffer.from(suppliedHash, 'hex'), Buffer.from(passwordHash, 'hex'));
}

// Starter account requested for the current project. New student accounts are
// created automatically when they complete the registration form.
accounts.set('shivamagarwal4005@gmail.com', {
  name: 'Shivam Agarwal',
  passwordHash: hashPassword('Jolly4shivam')
});

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  return /^\d{10}$/.test(phone);
}

app.post('/register', (req, res) => {
  const { name, email, password, phone, collegeIdNo, department, college, event, interests, city } = req.body;
  const required = { name, email, password, phone, collegeIdNo, department, college, event, interests };
  const missing = Object.entries(required)
    .filter(([, value]) => !value || (Array.isArray(value) && value.length === 0))
    .map(([key]) => key);

  if (missing.length) {
    return res.status(400).json({ success: false, message: 'Please complete all required registration fields.', fields: missing });
  }

  if (typeof name !== 'string' || typeof collegeIdNo !== 'string' || typeof department !== 'string' || typeof college !== 'string') {
    return res.status(400).json({ success: false, message: 'Registration fields must contain text values.' });
  }
  if (typeof email !== 'string' || !isValidEmail(email)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address.', fields: ['email'] });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ success: false, message: 'Please choose a password with at least 8 characters.', fields: ['password'] });
  }
  if (typeof phone !== 'string' || !isValidPhone(phone)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid 10-digit phone number.', fields: ['phone'] });
  }
  if (!validEventNames.has(event)) {
    return res.status(400).json({ success: false, message: 'Please select an available CampusConnect event.', fields: ['event'] });
  }
  if (!Array.isArray(interests) || interests.some((interest) => typeof interest !== 'string')) {
    return res.status(400).json({ success: false, message: 'Please select at least one interest.', fields: ['interests'] });
  }

  const loginEmail = normaliseEmail(email);
  if (accounts.has(loginEmail)) {
    return res.status(409).json({ success: false, message: 'An account already exists for this email. Please sign in instead.' });
  }

  const registrationId = 'CC2026-' + nextRegistrationNumber++;
  accounts.set(loginEmail, { name: name.trim(), passwordHash: hashPassword(password) });
  return res.status(201).json({
    success: true,
    registrationId,
    message: 'Registration successful — your login account is ready',
    city: typeof city === 'string' && city.trim() ? city.trim() : 'Not detected'
  });
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const account = accounts.get(normaliseEmail(email));

  if (account && typeof password === 'string' && passwordsMatch(password, account.passwordHash)) {
    return res.json({
      success: true,
      message: 'Login successful',
      name: account.name
    });
  }

  return res.status(401).json({
    success: false,
    message: 'Invalid username or password'
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log('CampusConnect Express server running at http://localhost:' + PORT);
});
