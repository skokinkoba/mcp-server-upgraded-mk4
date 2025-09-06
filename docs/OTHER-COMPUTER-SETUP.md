# SETUP CLAUDE CODE ON OTHER COMPUTER

## FILES TO COPY TO OTHER COMPUTER
1. `simple-mcp-bridge.js` 
2. This instruction file

## STEPS ON OTHER COMPUTER

### 1. Save the Bridge File
Save `simple-mcp-bridge.js` to a location like:
- `C:\Users\YourName\Desktop\simple-mcp-bridge.js`

### 2. Find Claude Code Config
Open File Explorer and go to:
```
%APPDATA%\Claude\
```

Open the file: `claude_desktop_config.json`

### 3. Add This Configuration
Replace the entire contents with:

```json
{
  "mcpServers": {
    "ultimate": {
      "command": "node",
      "args": ["C:\\Users\\YourName\\Desktop\\simple-mcp-bridge.js", "8888"]
    },
    "filesystem": {
      "command": "node",
      "args": ["C:\\Users\\YourName\\Desktop\\simple-mcp-bridge.js", "8081"]
    },
    "memory": {
      "command": "node",
      "args": ["C:\\Users\\YourName\\Desktop\\simple-mcp-bridge.js", "8082"]
    },
    "screenpipe": {
      "command": "node",
      "args": ["C:\\Users\\YourName\\Desktop\\simple-mcp-bridge.js", "8089"]
    },
    "desktop-control": {
      "command": "node",
      "args": ["C:\\Users\\YourName\\Desktop\\simple-mcp-bridge.js", "8096"]
    }
  }
}
```

### 4. Update the Path
Replace `C:\\Users\\YourName\\Desktop\\` with the actual path where you saved `simple-mcp-bridge.js`

### 5. Restart Claude Code
1. Close Claude Code completely
2. Open Claude Code again

### 6. Test Connection
Ask Claude:
- "List available MCP tools"
- "What MCP servers are connected?"

## VERIFY IT'S WORKING

From the OTHER computer, test the connection:
```
curl http://192.168.0.194:8888/health
```

Should return: `{"status":"ok"}`

## TROUBLESHOOTING

If not working:
1. Make sure Node.js is installed on the other computer
2. Check Windows Firewall on THIS computer (192.168.0.194)
3. Both computers must be on the same network
4. Try pinging: `ping 192.168.0.194`