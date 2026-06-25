const Reader = (() => {

    let chapters         = [];
    let currentIdx       = 0;
    let fontSize         = 18;
    let fontFamily       = 'Outfit';
    let theme            = 'beige';
    let tocOpen          = false;
    let currentBookTitle = '';
    let currentBookId    = null;
    let isWishlisted     = false;

    const $ = id => document.getElementById(id);
    const API = () => (typeof CONFIG !== 'undefined' ? CONFIG.API : 'http://localhost:8080/api');

    function open(bookTitle, ebookUrl, bookId) {
        currentBookTitle = bookTitle || 'Đọc sách';
        currentBookId    = bookId    || null;
        chapters         = [];
        currentIdx       = 0;
        tocOpen          = false;
        isWishlisted     = false;

        const overlay = $('readerOverlay');
        overlay.classList.remove('theme-white','theme-dark','theme-sepia','theme-beige');
        overlay.classList.add(`theme-${theme}`, 'open');
        document.body.style.overflow = 'hidden';

        $('readerTitle').textContent = currentBookTitle;
        $('readerContent').innerHTML = `<div class="reader-loading"><i class="fa-solid fa-spinner fa-spin"></i> Đang tải nội dung...</div>`;
        $('tocList').innerHTML       = '';
        $('readerToc').classList.remove('open');
        $('readerPage').classList.remove('toc-open');
        _closeFontPanel();
        _applySettings();
        _setHeartUI(false);

        const bookData = _findInBooksData(currentBookTitle);
        if (bookData) {
            chapters = bookData.chapters.filter(c => c.content && c.content.trim().length > 30);
            if (chapters.length) {
                _buildTOC();
                _restoreProgress().then(savedChapter => {
                    _renderChapter(savedChapter || 0);
                });
                _checkWishlistStatus();
                return;
            }
        }

        if (ebookUrl && ebookUrl.trim()) {
            _loadContent(ebookUrl);
        } else {
            _renderNoContent();
        }
    }

    function close() {
        $('readerOverlay').classList.remove('open');
        document.body.style.overflow = '';
        _closeFontPanel();
    }
    async function toggleWishlist() {
        const userId = sessionStorage.getItem('userId') || localStorage.getItem('userId');
        if (!userId || !currentBookId) {
            if (typeof Modal !== 'undefined')
                Modal.alert('Chưa đăng nhập', 'Vui lòng đăng nhập để lưu sách yêu thích.', 'warn');
            return;
        }

        const btn = $('btnReaderWishlist');
        btn.disabled = true;

        try {
            if (!isWishlisted) {
                const res = await fetch(`${API()}/wishlists`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ userId: parseInt(userId), bookId: currentBookId })
                });
                if (res.ok) {
                    isWishlisted = true;
                    _setHeartUI(true);
                    _showReaderToast('❤️ Đã thêm vào Sách yêu thích');
                }
            } else {
                const res = await fetch(`${API()}/wishlists?userId=${userId}&bookId=${currentBookId}`, {
                    method: 'DELETE'
                });
                if (res.ok) {
                    isWishlisted = false;
                    _setHeartUI(false);
                    _showReaderToast('Đã xoá khỏi Sách yêu thích');
                }
            }
        } catch (e) {
            console.warn('Wishlist API error:', e);
        } finally {
            btn.disabled = false;
        }
    }

    async function _checkWishlistStatus() {
        const userId = sessionStorage.getItem('userId') || localStorage.getItem('userId');
        if (!userId || !currentBookId) return;
        try {
            const res  = await fetch(`${API()}/wishlists/user/${userId}`);
            const list = await res.json();
            isWishlisted = list.some(w => w.bookId === currentBookId || w.book?.bookId === currentBookId);
            _setHeartUI(isWishlisted);
        } catch (_) {}
    }

    function _setHeartUI(active) {
        const icon = $('readerHeartIcon');
        const btn  = $('btnReaderWishlist');
        if (!icon || !btn) return;
        if (active) {
            icon.className = 'fa-solid fa-heart';
            icon.style.color = '#e05c5c';
            btn.classList.add('active');
        } else {
            icon.className = 'fa-regular fa-heart';
            icon.style.color = '';
            btn.classList.remove('active');
        }
    }

    async function _saveProgress(chapterIdx) {
        const userId = sessionStorage.getItem('userId') || localStorage.getItem('userId');
        if (!userId || !currentBookId) return;
        try {
            const res = await fetch(`${API()}/progress/update`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId:         parseInt(userId),
                    bookId:         currentBookId,
                    currentChapter: chapterIdx,
                    currentPage:    0
                })
            });
            if (!res.ok) return;
            const data = await res.json();
            if (data.expGained && data.expGained > 0) {
                _showReaderToast(`+${data.expGained} EXP${data.levelUp ? ' 🎉 Lên cấp!' : ''}`);
                if (data.levelUp && data.userLevel) {
                    sessionStorage.setItem('userLevel', data.userLevel);
                }
            }
        } catch (_) {}
    }

    async function _restoreProgress() {
        const userId = sessionStorage.getItem('userId') || localStorage.getItem('userId');
        if (!userId || !currentBookId) return 0;
        try {
            const res = await fetch(`${API()}/progress/${userId}/${currentBookId}`);
            if (!res.ok) return 0;
            const data = await res.json();
            return data.currentChapter || 0;
        } catch (_) { return 0; }
    }

    function _showReaderToast(msg) {
        let toast = $('readerToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'readerToast';
            toast.style.cssText = `
                position:fixed; bottom:32px; left:50%; transform:translateX(-50%);
                background:var(--text-main,#3A2A1E); color:#FFF;
                font-family:'Outfit',sans-serif; font-size:14px; font-weight:500;
                padding:10px 22px; border-radius:50px;
                box-shadow:0 4px 20px rgba(0,0,0,.2);
                z-index:10100; opacity:0; transition:opacity .25s ease;
                pointer-events:none; white-space:nowrap;`;
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.style.opacity = '1';
        clearTimeout(toast._timeout);
        toast._timeout = setTimeout(() => { toast.style.opacity = '0'; }, 2500);
    }

    function _findInBooksData(title) {
        if (typeof getBooksDataKey === 'undefined' || typeof BOOKS_DATA === 'undefined') return null;
        const key = getBooksDataKey(title);
        return key ? (BOOKS_DATA[key] || null) : null;
    }

    async function _loadContent(url) {
        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error();
            _parseAndRender(await res.text());
        } catch (_) { _renderNoContent(); }
    }

    function _parseAndRender(rawText) {
        const text = rawText.replace(/\r\n/g,'\n').replace(/\r/g,'\n');
        const pat  = /^(?:#{1,3}\s+.+|(?:CH[ƯUÚ]?[ƠO]NG|CHAPTER|PHẦN|PART|MỤC)\s+[\dIVXivx]+[^\n]*)/gm;
        const splits = [];
        let m;
        while ((m = pat.exec(text)) !== null)
            splits.push({ title: m[0].replace(/^#+\s*/,'').trim(), start: m.index });

        chapters = splits.length < 2
            ? _splitByParagraphs(text)
            : splits.map((s,i) => ({
                title:   s.title,
                content: text.slice(s.start + s.title.length, splits[i+1]?.start ?? text.length).trim()
              })).filter(c => c.content.length > 30);

        if (!chapters.length) { _renderNoContent(); return; }
        _buildTOC();
        _restoreProgress().then(idx => _renderChapter(idx || 0));
    }

    function _splitByParagraphs(text) {
        const chunks = []; let buf = '', n = 0;
        for (const p of text.split(/\n{2,}/)) {
            buf += (buf ? '\n\n' : '') + p;
            if (buf.length >= 3000) { n++; chunks.push({title:`Phần ${n}`, content:buf.trim()}); buf=''; }
        }
        if (buf.trim()) { n++; chunks.push({title:`Phần ${n}`, content:buf.trim()}); }
        return chunks;
    }

    function _buildTOC() {
        $('tocList').innerHTML = chapters.map((ch,i) =>
            `<li id="toc-item-${i}" ${i===0?'class="active"':''}>
                <a href="#" onclick="Reader.goToChapter(${i});return false">${_clean(ch.title)}</a>
            </li>`
        ).join('');
    }

    function _renderChapter(idx) {
        if (idx < 0 || idx >= chapters.length) return;
        const prev   = currentIdx;
        currentIdx   = idx;
        const ch     = chapters[idx];
        const heading = _clean(ch.title);

        $('readerChapterHeading').textContent = heading;
        $('readerChapterLabel').textContent   = heading;
        $('readerContent').innerHTML          = _toHtml(ch.content);
        $('readerContent').style.fontSize     = `${fontSize}px`;
        $('readerContent').style.fontFamily   = `'${fontFamily}', serif`;
        $('readerPage').scrollTo({top:0, behavior:'smooth'});

        document.querySelectorAll('#tocList li').forEach((li,i) =>
            li.classList.toggle('active', i===idx));

        $('btnPrevChapter').disabled = (idx === 0);
        $('btnNextChapter').disabled = (idx === chapters.length - 1);
        $('readerProgress').textContent = `${idx+1} / ${chapters.length}`;

        if (idx > prev) _saveProgress(idx);
    }

    function _toHtml(text) {
        return text.split('\n\n')
            .map(block => block.replace(/\n(?!\n)/g,' ').trim())
            .filter(Boolean)
            .map(para => `<p>${para
                .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
                .replace(/\*(.+?)\*/g,'<em>$1</em>')
            }</p>`)
            .join('\n');
    }

    function _clean(raw) { return (raw||'').replace(/^#+\s*/,'').trim(); }

    function _renderNoContent() {
        $('readerContent').innerHTML = `
            <div style="text-align:center;padding:80px 0;color:var(--text-muted)">
                <i class="fa-solid fa-book-open" style="font-size:48px;opacity:.25;display:block;margin-bottom:20px"></i>
                <p style="font-size:16px">Cuốn sách này chưa có nội dung đọc online.</p>
                <p style="font-size:13px;margin-top:6px">Vui lòng mượn sách để đọc bản in nhé!</p>
            </div>`;
        chapters = [];
        $('tocList').innerHTML               = '';
        $('btnPrevChapter').disabled         = true;
        $('btnNextChapter').disabled         = true;
        $('readerProgress').textContent      = '';
        $('readerChapterHeading').textContent = '';
        $('readerChapterLabel').textContent   = '';
    }

    function _applySettings() {
        const c = $('readerContent');
        if (c) { c.style.fontSize = `${fontSize}px`; c.style.fontFamily = `'${fontFamily}', serif`; }
        const d = $('fontSizeDisplay');
        if (d) d.textContent = fontSize;
    }

    function changeFontSize(delta) {
        fontSize = Math.min(28, Math.max(13, fontSize + delta));
        _applySettings();
    }

    function setFont(family) {
        fontFamily = family;
        _applySettings();
        document.querySelectorAll('.font-family-controls button').forEach(btn =>
            btn.classList.toggle('active', btn.textContent.trim() === family));
    }

    function setTheme(t) {
        theme = t;
        const ov = $('readerOverlay');
        ov.classList.remove('theme-white','theme-dark','theme-sepia','theme-beige');
        ov.classList.add(`theme-${t}`);
        document.querySelectorAll('.theme-btn').forEach(btn =>
            btn.classList.toggle('active', btn.classList.contains(`theme-${t}`)));
    }

    function toggleToc() {
        tocOpen = !tocOpen;
        $('readerToc').classList.toggle('open', tocOpen);
        $('readerPage').classList.toggle('toc-open', tocOpen);
        $('btnTocToggle').classList.toggle('active', tocOpen);
        _closeFontPanel();
    }

    function toggleFontPanel() {
        const panel   = $('readerFontPanel');
        const showing = panel.classList.toggle('show');
        $('btnFontMenu').classList.toggle('active', showing);
        if (showing && window.innerWidth < 700) {
            tocOpen = false;
            $('readerToc').classList.remove('open');
            $('readerPage').classList.remove('toc-open');
        }
    }

    function _closeFontPanel() {
        $('readerFontPanel')?.classList.remove('show');
        $('btnFontMenu')?.classList.remove('active');
    }

    function changeChapter(delta) {
        const next = currentIdx + delta;
        if (next >= 0 && next < chapters.length) _renderChapter(next);
    }

    function goToChapter(idx) {
        _renderChapter(idx);
        if (window.innerWidth < 700) {
            tocOpen = false;
            $('readerToc').classList.remove('open');
            $('readerPage').classList.remove('toc-open');
            $('btnTocToggle').classList.remove('active');
        }
    }

    document.addEventListener('keydown', e => {
        if (!$('readerOverlay')?.classList.contains('open')) return;
        if (e.key === 'Escape')     close();
        if (e.key === 'ArrowRight') changeChapter(1);
        if (e.key === 'ArrowLeft')  changeChapter(-1);
    });

    
    document.addEventListener('DOMContentLoaded', () => {
        $('btnTocToggle')?.addEventListener('click', toggleToc);
        $('btnFontMenu')?.addEventListener('click', toggleFontPanel);

        document.addEventListener('click', e => {
            const panel = $('readerFontPanel');
            const btn   = $('btnFontMenu');
            if (panel?.classList.contains('show') &&
                !panel.contains(e.target) && e.target !== btn && !btn?.contains(e.target))
                _closeFontPanel();
        });
    });

    return { open, close, goToChapter, changeFontSize, setFont, setTheme, changeChapter, toggleWishlist };
})();

function openReader()            { Reader.open(window._readerTitle, window._readerUrl, window._readerBookId); }
function closeReader()           { Reader.close(); }
function changeChapter(d)        { Reader.changeChapter(d); }
function changeFontSize(d)       { Reader.changeFontSize(d); }
function setFont(f)              { Reader.setFont(f); }
function setTheme(t)             { Reader.setTheme(t); }
function toggleReaderWishlist()  { Reader.toggleWishlist(); }
