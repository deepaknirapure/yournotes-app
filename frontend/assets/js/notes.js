import { getNotes, createNote, triggerAI } from '../../api/api.js';

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Check if user is logged in
    if(!localStorage.getItem('token')) {
        window.location.href = 'index.html';
        return;
    }

    const container = document.getElementById('notes-container');
    const saveBtn = document.getElementById('save-note-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const searchInput = document.querySelector('.search-bar input'); // Search Input
    
    let allNotes = []; // Stores all fetched notes for real-time searching

    // --- FEATURE: DYNAMIC GREETING ---
    const headerTitle = document.querySelector('.top-header h2');
    const hour = new Date().getHours();
    if (hour < 12) headerTitle.innerText = 'Good morning! ☀️';
    else if (hour < 18) headerTitle.innerText = 'Good afternoon! 🌤️';
    else headerTitle.innerText = 'Good evening! 🌙';

    // --- FEATURE: INTERACTIVE FOLDERS ---
    const folderList = document.getElementById('folder-list');
    const addFolderBtn = document.querySelector('.icon-btn[title="Add Folder"]');

    // Handle clicking on existing folders
    folderList.addEventListener('click', (e) => {
        const clickedLi = e.target.closest('li');
        if(clickedLi) {
            // Remove active class and reset icons for all folders
            document.querySelectorAll('.folder-list li').forEach(li => {
                li.classList.remove('active');
                li.querySelector('i').className = 'fa-regular fa-folder';
            });
            
            // Set active class and open icon for clicked folder
            clickedLi.classList.add('active');
            clickedLi.querySelector('i').className = 'fa-regular fa-folder-open';
        }
    });

    // Handle Adding a New Folder (Frontend UI only)
    addFolderBtn.addEventListener('click', () => {
        const folderName = prompt('Enter new folder name:');
        if(folderName && folderName.trim() !== '') {
            const li = document.createElement('li');
            li.innerHTML = `<i class="fa-regular fa-folder"></i> ${folderName.trim()}`;
            folderList.appendChild(li);
        }
    });

    // --- FEATURE: RENDER NOTES (Separated for Search Feature) ---
    const renderNotes = (notesToRender) => {
        if(notesToRender.length === 0) {
            container.innerHTML = '<p style="color: var(--text-muted); padding: 10px;">No notes found.</p>';
            return;
        }

        container.innerHTML = notesToRender.map(n => `
            <div class="modern-note-card">
                <h3>${n.title}</h3>
                <p style="white-space: pre-wrap;">${n.content}</p>
                
                ${n.summary ? `
                    <div class="ai-badge">
                        <strong><i class="fa-solid fa-robot"></i> AI Summary:</strong> <br> ${n.summary}
                        <br><br><strong><i class="fa-solid fa-layer-group"></i> Flashcards:</strong> 
                        <ul style="margin-left: 20px; margin-top: 8px; list-style-type: disc;">
                            ${n.flashcards.map(fc => `<li style="margin-bottom: 4px;"><b>Q:</b> ${fc.q} <br><b>A:</b> ${fc.a}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}

                <div class="note-footer">
                    <div class="note-meta">
                        <span>${n.isPublic ? '<i class="fa-solid fa-globe"></i> Public' : '<i class="fa-solid fa-lock"></i> Private'}</span>
                        <span>&bull;</span>
                        <span>${new Date(n.createdAt).toLocaleDateString()}</span>
                    </div>
                    <button class="ai-magic-btn ai-btn" data-id="${n._id}">
                        <i class="fa-solid fa-wand-magic-sparkles"></i> AI Magic
                    </button>
                </div>
            </div>
        `).join('');

        // Re-attach AI listeners after rendering
        document.querySelectorAll('.ai-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                if(btn.disabled) return;
                const noteId = btn.getAttribute('data-id');
                
                btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
                btn.disabled = true;
                btn.style.opacity = '0.7';

                try {
                    await triggerAI(noteId);
                    loadNotes(); // Reload notes from database
                } catch (err) {
                    alert('Error generating AI summary');
                    btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> AI Magic';
                    btn.disabled = false;
                    btn.style.opacity = '1';
                }
            });
        });
    };

    // --- FEATURE: LOAD ALL NOTES ---
    const loadNotes = async () => {
        const notes = await getNotes();
        
        if(notes.message && notes.message.includes('Not authorized')) {
            localStorage.removeItem('token');
            window.location.href = 'index.html';
            return;
        }

        allNotes = notes; // Save notes globally for the search function
        renderNotes(allNotes); // Display them
    };

    // --- FEATURE: REAL-TIME SEARCH LOGIC ---
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        
        // Filter notes where title OR content includes the typed words
        const filteredNotes = allNotes.filter(n => 
            n.title.toLowerCase().includes(searchTerm) || 
            n.content.toLowerCase().includes(searchTerm)
        );
        
        renderNotes(filteredNotes);
    });

    // --- FEATURE: NOTE CREATION LOGIC ---
    saveBtn.addEventListener('click', async () => {
        const title = document.getElementById('note-title').value;
        const content = document.getElementById('note-content').value;
        const isPublic = document.getElementById('note-public').checked;
        
        if(!title || !content) return alert('Title and content are required!');

        saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
        saveBtn.disabled = true;

        await createNote({ title, content, isPublic });
        
        // Clear inputs
        document.getElementById('note-title').value = '';
        document.getElementById('note-content').value = '';
        document.getElementById('note-public').checked = false;
        
        saveBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Save Note';
        saveBtn.disabled = false;
        
        loadNotes();
    });

    // --- FEATURE: LOGOUT LOGIC ---
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = 'index.html';
    });

    // Initial load
    loadNotes();
});