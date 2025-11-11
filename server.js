const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// "public" papkasini statik fayllar uchun ochish
// Yangi kod
app.use(express.static(path.join(__dirname, 'shashka-game/public')));

io.on('connection', (socket) => {
    console.log('Yangi foydalanuvchi ulandi:', socket.id);

    // O'yinchilar bir xonaga qo'shiladi
    socket.on('join_game', (gameData) => {
        // Hozircha oddiy, faqat bitta xona bor deb tasavvur qilamiz
        const room = 'shashka_room';
        socket.join(room);
        // Boshqa o'yinchiga o'yin boshlanganini aytish
        socket.to(room).emit('game_started', gameData);
    });
    
    socket.on('make_move', (moveData) => {
        // Yurishni boshqa o'yinchiga yuborish
        const room = 'shashka_room';
        socket.to(room).emit('move_made', moveData);
    });

    socket.on('disconnect', () => {
        console.log('Foydalanuvchi uzildi:', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`${PORT}-portda server ishga tushdi`));