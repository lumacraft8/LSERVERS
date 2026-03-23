const fs = require('fs');
const path = require('path');
const os = require('os');

const CONFIG_DIR = path.join(os.homedir(), '.lserver');
const SERVERS_FILE = path.join(CONFIG_DIR, 'servers.json');

if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
}

const loadServers = () => {
    if (!fs.existsSync(SERVERS_FILE)) return [];
    try {
        const data = fs.readFileSync(SERVERS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (e) { return []; }
};

const saveServers = (servers) => {
    fs.writeFileSync(SERVERS_FILE, JSON.stringify(servers, null, 4));
};

const addServer = (name, command, port = 'localhost', serverPath = process.cwd()) => {
    const servers = loadServers();
    const newServer = {
        id: servers.length + 1,
        name: name,
        command: command,
        port: port,
        path: serverPath, // GUARDAMOS LA RUTA REAL
        online: false,
        pid: null,
        uptime: '0s',
        cpu: '0%',
        mem: '0MB'
    };
    servers.push(newServer);
    saveServers(servers);
    return newServer;
};

const removeServer = (name) => {
    let servers = loadServers();
    const exists = servers.find(s => s.name === name);
    if (!exists) return false;
    servers = servers.filter(s => s.name !== name);
    saveServers(servers);
    return true;
};

module.exports = { loadServers, saveServers, addServer, removeServer, CONFIG_DIR };