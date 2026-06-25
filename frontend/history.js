document.addEventListener('DOMContentLoaded', () => {
    const API = CONFIG.API;
    const savedUser = localStorage.getItem('username') || sessionStorage.getItem('username');
    const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId');
    if (!savedUser) { window.location.href = 'welcome.html'; return; }
    document.getElementById('displayUsername').textContent = savedUser;

    const userMenu = document.getElementById('userMenu');
    const logoutDropdown = document.getElementById('logoutDropdown');
    userMenu.addEventListener('click', (e) => { e.stopPropagation(); logoutDropdown.style.display = logoutDropdown.style.display === 'block' ? 'none' : 'block'; });
    document.addEventListener('click', () => logoutDropdown.style.display = 'none');
    document.getElementById('btnLogout').addEventListener('click', (e) => {
        e.preventDefault(); localStorage.clear(); sessionStorage.clear(); window.location.href = 'welcome.html';
    });

    const historyList = document.getElementById('historyList');
    const historyCount = document.getElementById('historyCount');
    const emptyState = document.getElementById('emptyState');

    function formatDate(dateStr) {
        if (!dateStr) return 'N/A';
        return dateStr.substring(0, 10).split('-').reverse().join('/');
    }

    function generateStars(rating) {
        rating = rating || 0;
        return '⭐'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
    }

    function renderHistory(history) {
        const returned = history.filter(h => h.status === 'RETURNED' || h.returnDate);
        if (!returned.length) {
            historyList.style.display = 'none';
            emptyState.style.display = 'block';
            historyCount.textContent = 'Danh sách trống';
            return;
        }
        historyList.style.display = '';
        emptyState.style.display = 'none';
        historyCount.textContent = `Bạn đã đọc ${returned.length} tác phẩm`;

        historyList.innerHTML = returned.map(item => `
            <div class="history-item">
                <img src="https://i.pinimg.com/736x/73/f5/8e/73f58e69815da7cbcb87fe122d37c695.jpg" class="hi-cover">
                <div class="hi-details">
                    <h3 class="hi-title">${item.bookTitle || 'Sách #' + item.transactionId}</h3>
                    <p class="hi-author">Mượn: ${formatDate(item.borrowDate)}</p>
                    <div class="hi-rating">${generateStars(0)}</div>
                </div>
                <div class="hi-action">
                    <div class="hi-date">
                        Trả ngày<span>${formatDate(item.returnDate)}</span>
                        ${item.status === 'OVERDUE' ? '<span style="color:#e57373;font-size:12px">⚠️ Trả trễ</span>' : ''}
                    </div>
                    <button class="btn-outline" onclick="readAgain(${item.transactionId})">Mượn lại</button>
                </div>
            </div>`).join('');
    }

    async function loadStats() {
        if (!userId) {
            document.getElementById('statBooksRead').textContent = '0';
            document.getElementById('statPages').textContent     = '0';
            document.getElementById('statStreak').textContent    = '0';
            return;
        }
        try {
            const res  = await fetch(`${API}/transactions/user/${userId}?page=0&size=200`);
            const data = await res.json();
            const all  = Array.isArray(data) ? data : (data.content || []);

            const returned = all.filter(t => t.status === 'RETURNED' || t.returnDate);
            const booksRead = returned.length;

            const estimatedPages = booksRead * 280;

            const recentDays = new Set(
                all
                    .filter(t => t.borrowDate)
                    .map(t => t.borrowDate.substring(0, 10))
                    .filter(d => {
                        const diff = (new Date() - new Date(d)) / (1000*60*60*24);
                        return diff <= 30;
                    })
            );

            document.getElementById('statBooksRead').textContent =
                booksRead.toLocaleString('vi-VN');
            document.getElementById('statPages').textContent =
                estimatedPages.toLocaleString('vi-VN');
            document.getElementById('statStreak').textContent =
                recentDays.size;
        } catch (error) {
            console.error('Failed to load user stats:', error);
            document.getElementById('statBooksRead').textContent = '0';
            document.getElementById('statPages').textContent     = '0';
            document.getElementById('statStreak').textContent    = '0';
        }
    }

    loadStats();

    window.readAgain = function(transactionId) {
        Modal.alert('Mượn lại sách', 'Vui lòng tìm sách tương ứng trên trang chủ.', 'info');
    };

    let currentPage = 0;
    const PAGE_SIZE = 8;
    const paginationBar = document.getElementById('historyPagination');

    function renderPagination(totalPages, page) {
        if (totalPages <= 1) { paginationBar.style.display = 'none'; return; }
        paginationBar.style.display = 'flex';
        paginationBar.innerHTML = `
            <button class="page-btn" ${page===0?'disabled':''} onclick="goPage(${page-1})">‹</button>
            ${Array.from({length: totalPages}, (_,i) =>
                `<button class="page-btn ${i===page?'active':''}" onclick="goPage(${i})">${i+1}</button>`
            ).join('')}
            <button class="page-btn" ${page===totalPages-1?'disabled':''} onclick="goPage(${page+1})">›</button>`;
    }

    window.goPage = function(p) { loadHistory(p); };

    async function loadHistory(page = 0) {
        currentPage = page;
        if (!userId) {
            renderHistory([
                { transactionId:201, bookTitle:'Tội ác và Hình phạt', borrowDate:'2026-04-01', returnDate:'2026-04-15', status:'RETURNED' },
                { transactionId:202, bookTitle:'Suy tưởng', borrowDate:'2026-03-01', returnDate:'2026-03-14', status:'RETURNED' }
            ]); return;
        }
        try {
            const res = await fetch(`${API}/transactions/user/${userId}?page=${page}&size=${PAGE_SIZE}`);
            const data = await res.json();
            const list = Array.isArray(data) ? data : (data.content || data);
            renderHistory(list);
            if (data.totalPages) renderPagination(data.totalPages, page);
        } catch (error) {
            console.error('Failed to load history:', error);
            renderHistory([
                { transactionId:201, bookTitle:'Tội ác và Hình phạt', borrowDate:'2026-04-01', returnDate:'2026-04-15', status:'RETURNED' }
            ]);
        }
    }

    loadHistory();
});
