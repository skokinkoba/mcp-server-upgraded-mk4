# Connect Ultimate MCP Server to Another Computer

## Quick Setup

Your Ultimate MCP Server is already configured for remote access! It's running on `0.0.0.0:8888` which means it accepts connections from any computer on your network.

## Connection Details

**Your Server IP:** `192.168.0.194`
**Port:** `8888`
**Control Centre:** Port `8070`

## Step 1: Enable Firewall (On This Computer)

Run as Administrator:
```batch
setup-ultimate-firewall.bat
```

Or manually:
```cmd
netsh advfirewall firewall add rule name="Ultimate MCP Server" dir=in action=allow protocol=TCP localport=8888
netsh advfirewall firewall add rule name="MCP Control Centre" dir=in action=allow protocol=TCP localport=8070
```

## Step 2: Connect From Other Computer

### For Claude Desktop / VS Code / Cursor

On your other computer, add this to your MCP configuration:

```json
{
  "mcpServers": {
    "ultimate-remote": {
      "url": "http://192.168.0.194:8888/mcp"
    }
  }
}
```

### For Web Browser Access

Open in browser on other computer:
- **Control Centre:** http://192.168.0.194:8070
- **Health Check:** http://192.168.0.194:8888/health
- **Capabilities:** http://192.168.0.194:8888/api/capabilities

### For Python/Node.js Client

```python
import requests

# Test connection
response = requests.post(
    "http://192.168.0.194:8888/mcp",
    json={
        "jsonrpc": "2.0",
        "method": "tools/list",
        "params": {},
        "id": 1
    }
)
print(response.json())
```

## Step 3: Test Remote Desktop Viewing

From the other computer, you can:

1. **View Desktop:** Call `capture_full_desktop` tool
2. **Control Desktop:** Call `automate_desktop_app` tool
3. **Monitor Activity:** Call `monitor_system_events` tool

## Features Available Remotely

✅ **Desktop Viewing** - See the entire desktop
✅ **App Control** - Control any application
✅ **Screen Recording** - 24/7 Screenpipe recording
✅ **OCR** - Read text from screen
✅ **Computer Vision** - Find and click elements
✅ **System Monitoring** - Track all events
✅ **All 16 MCP Features** - Everything works remotely!

## Security Notes

⚠️ **Warning:** This opens your computer to network access. Only use on trusted networks.

To restrict access to specific IPs:
```cmd
netsh advfirewall firewall add rule name="Ultimate MCP Restricted" dir=in action=allow protocol=TCP localport=8888 remoteip=192.168.0.100
```

## Troubleshooting

1. **Can't connect?**
   - Check Windows Firewall is configured
   - Verify server is running: `curl http://192.168.0.194:8888/health`
   - Check both computers are on same network

2. **Permission denied?**
   - Run firewall setup as Administrator
   - Check Windows Defender settings

3. **Server not responding?**
   - Verify it's running: Check http://localhost:8888/health locally
   - Restart server: `python ultimate-automation-mcp.py`

## Mobile Access

You can even access from mobile devices on same WiFi:
- Open mobile browser to: http://192.168.0.194:8070

## The Ultimate MCP Server is now accessible from anywhere on your network!

This gives you:
- Remote desktop viewing (better than Playwright!)
- Full desktop control
- All 16 MCP server features
- Works from any device on your network