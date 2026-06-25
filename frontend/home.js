document.addEventListener('DOMContentLoaded', () => {
    const API = CONFIG.API;
    const savedUser = localStorage.getItem('username') || sessionStorage.getItem('username');
    if (!savedUser) { window.location.href = 'welcome.html'; return; }

    const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId');

    const displayUsername = document.getElementById('displayUsername');
    if (displayUsername) displayUsername.textContent = savedUser;

    const userMenu = document.getElementById('userMenu');
    const logoutDropdown = document.getElementById('logoutDropdown');
    if (userMenu && logoutDropdown) {
        userMenu.addEventListener('click', (e) => {
            e.stopPropagation();
            logoutDropdown.style.display = logoutDropdown.style.display === 'block' ? 'none' : 'block';
        });
        document.addEventListener('click', () => logoutDropdown.style.display = 'none');
    }
    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
        btnLogout.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.clear(); sessionStorage.clear();
            window.location.href = 'welcome.html';
        });
    }

    const modal = document.getElementById('bookModal');
    const closeBtn = document.getElementById('closeModalBtn');

    window.openBookModal = function(bookId, title, author, category, cover, description, rating, stock, eBookURL) {
        if (!modal) return;
        if (title) document.getElementById('modalBookTitle').textContent = title;
        if (author) document.getElementById('modalBookAuthor').textContent = author;
        if (category) document.getElementById('modalBookCategory').textContent = category;
        if (cover) document.getElementById('modalBookCover').src = cover;
        if (description) {
            const descEl = document.getElementById('modalBookDesc');
            if (descEl) descEl.textContent = description;
        }
        if (rating !== undefined) {
            const ratingEl = document.getElementById('modalRating');
            if (ratingEl) ratingEl.textContent = rating ? `⭐ ${rating.toFixed(1)}/5` : 'Chưa có đánh giá';
        }
        if (stock !== undefined) {
            const stockEl = document.getElementById('modalStock');
            if (stockEl) {
                stockEl.textContent = stock > 0 ? `✅ Còn ${stock} bản` : '❌ Hết sách';
                stockEl.style.color = stock > 0 ? '#4caf50' : '#e57373';
            }
        }

        const readBtn = document.getElementById('btnReadOnline');
        if (readBtn) {
            const hasLocalData = (typeof getBooksDataKey !== 'undefined') && !!getBooksDataKey(title || '');
            const hasUrl = !!(eBookURL && eBookURL.trim() && eBookURL !== 'local');
            if (hasLocalData || hasUrl) {
                window._readerTitle  = title || 'Đọc sách';
                window._readerUrl    = hasUrl ? eBookURL : '';
                window._readerBookId = bookId || null;  
                readBtn.style.display = 'inline-flex';
            } else {
                window._readerTitle  = '';
                window._readerUrl    = '';
                window._readerBookId = null;
                readBtn.style.display = 'none';
            }
        }

        const borrowBtn = document.getElementById('btnBorrowModal');
        if (borrowBtn) {
            borrowBtn.onclick = () => borrowBook(bookId);
            borrowBtn.disabled = stock <= 0;
        }

        loadReviews(bookId);

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            const target = document.getElementById(`tab-${btn.getAttribute('data-tab')}`);
            if (target) target.classList.add('active');
        });
    });

    function renderCategories(categories) {
        const catGrid = document.getElementById('categoryGrid');
        if (!catGrid) return;
        const list = Array.isArray(categories) ? categories : (categories.content || []);
        if (!list.length) { catGrid.innerHTML = '<p style="color:var(--text-muted)">Không tìm thấy danh mục nào.</p>'; return; }

        const icons = { 'Văn học': 'fa-feather', 'Triết học': 'fa-brain', 'Khoa học': 'fa-microscope',
                        'Lịch sử': 'fa-landmark', 'Kinh tế': 'fa-chart-line', 'Tâm lý': 'fa-head-side-brain',
                        'Kỹ năng': 'fa-star', 'Thiếu nhi': 'fa-child', 'Tiểu thuyết': 'fa-book-open' };
        const covers = ['https://images.unsplash.com/photo-1456615074700-1dc12aa7364d?q=80&w=400',
                         'https://images.unsplash.com/photo-1505664194779-8beaceb93744?q=80&w=400',
                         'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=400',
                         'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=400'];

        catGrid.innerHTML = list.map((cat, i) => {
            const name = cat.categoryName || cat.name || 'Chung';
            const icon = icons[name] || 'fa-book';
            const img = covers[i % covers.length];
            return `<div class="category-card" style="background-image:url('${img}'); border-bottom:5px solid #7A5C43; cursor:pointer"
                        onclick="filterByCategory(${cat.categoryId || cat.id})">
                        <i class="fa-solid ${icon}"></i>
                        <span class="cat-title">${name}</span>
                    </div>`;
        }).join('');
    }

    function renderBooks(books) {
        const bookGrid = document.getElementById('bookGrid') || document.querySelector('.book-grid');
        const resultCount = document.getElementById('resultCount');
        if (!bookGrid) return;

        const list = Array.isArray(books) ? books : (books.content || books.data || []);
        if (!list.length) {
            bookGrid.innerHTML = '<p style="color:var(--text-muted)">Kho sách hiện tại chưa có sản phẩm.</p>';
            if (resultCount) resultCount.textContent = '0 tác phẩm';
            return;
        }

        if (resultCount) resultCount.innerHTML = `Đang hiển thị <strong>${list.length}</strong> tác phẩm &darr;`;

        const safe = (s) => (s || '').replace(/'/g, "\\'").replace(/"/g, "&quot;");
        bookGrid.innerHTML = list.map(book => {
            const cover = getBookCover(book.title, book.coverImageUrl);
            const stock = book.stock ?? 0;
            const category = book.categoryName || book.category || 'Chung';
            const ebook = safe(book.eBookURL || book.ebookUrl || '');
            return `
            <div class="book-card" onclick="openBookModal(${book.bookId},'${safe(book.title)}','${safe(book.author)}',
                '${safe(category)}','${cover}','${safe(book.description || '')}',${book.averageRating || 0},${stock},'${ebook}')"
                style="cursor:pointer">
                <div style="position:relative">
                    <img src="${cover}" alt="${book.title}" style="width:100%;height:300px;object-fit:cover;border-radius:12px;margin-bottom:15px">
                    ${stock <= 0 ? '<span style="position:absolute;top:8px;right:8px;background:#e57373;color:#fff;font-size:11px;padding:3px 8px;border-radius:20px">Hết sách</span>' : ''}
                    ${(book.eBookURL || book.ebookUrl) ? '<span style="position:absolute;top:8px;left:8px;background:#B88655;color:#fff;font-size:11px;padding:3px 8px;border-radius:20px"><i class=\'fa-solid fa-wifi\'></i> Online</span>' : ''}
                </div>
                <h3 style="font-family:'Outfit',sans-serif;font-size:18px;margin:5px 0;color:var(--text-main)">${book.title}</h3>
                <p style="font-size:13px;color:var(--text-muted)">${book.author || 'Tác giả ẩn danh'}</p>
            </div>`;
        }).join('');
    }

    window.borrowBook = async function(bookId) {
        if (!userId) { Modal.alert('Chưa đăng nhập', 'Vui lòng đăng nhập để mượn sách!', 'warn'); return; }
        try {
            const res = await fetch(`${API}/transactions/borrow?userId=${userId}&bookId=${bookId}`, { method: 'POST' });
            const data = await res.json();
            if (res.ok) {
                Modal.alert('Mượn sách thành công', 'Hạn trả: ' + (data.dueDate ? data.dueDate.substring(0, 10) : '14 ngày'), 'success');

                // FIX #10: Cập nhật DOM stock ngay sau khi mượn thành công
                const stockEl = document.getElementById('modalStock');
                const borrowBtn = document.getElementById('btnBorrowModal');
                if (stockEl) {
                    const match = stockEl.textContent.match(/\d+/);
                    const currentStock = match ? parseInt(match[0]) : 0;
                    const newStock = Math.max(0, currentStock - 1);
                    if (newStock > 0) {
                        stockEl.textContent = `✅ Còn ${newStock} bản`;
                        stockEl.style.color = '#4caf50';
                    } else {
                        stockEl.textContent = '❌ Hết sách';
                        stockEl.style.color = '#e57373';
                        if (borrowBtn) borrowBtn.disabled = true;
                    }
                }

                closeModal();
                loadAllBooks();
            } else {
                Modal.alert('Không thể mượn sách', data.error || 'Vui lòng thử lại sau.', 'error');
            }
        } catch (e) {
            Modal.alert('Lỗi kết nối', 'Không thể kết nối đến Server.', 'error');
        }
    };

    let currentPage     = 0;
    const PAGE_SIZE     = 12;
    let currentMode     = 'all';      
    let currentCatId    = null;
    let currentKw       = '';

    const paginationBar = document.getElementById('bookPagination');

    function renderPagination(totalPages, page) {
        if (!paginationBar) return;
        if (totalPages <= 1) { paginationBar.style.display = 'none'; return; }
        paginationBar.style.display = 'flex';
        const prevDisabled = page === 0 ? 'disabled' : '';
        const nextDisabled = page >= totalPages - 1 ? 'disabled' : '';
        paginationBar.innerHTML =
            `<button class="page-btn" ${prevDisabled} onclick="goBookPage(${page-1})">‹</button>` +
            Array.from({length: totalPages}, (_,i) =>
                `<button class="page-btn ${i===page?'active':''}" onclick="goBookPage(${i})">${i+1}</button>`
            ).join('') +
            `<button class="page-btn" ${nextDisabled} onclick="goBookPage(${page+1})">›</button>`;
    }

    window.goBookPage = function(p) {
        currentPage = p;
        if      (currentMode === 'category') _fetchByCategory(currentCatId, p);
        else if (currentMode === 'search')   _fetchSearch(currentKw, p);
        else                                 _fetchAllBooks(p);
        window.scrollTo({ top: document.getElementById('bookGrid')?.offsetTop - 100, behavior: 'smooth' });
    };

    async function _fetchAllBooks(page = 0) {
        try {
            const res  = await fetch(`${API}/books?page=${page}&size=${PAGE_SIZE}`);
            if (!res.ok) throw new Error();
            const data = await res.json();
            const list = Array.isArray(data) ? data : (data.content || data.data || []);
            allBooksCache = list;
            renderBooks(list);
            if (data.totalPages) renderPagination(data.totalPages, page);
            else if (paginationBar) paginationBar.style.display = 'none';
        } catch (_) {
            throw new Error('API error');
        }
    }

    async function _fetchByCategory(categoryId, page = 0) {
        try {
            const res  = await fetch(`${API}/books/category/${categoryId}?page=${page}&size=${PAGE_SIZE}`);
            if (!res.ok) throw new Error();
            const data = await res.json();
            const list = Array.isArray(data) ? data : (data.content || data);
            renderBooks(list);
            if (data.totalPages) renderPagination(data.totalPages, page);
            else if (paginationBar) paginationBar.style.display = 'none';
        } catch (e) { console.error('Category fetch error:', e); }
    }

    async function _fetchSearch(kw, page = 0) {
        try {
            const res  = await fetch(`${API}/books/search?title=${encodeURIComponent(kw)}&page=${page}&size=${PAGE_SIZE}`);
            if (!res.ok) throw new Error();
            const data = await res.json();
            const list = Array.isArray(data) ? data : (data.content || data);
            renderBooks(list);
            if (data.totalPages) renderPagination(data.totalPages, page);
            else if (paginationBar) paginationBar.style.display = 'none';
        } catch (e) { console.error('Search fetch error:', e); }
    }

    window.filterByCategory = function(categoryId) {
        currentMode  = 'category';
        currentCatId = categoryId;
        currentPage  = 0;
        _fetchByCategory(categoryId, 0);
        window.scrollTo({ top: document.getElementById('bookGrid')?.offsetTop - 100, behavior: 'smooth' });
    };

    let allBooksCache = [];  

    const searchOverlay   = document.getElementById('searchOverlay');
    const searchIconBtn   = document.getElementById('searchIconBtn');
    const searchCloseBtn  = document.getElementById('searchCloseBtn');
    const searchInput     = document.getElementById('searchInput');
    const searchClear     = document.getElementById('searchClear');
    const searchPreview   = document.getElementById('searchResultsPreview');

    function openSearch() {
        searchOverlay?.classList.add('open');
        setTimeout(() => searchInput?.focus(), 180);
    }
    function closeSearch() {
        searchOverlay?.classList.remove('open');
        if (searchInput) searchInput.value = '';
        if (searchPreview) searchPreview.innerHTML = '';
        searchClear?.classList.remove('show');
    }

    searchIconBtn?.addEventListener('click', openSearch);
    searchCloseBtn?.addEventListener('click', closeSearch);

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && searchOverlay?.classList.contains('open')) closeSearch();
    });

    searchInput?.addEventListener('input', () => {
        const kw = searchInput.value.trim();
        searchClear?.classList.toggle('show', kw.length > 0);
        if (!kw) { searchPreview.innerHTML = ''; return; }
        _renderSearchResults(kw);
    });

    searchClear?.addEventListener('click', () => {
        searchInput.value = '';
        searchClear.classList.remove('show');
        searchPreview.innerHTML = '';
        searchInput.focus();
    });

    searchInput?.addEventListener('keypress', e => {
        if (e.key === 'Enter') {
            const kw = searchInput.value.trim();
            if (!kw) return;
            _doFullSearch(kw);
        }
    });

    function _renderSearchResults(kw) {
        const kl = kw.toLowerCase();
        const matched = allBooksCache.filter(b =>
            (b.title||'').toLowerCase().includes(kl) ||
            (b.author||'').toLowerCase().includes(kl)
        ).slice(0, 8);

        if (!matched.length) {
            searchPreview.innerHTML = `<div class="search-no-result">Không tìm thấy sách phù hợp với "<strong>${kw}</strong>"</div>`;
            return;
        }

        const safe = s => (s||'').replace(/'/g,"\\'").replace(/"/g,'&quot;');
        const cover = 'https://i.pinimg.com/736x/73/f5/8e/73f58e69815da7cbcb87fe122d37c695.jpg';

        searchPreview.innerHTML = matched.map(book => {
            const hasEbook = !!(book.eBookURL || book.ebookUrl);
            const ebook = safe(book.eBookURL || book.ebookUrl || '');
            const cat   = safe(book.categoryName || 'Chung');
            const desc  = safe(book.description || '');
            const img   = getBookCover(book.title, book.coverImageUrl);
            return `<div class="search-result-item"
                onclick="closeSearchAndOpenBook(${book.bookId},'${safe(book.title)}','${safe(book.author)}','${cat}','${img}','${desc}',${book.averageRating||0},${book.stock||0},'${ebook}')">
                <img class="search-result-cover" src="${img}" alt="${book.title}">
                <div class="search-result-info">
                    <h4>${book.title}</h4>
                    <p>${book.author || 'Tác giả ẩn danh'}</p>
                </div>
                ${hasEbook ? '<span class="search-result-badge"><i class="fa-solid fa-wifi"></i> Online</span>' : ''}
            </div>`;
        }).join('');
    }

    async function _doFullSearch(kw) {
        closeSearch();
        currentMode = 'search';
        currentKw   = kw;
        currentPage = 0;
        const res = await _fetchSearch(kw, 0).catch(() => null);
        if (res === null) {
            const kl = kw.toLowerCase();
            renderBooks(allBooksCache.filter(b =>
                (b.title||'').toLowerCase().includes(kl) || (b.author||'').toLowerCase().includes(kl)
            ));
        }
    }

    window.closeSearchAndOpenBook = function(bookId, title, author, category, cover, description, rating, stock, eBookURL) {
        closeSearch();
        setTimeout(() => openBookModal(bookId, title, author, category, cover, description, rating, stock, eBookURL), 120);
    };

    async function loadReviews(bookId) {
        const reviewList = document.getElementById('reviewList');
        if (!reviewList) return;
        try {
            const res = await fetch(`${API}/reviews/book/${bookId}`);
            const reviews = await res.json();
            if (!reviews.length) { reviewList.innerHTML = '<p style="color:var(--text-muted)">Chưa có đánh giá nào.</p>'; return; }
            const stars = (r) => '⭐'.repeat(r) + '☆'.repeat(5 - r);
            reviewList.innerHTML = reviews.map(rv => `
                <div style="border-bottom:1px solid var(--border-color);padding:10px 0">
                    <div>${stars(rv.rating)} <small style="color:var(--text-muted)">${rv.reviewDate?.substring(0,10) || ''}</small></div>
                    <p style="margin:5px 0;font-size:14px">${rv.comment || ''}</p>
                </div>`).join('');
        } catch (e) { reviewList.innerHTML = '<p style="color:var(--text-muted)">Không tải được đánh giá.</p>'; }
    }

    async function loadAllBooks() {
        currentMode = 'all';
        currentPage = 0;
        try {
            const [booksErr, catsRes] = await Promise.allSettled([
                _fetchAllBooks(0),
                fetch(`${API}/books/categories`)
            ]);
            if (catsRes.status === 'fulfilled' && catsRes.value.ok)
                renderCategories(await catsRes.value.json());
            else throw new Error();
        } catch (err) {
            console.warn('Backend chưa kết nối, dùng mock data', err);
            renderCategories([
                { categoryId:1, categoryName:'Văn học' },
                { categoryId:2, categoryName:'Triết học' },
                { categoryId:3, categoryName:'Khoa học' }
            ]);
            const mockBooks = [
                { bookId:1, title:'Đắc Nhân Tâm',      author:'Dale Carnegie',     stock:5, averageRating:4.8, eBookURL:'local' },
                { bookId:2, title:'Nhà Giả Kim',        author:'Paulo Coelho',      stock:6, averageRating:4.5, eBookURL:'local' },
                { bookId:3, title:'Clean Code',          author:'Robert C. Martin',  stock:3, averageRating:4.7, eBookURL:'local' },
                { bookId:4, title:'1984',                author:'George Orwell',     stock:2, averageRating:4.9, eBookURL:'local' },
                { bookId:5, title:'Lược Sử Thời Gian',  author:'Stephen Hawking',   stock:4, averageRating:4.6, eBookURL:'local' },
                { bookId:6, title:'Sapiens lược sử loài người', author:'Yuval Noah Harari', stock:3, averageRating:4.8, eBookURL:'local' },
            ];
            allBooksCache = mockBooks;
            renderBooks(mockBooks);
        }
    }

    loadAllBooks();
});
