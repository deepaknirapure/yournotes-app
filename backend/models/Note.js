const Note = require('../models/Note');

// @desc    Get notes for logged-in user
// @route   GET /api/notes
exports.getNotes = async (req, res) => {
    try {
        // Find notes that belong ONLY to the logged-in user
        const notes = await Note.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new note
// @route   POST /api/notes
exports.createNote = async (req, res) => {
    try {
        const { title, content, isPublic } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: 'Please provide title and content' });
        }

        const note = await Note.create({
            user: req.user.id, // Comes from our auth middleware
            title,
            content,
            isPublic
        });

        res.status(201).json(note);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    title: { type: String, required: [true, 'Please add a text value'] },
    content: { type: String, required: [true, 'Please add note content'] },
    tags: [{ type: String }],
    isPublic: { type: Boolean, default: false },
    // --- NEW AI FIELDS ---
    summary: { type: String },
    flashcards: [{ q: String, a: String }]
}, { timestamps: true });

module.exports = mongoose.model('Note', noteSchema);