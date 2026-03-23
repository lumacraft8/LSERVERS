const fs = require('fs');
const path = require('path');

const DETECTORS = [
    { name: 'Minecraft/Custom', file: 'server.jar', command: 'java -Xmx2G -jar server.jar nogui' },
    { name: 'Minecraft/Paper', file: 'paper.jar', command: 'java -Xmx2G -jar paper.jar nogui' },
    { name: 'Minecraft/Spigot', file: 'spigot.jar', command: 'java -Xmx2G -jar spigot.jar nogui' },
    { name: 'BungeeCord', file: 'bungeecord.jar', command: 'java -jar bungeecord.jar' },
    { name: 'Velocity', file: 'velocity.jar', command: 'java -jar velocity.jar' },
    { name: 'Node.js App', file: 'package.json', command: 'npm start' },
    { name: 'Python Bot', file: 'requirements.txt', command: 'python3 main.py' },
    { name: 'Shell Script', file: 'start.sh', command: './start.sh' }
];

const scanDirectory = (dir = process.cwd()) => {
    const files = fs.readdirSync(dir);
    const found = [];

    DETECTORS.forEach(d => {
        if (files.includes(d.file)) {
            found.push(d);
        }
    });

    return found;
};

module.exports = { scanDirectory };
