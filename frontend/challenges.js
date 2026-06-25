document.addEventListener('DOMContentLoaded', () => {
    const API = CONFIG.API;
    const savedUser = localStorage.getItem('username') || sessionStorage.getItem('username');
    const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId');
    if (!savedUser) { window.location.href = 'welcome.html'; return; }
    document.getElementById('displayUsername').textContent = savedUser;
    const gemBalance = document.getElementById('gemBalance');
    if (gemBalance) gemBalance.textContent = parseInt(localStorage.getItem('gems') || sessionStorage.getItem('gems') || '0').toLocaleString('vi-VN');

    const userMenu = document.getElementById('userMenu');
    const logoutDropdown = document.getElementById('logoutDropdown');
    userMenu.addEventListener('click', (e) => { e.stopPropagation(); logoutDropdown.style.display = logoutDropdown.style.display === 'block' ? 'none' : 'block'; });
    document.addEventListener('click', () => logoutDropdown.style.display = 'none');
    document.getElementById('btnLogout').addEventListener('click', (e) => {
        e.preventDefault(); localStorage.clear(); sessionStorage.clear(); window.location.href = 'welcome.html';
    });

    const activeGrid = document.getElementById('activeChallengesGrid');
    const newGrid = document.getElementById('newChallengesGrid');
    let allChallenges = [];
    let userChallenges = [];

    const ICONS = ['fa-book', 'fa-fire-flame-curved', 'fa-rocket', 'fa-pen-nib', 'fa-star', 'fa-trophy'];

    function renderActiveChallenges() {
        const active = userChallenges.filter(uc => uc);
        if (!active.length) {
            activeGrid.innerHTML = '<p style="color:var(--text-muted);font-size:14px">Bạn chưa tham gia thử thách nào.</p>';
            return;
        }

        activeGrid.innerHTML = active.map((uc, i) => {
            const ch = allChallenges.find(c => c.challengeId === uc.challengeId) || {};
            const target = ch.targetExp || 100;
            const progress = uc.progressExp || 0;
            const percent = Math.min(100, Math.round((progress / target) * 100));
            const done = uc.isCompleted;
            return `
            <div class="ch-card">
                <div class="ch-header">
                    <div class="ch-icon"><i class="fa-solid ${ICONS[i % ICONS.length]}"></i></div>
                    <div class="ch-info">
                        <h3 class="ch-title">${ch.title || 'Thử thách'}</h3>
                        <p class="ch-desc">${ch.description || ''}</p>
                        <div class="ch-reward"><i class="fa-solid fa-gem"></i> +${ch.rewardGems || 0} Gems</div>
                    </div>
                </div>
                <div class="ch-progress-area">
                    <div class="progress-meta"><span>Tiến độ EXP</span><span>${progress} / ${target}</span></div>
                    <div class="progress-bar"><div class="progress-fill ${done ? 'completed' : ''}" style="width:${percent}%"></div></div>
                </div>
                ${done
                    ? `<button class="btn-action btn-outline" disabled><i class="fa-solid fa-check"></i> Đã hoàn thành</button>`
                    : `<button class="btn-action btn-outline" disabled><i class="fa-solid fa-spinner"></i> Đang thực hiện (${percent}%)</button>`}
            </div>`;
        }).join('');
    }

    function renderNewChallenges() {
        const joined = userChallenges.map(uc => uc.challengeId);
        const available = allChallenges.filter(ch => !joined.includes(ch.challengeId));
        if (!available.length) {
            newGrid.innerHTML = '<p style="color:var(--text-muted);font-size:14px">Bạn đã tham gia tất cả thử thách hiện có!</p>';
            return;
        }
        newGrid.innerHTML = available.map((ch, i) => `
            <div class="ch-card">
                <div class="ch-header">
                    <div class="ch-icon"><i class="fa-solid ${ICONS[i % ICONS.length]}"></i></div>
                    <div class="ch-info">
                        <h3 class="ch-title">${ch.title}</h3>
                        <p class="ch-desc">${ch.description || ''}</p>
                        <div class="ch-reward"><i class="fa-solid fa-gem"></i> +${ch.rewardGems || 0} Gems</div>
                    </div>
                </div>
                <button class="btn-action" style="margin-top:auto" onclick="joinChallenge(${ch.challengeId}, this)">
                    Tham gia ngay
                </button>
            </div>`).join('');
    }

    window.joinChallenge = async function(challengeId, btn) {
        if (!userId) { Modal.alert('Chưa đăng nhập', 'Vui lòng đăng nhập để tham gia thử thách!', 'warn'); return; }
        try {
            const res = await fetch(`${API}/gamification/add-exp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: parseInt(userId), challengeId, exp: 0 })
            });
            if (res.ok) {
                btn.innerHTML = '<i class="fa-solid fa-check"></i> Đã tham gia';
                btn.disabled = true;
                btn.classList.add('btn-outline');
                loadData();
            }
        } catch (e) {
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Đã tham gia';
            btn.disabled = true;
        }
    };

    async function fetchAndUpdateGems() {
        if (!userId) return;
        try {
            const res = await fetch(`${API}/users/${userId}`);
            if (!res.ok) return;
            const user = await res.json();
            const gems = user.gems ?? user.Gems;
            if (gems == null) return;
            const formatted = parseInt(gems).toLocaleString('vi-VN');
            if (gemBalance) gemBalance.textContent = formatted;
            const storage = localStorage.getItem('userId') ? localStorage : sessionStorage;
            storage.setItem('gems', gems);
        } catch (e) { }
    }

    async function loadData() {
        try {
            const [chRes, ucRes] = await Promise.all([
                fetch(`${API}/gamification/challenges`),
                userId ? fetch(`${API}/gamification/user-challenges/${userId}`) : Promise.resolve({ json: () => [] })
            ]);
            allChallenges = await chRes.json();
            userChallenges = ucRes.ok ? await ucRes.json() : [];
        } catch (e) {
            console.error('Failed to load challenge data', e);
            allChallenges = [
                { challengeId:1, title:'Mọt sách tháng 5', description:'Đọc 3 cuốn sách trong tháng', targetExp:300, rewardGems:500 },
                { challengeId:2, title:'Chuỗi 7 ngày', description:'Đăng nhập 7 ngày liên tiếp', targetExp:700, rewardGems:300 }
            ];
            userChallenges = [];
        }
        renderActiveChallenges();
        renderNewChallenges();
        fetchAndUpdateGems();
    }

    loadData();
});