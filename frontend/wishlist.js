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

    let wishlist = [];
    let booksMap = {};
    const wishlistGrid = document.getElementById('wishlistGrid');
    const wishlistCount = document.getElementById('wishlistCount');
    const emptyState = document.getElementById('emptyState');

    const FALLBACK_BOOKS = [
        { bookId:301, title:'Sapiens: Lược sử loài người', author:'Yuval Noah Harari', category:'KHOA HỌC', cover:'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=400' },
        { bookId:302, title:'Nghệ thuật tinh tế của việc đếch quan tâm', author:'Mark Manson', category:'KỸ NĂNG', cover:'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=400' }
    ];

    function renderWishlist(books) {
        if (!books.length) {
            wishlistGrid.style.display = 'none';
            emptyState.style.display = 'block';
            wishlistCount.textContent = 'Bộ sưu tập trống';
            return;
        }
        wishlistGrid.style.display = '';
        emptyState.style.display = 'none';
        wishlistCount.textContent = `Bạn đang lưu giữ ${books.length} tác phẩm`;

        wishlistGrid.innerHTML = books.map(book => `
            <div class="wl-card" id="fav-${book.bookId}">
                <div class="wl-image-wrapper">
                    <img src="${book.coverImageUrl || book.cover || 'https://i.pinimg.com/736x/73/f5/8e/73f58e69815da7cbcb87fe122d37c695.jpg'}" alt="${book.title}" class="wl-cover">
                    <button class="btn-heart" onclick="removeFavorite(${book.bookId})" title="Bỏ yêu thích">
                        <i class="fa-solid fa-heart"></i>
                    </button>
                </div>
                <div class="wl-info">
                    <span class="wl-tag">${book.category || book.categoryName || 'Chung'}</span>
                    <h3 class="wl-title">${book.title}</h3>
                    <p class="wl-author">${book.author || ''}</p>
                    <button class="btn-borrow" onclick="borrowFromWishlist(${book.bookId})">
                        <i class="fa-solid fa-plus"></i> Thêm vào Balo
                    </button>
                </div>
            </div>`).join('');
    }

    window.removeFavorite = async function(bookId) {
        if (!userId) {
            const card = document.getElementById(`fav-${bookId}`);
            if (card) { card.style.opacity = '0'; setTimeout(() => card.remove(), 300); }
            return;
        }
        try {
            const res = await fetch(`${API}/wishlists/remove?userId=${userId}&bookId=${bookId}`, { method: 'DELETE' });
            if (res.ok) {
                const card = document.getElementById(`fav-${bookId}`);
                if (card) { card.style.transform = 'scale(0.9)'; card.style.opacity = '0'; setTimeout(() => { card.remove(); loadWishlist(); }, 300); }
            } else { Modal.alert('Không thể xóa', 'Vui lòng thử lại sau.', 'error'); }
        } catch (e) {
            const card = document.getElementById(`fav-${bookId}`);
            if (card) { card.style.opacity = '0'; setTimeout(() => card.remove(), 300); }
        }
    };

    window.borrowFromWishlist = async function(bookId) {
        if (!userId) { Modal.alert('Chưa đăng nhập', 'Vui lòng đăng nhập để mượn sách!', 'warn'); return; }
        try {
            const res = await fetch(`${API}/transactions/borrow?userId=${userId}&bookId=${bookId}`, { method: 'POST' });
            const data = await res.json();
            if (res.ok) {
                Modal.alert('Đã thêm vào Balo', 'Hạn trả: ' + (data.dueDate ? data.dueDate.substring(0, 10) : '14 ngày'), 'success');
            } else { Modal.alert('Không thể mượn sách', data.error || 'Vui lòng thử lại sau.', 'error'); }
        } catch (e) { Modal.alert('Lỗi kết nối', 'Không thể kết nối đến Server.', 'error'); }
    };

    async function loadWishlist() {
        if (!userId) { renderWishlist(FALLBACK_BOOKS); return; }
        try {
            const res = await fetch(`${API}/wishlists/user/${userId}`);
            const items = await res.json();
            if (!items.length) { renderWishlist([]); return; }
            const bookDetails = await Promise.all(
                items.map(item => fetch(`${API}/books/${item.bookId}`).then(r => r.json()).catch(() => null))
            );
            renderWishlist(bookDetails.filter(Boolean));
        } catch (e) {
            console.warn('Backend chưa kết nối, dùng mock data');
            renderWishlist(FALLBACK_BOOKS);
        }
    }

    loadWishlist();
});
