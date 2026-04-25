

// 1. Get notes for logged-in user
exports.getNotes = async (req, res) => {
    try {
        const notes = await Note.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Create a new note
exports.createNote = async (req, res) => {
    try {
        const { title, content, isPublic } = req.body;
        if (!title || !content) return res.status(400).json({ message: 'Please provide title and content' });

        const note = await Note.create({ user: req.user.id, title, content, isPublic });
        res.status(201).json(note);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Get community notes
exports.getCommunityNotes = async (req, res) => {
    try {
        const notes = await Note.find({ isPublic: true }).populate('user', 'username').sort({ createdAt: -1 });
        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 4. Generate AI Summary
exports.generateAISummary = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);

        if (!note || note.user.toString() !== req.user.id) {
            return res.status(404).json({ message: 'Note not found or unauthorized' });
        }

        const wordCount = note.content.split(' ').length;
        
        note.summary = `This is an AI-generated summary. Your note titled "${note.title}" contains roughly ${wordCount} words. It focuses on the key concepts you wrote down.`;
        
        note.flashcards = [
            { q: `What is the main topic of "${note.title}"?`, a: `The details you wrote in the content.` },
            { q: `How many words is this note?`, a: `Approximately ${wordCount} words.` }
        ];

        await note.save();
        res.status(200).json(note);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};