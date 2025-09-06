# DO THIS NOW - CONNECT CLAUDE CODE FROM OTHER COMPUTER

## ON THIS COMPUTER (192.168.0.194) - 30 SECONDS

1. **RUN THIS NOW** (Right-click, Run as Administrator):
```
setup-all-firewall-rules.bat
```

2. **CHECK SERVERS** - Open browser:
```
http://localhost:8070
```
All should show "Running"

## ON THE OTHER COMPUTER - 2 MINUTES

1. **COPY THIS FILE**:
```
REMOTE-CLAUDE-CODE-CONFIG.json
```

2. **FIND CLAUDE CODE CONFIG**:
- Windows: Press Win+R, type: `%APPDATA%\Claude\`
- Open: `claude_desktop_config.json`

3. **REPLACE ENTIRE FILE** with contents of `REMOTE-CLAUDE-CODE-CONFIG.json`

4. **CLOSE AND REOPEN CLAUDE CODE**

## TEST IMMEDIATELY

Ask Claude Code:
- "List available MCP tools"
- "Use the screenpipe server to capture desktop"

## IF NOT WORKING

Run on THIS computer:
```
curl http://localhost:8888/health
```

Run on OTHER computer:
```
curl http://192.168.0.194:8888/health
```

Should both return: `{"status":"healthy"}`

## THAT'S IT - ALL 17 SERVERS CONNECTED