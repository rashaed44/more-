// الاتصال بالخادم
const socket = io();

// عناصر DOM
const messagesContainer = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');
const usersCountElement = document.getElementById('usersCount');

// استقبال جميع الرسائل عند الاتصال
socket.on('all_messages', (allMessages) => {
    messagesContainer.innerHTML = '';
    allMessages.forEach(message => {
        addMessageToChat(message, false);
    });
});

// استقبال رسالة جديدة من الخادم
socket.on('new_message', (message) => {
    addMessageToChat(message, false);
});

// تحديث عدد المستخدمين المتصلين
socket.on('users_update', (count) => {
    usersCountElement.textContent = count;
});

// إرسال رسالة
function sendMessage() {
    const text = messageInput.value.trim();
    
    if (text === '') return;
    
    // إرسال الرسالة للخادم
    socket.emit('send_message', {
        user: 'أنت', // يمكن تغيير هذا لاسم المستخدم
        text: text
    });
    
    // إضافة الرسالة للشات فوراً (optimistic update)
    addMessageToChat({
        user: 'أنت',
        text: text,
        time: new Date().toLocaleTimeString()
    }, true);
    
    // مسح حقل الإدخال
    messageInput.value = '';
}

// إضافة رسالة للشات
function addMessageToChat(message, isOwnMessage) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isOwnMessage ? 'own' : 'other'}`;
    
    messageDiv.innerHTML = `
        <div class="message-info">
            ${isOwnMessage ? 'أنت' : message.user} • ${message.time}
        </div>
        <div class="message-text">${message.text}</div>
    `;
    
    messagesContainer.appendChild(messageDiv);
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// إرسال بالضغط على Enter
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

// التركيز على حقل الإدخال تلقائياً
messageInput.focus();