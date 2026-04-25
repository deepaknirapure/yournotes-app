import { getNotes, createNote, triggerAI } from '../../api/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    if (!localStorage.getItem('token')) {
        window.location.href = 'index.html';
        return;
    }

    const container   = document.getElementById('notes-container');
    const saveBtn     = document.getElementById('save-note-btn');
    const logoutBtn   = document.getElementById('logout-btn');
    const searchInput = document.querySelector('.search-bar input');
    const countBadge  = document.getElementById('notes-count');

    let allNotes = [];

    // Dynamic greeting
    const greeting = document.getElementById('greeting');
    const hour = new Date().getHours();
    if (hour < 12)      greeting.innerText = 'Good morning ☀️';
    else if (hour < 18) greeting.innerText = 'Good afternoon 🌤️';
    else                greeting.innerText = 'Good evening 🌙';

    // Folders
    const folderList   = document.getElementById('folder-list');
    const addFolderBtn = document.querySelector('.icon-btn[title="Add Folder"]');

    folderList.addEventListener('click', (e) => {
        const li = e.target.closest('li');
        if (!li) return;
        document.querySelectorAll('.folder-list li').forEach(el => {
            el.classList.remove('active');
            el.querySelector('i').className = 'fa-regular fa-folder';
        });
        li.classList.add('active');
        li.querySelector('i').className = 'fa-regular fa-folder-open';
    });

    addFolderBtn.addEventListener('click', () => {
        const name = prompt('Folder name:');
        if (name && name.trim()) {
            const li = document.createElement('li');
            li.innerHTML = `<i class="fa-regular fa-folder"></i> ${name.trim()}`;
            folderList.appendChild(li);
        }
    });

    // Render
    const renderNotes = (notes) => {
        if (countBadge) countBadge.innerText = `${notes.length} note${notes.length !== 1 ? 's' : ''}`;

        if (!notes.length) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fa-regular fa-note-sticky"></i>
                    <h3>No notes yet</h3>
                    <p>Create your first note above to get started.</p>
                </div>`;
            return;
        }

        container.innerHTML = notes.map((n, i) => `
            <div class="modern-note-card" style="animation-delay:${i * 0.05}s">
                <h3>${n.title}</h3>
                <p style="white-space:pre-wrap;">${n.content}</p>

                ${n.summary ? `
                    <div class="ai-badge">
                        <strong><i class="fa-solid fa-robot"></i> AI Summary</strong>
                        ${n.summary}
                        ${n.flashcards && n.flashcards.length ? `
                            <br><br><strong style="margin-top:8px;"><i class="fa-solid fa-layer-group"></i> Flashcards</strong>
                            <ul>${n.flashcards.map(fc => `
                                <li><b>Q:</b> ${fc.q}<br><b>A:</b> ${fc.a}</li>
                            `).join('')}</ul>
                        ` : ''}
                    </div>
                ` : ''}

                <div class="note-footer">
                    <div class="note-meta">
                        <span class="${n.isPublic ? 'badge-public' : 'badge-private'}">
                            ${n.isPublic ? 'Public' : 'Private'}
                        </span>
                        <span>·</span>
                        <span>${new Date(n.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</span>
                    </div>
                    <button class="ai-magic-btn ai-btn" data-id="${n._id}">
                        <i class="fa-solid fa-wand-magic-sparkles"></i> AI Magic
                    </button>
                </div>
            </div>
        `).join('');

        document.querySelectorAll('.ai-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                if (btn.disabled) return;
                const noteId = btn.getAttribute('data-id');
                btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing…';
                btn.disabled = true;
                try {
                    await triggerAI(noteId);
                    loadNotes();
                } catch {
                    alert('Error generating AI summary');
                    btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> AI Magic';
                    btn.disabled = false;
                }
            });
        });
    };

    const loadNotes = async () => {
        const notes = await getNotes();
        if (notes.message && notes.message.includes('Not authorized')) {
            localStorage.removeItem('token');
            window.location.href = 'index.html';
            return;
        }
        allNotes = notes;
        renderNotes(allNotes);
    };

    searchInput.addEventListener('input', (e) => {
        const q = e.target.value.toLowerCase();
        renderNotes(allNotes.filter(n =>
            n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q)
        ));
    });

    saveBtn.addEventListener('click', async () => {
        const title    = document.getElementById('note-title').value.trim();
        const content  = document.getElementById('note-content').value.trim();
        const isPublic = document.getElementById('note-public').checked;

        if (!title || !content) return alert('Title and content are required!');

        saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving…';
        saveBtn.disabled  = true;

        await createNote({ title, content, isPublic });

        document.getElementById('note-title').value   = '';
        document.getElementById('note-content').value = '';
        document.getElementById('note-public').checked = false;

        saveBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Save Note';
        saveBtn.disabled  = false;

        loadNotes();
    });

    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = 'index.html';
    });

    loadNotes();
});
