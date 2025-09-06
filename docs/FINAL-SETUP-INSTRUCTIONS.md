# CONNECT CLAUDE CODE FROM ANOTHER COMPUTER - FINAL SETUP

## ON THIS COMPUTER (192.168.0.194)

### 1. Open Firewall (Run as Administrator)
```
setup-all-firewall.bat
```

### 2. Verify All Servers Running
- Control Centre: http://localhost:8070
- Ultimate MCP: http://localhost:8888
- All servers: Ports 8081-8096

## ON THE OTHER COMPUTER (with Claude Code)

### 1. Copy These Files
Copy from this computer to the other:
- `mcp-stdio-to-http-bridge.js`
- `CLAUDE-CODE-CONFIG-ALL-SERVERS.json`

### 2. Edit Claude Code Config
Location:
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`
- Mac: `~/Library/Application Support/Claude/claude_desktop_config.json`

### 3. Update Paths in Config
In `CLAUDE-CODE-CONFIG-ALL-SERVERS.json`, replace:
```
"C:\\path\\to\\mcp-stdio-to-http-bridge.js"
```
With the actual path where you saved `mcp-stdio-to-http-bridge.js` on the other computer, for example:
```
"C:\\Users\\YourName\\Desktop\\mcp-stdio-to-http-bridge.js"
```

### 4. Merge Config into Claude Code
Copy the contents of `CLAUDE-CODE-CONFIG-ALL-SERVERS.json` into your `claude_desktop_config.json`

### 5. Restart Claude Code
Completely close and reopen Claude Code.

## TEST IT

Ask Claude in Claude Code:
- "List tools from the ultimate server"
- "Use the screenpipe server to capture desktop"
- "Use the filesystem server to list files"

## WHAT YOU GET

All 17 servers accessible:
- **ultimate** - Everything in one (port 8888)
- **filesystem** - File operations (port 8081)
- **memory** - Storage (port 8082)
- **exa** - Search (port 8083)
- **semgrep** - Security (port 8084)
- **playwright** - Browser (port 8085)
- **redis** - Cache (port 8086)
- **postgresql** - Database (port 8087)
- **scheduler** - Tasks (port 8088)
- **screenpipe** - Recording (port 8089)
- **secret-vault** - Secrets (port 8090)
- **slack** - Messaging (port 8091)
- **test-runner** - Testing (port 8092)
- **webhook** - Webhooks (port 8093)
- **pieces** - Snippets (port 8094)
- **ref-tools** - Docs (port 8095)
- **desktop-control** - Desktop (port 8096)

## TROUBLESHOOTING

If not working:
1. Test connection: `curl http://192.168.0.194:8888/health`
2. Check firewall is open
3. Verify bridge path is correct
4. Check Claude Code logs
5. Make sure both computers on same network

## THAT'S IT!
Claude Code on the other computer now has access to ALL your MCP servers!