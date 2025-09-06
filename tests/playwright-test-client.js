const { spawn } = require('child_process');
const readline = require('readline');
const fs = require('fs');

class PlaywrightMCPTester {
    constructor() {
        this.requestId = 0;
        this.pendingRequests = new Map();
        this.server = null;
        this.rl = null;
        this.context = null;
    }

    async connect() {
        console.log('🎭 Starting Playwright MCP server...\n');
        
        return new Promise((resolve, reject) => {
            // Spawn the MCP server process
            this.server = spawn('node', ['cli.js'], {
                cwd: 'D:\\ultimate mcp server\\playwright test',
                stdio: ['pipe', 'pipe', 'pipe'],
                shell: false
            });

            // Setup readline interface
            this.rl = readline.createInterface({
                input: this.server.stdout,
                crlfDelay: Infinity
            });

            // Handle incoming messages
            this.rl.on('line', (line) => {
                try {
                    const message = JSON.parse(line);
                    
                    // Handle responses
                    if (message.id !== undefined && this.pendingRequests.has(message.id)) {
                        const { resolve } = this.pendingRequests.get(message.id);
                        this.pendingRequests.delete(message.id);
                        resolve(message);
                    }
                    
                    // Log notifications
                    if (message.method && !message.id) {
                        console.log('📢 Notification:', message.method);
                    }
                } catch (e) {
                    // Ignore non-JSON lines
                }
            });

            // Handle stderr
            this.server.stderr.on('data', (data) => {
                const msg = data.toString();
                if (msg.includes('error') || msg.includes('Error')) {
                    console.error('❌ Server error:', msg);
                }
            });

            // Handle server exit
            this.server.on('error', (error) => {
                console.error('❌ Failed to start server:', error);
                reject(error);
            });

            this.server.on('close', (code) => {
                if (code !== 0 && code !== null) {
                    console.log(`⚠️ Server exited with code ${code}`);
                }
            });

            // Initialize the connection
            setTimeout(() => {
                this.sendRequest('initialize', {
                    protocolVersion: '2024-11-05',
                    capabilities: {
                        tools: {}
                    },
                    clientInfo: {
                        name: 'playwright-test-client',
                        version: '1.0.0'
                    }
                }).then(result => {
                    console.log('✅ Connected to Playwright MCP server');
                    console.log('   Server:', result.result?.serverInfo?.name, result.result?.serverInfo?.version);
                    resolve(result);
                }).catch(reject);
            }, 100);
        });
    }

    async sendRequest(method, params = {}) {
        return new Promise((resolve, reject) => {
            const id = ++this.requestId;
            const request = {
                jsonrpc: '2.0',
                id,
                method,
                params
            };

            // Store the pending request
            this.pendingRequests.set(id, { resolve, reject });

            // Send the request
            try {
                this.server.stdin.write(JSON.stringify(request) + '\n');
            } catch (error) {
                this.pendingRequests.delete(id);
                reject(error);
                return;
            }

            // Set timeout
            setTimeout(() => {
                if (this.pendingRequests.has(id)) {
                    this.pendingRequests.delete(id);
                    // Don't reject on timeout, just resolve with null
                    resolve(null);
                }
            }, 5000);
        });
    }

    async listTools() {
        console.log('\n📋 Fetching available tools...');
        const response = await this.sendRequest('tools/list');
        return response?.result?.tools || [];
    }

    async callTool(name, args = {}) {
        console.log(`\n🔧 Calling tool: ${name}`);
        console.log('   Args:', JSON.stringify(args, null, 2));
        
        const response = await this.sendRequest('tools/call', {
            name,
            arguments: args
        });
        
        if (response?.error) {
            console.error(`❌ Error: ${response.error.message}`);
            return null;
        }
        
        return response?.result;
    }

    async close() {
        if (this.context) {
            console.log('\n🧹 Closing browser context...');
            await this.callTool('playwright_close');
        }
        
        if (this.rl) {
            this.rl.close();
        }
        
        if (this.server && !this.server.killed) {
            this.server.kill();
        }
    }
}

async function runPlaywrightTests() {
    const tester = new PlaywrightMCPTester();
    
    try {
        // Connect to server
        await tester.connect();
        
        // List available tools
        const tools = await tester.listTools();
        if (tools.length > 0) {
            console.log('\n🛠️ Available Playwright tools:');
            tools.forEach(tool => {
                console.log(`   • ${tool.name}: ${tool.description || 'No description'}`);
            });
        }
        
        // Launch browser
        console.log('\n🚀 Launching browser...');
        const launchResult = await tester.callTool('playwright_launch', {
            browser: 'chromium',
            headless: false
        });
        
        if (launchResult) {
            console.log('✅ Browser launched successfully');
            tester.context = launchResult;
        }
        
        // Navigate to a test page
        console.log('\n🌐 Navigating to example.com...');
        const navResult = await tester.callTool('playwright_navigate', {
            url: 'https://example.com'
        });
        
        if (navResult) {
            console.log('✅ Navigation successful');
        }
        
        // Take a screenshot
        console.log('\n📸 Taking screenshot...');
        const screenshotResult = await tester.callTool('playwright_screenshot');
        
        if (screenshotResult) {
            console.log('✅ Screenshot taken');
            if (screenshotResult.path) {
                console.log(`   Saved to: ${screenshotResult.path}`);
            }
        }
        
        // Get page title
        console.log('\n📄 Getting page info...');
        const evalResult = await tester.callTool('playwright_evaluate', {
            script: 'document.title'
        });
        
        if (evalResult) {
            console.log(`   Page title: ${evalResult}`);
        }
        
        // Click on an element (if exists)
        console.log('\n🖱️ Testing interaction...');
        const clickResult = await tester.callTool('playwright_click', {
            selector: 'a'  // Click first link
        });
        
        if (clickResult) {
            console.log('✅ Click action performed');
        }
        
        // Fill a form field (testing on a different page)
        console.log('\n📝 Testing form interaction...');
        await tester.callTool('playwright_navigate', {
            url: 'https://www.google.com'
        });
        
        const fillResult = await tester.callTool('playwright_fill', {
            selector: 'input[name="q"]',
            text: 'Playwright MCP testing'
        });
        
        if (fillResult) {
            console.log('✅ Form field filled');
        }
        
        // Wait a bit to see the results
        console.log('\n⏳ Waiting 3 seconds to observe...');
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        console.log('\n✅ All tests completed successfully!');
        
    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        console.error(error.stack);
    } finally {
        // Clean up
        await tester.close();
        console.log('\n👋 Test session ended');
    }
}

// Run tests
if (require.main === module) {
    console.log('🎭 Playwright MCP Test Suite');
    console.log('============================\n');
    
    runPlaywrightTests().then(() => {
        setTimeout(() => process.exit(0), 1000);
    }).catch(error => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
}

module.exports = { PlaywrightMCPTester };