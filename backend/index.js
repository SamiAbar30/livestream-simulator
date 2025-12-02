const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const Simulation = require('./simulation');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all origins for tunneling
        methods: ["GET", "POST"]
    }
});

const simulation = new Simulation(io);

io.on('connection', (socket) => {
    console.log('A user connected');

    // Send initial state
    socket.emit('viewersUpdate', { count: simulation.viewers });

    socket.on('updateSettings', (settings) => {
        simulation.updateSettings(settings);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

// Start the simulation immediately when server starts
simulation.start();

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use.`);
        console.error(`Please close the process running on port ${PORT} and try again.`);
        process.exit(1);
    } else {
        console.error('Server error:', e);
    }
});

// Graceful shutdown
const shutdown = () => {
    console.log('Shutting down server...');
    simulation.stop();
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
