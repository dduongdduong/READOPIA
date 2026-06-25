
(function () {
    'use strict';

    const API_BASE = (typeof CONFIG !== 'undefined' && CONFIG.API) ? CONFIG.API : 'http://localhost:8080/api';
    const POLL_INTERVAL_MS = 30000;

    /* ── Helpers ── */
    function getUserId() {
        return localStorage.getItem('userId') || sessionStorage.getItem('userId');
    }

    function timeAgo(dateStr) {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        if (isNaN(d)) return '';
        const diff = Math.floor((Date.now() - d.getTime()) / 1000);
        if (diff < 60) return 'Vừa xong';
        if (diff < 3600) return Math.floor(diff / 60) + ' phút trước';
        if (diff < 86400) return Math.floor(diff / 3600) + ' giờ trước';
        return Math.floor(diff / 86400) + ' ngày trước';
    }

    function guessIcon(title, content) {
        const t = (title + ' ' + content).toLowerCase();
        if (t.includes('gem') || t.includes('quà') || t.includes('thưởng')) return 'fa-gem';
        if (t.includes('hoàn thành') || t.includes('thử thách') || t.includes('nhiệm vụ')) return 'fa-trophy';
        if (t.includes('sách') || t.includes('đọc') || t.includes('tiến độ')) return 'fa-book-open';
        if (t.includes('chúc mừng') || t.includes('level')) return 'fa-star';
        if (t.includes('bạn bè') || t.includes('theo dõi') || t.includes('follow')) return 'fa-user-plus';
        if (t.includes('tin nhắn') || t.includes('chat')) return 'fa-comment';
        return 'fa-bell';
    }

    /* ── Tạo DOM widget ── */
    function buildWidget() {
        const wrapper = document.createElement('div');
        wrapper.className = 'rdp-notif-wrapper';
        wrapper.id = 'rdpNotifWrapper';

        const btn = document.createElement('button');
        btn.className = 'rdp-notif-btn';
        btn.id = 'rdpNotifBtn';
        btn.title = 'Thông báo';
        btn.setAttribute('aria-label', 'Thông báo');
        btn.innerHTML = '<i class="fa-solid fa-bell"></i>';

        const badge = document.createElement('span');
        badge.className = 'rdp-notif-badge rdp-hidden';
        badge.id = 'rdpNotifBadge';
        btn.appendChild(badge);

        const panel = document.createElement('div');
        panel.className = 'rdp-notif-panel';
        panel.id = 'rdpNotifPanel';
        panel.style.display = 'none';
        panel.innerHTML = `
            <div class="rdp-notif-head">
                <span class="rdp-notif-head-title"><i class="fa-solid fa-bell"></i> Thông báo</span>
                <button class="rdp-mark-all-btn" id="rdpMarkAllBtn">Đánh dấu tất cả đã đọc</button>
            </div>
            <div class="rdp-notif-list" id="rdpNotifList">
                <div class="rdp-notif-loading"><i class="fa-solid fa-circle-notch fa-spin"></i> Đang tải...</div>
            </div>
            <div class="rdp-notif-footer">
                <a href="#">Xem tất cả thông báo</a>
            </div>
        `;

        wrapper.appendChild(btn);
        wrapper.appendChild(panel);

        return wrapper;
    }

    /* ── Chèn widget vào header ── */
    function injectWidget() {
        if (document.getElementById('rdpNotifWrapper')) return; // đã có rồi

        const wrapper = buildWidget();

        // Ưu tiên chèn trước .user-area
        const userArea = document.querySelector('.user-area');
        if (userArea) {
            userArea.parentNode.insertBefore(wrapper, userArea);
        } else {
            // fallback: chèn vào cuối header
            const header = document.querySelector('header') || document.querySelector('.floema-header');
            if (header) header.appendChild(wrapper);
            else document.body.prepend(wrapper);
        }

        bindEvents(wrapper);
    }

    /* ── State ── */
    let notifications = [];
    let panelOpen = false;
    let backdrop = null;

    /* ── Sự kiện ── */
    function bindEvents(wrapper) {
        const btn = wrapper.querySelector('#rdpNotifBtn');
        const panel = wrapper.querySelector('#rdpNotifPanel');
        const markAllBtn = wrapper.querySelector('#rdpMarkAllBtn');

        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (panelOpen) closePanel(panel);
            else openPanel(panel);
        });

        markAllBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            markAllRead();
        });
    }

    function openPanel(panel) {
        panel.style.display = 'flex';
        panelOpen = true;

        // backdrop để đóng khi click ngoài
        backdrop = document.createElement('div');
        backdrop.className = 'rdp-notif-backdrop';
        document.body.appendChild(backdrop);
        backdrop.addEventListener('click', () => closePanel(panel));

        fetchNotifications();
    }

    function closePanel(panel) {
        panel.style.display = 'none';
        panelOpen = false;
        if (backdrop) { backdrop.remove(); backdrop = null; }
    }

    /* ── Fetch notifications ── */
    async function fetchNotifications() {
        const userId = getUserId();
        if (!userId) {
            renderEmpty('Bạn chưa đăng nhập.');
            return;
        }

        const list = document.getElementById('rdpNotifList');
        if (list) list.innerHTML = '<div class="rdp-notif-loading"><i class="fa-solid fa-circle-notch fa-spin"></i> Đang tải...</div>';

        try {
            const res = await fetch(`${API_BASE}/notifications/user/${userId}`);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            notifications = await res.json();
            renderList(notifications);
            updateBadge(notifications);
        } catch (err) {
            if (list) list.innerHTML = '<div class="rdp-notif-empty"><i class="fa-solid fa-wifi"></i><span>Không thể kết nối server.<br>Vui lòng thử lại sau.</span></div>';
        }
    }

    /* ── Fetch badge count (không mở panel) ── */
    async function fetchBadgeOnly() {
        const userId = getUserId();
        if (!userId) return;
        try {
            const res = await fetch(`${API_BASE}/notifications/user/${userId}`);
            if (!res.ok) return;
            const data = await res.json();
            updateBadge(data);
        } catch (_) {}
    }

    /* ── Render danh sách ── */
    function renderList(items) {
        const list = document.getElementById('rdpNotifList');
        if (!list) return;

        if (!items || items.length === 0) {
            list.innerHTML = '<div class="rdp-notif-empty"><i class="fa-solid fa-bell-slash"></i><span>Bạn chưa có thông báo nào.</span></div>';
            return;
        }

        list.innerHTML = items.map(n => {
            const unread = !n.isRead;
            const icon = guessIcon(n.title || '', n.content || '');
            return `
            <div class="rdp-notif-item ${unread ? 'rdp-unread' : 'rdp-read'}" data-id="${n.notificationId}">
                <span class="rdp-notif-dot"></span>
                <div class="rdp-notif-icon"><i class="fa-solid ${icon}"></i></div>
                <div class="rdp-notif-body">
                    <div class="rdp-notif-title-text">${escHtml(n.title || 'Thông báo')}</div>
                    <div class="rdp-notif-content-text">${escHtml(n.content || '')}</div>
                    <div class="rdp-notif-time">${timeAgo(n.createdAt)}</div>
                </div>
            </div>`;
        }).join('');

        // Bind click đánh dấu đọc
        list.querySelectorAll('.rdp-notif-item').forEach(el => {
            el.addEventListener('click', () => {
                const id = el.getAttribute('data-id');
                if (el.classList.contains('rdp-unread')) markOneRead(id, el);
            });
        });
    }

    function renderEmpty(msg) {
        const list = document.getElementById('rdpNotifList');
        if (list) list.innerHTML = `<div class="rdp-notif-empty"><i class="fa-solid fa-bell-slash"></i><span>${msg}</span></div>`;
    }

    /* ── Update badge ── */
    function updateBadge(items) {
        const badge = document.getElementById('rdpNotifBadge');
        if (!badge) return;
        const count = items.filter(n => !n.isRead).length;
        if (count > 0) {
            const prev = parseInt(badge.textContent) || 0;
            badge.textContent = count > 99 ? '99+' : count;
            badge.classList.remove('rdp-hidden');
            if (count !== prev) {
                badge.classList.remove('rdp-bounce');
                void badge.offsetWidth;
                badge.classList.add('rdp-bounce');
            }
        } else {
            badge.classList.add('rdp-hidden');
        }
    }

    /* ── Đánh dấu 1 thông báo đã đọc ── */
    async function markOneRead(notifId, el) {
        try {
            const res = await fetch(`${API_BASE}/notifications/read/${notifId}`, { method: 'PUT' });
            if (res.ok) {
                el.classList.remove('rdp-unread');
                el.classList.add('rdp-read');
                // cập nhật local
                const n = notifications.find(x => String(x.notificationId) === String(notifId));
                if (n) n.isRead = true;
                updateBadge(notifications);
            }
        } catch (_) {}
    }

    /* ── Đánh dấu tất cả đã đọc ── */
    async function markAllRead() {
        const unread = notifications.filter(n => !n.isRead);
        if (!unread.length) return;

        // Gọi tuần tự từng cái
        await Promise.all(unread.map(n =>
            fetch(`${API_BASE}/notifications/read/${n.notificationId}`, { method: 'PUT' }).catch(() => {})
        ));

        notifications.forEach(n => n.isRead = true);
        renderList(notifications);
        updateBadge(notifications);
    }

    /* ── Toast helper (dùng được từ bên ngoài) ── */
    function showToast(message) {
        const t = document.createElement('div');
        t.className = 'rdp-toast';
        t.innerHTML = `<i class="fa-solid fa-bell"></i><span>${escHtml(message)}</span>`;
        document.body.appendChild(t);
        setTimeout(() => {
            t.style.animation = 'rdpToastOut 0.3s ease forwards';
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

    /* ── Init ── */
    function init() {
        injectWidget();
        fetchBadgeOnly();
        // Polling badge mỗi 30 giây
        setInterval(fetchBadgeOnly, POLL_INTERVAL_MS);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    /* ── Public API ── */
    window.ReadopiaNotif = {
        refresh: fetchNotifications,
        showToast,
        markAllRead,
    };

})();
