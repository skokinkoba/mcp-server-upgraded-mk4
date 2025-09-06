# Connect Another Computer to Ultimate MCP Server

Your Ultimate MCP Server is ready for remote connections!

## Server Information
- **Server IP**: 192.168.0.194
- **Port**: 8888
- **Status**: ✅ Active and accessible
- **Web Interface**: http://192.168.0.194:8888

## Connection Methods

### Method 1: Web Browser Access
Simply open this URL on your other computer:
```
http://192.168.0.194:8888
```

### Method 2: Claude Code Integration

#### Step 1: Copy Configuration
Copy this file to your other computer:
```
D:\Ultimate-MCP-Server\config\REMOTE-CLAUDE-CODE-CONFIG.json
```

#### Step 2: Install on Other Computer
Place the config file at:

**Windows:**
```
%APPDATA%\Claude\claude_desktop_config.json
```

**macOS:**
```
~/Library/Application Support/Claude/claude_desktop_config.json
```

**Linux:**
```
~/.config/claude/claude_desktop_config.json
```

#### Step 3: Restart Claude Code
Restart Claude Code on the other computer to load the new configuration.

## Available Tools
Your other computer will have access to these MCP servers:
- ✅ Ultimate (Port 8888) - Main automation hub
- ✅ Filesystem (Port 8081) - File operations
- ✅ Memory (Port 8082) - Persistent storage  
- ✅ Desktop Control (Port 8096) - Screen capture
- ✅ Playwright (Port 8085) - Web automation
- ✅ Security Scanner (Port 8084) - Vulnerability scanning
- ✅ And 10+ more specialized tools

## Firewall Configuration
If connection fails, run this on the server computer (as administrator):
```cmd
netsh advfirewall firewall add rule name="Ultimate MCP Server" dir=in action=allow protocol=TCP localport=8888
```

## Testing Connection
From your other computer, test with:
```bash
curl http://192.168.0.194:8888/health
```

## Troubleshooting
- Ensure both computers are on the same network
- Check Windows Firewall settings
- Verify server is running: http://localhost:8888 (on server computer)
- Check network connectivity between computers

---
**Ready to connect!** Your Ultimate MCP Server is fully accessible from other computers.