const blessed = require('blessed');
const contrib = require('blessed-contrib');
const config = require('./config');
const manager = require('./manager');
const scanner = require('./scanner');
const optimizer = require('./optimizer');
const ui = require('./ui');
const fs = require('fs');
const path = require('path');
const inquirer = require('inquirer');
const { spawn } = require('child_process');
const os = require('os');

const LOG_DIR = path.join(os.homedir(), '.lserver', 'logs');

const startDashboard = () => {
    const screen = blessed.screen({ smartCSR: true, title: 'LServers', fullUnicode: true });
    const grid = new contrib.grid({rows: 12, cols: 12, screen: screen});

    grid.set(0, 0, 4, 12, blessed.text, { content: ui.getHeader(), tags: true, align: 'center' });
    
    const list = grid.set(4, 0, 6, 4, blessed.list, {
        label: ' MODALIDADES ',
        keys: true,
        vi: true,
        mouse: true,
        border: { type: 'line', fg: '#00BFFF' }, // iceBlue
        style: { selected: { bg: '#8A2BE2', fg: 'white', bold: true }, label: { fg: '#00BFFF', bold: true } }, // purple selected
        tags: true
    });
    
    const logBox = grid.set(4, 4, 6, 8, contrib.log, { 
        label: ' LIVE PREVIEW ',
        border: { type: 'line', fg: '#FF8C00' }, // orange
        style: { fg: 'white', label: { fg: '#FF8C00', bold: true } },
        bufferLength: 30
    });

    const helpBar = grid.set(10, 0, 2, 12, blessed.text, {
        content: `\n {bold}CONTROL:{/bold} {cyan-fg}[N]{/cyan-fg} Crear | {green-fg}[ENT]{/green-fg} Ver | {magenta-fg}[B]{/magenta-fg} Eliminar | {red-fg}[K]{/red-fg} Kill`,
        tags: true, align: 'center',valign: 'middle', border: { type: 'line', fg: 'gray' }
    });

    const refreshList = () => {
        const servers = config.loadServers();
        const items = servers.map(s => ` ${(s.online ? '{green-fg}●{/green-fg}' : '{red-fg}○{/red-fg}')} ${s.name}`);
        list.setItems(items);
        screen.render();
    };

    // LOG PREVIEW EN VIVO
    list.on('select item', (item, index) => {
        if (!item) return;
        const name = item.getText().replace(/\{[^\}]+\}/g, '').trim().substring(2);
        const logPath = path.join(LOG_DIR, `${name}.log`);
        
        logBox.logLines = []; // Clear log box
        
        if (fs.existsSync(logPath)) {
            try {
                // Leer las últimas líneas (forma segura sincrona para el panel)
                const content = fs.readFileSync(logPath, 'utf8');
                const lines = content.split('\n').slice(-20); // Últimas 20 líneas
                lines.forEach(l => {
                    if (l.trim()) logBox.log(l.trim());
                });
            } catch(e) {
                logBox.log('{red-fg}Error leyendo log...{/red-fg}');
            }
        } else {
            logBox.log('{gray-fg}No hay logs disponibles para esta modalidad.{/gray-fg}');
        }
        screen.render();
    });

    // --- ACCION: CREAR WORKSPACE (N) ---
    screen.key(['n'], async () => {
        screen.destroy(); // Apagamos el panel temporalmente
        
        // PURGA SENIOR DE TECLADO
        process.stdin.removeAllListeners('data');
        process.stdin.removeAllListeners('keypress');
        if (process.stdin.isTTY) process.stdin.setRawMode(false);
        process.stdin.resume();
        
        process.stdout.write('\x1bc'); 
        console.log(ui.getHeader());

        console.log(ui.iceBlue('\n ⚙️  Creando nuevo Workspace'));
        const ans = await inquirer.prompt([
            { type: 'input', name: 'name', message: 'Nombre de la modalidad:' },
            { type: 'input', name: 'ram', message: 'RAM a reservar (GB):', default: '2' }
        ]);
        
        if (ans.name) {
            const workspacePath = path.join(process.cwd(), ans.name);
            if (fs.existsSync(workspacePath)) {
                console.log(ui.error(`\n ❌ ERROR: La carpeta "${ans.name}" ya existe.\n`));
            } else {
                fs.mkdirSync(workspacePath);
                const cmd = optimizer.getOptimizedFlags('Minecraft/Paper', parseFloat(ans.ram), 'server.jar');
                config.addServer(ans.name, cmd, 'localhost', workspacePath);
                console.log(ui.success(`\n ✅ Workspace creado en: ${workspacePath}\n Sube tu .jar a esa carpeta y usa "lserver -a ${ans.name}" para adaptarlo.`));
            }
        }

        console.log(ui.cyan('\n ⏳ Volviendo al Mega Panel en 3 segundos...'));
        setTimeout(() => {
            startDashboard(); // Reiniciamos el panel
        }, 3000);
    });

    // --- ACCION: ELIMINAR MODALIDAD (B) ---
    screen.key(['b'], async () => {
        const servers = config.loadServers();
        if (servers.length === 0) {
            showMsg('{red-fg}Error:{/red-fg} No hay modalidades para eliminar.');
            return;
        }

        screen.destroy(); // Apagamos el panel temporalmente
        
        process.stdin.removeAllListeners('data');
        process.stdin.removeAllListeners('keypress');
        if (process.stdin.isTTY) process.stdin.setRawMode(false);
        process.stdin.resume();
        
        process.stdout.write('\x1bc'); 
        console.log(ui.getHeader());

        console.log(ui.orange('\n 🗑️  Eliminar Modalidad'));
        const ans = await inquirer.prompt([
            {
                type: 'list',
                name: 'serverToDelete',
                message: 'Selecciona la modalidad a eliminar (No borra archivos físicos):',
                choices: servers.map(s => s.name)
            }
        ]);
        
        if (ans.serverToDelete) {
            manager.stopServer(ans.serverToDelete); // Detener por seguridad
            config.removeServer(ans.serverToDelete);
            console.log(ui.success(`\n ✅ Modalidad "${ans.serverToDelete}" eliminada de LServers.`));
        }

        console.log(ui.cyan('\n ⏳ Volviendo al Mega Panel en 2 segundos...'));
        setTimeout(() => {
            startDashboard();
        }, 2000);
    });

    function showMsg(text) {
        const m = blessed.message({ parent: screen, top: 'center', left: 'center', border: 'line' });
        m.display(text, 3);
    }
    
    // ... (resto de la lógica de K, ENTER, etc)
    screen.key(['q', 'C-c', 'escape'], () => process.exit(0));
    screen.key(['k'], () => {
        if (!list.getScreenLines()[list.selected]) return;
        const sel = list.getScreenLines()[list.selected].replace(/\{[^\}]+\}/g, '').trim().substring(2);
        if (manager.stopServer(sel)) { showMsg(`{red-fg}Detenido:{/red-fg} ${sel}`); refreshList(); }
    });
    list.on('select', (item) => {
        if (!item) return;
        const name = item.getText().replace(/\{[^\}]+\}/g, '').trim().substring(2);
        screen.destroy();
        manager.attachServer(name);
    });

    refreshList();
    list.focus();
    screen.render();
};

module.exports = { startDashboard };
