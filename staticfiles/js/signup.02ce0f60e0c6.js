document.getElementById('signupForm').addEventListener('submit', async function(event) {
    event.preventDefault();
    const username = document.getElementById('new-username').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('new-password').value;
    const confirm_password = document.getElementById('confirm-password').value;

    try {
        const response = await fetch('/users/signup/', { // Use the absolute path
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password, confirm_password }),
        });

        const result = await response.json();
        if (response.ok) {
            showMessage(result.message || 'Sign-Up successful!', 'success');
            document.getElementById('new-username').value = '';
            document.getElementById('email').value = '';
            document.getElementById('new-password').value = '';
            document.getElementById('confirm-password').value = '';
        } else {
            showMessage(result.details || 'Sign-Up failed.', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('Sign-Up failed due to a network error.', 'error');
    }
});

// Function to display message
function showMessage(message, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = message;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
}