document.addEventListener('DOMContentLoaded', () => {
    const API = CONFIG.API;
    const savedUser = localStorage.getItem('username') || sessionStorage.getItem('username');
    const myUserId = parseInt(localStorage.getItem('userId') || sessionStorage.getItem('userId') || '0');
    if (!savedUser) { globalThis.location.href = 'welcome.html'; return; }
    document.getElementById('displayUsername').textContent = savedUser;

    const userMenu = document.getElementById('userMenu');
    const logoutDropdown = document.getElementById('logoutDropdown');
    userMenu.addEventListener('click', (e) => { e.stopPropagation(); logoutDropdown.style.display = logoutDropdown.style.display === 'block' ? 'none' : 'block'; });
    document.addEventListener('click', () => logoutDropdown.style.display = 'none');
    document.getElementById('btnLogout').addEventListener('click', (e) => {
        e.preventDefault(); localStorage.clear(); sessionStorage.clear(); globalThis.location.href = 'welcome.html';
    });

    const podiumGrid = document.getElementById('podiumGrid');
    const leaderboardList = document.getElementById('leaderboardList');
    const leaderboardCount = document.getElementById('leaderboardCount');

    const COLORS = ['#7A5C43','#5A7A55','#4A6080','#8A5A5A','#6A5A7A','#5A6A7A','#7A6A4A'];
    function makeAvatarSrc(name, size) {
        
        const initials = (name||'?').trim().split(/\s+/).map(w=>w[0]).join('').substring(0,2).toUpperCase();
        const color = COLORS[(name||'').charCodeAt(0) % COLORS.length];
        const s = size || 80;
        return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}' viewBox='0 0 ${s} ${s}'%3E%3Ccircle cx='${s/2}' cy='${s/2}' r='${s/2}' fill='${encodeURIComponent(color)}'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='central' text-anchor='middle' fill='white' font-family='Outfit,sans-serif' font-weight='600' font-size='${Math.round(s*0.38)}'%3E${encodeURIComponent(initials)}%3C/text%3E%3C/svg%3E`;
    }

    function safeAvatar(user, size) {
        const url = user.avatarUrl || '';
        if (url.startsWith('http')) return url;
        if (url && url.startsWith('/')) return `${API.replace(/\/api$/, '')}${url}`;
        if (url) return `${API.replace(/\/api$/, '')}/${url}`;
        const name = encodeURIComponent(user.fullName || user.username || '?');
        const s = size || 80;
        return `https://api.dicebear.com/7.x/initials/svg?seed=${name}&size=${s}&backgroundColor=7A5C43,5A7A55,4A6080,8A5A5A,6A5A7A&backgroundType=gradientLinear&fontFamily=Arial&fontWeight=600`;
    }

    const TITLES = ['Mọt sách chính hiệu', 'Người mơ mộng', 'Triết gia tập sự', 'Học giả', 'Người kể chuyện', 'Thợ săn sách'];

    function renderHallOfFame(readers) {
        const sorted = [...readers].sort((a, b) => (b.totalEarnedExp || b.currentExp || 0) - (a.totalEarnedExp || a.currentExp || 0));

        const top3 = sorted.slice(0, 3);
        const rest = sorted.slice(3);

        const podiumOrder = [top3[1], top3[0], top3[2]];
        const rankMapping = [2, 1, 3];

        podiumGrid.innerHTML = podiumOrder.map((user, index) => {
            if (!user) return '';
            const rank = rankMapping[index];
            const rankScore = user.totalEarnedExp || user.currentExp || 0;
            const gemCount = user.gems || 0; 
            const avatar = safeAvatar(user, 80);
            const title = TITLES[sorted.indexOf(user) % TITLES.length];
            return `
            <div class="podium-card rank-${rank}">
                <div class="avatar-wrapper">
                    <img src="${avatar}" alt="${user.fullName || user.username}" class="avatar" onerror="this.onerror=null;this.src='https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.fullName||user.username||'?')}&size=80&backgroundColor=7A5C43,5A7A55,4A6080&backgroundType=gradientLinear&fontFamily=Arial&fontWeight=600'">
                    <div class="rank-badge">${rank}</div>
                </div>
                <h3 class="user-name">${user.fullName || user.username}</h3>
                <p class="user-title">${title}</p>
                <div class="user-stats"><i class="fa-solid fa-star"></i> ${rankScore.toLocaleString()} EXP &nbsp; <i class="fa-solid fa-gem"></i> ${gemCount.toLocaleString()}</div>
                <div class="action-group">
                    ${user.userId !== myUserId
                        ? `<button class="btn-follow" id="follow-${user.userId}" onclick="toggleFollow(${user.userId}, this)">Theo dõi</button>
                           <button class="btn-message" onclick="window.location.href='chat.html?userId=${user.userId}&name=${encodeURIComponent(user.fullName||user.username||'')}'" title="Nhắn tin"><i class="fa-regular fa-comment-dots"></i></button>`
                        : `<span style="font-size:12px;color:var(--text-muted)">(Bạn)</span>`}
                </div>
            </div>`;
        }).join('');

        leaderboardCount.textContent = `Hiển thị thứ hạng từ 4 đến ${sorted.length}`;
        leaderboardList.innerHTML = rest.map((user, index) => {
            const rank = index + 4;
            // FIX #12 + #13
            const rankScore = user.totalEarnedExp || user.currentExp || 0;
            const gemCount = user.gems || 0;
            const avatar = safeAvatar(user, 48);
            const title = TITLES[index % TITLES.length];
            return `
            <div class="list-card">
                <div class="list-rank">${rank}</div>
                <img src="${avatar}" alt="${user.username}" class="list-avatar" onerror="this.onerror=null;this.src='https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.fullName||user.username||'?')}&size=48&backgroundColor=7A5C43,5A7A55,4A6080&backgroundType=gradientLinear&fontFamily=Arial&fontWeight=600'">
                <div class="list-info">
                    <h3 class="user-name">${user.fullName || user.username}</h3>
                    <p class="user-title">${title}</p>
                </div>
                <div class="list-stats"><i class="fa-solid fa-star"></i> ${rankScore.toLocaleString()} &nbsp; <i class="fa-solid fa-gem"></i> ${gemCount.toLocaleString()}</div>
                <div class="action-group" style="width:auto;gap:8px">
                    ${user.userId !== myUserId
                        ? `<button class="btn-follow" id="follow-${user.userId}" onclick="toggleFollow(${user.userId}, this)">Theo dõi</button>
                           <button class="btn-message" onclick="window.location.href='chat.html?userId=${user.userId}&name=${encodeURIComponent(user.fullName||user.username||'')}'"><i class="fa-regular fa-comment-dots"></i></button>`
                        : `<span style="font-size:12px;color:var(--text-muted)">(Bạn)</span>`}
                </div>
            </div>`;
        }).join('');
        if (myUserId) loadFollowStatuses(sorted);
    }

    async function loadFollowStatuses(users) {
        try {
            const res = await fetch(`${API}/follows/following/${myUserId}`);
            if (!res.ok) return;
            const following = await res.json();
            const followingIds = new Set(following.map(f => f.followeeId));
            users.forEach(user => {
                if (user.userId === myUserId) return;
                const btn = document.getElementById(`follow-${user.userId}`);
                if (btn && followingIds.has(user.userId)) {
                    btn.classList.add('following');
                    btn.textContent = 'Đang theo dõi';
                }
            });
        } catch (e) {
            console.warn('Không thể load trạng thái follow:', e);
        }
    }

    window.toggleFollow = async function(targetUserId, btn) {
        const isFollowing = btn.classList.contains('following');
        if (!myUserId) { Modal.alert('Chưa đăng nhập', 'Vui lòng đăng nhập để theo dõi người dùng!', 'warn'); return; }
        if (!isFollowing) {
            try {
                const res = await fetch(`${API}/follows/add`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ followerId: myUserId, followeeId: targetUserId })
                });
                if (res.ok) { btn.classList.add('following'); btn.textContent = 'Đang theo dõi'; }
            } catch (e) { btn.classList.add('following'); btn.textContent = 'Đang theo dõi'; }
        } else {
            try {
                const res = await fetch(`${API}/follows/remove?followerId=${myUserId}&followeeId=${targetUserId}`, {
                    method: 'DELETE'
                });
                if (res.ok) { btn.classList.remove('following'); btn.textContent = 'Theo dõi'; }
                else { Modal.alert('Lỗi', 'Không thể bỏ theo dõi. Thử lại sau.', 'error'); }
            } catch (e) {
                btn.classList.remove('following');
                btn.textContent = 'Theo dõi';
            }
        }
    };

    async function loadLeaderboard() {
        try {
            const res = await fetch(`${API}/users`);
            if (!res.ok) throw new Error('Failed to fetch users');
            const users = await res.json();
            if (users.length < 3) throw new Error('Ít người');
            renderHallOfFame(users);
        } catch (error) {
            console.warn('Failed to load leaderboard:', error);
            renderHallOfFame([
                { userId:1, username:'duongduong', fullName:'Trần Lê Nhật Dương', currentExp:1040, gems:150 },
                { userId:2, username:'mycute', fullName:'Nguyễn Thị Trà My', currentExp:250, gems:120 },
                { userId:3, username:'tranvanc', fullName:'Trần Văn Cường', currentExp:800, gems:300 },
                { userId:4, username:'phamthid', fullName:'Phạm Thị Diễm', currentExp:120, gems:75 },
                { userId:5, username:'hoangvane', fullName:'Hoàng Văn Em', currentExp:0, gems:50 },
                { userId:6, username:'quanghuy_99', fullName:'Vũ Quang Huy', currentExp:180, gems:90 }
            ]);
        }
    }

    loadLeaderboard();
});