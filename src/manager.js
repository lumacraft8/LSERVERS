const pty = require('node-pty');
const fs = require('fs');
const path = require('path');
const os = require('os');
const net = require('net');
const config = require('./config');

const RUN_DIR = path.join(os.homedir(), '.lserver', 'run');
const LOG_DIR = path.join(os.homedir(), '.lserver', 'logs');

[RUN_DIR, LOG_DIR].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const manualStops = new Set();

const startServer = (serverName) => {
    const servers = config.loadServers();
    const server = servers.find(s => s.name === serverName);
    if (!server) return { success: false, message: 'Servidor no encontrado.' };
    
    const socketPath = path.join(RUN_DIR, `${serverName}.sock`);
    if (fs.existsSync(socketPath)) {
        try { fs.unlinkSync(socketPath); } catch (e) {}
    }

    const shell = os.platform() === 'win32' ? 'powershell.exe' : 'bash';
    const ptyProcess = pty.spawn(shell, ['-c', server.command], {
        name: 'xterm-color',
        cols: 100, rows: 30,
        cwd: server.path || process.cwd(),
        env: process.env
    });

    const logPath = path.join(LOG_DIR, `${serverName}.log`);
    const logStream = fs.createWriteStream(logPath, { flags: 'a' });

    const socketServer = net.createServer((socket) => {
        const onData = (data) => socket.write(data);
        ptyProcess.onData(onData);
        socket.on('data', (data) => ptyProcess.write(data));
        socket.on('end', () => ptyProcess.removeListener('data', onData));
        socket.on('error', () => {}); // Ignorar errores de socket individual
    });

    socketServer.listen(socketPath);

    server.online = true;
    server.pid = ptyProcess.pid;
    config.saveServers(config.loadServers().map(s => s.name === serverName ? server : s));

    ptyProcess.onData(data => logStream.write(data));

    ptyProcess.onExit(({ exitCode }) => {
        server.online = false;
        server.pid = null;
        config.saveServers(config.loadServers().map(s => s.name === serverName ? server : s));
        if (fs.existsSync(socketPath)) {
            try { fs.unlinkSync(socketPath); } catch (e) {}
        }
        
        if (!manualStops.has(serverName)) {
            logStream.write(`\n[LServers] Reiniciando en 5s...\n`);
            setTimeout(() => {
                if (!manualStops.has(serverName)) startServer(serverName);
            }, 5000);
        }
        manualStops.delete(serverName);
        logStream.end();
        socketServer.close();
    });

    return { success: true, pid: ptyProcess.pid };
};

const attachServer = (serverName) => {
    const socketPath = path.join(RUN_DIR, `${serverName}.sock`);
    if (!fs.existsSync(socketPath)) return { success: false, message: 'El servidor no está en ejecución.' };

    const socket = net.createConnection(socketPath);

    // MANEJO SENIOR DE ERRORES DE CONEXION
    socket.on('error', (err) => {
        if (err.code === 'ECONNREFUSED') {
            // EL SOCKET EXISTE PERO NADIE ESCUCHA -> LIMPIAR BASURA
            if (fs.existsSync(socketPath)) fs.unlinkSync(socketPath);
            console.log('\n ⚠️  Se detectó un proceso huérfano. Limpiando...');
            console.log(' ❌ El servidor no está respondiendo. Intenta iniciarlo de nuevo.\n');
        } else {
            console.log('\n ❌ Error de conexión: ' + err.message);
        }
        process.exit(1);
    });

    process.stdin.setRawMode(true);
    process.stdin.resume();

    let ctrlAPressed = false;
    process.stdin.on('data', (data) => {
        if (data[0] === 1) { ctrlAPressed = true; return; }
        if (ctrlAPressed && data[0] === 100) {
            socket.end();
            process.stdin.setRawMode(false);
            process.stdin.pause();
            process.stdout.write('\n\n 📺 [DETACHED] El servidor sigue en fondo.\n');
            process.exit(0);
        }
        ctrlAPressed = false;
        socket.write(data);
    });

    socket.on('data', (data) => process.stdout.write(data));
    socket.on('end', () => {
        process.stdin.setRawMode(false);
        process.stdin.pause();
        process.exit(0);
    });

    return { success: true };
};

const stopServer = (serverName) => {
    const servers = config.loadServers();
    const server = servers.find(s => s.name === serverName);
    if (server && server.pid) {
        manualStops.add(serverName);
        try { process.kill(server.pid, 'SIGKILL'); return true; } catch (e) { return false; }
    }
    return false;
};

module.exports = { startServer, attachServer, stopServer };