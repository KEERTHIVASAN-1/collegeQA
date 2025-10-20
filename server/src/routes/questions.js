const express = require('express');
const Question = require('../models/Question');
const { authenticate, requireRole } = require('../middleware/auth');

const router = express.Router();

// POST /api/questions (student)
router.post('/', authenticate, requireRole('student'), async (req, res, next) => {
  try {
    const { title, body, tags } = req.body;
    if (!title || !body) return res.status(400).json({ error: 'Missing title or body' });

    const created = await Question.create({
      title,
      body,
      tags: Array.isArray(tags) ? tags : [],
      askedBy: req.user.id,
    });

    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

// GET /api/questions
// supports: search, status (answered/unanswered), page, limit
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { search = '', status, page = 1, limit = 10 } = req.query;
    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 50);

    const filter = {};
    if (status === 'answered') filter.answered = true;
    if (status === 'unanswered') filter.answered = false;

    let query = Question.find(filter).populate('askedBy', 'name role').populate('answeredBy', 'name role');

    if (search && search.trim().length > 0) {
      query = query.find({ $text: { $search: search.trim() } });
    }

    const [items, total] = await Promise.all([
      query
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Question.countDocuments(search ? { ...filter, $text: { $search: search.trim() } } : filter),
    ]);

    return res.json({ items, total, page: pageNum, limit: limitNum, hasMore: pageNum * limitNum < total });
  } catch (err) {
    return next(err);
  }
});

// GET /api/questions/:id
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const q = await Question.findById(req.params.id)
      .populate('askedBy', 'name role')
      .populate('answeredBy', 'name role');
    if (!q) return res.status(404).json({ error: 'Question not found' });
    return res.json(q);
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/questions/:id/answer (teacher)
router.patch('/:id/answer', authenticate, requireRole('teacher'), async (req, res, next) => {
  try {
    const { answerText } = req.body;
    if (!answerText) return res.status(400).json({ error: 'Missing answerText' });

    const q = await Question.findById(req.params.id);
    if (!q) return res.status(404).json({ error: 'Question not found' });
    if (q.answered) return res.status(400).json({ error: 'Already answered' });

    q.answerText = answerText;
    q.answered = true;
    q.answeredBy = req.user.id;
    q.answeredAt = new Date();

    await q.save();

    const populated = await q.populate('askedBy', 'name role').populate('answeredBy', 'name role');
    return res.json(populated);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
