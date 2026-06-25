document.addEventListener('DOMContentLoaded', () => {
    const API    = CONFIG.API;
    const WS_URL = CONFIG.WS_URL;
    const savedUser = localStorage.getItem('username') || sessionStorage.getItem('username');
    const myUserId  = Number.parseInt(localStorage.getItem('userId') || sessionStorage.getItem('userId') || '0', 10);
    const myName    = localStorage.getItem('fullName') || sessionStorage.getItem('fullName') || savedUser;
    if (!savedUser) { globalThis.location.href = 'welcome.html'; return; }
    document.getElementById('displayUsername').textContent = savedUser;

    const userMenu       = document.getElementById('userMenu');
    const logoutDropdown = document.getElementById('logoutDropdown');
    userMenu.addEventListener('click', e => { e.stopPropagation(); logoutDropdown.style.display = logoutDropdown.style.display === 'block' ? 'none' : 'block'; });
    document.addEventListener('click', () => logoutDropdown.style.display = 'none');
    document.getElementById('btnLogout').addEventListener('click', e => {
        e.preventDefault(); localStorage.clear(); sessionStorage.clear(); window.location.href = 'welcome.html';
    });

    let ws = null;
    let currentReceiverId   = null;
    let currentReceiverName = '';
    let allContacts         = []; 

    const contactList  = document.getElementById('contactList');
    const chatMessages = document.getElementById('chatMessages');
    const messageInput = document.getElementById('messageInput');
    const btnSend      = document.getElementById('btnSend');
    const chatHeader   = document.getElementById('chatHeader');
    const activeAvatar = document.getElementById('activeAvatar');
    const contactSearchInput = document.getElementById('contactSearchInput');

    function makeAvatarSrc(userId) {
        return `https://robohash.org/${userId || 1}?set=set4&size=48x48`;
    }

    function safeAvatar(url, userId) {
        if (url && url.startsWith('http') && !url.includes('readopia.online')) {
            return url;
        }
        return makeAvatarSrc(userId);
    }

    const ALL_MOCK = [
        { userId:2, username:'duongduong',  fullName:'Nhật Dương', lastMsg:'Mình mới đọc xong cuốn Sapiens!' },
        { userId:3, username:'tramy',    fullName:'Trà My',   lastMsg:'Cậu cho mình mượn cuốn đó được không?' },
        { userId:4, username:'hoangvu',    fullName:'Hoàng Vũ',   lastMsg:'Thử thách tháng này gắt quá' },
        { userId:5, username:'minhtu',     fullName:'Minh Tú',    lastMsg:'Đọc gì hay không cậu?' },
    ];

    function renderContacts(contacts, autoOpen = true) {
        const filtered = contacts.filter(c => {
            const id = c.userId || c.id;
            return id !== myUserId;
        });

        if (!filtered.length) {
            contactList.innerHTML = `<div class="no-contacts">
                <i class="fa-regular fa-comment-dots"></i>
                <p>Chưa có liên hệ nào.<br>Theo dõi bạn bè để bắt đầu trò chuyện!</p>
            </div>`;
            return;
        }

        contactList.innerHTML = filtered.map((c, i) => {
            const id   = c.userId || c.id;
            const name = c.fullName || c.name || c.username || '?';
            const av   = safeAvatar(c.avatarUrl || c.avatar, id);
            const msg  = c.lastMsg || 'Bắt đầu cuộc trò chuyện...';
            return `<div class="contact-item ${i===0&&autoOpen?'active':''}" data-id="${id}" data-name="${name}"
                onclick="openConversation(${id},'${name.replace(/'/g,"\\'")}',this)">
                <img src="${av}" onerror="this.src='https://robohash.org/${id}?set=set4&size=48x48'" alt="" class="contact-avatar">
                <div class="contact-info">
                    <div class="contact-top"><span class="contact-name">${name}</span></div>
                    <div class="contact-msg">${msg}</div>
                </div>
            </div>`;
        }).join('');

        if (autoOpen && filtered.length) {
            const first = filtered[0];
            openConversation(first.userId||first.id, first.fullName||first.name||first.username, contactList.querySelector('.contact-item'));
        }
    }

    contactSearchInput?.addEventListener('input', () => {
        const kw = contactSearchInput.value.trim().toLowerCase();
        if (!kw) { renderContacts(allContacts, false); return; }
        const matched = allContacts.filter(c => {
            const name = (c.fullName || c.name || c.username || '').toLowerCase();
            const uname = (c.username || '').toLowerCase();
            return name.includes(kw) || uname.includes(kw);
        });
        renderContacts(matched, false);
    });

    window.openConversation = async function(receiverId, receiverName, itemEl) {
        if (receiverId === myUserId) return; 
        currentReceiverId   = receiverId;
        currentReceiverName = receiverName;
        document.querySelectorAll('.contact-item').forEach(el => el.classList.remove('active'));
        itemEl?.classList.add('active');

        const headerName = document.getElementById('activeName');
        if (headerName) headerName.textContent = receiverName;
        if (activeAvatar) activeAvatar.src = safeAvatar(null, receiverId);
        connectWS();

        try {
            const res  = await fetch(`${API}/chat/history?user1=${myUserId}&user2=${receiverId}`);
            const msgs = await res.json();
            chatMessages.innerHTML = msgs.map(m =>
                formatMessage(m.senderId === myUserId ? 'sent' : 'received', m.messageContent, m.sentAt)
            ).join('');
        } catch (_) {
            chatMessages.innerHTML = formatMessage('received',
                `Xin chào! ${receiverName} 👋`,
                new Date().toISOString());
        }
        scrollToBottom();
    };

    function connectWS() {
        if (ws && ws.readyState === WebSocket.OPEN) return;
        if (!myUserId) return;
        try {
            ws = new WebSocket(`${WS_URL}?userId=${myUserId}`);
            ws.onmessage = event => {
                const msg = JSON.parse(event.data);
                if (msg.senderId !== myUserId) {
                    chatMessages.insertAdjacentHTML('beforeend', formatMessage('received', msg.content, msg.sentTime));
                    scrollToBottom();
                }
            };
            ws.onerror = () => { ws = null; };
        } catch (_) { ws = null; }
    }

    function formatMessage(type, text, time) {
        const t = time ? new Date(time).toLocaleTimeString('vi-VN', { hour:'2-digit', minute:'2-digit' }) : '';
        return `<div class="message ${type}"><div class="msg-bubble">${text}</div><div class="msg-time">${t}</div></div>`;
    }

    function scrollToBottom() { chatMessages.scrollTop = chatMessages.scrollHeight; }

    function sendMessage() {
        const text = messageInput.value.trim();
        if (!text || !currentReceiverId) return;
        const now = new Date().toISOString();
        chatMessages.insertAdjacentHTML('beforeend', formatMessage('sent', text, now));
        messageInput.value = '';
        scrollToBottom();

        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ receiverId: currentReceiverId, messageContent: text }));
        } else {
            setTimeout(() => {
                chatMessages.insertAdjacentHTML('beforeend', formatMessage('received', 'Tuyệt! Mình sẽ xem qua.', new Date().toISOString()));
                scrollToBottom();
            }, 1500);
        }
    }

    btnSend?.addEventListener('click', sendMessage);
    messageInput?.addEventListener('keypress', e => { if (e.key === 'Enter') sendMessage(); });

    async function loadContacts() {
        try {
            const res = await fetch(`${API}/users`);
            if (!res.ok) throw new Error();
            const users = await res.json();
            allContacts = users.filter(u => (u.userId || u.id) !== myUserId);
            if (!allContacts.length) throw new Error('empty');
        } catch (_) {
            allContacts = ALL_MOCK.filter(c => c.userId !== myUserId);
        }
        renderContacts(allContacts);
    }

    loadContacts();
    const urlParams = new URLSearchParams(window.location.search);
    const targetUserId = parseInt(urlParams.get('userId') || '0');
    const targetName   = urlParams.get('name') || '';
    if (targetUserId && targetUserId !== myUserId) {
        const waitAndOpen = setInterval(() => {
            const item = document.querySelector(`.contact-item[data-id="${targetUserId}"]`);
            if (item) {
                clearInterval(waitAndOpen);
                openConversation(targetUserId, decodeURIComponent(targetName), item);
            } else if (allContacts.length > 0) {
                clearInterval(waitAndOpen);
                openConversation(targetUserId, decodeURIComponent(targetName), null);
            }
        }, 100);
        setTimeout(() => clearInterval(waitAndOpen), 3000); 
    }
});