console.log("🟢 welcome.js đã khởi động!");

document.addEventListener('DOMContentLoaded', () => {
    const scrollContainer = document.getElementById('mainScrollContainer');
    const btnGoAuthList = document.querySelectorAll('.btn-go-auth');
    const btnBackToTop = document.getElementById('btnBackToTop');

    let currentSection = 0;
    const totalSections = 4;
    let isTransitioning = false;

    function scrollToSection(index) {
        if (isTransitioning) return;
        isTransitioning = true;
        currentSection = index;
        if (scrollContainer) scrollContainer.style.transform = `translateY(-${index * 25}%)`;
        setTimeout(() => { isTransitioning = false; }, 1200);
    }

    btnGoAuthList.forEach(btn => btn.addEventListener('click', () => scrollToSection(3)));
    if (btnBackToTop) btnBackToTop.addEventListener('click', () => scrollToSection(0));

    window.addEventListener('wheel', (e) => {
        if (isTransitioning || document.activeElement.tagName === 'INPUT') return;
        if (e.deltaY > 30 && currentSection < totalSections - 1) scrollToSection(currentSection + 1);
        else if (e.deltaY < -30 && currentSection > 0) scrollToSection(currentSection - 1);
    });

    const loginBox = document.getElementById('loginBox');
    const registerBox = document.getElementById('registerBox');
    const toRegisterLink = document.getElementById('toRegister');
    const toLoginLink = document.getElementById('toLogin');

    if (toRegisterLink) toRegisterLink.addEventListener('click', (e) => {
        e.preventDefault(); loginBox.style.display = 'none'; registerBox.style.display = 'block';
    });
    if (toLoginLink) toLoginLink.addEventListener('click', (e) => {
        e.preventDefault(); registerBox.style.display = 'none'; loginBox.style.display = 'block';
    });

    const BACKEND_URL = 'http://localhost:8080/api/auth';
    const overlay = document.getElementById('successOverlay');
    const popupTitle = document.getElementById('popupTitle');
    const popupMessage = document.getElementById('popupMessage');

    function showSuccessAndRedirect(title, message, url) {
        if (overlay && popupTitle && popupMessage) {
            popupTitle.innerText = title;
            popupMessage.innerText = message;
            overlay.classList.add('show');
            setTimeout(() => { window.location.href = url; }, 2500);
        } else {
            window.location.href = url;
        }
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value;
            const errorEl = document.getElementById('loginError');
            if (errorEl) errorEl.style.display = 'none';

            try {
                const res = await fetch(`${BACKEND_URL}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const data = await res.json();
                if (!res.ok) {
                    if (errorEl) { errorEl.innerText = data.message || 'Tài khoản hoặc mật khẩu không đúng!'; errorEl.style.display = 'block'; }
                    return;
                }
                localStorage.setItem('username', data.username || username);
                localStorage.setItem('userId', data.userId || '');
                localStorage.setItem('fullName', data.fullName || username);
                localStorage.setItem('role', data.role || 'USER');
                localStorage.setItem('gems', data.gems || 0);
                localStorage.setItem('userLevel', data.userLevel || 1);
                if (data.token) localStorage.setItem('token', data.token);

                showSuccessAndRedirect(
                    'Mở cửa thư viện thành công!',
                    `Chào mừng cậu trở lại, ${data.fullName || username}. Readopia đang mở cửa...`,
                    'home.html'
                );
            } catch (err) {
                console.error('Login request failed:', err);
                if (errorEl) { errorEl.innerText = 'Không kết nối được với Server. Cậu bật Spring Boot chưa?'; errorEl.style.display = 'block'; }
            }
        });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('regUsername').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const password = document.getElementById('regPassword').value;
            const errorEl = document.getElementById('registerError');
            if (errorEl) errorEl.style.display = 'none';

            try {
                const res = await fetch(`${BACKEND_URL}/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password })
                });
                const data = await res.json();
                if (!res.ok) {
                    if (errorEl) { errorEl.innerText = data.message || 'Đăng ký thất bại. Tài khoản đã tồn tại!'; errorEl.style.display = 'block'; }
                    return;
                }
                showSuccessAndRedirect(
                    'Tạo thẻ độc giả thành công!',
                    'Chào mừng thành viên mới! Vui lòng đăng nhập để vào thư viện...',
                    'login.html'
                );
            } catch (err) {
                console.error('Register request failed:', err);
                if (errorEl) { errorEl.innerText = 'Lỗi kết nối Server!'; errorEl.style.display = 'block'; }
            }
        });
    }
});
