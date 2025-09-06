#!/usr/bin/env node

const express = require('express');
const { spawn } = require('child_process');
const { Transform } = require('stream');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

console.log('🎭 Starting Playwright MCP HTTP Proxy on port', PORT);

let mcpProcess = null;
let clients = new Set();

// Start the MCP server process
function startMCPServer() {
    console.log('Starting Playwright MCP server...');
    
    mcpProcess = spawn('node', ['index.js'], {
        cwd: 'D:\\ultimate mcp server\\playwright mcp',
        stdio: ['pipe', 'pipe', 'pipe']
    });

    mcpProcess.on('error', (error) => {
        console.error('Failed to start Playwright MCP server:', error);
    });

    mcpProcess.on('exit', (code, signal) => {
        console.log(`Playwright MCP server exited with code ${code} and signal ${signal}`);
        mcpProcess = null;
    });

    console.log('✅ Playwright MCP server started');
}

// Handle MCP requests
app.post('/mcp', async (req, res) => {
    if (!mcpProcess) {
        return res.status(500).json({ error: 'MCP server not available' });
    }

    try {
        // Forward the request to the MCP server
        const requestData = JSON.stringify(req.body) + '\n';
        
        // Set up response handling
        let responseData = '';
        let timeoutId;
        
        const cleanup = () => {
            if (timeoutId) clearTimeout(timeoutId);
        };

        // Create a promise to handle the async response
        const responsePromise = new Promise((resolve, reject) => {
            const dataHandler = (data) => {
                responseData += data.toString();
                
                // Check if we have a complete JSON response
                try {
                    const lines = responseData.split('\n').filter(line => line.trim());
                    if (lines.length > 0) {
                        const lastLine = lines[lines.length - 1];
                        const response = JSON.parse(lastLine);
                        cleanup();
                        resolve(response);
                    }
                } catch (e) {
                    // Not a complete response yet, keep waiting
                }
            };

            const errorHandler = (error) => {
                cleanup();
                reject(error);
            };

            mcpProcess.stdout.on('data', dataHandler);
            mcpProcess.stderr.on('data', errorHandler);
            
            // Set timeout
            timeoutId = setTimeout(() => {
                cleanup();
                reject(new Error('Request timeout'));
            }, 10000);
        });

        // Send request to MCP server
        mcpProcess.stdin.write(requestData);

        // Wait for response
        const response = await responsePromise;
        res.json(response);

    } catch (error) {
        console.error('Error processing MCP request:', error);
        res.status(500).json({ error: error.message });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        server: 'playwright-mcp-proxy',
        mcpServerRunning: !!mcpProcess,
        port: PORT
    });
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('Shutting down Playwright MCP proxy...');
    if (mcpProcess) {
        mcpProcess.kill();
    }
    process.exit(0);
});

// Start the proxy server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌐 Playwright MCP HTTP Proxy listening on http://0.0.0.0:${PORT}`);
    console.log(`📋 Endpoints:`);
    console.log(`   - MCP: http://0.0.0.0:${PORT}/mcp`);
    console.log(`   - Health: http://0.0.0.0:${PORT}/health`);
    
    // Start the MCP server
    startMCPServer();
});