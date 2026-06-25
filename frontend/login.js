document.addEventListener('DOMContentLoaded', () => {
    const loginBox = document.getElementById('loginBox');
    const registerBox = document.getElementById('registerBox');
    const toRegisterBtn = document.getElementById('toRegister');
    const toLoginBtn = document.getElementById('toLogin');

    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginError = document.getElementById('loginError');
    const registerStatus = document.getElementById('registerStatus');

    if (toRegisterBtn) {
        toRegisterBtn.addEventListener('click', (e) => {
            e.preventDefault();
            loginBox.classList.add('hidden');
            registerBox.classList.remove('hidden');
        });
    }

    if (toLoginBtn) {
        toLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            registerBox.classList.add('hidden');
            loginBox.classList.remove('hidden');
        });
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const usernameVal = document.getElementById('loginUsername').value.trim();
        const passwordVal = document.getElementById('loginPassword').value;
        const submitBtn = loginForm.querySelector('.btn-submit');

        hideMessage(loginError);

        if (!usernameVal || !passwordVal) {
            showMessage(loginError, 'Vui lòng điền đầy đủ thông tin!', 'error');
            return;
        }

        setLoading(submitBtn, true, 'Đang mở cửa thư viện...');

        if (window.api && typeof window.api.sendLogin === 'function') {
            window.api.sendLogin({ username: usernameVal, password: passwordVal });
        } else {
            try {
                const response = await fetch('http://localhost:8080/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json; charset=utf-8' },
                    body: JSON.stringify({ username: usernameVal, password: passwordVal })
                });

                const contentType = response.headers.get("content-type");
                if (!contentType || !contentType.includes("application/json")) {
                    throw new TypeError("Server không trả về JSON hợp lệ!");
                }

                const result = await response.json();

                if (response.ok) {
                    sessionStorage.setItem('username', result.username || usernameVal);
                    sessionStorage.setItem('currentUser', usernameVal);
                    if (result.userId) sessionStorage.setItem('userId', result.userId);
                    if (result.fullName) sessionStorage.setItem('fullName', result.fullName);
                    if (result.role) sessionStorage.setItem('role', result.role);
                    if (result.gems !== undefined) sessionStorage.setItem('gems', result.gems);
                    if (result.userLevel) sessionStorage.setItem('userLevel', result.userLevel);
                    
                    submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Đang vào thư viện...';
                    showMessage(loginError, 'Đăng nhập thành công! Đang chuyển trang...', 'success');
                    
                    setTimeout(() => {
                        window.location.href = 'home.html';
                    }, 1200);
                } else {
                    showMessage(loginError, result.message || 'Tài khoản hoặc mật khẩu không chính xác.', 'error');
                    setLoading(submitBtn, false, 'Bắt đầu đọc sách thoi');
                }
            } catch (error) {
                console.error('Lỗi kết nối:', error);
                showMessage(loginError, 'Không thể kết nối đến server Java Backend (Port 8080). Bạn đã bật server chưa?', 'error');
                setLoading(submitBtn, false, 'Bắt đầu đọc sách thoi');
            }
        }
    });

    if (window.api && typeof window.api.onLoginResponse === 'function') {
        window.api.onLoginResponse((response) => {
            const submitBtn = loginForm.querySelector('.btn-submit');
            if (response.success) {
                sessionStorage.setItem('username', document.getElementById('loginUsername').value.trim());
                sessionStorage.setItem('currentUser', document.getElementById('loginUsername').value.trim());
                if (response.userId) sessionStorage.setItem('userId', response.userId);
                if (response.fullName) sessionStorage.setItem('fullName', response.fullName);
                if (response.role) sessionStorage.setItem('role', response.role);
                if (response.gems !== undefined) sessionStorage.setItem('gems', response.gems);
                if (response.userLevel) sessionStorage.setItem('userLevel', response.userLevel);
                submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Đang vào thư viện...';
                setTimeout(() => { window.location.href = 'home.html'; }, 1200);
            } else {
                showMessage(loginError, response.message || 'Tài khoản hoặc mật khẩu không chính xác!', 'error');
                setLoading(submitBtn, false, 'Bắt đầu đọc sách thoi');
            }
        });
    }

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const regUsernameVal = document.getElementById('regUsername').value.trim();
        const regEmailVal = document.getElementById('regEmail').value.trim();
        const regPasswordVal = document.getElementById('regPassword').value;
        const submitBtn = registerForm.querySelector('.btn-submit');

        hideMessage(registerStatus);

        if (regPasswordVal.length < 6) {
            showMessage(registerStatus, 'Mật khẩu phải chứa ít nhất 6 ký tự!', 'error');
            return;
        }

        setLoading(submitBtn, true, 'Đang tạo thẻ...');

        if (window.api) {
            window.api.sendRegister({ username: regUsernameVal, email: regEmailVal, password: regPasswordVal });
        } else {
            try {
                const response = await fetch('http://localhost:8080/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json; charset=utf-8' },
                    body: JSON.stringify({ 
                        username: regUsernameVal, 
                        email: regEmailVal, 
                        password: regPasswordVal 
                    })
                });

                const result = await response.json();

                if (response.ok) {
                    showMessage(registerStatus, '🎉 Đăng ký thành công! Đang quay lại trang đăng nhập...', 'success');
                    registerForm.reset();
                    
                    setTimeout(() => {
                        registerBox.classList.add('hidden');
                        loginBox.classList.remove('hidden');
                        setLoading(submitBtn, false, 'Đăng ký thẻ mới');
                        hideMessage(registerStatus);
                    }, 2000);
                } else {
                    showMessage(registerStatus, result.message || 'Đăng ký thất bại. Tên tài khoản hoặc email có thể đã tồn tại.', 'error');
                    setLoading(submitBtn, false, 'Đăng ký thẻ mới');
                }
            } catch (error) {
                console.error('Lỗi kết nối:', error);
                showMessage(registerStatus, 'Không thể kết nối đến máy chủ Java Backend.', 'error');
                setLoading(submitBtn, false, 'Đăng ký thẻ mới');
            }
        }
    });

    if (window.api) {
        window.api.onRegisterResponse((response) => {
            const submitBtn = registerForm.querySelector('.btn-submit');
            if (response.success) {
                showMessage(registerStatus, response.message || 'Tạo thẻ thư viện thành công! Đang quay lại đăng nhập...', 'success');
                setTimeout(() => {
                    registerForm.reset();
                    registerBox.classList.add('hidden');
                    loginBox.classList.remove('hidden');
                    setLoading(submitBtn, false, 'Đăng ký thẻ mới');
                }, 2000);
            } else {
                showMessage(registerStatus, response.message || 'Tên đăng nhập hoặc Email đã tồn tại!', 'error');
                setLoading(submitBtn, false, 'Đăng ký thẻ mới');
            }
        });
    }

    function showMessage(element, text, type) {
        if (!element) return;
        element.textContent = text;
        element.className = `status-message ${type} show`;
    }

    function hideMessage(element) {
        if (!element) return;
        element.textContent = '';
        element.className = 'status-message';
    }

    function setLoading(button, isLoading, text) {
        if (!button) return;
        if (isLoading) {
            button.disabled = true;
            button.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> ${text}`;
            button.style.opacity = '0.8';
        } else {
            button.disabled = false;
            button.innerHTML = text;
            button.style.opacity = '1';
        }
    }
});