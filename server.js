require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json());

app.get('/', (_req, res) => res.json({ message: 'CredVault API is running' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/certificates', require('./routes/certificates'));
app.use('/api/admin', require('./routes/admin'));

app.use((req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` }));
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid ID format' });
  res.status(500).json({ message: 'Internal server error' });
});

async function start() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing. Create a .env file.');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB connected');
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'ChangeThisAdminPassword123!';
  const existing = await Admin.findOne({ username });
  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 12);
    await Admin.create({ username, passwordHash });
    console.log(`Seeded admin account: ${username}`);
  }
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`CredVault API listening on http://localhost:${port}`));
}
start().catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
