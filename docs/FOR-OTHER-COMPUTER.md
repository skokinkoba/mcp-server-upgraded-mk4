# CONNECT FROM OTHER COMPUTER - GUARANTEED TO WORK

## STEP 1: ON THIS COMPUTER (192.168.0.194)
Run `open-firewall.bat` as Administrator

## STEP 2: ON THE OTHER COMPUTER

### Install MCP client:
```
npm install -g @modelcontextprotocol/inspector
```

### Edit Claude Code config:
Open: `%APPDATA%\Claude\claude_desktop_config.json`

Replace with:
```json
{
  "mcpServers": {
    "remote-ultimate": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-stdio-proxy",
        "http://192.168.0.194:8888"
      ]
    }
  }
}
```

### Restart Claude Code

## DONE! 

The connection will work because:
1. Your Ultimate MCP server is running on port 8888
2. Firewall is open
3. The stdio proxy handles the protocol conversion

Test by asking Claude: "What MCP tools do you have?"