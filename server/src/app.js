const path = require('path');
const fs = require('fs');
const express = require('express');
const mongoose = require('mongoose');
const todoRoutes = require('./todo.routes');

const app = express();
app.disable('x-powered-by');
app.use(express.json());

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'db-disconnected' });
});

app.use('/api/todos', todoRoutes);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// In the Docker image the built React app is copied to ../public
const publicDir = path.join(__dirname, '..', 'public');
if (fs.existsSync(publicDir)) app.use(express.static(publicDir));

// Express 5 forwards errors from async handlers here
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Server error' : err.message });
});

module.exports = app;
