# 🚀 EASY REMOTE ACCESS - ALL SERVERS

## Step 1: On THIS Computer (Host)
**Right-click and Run as Administrator:**
```
setup-all-firewall.bat
```

## Step 2: On OTHER Computer (Client)

### Option A: Use ALL Servers (Recommended!)
Copy the entire contents of `REMOTE-ALL-SERVERS-CONFIG.json` to your Claude/VS Code/Cursor settings.

### Option B: Use Only Ultimate Server (Has Everything!)
Just add this to your MCP settings:
```json
{
  "mcpServers": {
    "ultimate": {
      "url": "http://192.168.0.194:8888/mcp"
    }
  }
}
```

## Step 3: Test Connection
Open browser on other computer:
- **Control Centre:** http://192.168.0.194:8070
- **Health Check:** http://192.168.0.194:8888/health

## What You Get:

### With Ultimate Server (Port 8888):
✅ ALL 16 server features in ONE
✅ Desktop viewing & control
✅ Screenpipe 24/7 recording
✅ OCR & Computer Vision
✅ Everything!

### With Individual Servers:
- Port 8081: Filesystem
- Port 8082: Memory
- Port 8083: Exa Search
- Port 8084: Semgrep Security
- Port 8085: Playwright
- Port 8086: Redis
- Port 8087: PostgreSQL
- Port 8088: Scheduler
- Port 8089: Screenpipe
- Port 8090: Secret Vault
- Port 8091: Slack
- Port 8092: Test Runner
- Port 8093: Webhooks
- Port 8094: Pieces
- Port 8095: Ref Tools
- Port 8096: Desktop Control

## Your Server Details:
- **Host IP:** 192.168.0.194
- **Control Centre:** Port 8070
- **Ultimate MCP:** Port 8888
- **All servers:** Ports 8081-8096

## That's it! All servers are now accessible from any computer on your network!