const os = require('os');
const fs = require('fs');

const getSystemStats = () => {
    const totalMem = os.totalmem() / (1024 ** 3); // GB
    const freeMem = os.freemem() / (1024 ** 3);  // GB
    
    // Detectar SWAP en Linux
    let swapTotal = 0;
    try {
        const meminfo = fs.readFileSync('/proc/meminfo', 'utf8');
        const swapLine = meminfo.split('\n').find(l => l.startsWith('SwapTotal'));
        swapTotal = parseInt(swapLine.replace(/\D/g, '')) / (1024 * 1024); // GB
    } catch (e) {
        swapTotal = 0;
    }

    return {
        total: totalMem.toFixed(2),
        free: freeMem.toFixed(2),
        swap: swapTotal.toFixed(2),
        cpu: os.loadavg()[0].toFixed(2)
    };
};

const getOptimizedFlags = (type, ramInGB, fileName = 'server.jar') => {
    // RAM en Megabytes para flags que lo requieran
    const ramMB = ramInGB * 1024;

    switch (type) {
        case 'Minecraft/Paper':
            return `java -Xms${ramMB}M -Xmx${ramMB}M -XX:+UseG1GC -XX:+ParallelRefProcEnabled -XX:MaxGCPauseMillis=200 -XX:+UnlockExperimentalVMOptions -XX:+DisableExplicitGC -XX:+AlwaysPreTouch -XX:G1NewSizePercent=30 -XX:G1MaxNewSizePercent=40 -XX:G1HeapRegionSize=8M -XX:G1ReservePercent=20 -XX:G1HeapWastePercent=5 -XX:G1MixedGCCountTarget=4 -XX:InitiatingHeapOccupancyPercent=15 -XX:G1MixedGCLiveThresholdPercent=90 -XX:G1RSetUpdatingPauseTimePercent=5 -XX:SurvivorRatio=32 -XX:+PerfDisableSharedMem -XX:MaxTenuringThreshold=1 -Dusing.aikars.flags=https://mcflags.emc.gs -Dterminal.jline=false -jar ${fileName} nogui`;
        
        case 'Velocity':
            // Velocity brilla con G1GC y optimizaciones de red
            return `java -Xms${ramMB}M -Xmx${ramMB}M -XX:+UseG1GC -XX:G1HeapRegionSize=4M -XX:+UnlockExperimentalVMOptions -XX:+ParallelRefProcEnabled -XX:+AlwaysPreTouch -XX:MaxGCPauseMillis=200 -jar ${fileName}`;

        case 'BungeeCord':
            // Bungee es más simple, flags de memoria estática bastan
            return `java -Xms${ramMB}M -Xmx${ramMB}M -jar ${fileName}`;
            
        case 'Node.js App':
            return `node --max-old-space-size=${ramMB} index.js`;
            
default:
            return `java -Xmx${ramMB}M -jar ${fileName}`;
    }
};

module.exports = { getSystemStats, getOptimizedFlags };