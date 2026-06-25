document.addEventListener('DOMContentLoaded', () => {
    const API = CONFIG.API;

    const savedUser = localStorage.getItem('username') || sessionStorage.getItem('username');
    const userId    = localStorage.getItem('userId')   || sessionStorage.getItem('userId');
    if (!savedUser) { window.location.href = 'welcome.html'; return; }

    document.getElementById('displayUsername').textContent = savedUser;

    const userMenu       = document.getElementById('userMenu');
    const logoutDropdown = document.getElementById('logoutDropdown');
    userMenu.addEventListener('click', e => {
        e.stopPropagation();
        logoutDropdown.style.display = logoutDropdown.style.display === 'block' ? 'none' : 'block';
    });
    document.addEventListener('click', () => logoutDropdown.style.display = 'none');
    document.getElementById('btnLogout').addEventListener('click', e => {
        e.preventDefault(); localStorage.clear(); sessionStorage.clear(); window.location.href = 'welcome.html';
    });

    let currentGems = parseInt(localStorage.getItem('gems') || sessionStorage.getItem('gems') || '0');
    function refreshGemDisplay() {
        document.getElementById('gemBalance').textContent = currentGems.toLocaleString('vi-VN');
    }
    refreshGemDisplay();

    let allRewards  = [];
    let redemptions = [];

    function rewardIcon(name) {
        const n = (name || '').toLowerCase();
        if (n.includes('sách') || n.includes('book'))      return 'fa-book';
        if (n.includes('tháng') || n.includes('premium'))  return 'fa-crown';
        if (n.includes('áo') || n.includes('shirt'))        return 'fa-shirt';
        if (n.includes('túi') || n.includes('bag'))         return 'fa-bag-shopping';
        if (n.includes('voucher') || n.includes('giảm'))    return 'fa-tag';
        if (n.includes('sticker') || n.includes('nhãn'))    return 'fa-star';
        if (n.includes('mug') || n.includes('cốc'))         return 'fa-mug-hot';
        if (n.includes('note') || n.includes('sổ'))         return 'fa-notebook';
        return 'fa-gift';
    }

    function renderRewards(rewards) {
        const grid = document.getElementById('rewardsGrid');
        if (!rewards.length) {
            grid.innerHTML = '<div class="grid-empty"><i class="fa-solid fa-box-open"></i>Chưa có phần thưởng nào trong kho.</div>';
            return;
        }
        grid.innerHTML = rewards.map(r => {
            const oos    = !r.stock || r.stock <= 0;
            const canBuy = !oos && currentGems >= r.costGems;
            const lowStock = !oos && r.stock <= 5;
            const stockLabel = oos
                ? '<span class="reward-stock empty">Hết hàng</span>'
                : lowStock
                    ? `<span class="reward-stock low"><i class="fa-solid fa-fire-flame-curved"></i> Còn ${r.stock}</span>`
                    : `<span class="reward-stock">Còn ${r.stock}</span>`;

            return `
            <div class="reward-card ${oos ? 'out-of-stock' : ''}" data-id="${r.rewardId}">
                <div class="reward-icon"><i class="fa-solid ${rewardIcon(r.rewardName)}"></i></div>
                <div class="reward-name">${escHtml(r.rewardName)}</div>
                <div class="reward-meta">
                    <div class="reward-cost"><i class="fa-solid fa-gem"></i>${(r.costGems || 0).toLocaleString('vi-VN')}</div>
                    ${stockLabel}
                </div>
                <button class="btn-redeem" data-id="${r.rewardId}" data-name="${escHtml(r.rewardName)}" data-cost="${r.costGems}"
                    ${(!canBuy || oos) ? 'disabled' : ''}>
                    ${oos
                        ? '<i class="fa-solid fa-ban"></i> Hết hàng'
                        : !canBuy
                            ? '<i class="fa-solid fa-gem"></i> Không đủ Gems'
                            : '<i class="fa-solid fa-arrow-right-arrow-left"></i> Đổi ngay'}
                </button>
            </div>`;
        }).join('');

        grid.querySelectorAll('.btn-redeem:not(:disabled)').forEach(btn => {
            btn.addEventListener('click', () => {
                openConfirm(
                    parseInt(btn.getAttribute('data-id')),
                    btn.getAttribute('data-name'),
                    parseInt(btn.getAttribute('data-cost'))
                );
            });
        });
    }

    function renderHistory(list) {
        const body = document.getElementById('historyBody');
        if (!list.length) {
            body.innerHTML = '<tr><td colspan="4" class="history-empty">Bạn chưa đổi quà lần nào.</td></tr>';
            return;
        }
        body.innerHTML = list.map((item, i) => {
            const reward = allRewards.find(r => r.rewardId === item.rewardId);
            const name   = reward ? reward.rewardName : `Phần thưởng #${item.rewardId}`;
            const cost   = reward ? reward.costGems   : '—';
            const date   = item.redeemDate ? new Date(item.redeemDate).toLocaleDateString('vi-VN', {
                day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'
            }) : '—';
            return `
            <tr>
                <td>${i + 1}</td>
                <td class="td-reward"><i class="fa-solid ${rewardIcon(name)}" style="color:var(--accent);margin-right:6px"></i>${escHtml(name)}</td>
                <td class="td-cost"><i class="fa-solid fa-gem"></i> ${typeof cost === 'number' ? cost.toLocaleString('vi-VN') : cost}</td>
                <td class="td-date">${date}</td>
            </tr>`;
        }).join('');
    }

    async function loadAll() {
        try {
            const [rwRes, rdRes] = await Promise.all([
                fetch(`${API}/gamification/rewards`),
                userId ? fetch(`${API}/gamification/user-redemptions/${userId}`) : Promise.resolve(null)
            ]);

            if (rwRes.ok) allRewards = await rwRes.json();
            else allRewards = [];

            if (rdRes && rdRes.ok) redemptions = await rdRes.json();
            else redemptions = [];

            renderRewards(allRewards);
            renderHistory(redemptions);

        } catch (err) {
            document.getElementById('rewardsGrid').innerHTML =
                '<div class="grid-empty"><i class="fa-solid fa-wifi"></i>Không thể kết nối server. Vui lòng thử lại.</div>';
        }
    }

    loadAll();

    function openConfirm(rewardId, rewardName, cost) {
        const existing = document.getElementById('rdpConfirmOverlay');
        if (existing) existing.remove();

        const overlay = document.createElement('div');
        overlay.className = 'rdp-confirm-overlay';
        overlay.id = 'rdpConfirmOverlay';
        overlay.innerHTML = `
            <div class="rdp-confirm-box">
                <div class="rdp-confirm-icon"><i class="fa-solid fa-gift"></i></div>
                <div class="rdp-confirm-title">Xác nhận đổi quà</div>
                <div class="rdp-confirm-msg">Bạn có chắc muốn đổi <strong>${escHtml(rewardName)}</strong> không?</div>
                <div class="rdp-confirm-gem-cost"><i class="fa-solid fa-gem"></i> ${cost.toLocaleString('vi-VN')} Gems</div>
                <div class="rdp-confirm-actions">
                    <button class="btn-cancel" id="confirmCancel">Huỷ</button>
                    <button class="btn-confirm-ok" id="confirmOk">Xác nhận đổi</button>
                </div>
            </div>`;

        document.body.appendChild(overlay);

        document.getElementById('confirmCancel').addEventListener('click', () => overlay.remove());
        overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
        document.getElementById('confirmOk').addEventListener('click', async () => {
            const okBtn = document.getElementById('confirmOk');
            okBtn.disabled = true;
            okBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Đang xử lý...';
            await doRedeem(rewardId, rewardName, cost);
            overlay.remove();
        });
    }

    async function doRedeem(rewardId, rewardName, cost) {
        if (!userId) { showToast('Bạn chưa đăng nhập!', 'error'); return; }
        try {
            const res  = await fetch(`${API}/gamification/redeem`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: parseInt(userId), rewardId })
            });
            const data = await res.json();

            if (res.ok) {
                // Cập nhật gems local
                currentGems = Math.max(0, currentGems - cost);
                localStorage.setItem('gems', currentGems);
                sessionStorage.setItem('gems', currentGems);
                refreshGemDisplay();

                showToast(data.message || `Đổi "${rewardName}" thành công!`, 'success');
                await loadAll(); 
            } else {
                showToast(data.error || 'Đổi quà thất bại!', 'error');
            }
        } catch (err) {
            showToast('Lỗi kết nối server!', 'error');
        }
    }

    function showToast(msg, type = 'success') {
        const t = document.createElement('div');
        t.className = `rdp-reward-toast ${type}`;
        const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-xmark';
        t.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escHtml(msg)}</span>`;
        document.body.appendChild(t);
        setTimeout(() => {
            t.style.transition = 'opacity 0.3s, transform 0.3s';
            t.style.opacity    = '0';
            t.style.transform  = 'translateY(12px)';
            setTimeout(() => t.remove(), 320);
        }, 3500);
    }

    function escHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }
});
