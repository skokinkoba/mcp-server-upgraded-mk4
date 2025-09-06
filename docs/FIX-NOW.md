# FIX THE CONNECTION NOW

## ON OTHER COMPUTER - DO THIS:

### 1. Open PowerShell as Admin and run:
```powershell
# Test connection first
Test-NetConnection -ComputerName 192.168.0.194 -Port 8888
```

### 2. Create this file anywhere (Desktop is fine):
Save as `connect-mcp.bat`:
```batch
@echo off
curl http://192.168.0.194:8888/health
pause
```

### 3. Run it - if you see JSON response, servers are accessible

### 4. Edit Claude Code config:
Location: `%APPDATA%\Claude\claude_desktop_config.json`

Add this EXACT content:
```json
{
  "mcpServers": {
    "ultimate": {
      "command": "curl",
      "args": ["-X", "POST", "-H", "Content-Type: application/json", "-d", "@-", "http://192.168.0.194:8888/mcp"]
    }
  }
}
```

### 5. Restart Claude Code completely

## OR USE NPX (if you have Node.js):

```json
{
  "mcpServers": {
    "ultimate": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-proxy", "http://192.168.0.194:8888/mcp"]
    }
  }
}
```

## TEST IT WORKS:
Ask Claude: "What MCP tools are available?"

If you see capture_full_desktop, automate_desktop_app etc - IT'S WORKING!