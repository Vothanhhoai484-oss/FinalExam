const form = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const togglePassword = document.getElementById('togglePassword');
const loginButton = document.getElementById('loginButton');
const message = document.getElementById('message');

// HIEN AN MAT KHAU
togglePassword.addEventListener('click', () => {
    const hidden = passwordInput.type === 'password';

    passwordInput.type = hidden ? 'text' : 'password';

    togglePassword.textContent = hidden ? 'Ẩn' : 'Hiện';
});

// HIEN THI THONG BAO
function showMessage(text, type) {
    message.textContent = text;
    message.className = 'message ' + type;
}

// DANG NHAP
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    message.textContent = '';

    if (!email || !password) {
        showMessage(
            'Vui lòng nhập đầy đủ email và mật khẩu',
            'error'
        );

        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = 'ĐANG XÁC THỰC...';

    try {
        const response = await fetch('/web/login', {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            credentials: 'same-origin',

            body: JSON.stringify({
                email,
                password
            })
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || 'Đăng nhập thất bại'
            );
        }

        showMessage(
            'Đăng nhập thành công!',
            'success'
        );

        window.location.href = '/dashboard';

    } catch (error) {
        showMessage(
            error.message === 'Failed to fetch'
                ? 'Không thể kết nối máy chủ'
                : error.message,
            'error'
        );

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = 'TRUY CẬP HỆ THỐNG';
    }
});