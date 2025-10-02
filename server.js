const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// تخزين الرسائل والمستخدمين
let messages = [];
let connectedUsers = new Set();

// خدمة الملفات الثابتة
app.use(express.static(path.join(__dirname, 'public')));

// الصفحة الرئيسية
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// التعامل مع الاتصالات المباشرة
io.on('connection', (socket) => {
    console.log('مستخدم جديد انضم:', socket.id);
    connectedUsers.add(socket.id);
    
    // تحديث عدد المستخدمين للجميع
    updateUsersCount();
    
    // إرسال كل الرسائل للمستخدم الجديد
    socket.emit('all_messages', messages);
    
    // استقبال رسالة جديدة
    socket.on('send_message', (data) => {
        const newMessage = {
            id: Date.now(),
            user: data.user || 'مستخدم',
            text: data.text,
            time: new Date().toLocaleTimeString(),
            socketId: socket.id
        };
        
        messages.push(newMessage);
        
        // إرسال الرسالة لجميع المستخدمين
        io.emit('new_message', newMessage);
    });
    
    // عندما يغادر المستخدم
    socket.on('disconnect', () => {
        console.log('مستخدم غادر:', socket.id);
        connectedUsers.delete(socket.id);
        updateUsersCount();
    });
});

function updateUsersCount() {
    io.emit('users_update', connectedUsers.size);
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`✅ الخادم شغال على http://localhost:${PORT}`);
    console.log(`💬 تطبيق الدردشة جاهز للاستخدام!`);
});