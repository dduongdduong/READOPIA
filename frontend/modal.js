const Modal = (() => {
    function _build() {
        if (document.getElementById('readopiaModalOverlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'readopiaModalOverlay';
        overlay.className = 'readopia-modal-overlay';
        overlay.innerHTML = `
            <div class="readopia-modal-box" id="readopiaModalBox">
                <div class="readopia-modal-icon" id="readopiaModalIcon">
                    <i id="readopiaModalIconEl"></i>
                </div>
                <div class="readopia-modal-divider"></div>
                <div class="readopia-modal-title" id="readopiaModalTitle"></div>
                <div class="readopia-modal-message" id="readopiaModalMessage"></div>
                <div class="readopia-modal-actions" id="readopiaModalActions"></div>
            </div>`;
        document.body.appendChild(overlay);
    }

    function _show() {
        const overlay = document.getElementById('readopiaModalOverlay');
        requestAnimationFrame(() => overlay.classList.add('show'));
    }

    function _hide() {
        const overlay = document.getElementById('readopiaModalOverlay');
        overlay.classList.remove('show');
    }

    function _applyType(type) {
        const iconEl   = document.getElementById('readopiaModalIconEl');
        const iconWrap = document.getElementById('readopiaModalIcon');
        iconWrap.className = `readopia-modal-icon ${type}`;

        const icons = {
            success: 'fa-solid fa-check',
            error:   'fa-solid fa-xmark',
            warn:    'fa-solid fa-triangle-exclamation',
            confirm: 'fa-solid fa-question',
            info:    'fa-solid fa-book-open',
        };
        iconEl.className = icons[type] || icons.info;
    }

    function _detectType(message, forcedType) {
        if (forcedType) return forcedType;
        const m = (message || '').toLowerCase();
        if (m.includes('✅') || m.includes('thành công') || m.includes('đã trả') || m.includes('đã gia hạn') || m.includes('đã thêm')) return 'success';
        if (m.includes('❌') || m.includes('lỗi') || m.includes('không thể') || m.includes('không tìm')) return 'error';
        if (m.includes('⚠') || m.includes('quá hạn') || m.includes('cảnh báo')) return 'warn';
        return 'info';
    }

    /**
     * @param {string} title   
     * @param {string} message 
     * @param {string} type   
     * @returns {Promise<void>}
     */

    function alert(title, message, type) {
        return new Promise(resolve => {
            _build();
            if (message === undefined || typeof message === 'string' && type === undefined && !message) {
                message = title;
                title   = _getDefaultTitle(_detectType(title));
            }

            const detectedType = _detectType(message, type);
            _applyType(detectedType);

            document.getElementById('readopiaModalTitle').textContent   = _cleanEmoji(title);
            document.getElementById('readopiaModalMessage').textContent = _cleanEmoji(message || '');

            const actions = document.getElementById('readopiaModalActions');
            actions.innerHTML = `<button class="readopia-modal-btn-ok">Đã hiểu</button>`;

            actions.querySelector('.readopia-modal-btn-ok').onclick = () => {
                _hide();
                setTimeout(resolve, 220);
            };

            _show();
        });
    }

    /**
     * @param {string} title  
     * @param {string} message
     * @param {object} options 
     * @returns {Promise<boolean>} 
     */

    function confirm(title, message, options = {}) {
        return new Promise(resolve => {
            _build();

            _applyType('confirm');

            document.getElementById('readopiaModalTitle').textContent   = title || 'Xác nhận';
            document.getElementById('readopiaModalMessage').textContent = message || '';

            const confirmText = options.confirmText || 'Đồng ý';
            const cancelText  = options.cancelText  || 'Huỷ';
            const danger      = options.danger       || false;

            const actions = document.getElementById('readopiaModalActions');
            actions.innerHTML = `
                <button class="readopia-modal-btn-cancel">${cancelText}</button>
                <button class="readopia-modal-btn-confirm ${danger ? 'danger' : ''}">${confirmText}</button>`;

            actions.querySelector('.readopia-modal-btn-confirm').onclick = () => {
                _hide();
                setTimeout(() => resolve(true), 220);
            };
            actions.querySelector('.readopia-modal-btn-cancel').onclick = () => {
                _hide();
                setTimeout(() => resolve(false), 220);
            };

            document.getElementById('readopiaModalOverlay').onclick = (e) => {
                if (e.target.id === 'readopiaModalOverlay') {
                    _hide();
                    setTimeout(() => resolve(false), 220);
                }
            };

            _show();
        });
    }

    function _cleanEmoji(str) {
        return (str || '').replace(/^[✅❌⚠️🎉👤💔❤️]\s*/u, '').trim();
    }

    function _getDefaultTitle(type) {
        const map = { success: 'Thành công', error: 'Có lỗi xảy ra', warn: 'Cảnh báo', info: 'Thông báo', confirm: 'Xác nhận' };
        return map[type] || 'Thông báo';
    }

    return { alert, confirm };
})();
