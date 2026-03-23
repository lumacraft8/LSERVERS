const chalk = require('chalk');
const boxen = require('boxen');
const Table = require('cli-table3');
const optimizer = require('./optimizer');

// PALETA NEON AURORA (AMPLIADA)
const cyan      = chalk.hex('#00FFFF').bold;
const pink      = chalk.hex('#FF00FF').bold;
const green     = chalk.hex('#00FF00').bold;
const yellow    = chalk.hex('#FFFF00').bold;
const red       = chalk.hex('#FF0000').bold;
const white     = chalk.hex('#FFFFFF').bold;
const gray      = chalk.hex('#555555');
const orange    = chalk.hex('#FF8C00').bold; // Nuevo: Naranja Eléctrico
const purple    = chalk.hex('#8A2BE2').bold; // Nuevo: Púrpura
const iceBlue   = chalk.hex('#00BFFF').bold; // Nuevo: Azul Hielo

const getHeader = () => {
    const ascii = `
  ██╗      ███████╗ ███████╗ ██████╗  ██╗   ██╗ ███████╗ ██████╗     
  ██║      ██╔════╝ ██╔════╝ ██╔══██╗ ██║   ██║ ██╔════╝ ██╔══██╗    
  ██║      ███████╗ █████╗   ██████╔╝ ██║   ██║ █████╗   ██████╔╝    
  ██║      ╚════██║ ██╔══╝   ██╔══██╗ ╚██╗ ██╔╝ ██╔══╝   ██╔══██╗    
  ███████╗ ███████║ ███████╗ ██║  ██║  ╚████╔╝  ███████╗ ██║  ██║    
  ╚══════╝ ╚══════╝ ╚══════╝ ╚═╝  ╚═╝   ╚═══╝   ╚══════╝ ╚═╝  ╚═╝`;
    const credits = `      S R X M A T E O   &   L U M A C O R P S T U D I O`;
    return cyan(ascii) + '\n\n' + purple(credits) + '\n' + gray('  ' + '━'.repeat(65));
};

const showInfo = () => {
    const stats = optimizer.getSystemStats();
    console.log(getHeader());
    
    // TABLERO VITAL
    console.log('\n' + boxen(
        iceBlue('  📊  MÉTRICAS DEL SISTEMA\n\n') +
        white('  ▸ CPU: ') + orange(stats.cpu + ' Load') + '\n' +
        white('  ▸ RAM: ') + pink((stats.total - stats.free).toFixed(2) + ' GB') + '\n' +
        white('  ▸ LIB: ') + green(stats.free + ' GB'),
        { padding: 1, borderColor: '#8A2BE2', borderStyle: 'double', title: ' [ SYSTEM CORE ] ' }
    ));

    // NUEVO APARTADO DE COMANDOS
    const cmdBox = cyan('  ⌨️  PROTOCOLO DE OPERACIONES\n\n') +
                   orange('  PASO 1: ') + white('Crea un Workspace para tu modalidad') + '\n' +
                   `  ${iceBlue('lserver -c <nombre_modalidad>')}\n\n` +
                   orange('  PASO 2: ') + white('Sube tu .jar y adapta la modalidad') + '\n' +
                   `  ${iceBlue('lserver -a <nombre_modalidad>')}`;

    console.log(boxen(cmdBox, {
        padding: 1, 
        borderColor: '#FF8C00', 
        borderStyle: 'round', 
        margin: { top: 1 },
        title: ' [ GUÍA DE INICIO RÁPIDO ] ',
        titleAlignment: 'left'
    }));
};

const renderTable = (servers = []) => {
    const table = new Table({
        head: [iceBlue('ID'), pink('MODALIDAD'), cyan('ESTADO'), orange('CPU'), green('MEM')],
        style: { head: [], border: ['magenta'] }
    });
    if (servers.length === 0) {
        table.push([{ content: gray('No hay modalidades. Usa `lserver -c <nombre>` para empezar.'), colSpan: 5, hAlign: 'center' }]);
    } else {
        servers.forEach(s => {
            table.push([
                white(s.id || '-'), pink(s.name), 
                s.online ? green('● ONLINE') : red('○ OFFLINE'),
                orange(s.cpu || '0%'), green(s.mem || '0MB')
            ]);
        });
    }
    console.log('\n' + table.toString() + '\n');
};

module.exports = { showInfo, renderTable, getHeader, cyan, pink, green, success: green, error: red, highlight: yellow, warning: orange, iceBlue, purple };