document.addEventListener('DOMContentLoaded', () => {
    const API = CONFIG.API;
    const savedUser = localStorage.getItem('username') || sessionStorage.getItem('username');
    const userId    = localStorage.getItem('userId')   || sessionStorage.getItem('userId');
    if (!savedUser) { window.location.href = 'welcome.html'; return; }
    document.getElementById('displayUsername').textContent = savedUser;

    const userMenu       = document.getElementById('userMenu');
    const logoutDropdown = document.getElementById('logoutDropdown');
    userMenu.addEventListener('click', e => { e.stopPropagation(); logoutDropdown.style.display = logoutDropdown.style.display === 'block' ? 'none' : 'block'; });
    document.addEventListener('click', () => logoutDropdown.style.display = 'none');
    document.getElementById('btnLogout').addEventListener('click', e => {
        e.preventDefault(); localStorage.clear(); sessionStorage.clear(); window.location.href = 'welcome.html';
    });

    let borrowedBooks = [];
    let currentFilter = 'all';
    const backpackGrid = document.getElementById('backpackGrid');
    const backpackCount = document.getElementById('backpackCount');
    const emptyState    = document.getElementById('emptyState');

    function formatDate(d) {
        if (!d) return 'N/A';
        return d.substring(0,10).split('-').reverse().join('/');
    }

    function daysUntil(dateStr) {
        if (!dateStr) return null;
        const diff = new Date(dateStr) - new Date();
        return Math.ceil(diff / (1000*60*60*24));
    }

    function countdownBadge(days) {
        if (days === null) return '';
        if (days < 0)  return `<span class="bp-countdown danger"><i class="fa-solid fa-triangle-exclamation"></i> Quá hạn ${Math.abs(days)} ngày</span>`;
        if (days <= 3) return `<span class="bp-countdown warn"><i class="fa-regular fa-clock"></i> Còn ${days} ngày</span>`;
        return `<span class="bp-countdown ok"><i class="fa-regular fa-calendar-check"></i> Còn ${days} ngày</span>`;
    }

    function getCoverUrl(book) {
        if (typeof getBookCover === 'function') return getBookCover(book.bookTitle, null);
        return 'https://i.pinimg.com/736x/73/f5/8e/73f58e69815da7cbcb87fe122d37c695.jpg';
    }

    function updateSummary(list) {
        const now = new Date();
        const in3days = new Date(now.getTime() + 3*24*60*60*1000);
        const overdue = list.filter(b => b.dueDate && new Date(b.dueDate) < now).length;
        const soon    = list.filter(b => {
            if (!b.dueDate) return false;
            const d = new Date(b.dueDate);
            return d >= now && d <= in3days;
        }).length;
        document.getElementById('countBorrowed').textContent = list.length;
        document.getElementById('countSoon').textContent     = soon;
        document.getElementById('countOverdue').textContent  = overdue;
    }

    window.filterBooks = function(filter, btn) {
        currentFilter = filter;
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn?.classList.add('active');
        renderBackpack();
    };

    function renderBackpack() {
        let active = borrowedBooks.filter(b => b.status === 'BORROWED' || b.status === 'OVERDUE');
        const now  = new Date();
        const in3days = new Date(now.getTime() + 3*24*60*60*1000);

        if (currentFilter === 'overdue')
            active = active.filter(b => b.dueDate && new Date(b.dueDate) < now);
        else if (currentFilter === 'soon')
            active = active.filter(b => b.dueDate && new Date(b.dueDate) >= now && new Date(b.dueDate) <= in3days);

        if (!active.length) {
            backpackGrid.style.display = 'none';
            emptyState.style.display = 'block';
            backpackCount.textContent = currentFilter === 'all'
                ? 'Balo đang trống — hãy mượn thêm sách!'
                : 'Không có sách nào trong mục này.';
            return;
        }

        backpackGrid.style.display = '';
        emptyState.style.display   = 'none';
        backpackCount.textContent  = `Bạn đang mượn ${active.length} tác phẩm`;

        backpackGrid.innerHTML = active.map(book => {
            const days    = daysUntil(book.dueDate);
            const overdue = days !== null && days < 0;
            const cover   = getCoverUrl(book);
            return `
            <div class="bp-card ${overdue ? 'overdue' : ''}" id="book-${book.transactionId}">
                <div class="bp-header">
                    <img src="${cover}" alt="Cover" class="bp-cover"
                        onerror="this.src='https://i.pinimg.com/736x/73/f5/8e/73f58e69815da7cbcb87fe122d37c695.jpg'">
                    <div class="bp-info">
                        <span class="bp-tag ${overdue ? 'overdue-tag' : ''}">
                            ${overdue ? '⚠ Quá hạn' : 'Đang mượn'}
                        </span>
                        <h3 class="bp-title">${book.bookTitle || 'Sách #' + book.transactionId}</h3>
                        <span class="bp-author">Mượn ngày ${formatDate(book.borrowDate)}</span>
                        ${countdownBadge(days)}
                    </div>
                </div>

                <div class="bp-dates">
                    <div class="bp-date-item">
                        <div class="bp-date-label">Ngày mượn</div>
                        <div class="bp-date-value">${formatDate(book.borrowDate)}</div>
                    </div>
                    <div class="bp-date-item">
                        <div class="bp-date-label">Hạn trả</div>
                        <div class="bp-date-value ${overdue ? 'danger' : ''}">
                            <i class="fa-regular fa-calendar"></i> ${formatDate(book.dueDate)}
                        </div>
                    </div>
                </div>

                <div class="bp-actions">
                    <button class="btn-renew" onclick="renewBook(${book.transactionId})">
                        <i class="fa-solid fa-rotate-right"></i> Gia hạn
                    </button>
                    <button class="btn-return" onclick="returnBook(${book.transactionId})">
                        <i class="fa-solid fa-check"></i> Trả sách
                    </button>
                </div>
            </div>`;
        }).join('');
    }

    window.returnBook = async function(transactionId) {
        const ok = await Modal.confirm('Trả sách', 'Bạn có chắc muốn trả cuốn sách này không?',
            { confirmText: 'Trả sách', cancelText: 'Huỷ' });
        if (!ok) return;
        try {
            const res  = await fetch(`${API}/transactions/return/${transactionId}`, { method:'POST' });
            const data = await res.json();
            if (res.ok) {
                await Modal.alert('Trả sách thành công',
                    data.fineGems > 0 ? `Bị phạt ${data.fineGems} Gems do trả trễ.` : 'Cảm ơn bạn đã trả sách đúng hạn!',
                    data.fineGems > 0 ? 'warn' : 'success');

                // FIX #13: Sync lại Gems thực từ server vào localStorage sau khi trừ phạt
                if (userId) {
                    try {
                        const userRes = await fetch(`${API}/users/${userId}`);
                        if (userRes.ok) {
                            const user = await userRes.json();
                            const newGems = user.gems ?? user.Gems;
                            if (newGems != null) {
                                const storage = localStorage.getItem('userId') ? localStorage : sessionStorage;
                                storage.setItem('gems', newGems);
                                const gemEls = document.querySelectorAll('.gem-balance, #gemBalance, [data-gem-display]');
                                gemEls.forEach(el => el.textContent = parseInt(newGems).toLocaleString('vi-VN'));
                            }
                        }
                    } catch (_) { }
                }

                loadBackpack();
            } else {
                await Modal.alert('Không thể trả sách', data.error || 'Vui lòng thử lại sau.', 'error');
            }
        } catch (_) { await Modal.alert('Lỗi kết nối', 'Không thể kết nối đến Server.', 'error'); }
    };

    window.renewBook = async function(transactionId) {
        const ok = await Modal.confirm('Gia hạn sách', 'Gia hạn thêm 7 ngày?',
            { confirmText: 'Gia hạn', cancelText: 'Huỷ' });
        if (!ok) return;
        try {
            const res  = await fetch(`${API}/transactions/renew/${transactionId}`, { method:'POST' });
            const data = await res.json();
            if (res.ok) {
                await Modal.alert('Gia hạn thành công', `Hạn trả mới: ${formatDate(data.dueDate)}`, 'success');
                loadBackpack();
            } else {
                await Modal.alert('Không thể gia hạn', data.error || 'Vui lòng thử lại sau.', 'error');
            }
        } catch (_) { await Modal.alert('Lỗi kết nối', 'Không thể kết nối đến Server.', 'error'); }
    };

    async function loadBackpack() {
        if (!userId) {
            borrowedBooks = [
                { transactionId:1, bookTitle:'Effective Java', borrowDate:'2026-05-01', dueDate:'2026-06-02', status:'BORROWED' },
                { transactionId:2, bookTitle:'Clean Code',     borrowDate:'2026-05-10', dueDate:'2026-06-14', status:'BORROWED' },
            ];
            updateSummary(borrowedBooks); renderBackpack(); return;
        }
        try {
            const res  = await fetch(`${API}/transactions/user/${userId}?page=0&size=50`);
            const data = await res.json();
            borrowedBooks = Array.isArray(data) ? data : (data.content || data);
            updateSummary(borrowedBooks.filter(b => b.status==='BORROWED'||b.status==='OVERDUE'));
            renderBackpack();
        } catch (_) {
            borrowedBooks = [
                { transactionId:1, bookTitle:'Effective Java', borrowDate:'2026-05-01', dueDate:'2026-06-02', status:'BORROWED' },
            ];
            updateSummary(borrowedBooks); renderBackpack();
        }
    }

    loadBackpack();
});
