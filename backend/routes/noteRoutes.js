const express = require('express');
const router = express.Router();
// Look closely at this line to ensure all 4 functions are imported:
const { getNotes, createNote, getCommunityNotes, generateAISummary } = require('../controllers/noteController');
const { protect } = require('../middleware/auth');
router.get('/community', getCommunityNotes);

router.route('/')
    .get(protect, getNotes)
    .post(protect, createNote);

// --- NEW AI ROUTE ---
// Uses :id so the backend knows exactly WHICH note to summarize
router.post('/:id/ai-summary', protect, generateAISummary);

module.exports = router;