const express = require('express');
const mongoose = require('mongoose');
const Todo = require('./todo.model');

const router = express.Router();

router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid id' });
  next();
});

router.get('/', async (req, res) => {
  res.json(await Todo.find().sort({ createdAt: -1 }));
});

router.post('/', async (req, res) => {
  const todo = await Todo.create({ title: req.body?.title });
  res.status(201).json(todo);
});

router.put('/:id', async (req, res) => {
  // Only these two fields may be changed by the client
  const { title, completed } = req.body ?? {};
  const todo = await Todo.findById(req.params.id);
  if (!todo) return res.status(404).json({ error: 'Not found' });
  if (title !== undefined) todo.title = title;
  if (completed !== undefined) todo.completed = completed;
  res.json(await todo.save());
});

router.delete('/:id', async (req, res) => {
  const todo = await Todo.findByIdAndDelete(req.params.id);
  if (!todo) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});

module.exports = router;
