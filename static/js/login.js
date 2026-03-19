document.getElementById('loginForm').addEventListener('submit', async function (event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        // First API call: Login
        const loginResponse = await fetch('/users/login/', { // Replace with your API endpoint
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });

        const loginResult = await loginResponse.json();

        if (loginResponse.ok) {
            // Handle successful login
            const is_staff = loginResult.is_staff;
            localStorage.clear();
            localStorage.setItem('access_token', loginResult.access);
            localStorage.setItem('refresh_token', loginResult.refresh);
            localStorage.setItem('is_staff', loginResult.is_staff);
            if (is_staff){
                window.location.href = '/admin/dashboard';
            } else{
                window.location.href = '/user/dashboard';
            }
        } else {
            // Handle login failure
            showMessage(loginResult.message || 'Login failed.', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showMessage('An error occurred. Please try again.', 'error');
    }
});
function showMessage(message, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = message;
    messageDiv.className = `message ${type}`;
    messageDiv.style.display = 'block';
}