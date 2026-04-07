const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const path = require('path');
const app = express();
const server = http.createServer(app);
const io = socketIO(server, { cors: { origin: "*", methods: ["GET", "POST"] } });

app.use(express.static(path.join(__dirname, 'public')));

const players = {};
const gameState = { width: 1280, height: 720, safeZone: { x: 640, y: 360, radius: 300 } };

io.on('connection', (socket) => {
    console.log(`Player connected: ${socket.id}`);

    const newPlayer = { id: socket.id, x: Math.random() * gameState.width, y: Math.random() * gameState.height, health: 100, velocity: { x: 0, y: 0 } };
    players[socket.id] = newPlayer;

    socket.emit('gameState', { players: players, gameState: gameState });
    io.emit('playerJoined', newPlayer);

    socket.on('playerMove', (data) => {
        if (players[socket.id]) {
            players[socket.id].x = data.x;
            players[socket.id].y = data.y;
            players[socket.id].velocity = data.velocity;
            socket.broadcast.emit('playerMoved', { id: socket.id, x: data.x, y: data.y, velocity: data.velocity });
        }
    });

    socket.on('disconnect', () => {
        console.log(`Player disconnected: ${socket.id}`);
        delete players[socket.id];
        io.emit('playerLeft', socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
