import { login, register } from '../../api/api.js';

let isLoginMode = true;
const toggleBtn = document.getElementById('toggle-auth');
const usernameInput = document.getElementById('username');
const authBtn = document.getElementById('auth-btn');
const authTitle = document.getElementById('auth-title');
const form = document.getElementById('auth-form');
const errorMsg = document.getElementById('error-msg');

// Toggle between Login and Signup modes
if(toggleBtn) {
    toggleBtn.addEventListener('click', () => {
        isLoginMode = !isLoginMode;
        usernameInput.style.display = isLoginMode ? 'none' : 'block';
        usernameInput.required = !isLoginMode;
        authBtn.innerText = isLoginMode ? 'Login' : 'Sign Up';
        authTitle.innerText = isLoginMode ? 'Welcome to Notes App' : 'Create an Account';
        toggleBtn.innerText = isLoginMode ? 'Need an account? Sign up' : 'Already have an account? Login';
        errorMsg.innerText = ''; // Clear errors on toggle
    });

    // Handle form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault(); // Prevent page reload
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const username = usernameInput.value;
        
        authBtn.innerText = 'Processing...';
        authBtn.disabled = true;

        try {
            // Call the correct API function based on the mode
            const data = isLoginMode 
                ? await login(email, password) 
                : await register(username, email, password);

            // If the backend sends back a token, success!
            if(data.token) {
                // Save the token to local storage so we can use it for protected routes later
                localStorage.setItem('token', data.token);
                // Redirect to the dashboard
                window.location.href = 'dashboard.html';
            } else {
                // Display the error message from the backend
                errorMsg.innerText = data.message || 'Authentication failed';
            }
        } catch (err) {
            errorMsg.innerText = 'Server error. Please check if backend is running.';
        } finally {
            authBtn.innerText = isLoginMode ? 'Login' : 'Sign Up';
            authBtn.disabled = false;
        }
    });
}