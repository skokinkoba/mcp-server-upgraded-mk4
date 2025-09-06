# Connect Claude Code from ANOTHER Computer to Your MCP Servers

## ON THIS COMPUTER (Server - 192.168.0.194)

### Step 1: Open Firewall (Run as Administrator)
```batch
setup-all-firewall.bat
```

### Step 2: Verify Servers Are Running
- Ultimate MCP: http://localhost:8888/health
- Control Centre: http://localhost:8070
- All servers: Ports 8081-8096

## ON THE OTHER COMPUTER (Client with Claude Code)

### Step 1: Find Claude Code Settings
Claude Code stores MCP settings in:
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`
- Mac: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Linux: `~/.config/Claude/claude_desktop_config.json`

### Step 2: Add MCP Server Configuration

Edit the config file and add:

```json
{
  "mcpServers": {
    "ultimate-remote": {
      "command": "node",
      "args": ["-e", "console.log('Remote MCP')"],
      "env": {
        "MCP_URL": "http://192.168.0.194:8888/mcp"
      }
    }
  }
}
```

**OR** if Claude Code supports URL-based connections:

```json
{
  "mcpServers": {
    "ultimate-remote": {
      "url": "http://192.168.0.194:8888/mcp"
    },
    "filesystem-remote": {
      "url": "http://192.168.0.194:8081/mcp"
    },
    "memory-remote": {
      "url": "http://192.168.0.194:8082/mcp"
    },
    "playwright-remote": {
      "url": "http://192.168.0.194:8085/mcp"
    }
  }
}
```

### Step 3: Create Local Proxy (If URL Not Supported)

If Claude Code doesn't support direct URL connections, create this proxy on the OTHER computer:

**mcp-remote-proxy.js:**
```javascript
const { spawn } = require('child_process');
const http = require('http');

// Proxy MCP requests to remote server
const REMOTE_URL = 'http://192.168.0.194:8888/mcp';

process.stdin.on('data', async (data) => {
  try {
    const request = JSON.parse(data.toString());
    
    // Forward to remote MCP server
    const response = await fetch(REMOTE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });
    
    const result = await response.json();
    process.stdout.write(JSON.stringify(result) + '\n');
  } catch (error) {
    process.stdout.write(JSON.stringify({
      error: error.message
    }) + '\n');
  }
});
```

Then in Claude Code config:
```json
{
  "mcpServers": {
    "ultimate-remote": {
      "command": "node",
      "args": ["mcp-remote-proxy.js"]
    }
  }
}
```

### Step 4: Restart Claude Code
Close and reopen Claude Code to load the new MCP configuration.

## TEST THE CONNECTION

From Claude Code on the other computer, ask Claude to:
- "Use the ultimate-remote MCP server to capture the desktop"
- "List available tools from the ultimate-remote server"

## TROUBLESHOOTING

1. **Can't connect?**
   - Check Windows Firewall on server (192.168.0.194)
   - Verify both computers are on same network
   - Test: `curl http://192.168.0.194:8888/health`

2. **Claude Code doesn't see the server?**
   - Check config file location
   - Ensure JSON is valid (no trailing commas)
   - Restart Claude Code completely

3. **Tools not working?**
   - Check server is running: http://192.168.0.194:8070
   - Look at Claude Code logs for errors

## YOUR SERVER IPs:
- Main Server: 192.168.0.194
- Ultimate MCP: Port 8888
- Control Centre: Port 8070
- All MCP Servers: Ports 8081-8096