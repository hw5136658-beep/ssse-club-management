import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..', '..');
const binDir = path.resolve(rootDir, 'server', 'bin');
const cloudflaredExe = path.join(binDir, 'cloudflared.exe');
const tunnelUrlFile = path.join(rootDir, 'tunnel_url.txt');

let currentTunnelUrl = null;
let tunnelProcess = null;

// Check if a saved URL already exists in tunnel_url.txt
if (fs.existsSync(tunnelUrlFile)) {
  try {
    const saved = fs.readFileSync(tunnelUrlFile, 'utf8').trim();
    if (saved.startsWith('https://')) {
      currentTunnelUrl = saved;
    }
  } catch (e) {
    // ignore
  }
}

export function getTunnelUrl() {
  // Always check file first in case an external tunnel wrote to it
  if (fs.existsSync(tunnelUrlFile)) {
    try {
      const saved = fs.readFileSync(tunnelUrlFile, 'utf8').trim();
      if (saved.startsWith('https://')) {
        currentTunnelUrl = saved;
      }
    } catch (e) {
      // ignore
    }
  }
  return currentTunnelUrl;
}

export function setTunnelUrl(url) {
  currentTunnelUrl = url;
  try {
    fs.writeFileSync(tunnelUrlFile, url, 'utf8');
  } catch (e) {
    console.error('Failed to write tunnel_url.txt:', e);
  }
}

export function startTunnel(port = 5000) {
  if (tunnelProcess) {
    return currentTunnelUrl;
  }

  if (!fs.existsSync(cloudflaredExe)) {
    console.log('ℹ️ cloudflared executable not found in server/bin. Public tunnel auto-start skipped.');
    return null;
  }

  try {
    console.log('🌐 Starting Cloudflare Public Tunnel for instant worldwide phone access...');
    tunnelProcess = spawn(cloudflaredExe, ['tunnel', '--url', `http://127.0.0.1:${port}`], {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe']
    });

    const urlRegex = /https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/;

    function handleData(data) {
      const text = data.toString();
      const match = text.match(urlRegex);
      if (match) {
        currentTunnelUrl = match[0];
        try {
          fs.writeFileSync(tunnelUrlFile, currentTunnelUrl, 'utf8');
        } catch (e) {}
        console.log(`\n===============================================================`);
        console.log(`🌍 PUBLIC INTERNET URL (WORKS ON ANY PHONE / 4G / 5G / ANYWHERE):`);
        console.log(`👉 ${currentTunnelUrl}`);
        console.log(`===============================================================\n`);
      }
    }

    tunnelProcess.stdout.on('data', handleData);
    tunnelProcess.stderr.on('data', handleData);

    tunnelProcess.on('exit', (code) => {
      console.log(`Cloudflare tunnel exited with code ${code}`);
      tunnelProcess = null;
    });

    process.on('exit', () => {
      if (tunnelProcess) {
        try { tunnelProcess.kill(); } catch (e) {}
      }
    });

    return currentTunnelUrl;
  } catch (err) {
    console.error('Failed to spawn Cloudflare tunnel:', err);
    return null;
  }
}
