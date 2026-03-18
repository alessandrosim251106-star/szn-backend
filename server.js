const express = require('express');
const app = express();
app.use(express.json());

const servers = new Map();

app.post('/szn/register', (req, res) => {
    const { userId, username, serverId } = req.body;
    if (!servers.has(serverId)) servers.set(serverId, { users: [], lastHeartbeat: Date.now() });
    const server = servers.get(serverId);
    server.users = server.users.filter(u => u.userId != userId);
    server.users.push({ userId, username, lastSeen: Date.now() });
    res.json({ success: true });
});

app.post('/szn/heartbeat/:serverId', (req, res) => {
    const serverId = req.params.serverId;
    if (servers.has(serverId)) servers.get(serverId).lastHeartbeat = Date.now();
    res.json({ success: true });
});

app.get('/szn/users/:serverId', (req, res) => {
    const serverId = req.params.serverId;
    if (servers.has(serverId)) {
        const server = servers.get(serverId);
        server.users = server.users.filter(u => Date.now() - u.lastSeen < 30000);
        res.json(server.users);
    } else {
        res.json([]);
    }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log('SZN Backend live!'));
