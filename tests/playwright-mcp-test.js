const { chromium } = require('playwright');
const http = require('http');

async function testMCPServer() {
  console.log('=== PLAYWRIGHT MCP SERVER DEBUGGER ===\n');
  
  // Test 1: Direct HTTP test
  console.log('[1] Testing direct HTTP access to MCP server...');
  const testRequest = {
    jsonrpc: '2.0',
    method: 'initialize',
    params: { protocolVersion: '0.1.0', capabilities: {} },
    id: 1
  };
  
  const options = {
    hostname: '192.168.0.194',
    port: 8888,
    path: '/mcp',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(JSON.stringify(testRequest))
    }
  };
  
  await new Promise((resolve) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        console.log('Response Status:', res.statusCode);
        console.log('Response:', data);
        resolve();
      });
    });
    
    req.on('error', (e) => {
      console.log('ERROR:', e.message);
      resolve();
    });
    
    req.write(JSON.stringify(testRequest));
    req.end();
  });
  
  // Test 2: Browser-based testing
  console.log('\n[2] Testing with Playwright browser...');
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // Check control centre
  console.log('Checking Control Centre...');
  await page.goto('http://localhost:8070');
  await page.waitForTimeout(1000);
  const controlTitle = await page.title();
  console.log('Control Centre Title:', controlTitle);
  
  // Check Ultimate MCP health
  console.log('\nChecking Ultimate MCP health endpoint...');
  await page.goto('http://localhost:8888/health');
  const healthContent = await page.content();
  console.log('Health response received:', healthContent.includes('ultimate-automation-mcp'));
  
  // Test from remote IP
  console.log('\n[3] Testing remote access (as if from another computer)...');
  await page.goto('http://192.168.0.194:8888/health');
  const remoteContent = await page.content();
  console.log('Remote access working:', remoteContent.includes('ultimate-automation-mcp'));
  
  // Test MCP protocol via fetch
  console.log('\n[4] Testing MCP protocol via browser fetch...');
  const mcpResponse = await page.evaluate(async () => {
    try {
      const response = await fetch('http://192.168.0.194:8888/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'tools/list',
          params: {},
          id: 2
        })
      });
      return await response.text();
    } catch (e) {
      return 'Error: ' + e.message;
    }
  });
  console.log('MCP tools/list response:', mcpResponse);
  
  // Test bridge script
  console.log('\n[5] Testing bridge script connection...');
  const { spawn } = require('child_process');
  const bridge = spawn('node', ['working-bridge.js']);
  
  bridge.stderr.on('data', (data) => {
    console.log('Bridge stderr:', data.toString());
  });
  
  bridge.stdout.on('data', (data) => {
    console.log('Bridge response:', data.toString());
  });
  
  // Send test message to bridge
  bridge.stdin.write(JSON.stringify(testRequest) + '\n');
  
  await page.waitForTimeout(2000);
  
  bridge.kill();
  
  // Screenshot final state
  await page.goto('http://localhost:8070');
  await page.screenshot({ path: 'mcp-test-result.png' });
  console.log('\nScreenshot saved: mcp-test-result.png');
  
  await browser.close();
  console.log('\n=== TEST COMPLETE ===');
}

testMCPServer();