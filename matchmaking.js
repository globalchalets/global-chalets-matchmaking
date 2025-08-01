const fs = require('fs');
const log = fs.createWriteStream('app.log', { flags: 'a' });
console.log = (...args) => log.write(args.join(' ') + '\n');
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 443 });

let rooms = {};

wss.on('connection', ws => {
    console.log('New connection');
    ws.on('message', message => {
        let data = JSON.parse(message);
        console.log('Received:', data);
        if (data.type === 'create') {
            rooms[data.room] = { host: ws, ip: data.ip, port: data.port, clients: [] };
            ws.send(JSON.stringify({ type: 'created', room: data.room }));
            console.log('Room created:', data.room);
        } else if (data.type === 'join') {
            if (rooms[data.room]) {
                rooms[data.room].clients.push(ws);
                ws.send(JSON.stringify({ type: 'joined', ip: rooms[data.room].ip, port: rooms[data.room].port }));
                rooms[data.room].host.send(JSON.stringify({ type: 'client_joined', clientId: data.clientId }));
                console.log('Client joined room:', data.room);
            } else {
                ws.send(JSON.stringify({ type: 'error', message: 'Room not found' }));
                console.log('Room not found:', data.room);
            }
        }
    });
});

console.log('Matchmaking server running on port', process.env.PORT || 443);