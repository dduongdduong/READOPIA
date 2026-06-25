
(function() {
    function _inject() {
        if (document.getElementById('profileOverlay')) return;
        const el = document.createElement('div');
        el.innerHTML = `
        <div class="profile-overlay" id="profileOverlay">
            <div class="profile-modal" id="profileModal">
                <div class="profile-cover" id="profileCover">
                    <button class="profile-close-top" onclick="closeProfileModal()">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                    <div class="profile-avatar-wrap">
                        <img class="profile-avatar-big" id="profileAvatarBig" src="" alt="Avatar">
                    </div>
                </div>

                <div class="profile-body">
                    <div class="profile-name-row">
                        <div class="profile-display-name" id="profileDisplayName">—</div>
                        <div class="profile-username-tag" id="profileUsernameTag">@—</div>
                    </div>

                    <!-- Stats -->
                    <div class="profile-stats">
                        <div class="profile-stat">
                            <div class="profile-stat-value" id="pStatLevel">1</div>
                            <div class="profile-stat-label">Cấp độ</div>
                        </div>
                        <div class="profile-stat">
                            <div class="profile-stat-value" id="pStatGems">0</div>
                            <div class="profile-stat-label">Gems</div>
                        </div>
                        <div class="profile-stat">
                            <div class="profile-stat-value" id="pStatBooks">—</div>
                            <div class="profile-stat-label">Đã đọc</div>
                        </div>
                    </div>

                    <!-- EXP bar -->
                    <div class="profile-exp-section">
                        <div class="profile-exp-label">
                            <span>Kinh nghiệm</span>
                            <span id="pExpText">0 / 100 EXP</span>
                        </div>
                        <div class="profile-exp-bar-bg">
                            <div class="profile-exp-bar-fill" id="pExpFill" style="width:0%"></div>
                        </div>
                    </div>

                    <!-- Edit form -->
                    <div class="profile-form">
                        <div class="profile-field">
                            <label>Tên hiển thị</label>
                            <input type="text" id="pInputFullName" placeholder="Tên của bạn">
                        </div>
                        <div class="profile-field">
                            <label>Tên đăng nhập</label>
                            <input type="text" id="pInputUsername" readonly>
                        </div>
                        <div class="profile-field">
                            <label>Email</label>
                            <input type="email" id="pInputEmail" placeholder="Email của bạn">
                        </div>
                    </div>

                    <div class="profile-actions">
                        <button class="profile-btn-cancel" onclick="closeProfileModal()">Đóng</button>
                        <button class="profile-btn-save" onclick="saveProfile()">
                            <i class="fa-solid fa-floppy-disk"></i> Lưu thay đổi
                        </button>
                    </div>
                </div>
            </div>
        </div>`;
        document.body.appendChild(el.firstElementChild);

        document.getElementById('profileOverlay').addEventListener('click', e => {
            if (e.target.id === 'profileOverlay') closeProfileModal();
        });
    }

    function _makeAvatar(name, size) {
        const initials = (name||'?').trim().split(/\s+/).map(w=>w[0]).join('').substring(0,2).toUpperCase();
        const COLORS   = ['#7A5C43','#5A7A55','#4A6080','#8A5A5A','#6A5A7A','#5A6A7A','#7A6A4A'];
        const color    = COLORS[(name||'').charCodeAt(0) % COLORS.length];
        const s = size || 64;
        return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}' viewBox='0 0 ${s} ${s}'%3E%3Ccircle cx='${s/2}' cy='${s/2}' r='${s/2}' fill='${encodeURIComponent(color)}'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='central' text-anchor='middle' fill='white' font-family='Outfit,sans-serif' font-weight='600' font-size='${Math.round(s*0.38)}'%3E${encodeURIComponent(initials)}%3C/text%3E%3C/svg%3E`;
    }

    async function _loadStats(userId) {
        const API = typeof CONFIG !== 'undefined' ? CONFIG.API : 'http://localhost:8080/api';
        try {
            const tRes = await fetch(`${API}/transactions/user/${userId}?page=0&size=100`);
            if (tRes.ok) {
                const tData = await tRes.json();
                const list  = Array.isArray(tData) ? tData : (tData.content || []);
                const read  = list.filter(t => t.status === 'RETURNED').length;
                document.getElementById('pStatBooks').textContent = read;
            }
        } catch (_) {}
    }

    window.openProfileModal = function(e) {
        e?.preventDefault();
        _inject();

        const ss = key => sessionStorage.getItem(key) || localStorage.getItem(key);
        const fullName = ss('fullName') || ss('username') || 'Người dùng';
        const username = ss('username') || '';
        const level    = parseInt(ss('userLevel') || '1');
        const gems     = parseInt(ss('gems')      || '0');
        const exp      = parseInt(ss('currentExp') || '0');
        const userId   = ss('userId');
        const email    = ss('email') || '';

        document.getElementById('profileAvatarBig').src = _makeAvatar(fullName, 64);

        document.getElementById('profileDisplayName').textContent = fullName;
        document.getElementById('profileUsernameTag').textContent = `@${username}`;

        document.getElementById('pStatLevel').textContent = level;
        document.getElementById('pStatGems').textContent  = gems;
        document.getElementById('pStatBooks').textContent = '...';

        const expInLevel = exp % 100;
        document.getElementById('pExpText').textContent = `${expInLevel} / 100 EXP`;
        setTimeout(() => {
            document.getElementById('pExpFill').style.width = `${expInLevel}%`;
        }, 80);

        document.getElementById('pInputFullName').value = fullName;
        document.getElementById('pInputUsername').value = username;
        document.getElementById('pInputEmail').value    = email;

        requestAnimationFrame(() => {
            document.getElementById('profileOverlay').classList.add('open');
        });
        document.body.style.overflow = 'hidden';

        if (userId) _loadStats(userId);
    };

    window.closeProfileModal = function() {
        document.getElementById('profileOverlay')?.classList.remove('open');
        document.body.style.overflow = '';
    };

    window.saveProfile = async function() {
        const API    = typeof CONFIG !== 'undefined' ? CONFIG.API : 'http://localhost:8080/api';
        const userId = sessionStorage.getItem('userId') || localStorage.getItem('userId');
        const newName  = document.getElementById('pInputFullName').value.trim();
        const newEmail = document.getElementById('pInputEmail').value.trim();

        if (!newName) {
            if (typeof Modal !== 'undefined') Modal.alert('Thiếu thông tin', 'Tên hiển thị không được để trống.', 'warn');
            return;
        }

        try {
            const res = await fetch(`${API}/users/${userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fullName: newName, email: newEmail })
            });

            if (res.ok || res.status === 404) {
                sessionStorage.setItem('fullName', newName);
                localStorage.setItem('fullName', newName);
                if (newEmail) { sessionStorage.setItem('email', newEmail); localStorage.setItem('email', newEmail); }

                const displayEl = document.getElementById('displayUsername');
                if (displayEl) displayEl.textContent = sessionStorage.getItem('username');

                closeProfileModal();
                if (typeof Modal !== 'undefined')
                    Modal.alert('Đã lưu', 'Hồ sơ của bạn đã được cập nhật.', 'success');
            } else {
                throw new Error();
            }
        } catch (error) {
            console.error('Error saving profile:', error);
            sessionStorage.setItem('fullName', newName);
            localStorage.setItem('fullName', newName);
            closeProfileModal();
            if (typeof Modal !== 'undefined')
                Modal.alert('Đã lưu cục bộ', 'Thay đổi được lưu trên thiết bị này.', 'info');
        }
    };

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeProfileModal();
    });
})();
