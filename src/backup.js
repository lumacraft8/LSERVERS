const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const https = require('https');
const os = require('os');

const BACKUP_TMP = path.join(os.homedir(), '.lserver', 'backups');
if (!fs.existsSync(BACKUP_TMP)) fs.mkdirSync(BACKUP_TMP, { recursive: true });

const compressServer = (serverName) => {
    const fileName = `${serverName}_backup_${new Date().toISOString().slice(0, 10)}.tar.gz`;
    const filePath = path.join(BACKUP_TMP, fileName);
    try {
        execSync(`tar -czf "${filePath}" --exclude="backups" --exclude="logs" .`);
        return filePath;
    } catch (e) {
        return null;
    }
};

const uploadToDropbox = (filePath, token) => {
    return new Promise((resolve, reject) => {
        const fileName = path.basename(filePath);
        const stats = fs.statSync(filePath);
        const fileContent = fs.readFileSync(filePath);

        const options = {
            hostname: 'content.dropboxapi.com',
            path: '/2/files/upload',
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Dropbox-API-Arg': JSON.stringify({
                    path: `/${fileName}`,
                    mode: 'add',
                    autorename: true,
                    mute: false
                }),
                'Content-Type': 'application/octet-stream',
                'Content-Length': stats.size
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => resolve({ success: true, data: JSON.parse(data) }));
        });

        req.on('error', (e) => reject({ success: false, error: e.message }));
        req.write(fileContent);
        req.end();
    });
};

module.exports = { compressServer, uploadToDropbox };