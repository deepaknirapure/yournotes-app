// Replace the old localhost line with this:
const API_URL = 'https://yournotes-app.onrender.com/api';

export const login = async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    return res.json(); // Returns the token and user info, or an error message
};

export const register = async (username, email, password) => {
    const res = await fetch(`${API_URL}/auth/register`, {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
    });
    return res.json();
};
// Add these below your existing login and register functions

export const getNotes = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/notes`, {
        headers: { 
            'Authorization': `Bearer ${token}` 
        }
    });
    return res.json();
};

export const createNote = async (data) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/notes`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(data)
    });
    return res.json();
};
export const getCommunityNotes = async () => {
    const res = await fetch(`${API_URL}/notes/community`);
    return res.json();
};
export const triggerAI = async (id) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/notes/${id}/ai-summary`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
};