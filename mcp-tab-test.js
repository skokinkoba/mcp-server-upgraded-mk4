const { chromium } = require('playwright');

async function testMCPTabOnly() {
    const browser = await chromium.launch({ headless: false, slowMo: 800 });
    const page = await browser.newPage();
    
    console.log('🔍 FOCUSED MCP TAB TESTING - EVERYTHING IN MCP TAB ONLY\n');
    
    const issues = [];
    const fixes = [];
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ Testing MCP Panel Visibility...');
        await testMCPPanelVisibility(page, issues, fixes);
        
        console.log('2️⃣ Testing Server Uptime Display...');
        await testServerUptime(page, issues, fixes);
        
        console.log('3️⃣ Testing Server Statistics Cards...');
        await testServerStats(page, issues, fixes);
        
        console.log('4️⃣ Testing Tools Section...');
        await testToolsSection(page, issues, fixes);
        
        console.log('5️⃣ Testing Configuration Section...');
        await testConfigSection(page, issues, fixes);
        
        console.log('6️⃣ Testing Activity Log...');
        await testActivityLog(page, issues, fixes);
        
        console.log('7️⃣ Testing MCP Action Buttons...');
        await testMCPButtons(page, issues, fixes);
        
        console.log('8️⃣ Testing Real-time Updates...');
        await testRealTimeUpdates(page, issues, fixes);
        
    } catch (error) {
        issues.push(`Global MCP test error: ${error.message}`);
    } finally {
        await browser.close();
    }
    
    generateMCPReport(issues, fixes);
}

async function testMCPPanelVisibility(page, issues, fixes) {
    try {
        // Check if MCP panel exists and is visible
        const mcpPanel = await page.$('#mcpPanel');
        if (!mcpPanel) {
            issues.push('MCP Panel: #mcpPanel not found in DOM');
            fixes.push('MCP Panel: Add #mcpPanel container to HTML');
            return;
        }
        
        const isVisible = await mcpPanel.isVisible();
        if (!isVisible) {
            issues.push('MCP Panel: Panel not visible by default');
            fixes.push('MCP Panel: Set #mcpPanel to display: block by default');
        }
        
        // Check if MCP container exists
        const mcpContainer = await page.$('.mcp-container');
        if (!mcpContainer) {
            issues.push('MCP Panel: .mcp-container not found');
            fixes.push('MCP Panel: Add .mcp-container inside #mcpPanel');
        }
        
        // Check if MCP overview exists
        const mcpOverview = await page.$('.mcp-overview');
        if (!mcpOverview) {
            issues.push('MCP Panel: .mcp-overview section missing');
            fixes.push('MCP Panel: Add .mcp-overview section');
        }
        
        console.log('  ✅ MCP panel visibility checked');
        
    } catch (error) {
        issues.push(`MCP Panel Visibility: ${error.message}`);
    }
}

async function testServerUptime(page, issues, fixes) {
    try {
        // Check if uptime element exists
        const uptimeElement = await page.$('#serverUptime');
        if (!uptimeElement) {
            issues.push('Server Uptime: #serverUptime element not found');
            fixes.push('Server Uptime: Add #serverUptime element to display uptime');
            return;
        }
        
        // Check if uptime is displaying a value
        const uptimeText = await uptimeElement.textContent();
        if (!uptimeText || uptimeText.trim() === '' || uptimeText === '00:00:00') {
            issues.push('Server Uptime: Not displaying real uptime value');
            fixes.push('Server Uptime: Implement updateServerUptime() function');
        }
        
        // Check if uptime updates
        const initialUptime = await uptimeElement.textContent();
        await page.waitForTimeout(2000);
        const updatedUptime = await uptimeElement.textContent();
        
        if (initialUptime === updatedUptime) {
            issues.push('Server Uptime: Not updating in real-time');
            fixes.push('Server Uptime: Fix real-time uptime updates');
        }
        
        console.log(`  ✅ Server uptime tested: ${uptimeText}`);
        
    } catch (error) {
        issues.push(`Server Uptime: ${error.message}`);
    }
}

async function testServerStats(page, issues, fixes) {
    try {
        // Check for server stats container
        const serverStats = await page.$('.server-stats');
        if (!serverStats) {
            issues.push('Server Stats: .server-stats container not found');
            fixes.push('Server Stats: Add .server-stats container');
            return;
        }
        
        // Check for stat cards
        const statCards = await page.$$('.server-stats .stat-card');
        if (statCards.length === 0) {
            issues.push('Server Stats: No stat cards found');
            fixes.push('Server Stats: Add stat cards for server metrics');
        } else {
            console.log(`  📊 Found ${statCards.length} stat cards`);
            
            // Test each stat card
            for (let i = 0; i < statCards.length; i++) {
                const card = statCards[i];
                const value = await card.$('.stat-value');
                const label = await card.$('.stat-label');
                
                if (!value) {
                    issues.push(`Server Stats: Stat card ${i+1} missing .stat-value`);
                    fixes.push(`Server Stats: Add .stat-value to stat card ${i+1}`);
                }
                
                if (!label) {
                    issues.push(`Server Stats: Stat card ${i+1} missing .stat-label`);
                    fixes.push(`Server Stats: Add .stat-label to stat card ${i+1}`);
                }
                
                if (value) {
                    const valueText = await value.textContent();
                    if (!valueText || valueText.trim() === '') {
                        issues.push(`Server Stats: Stat card ${i+1} has empty value`);
                        fixes.push(`Server Stats: Populate stat card ${i+1} with real data`);
                    }
                }
            }
        }
        
        console.log('  ✅ Server stats tested');
        
    } catch (error) {
        issues.push(`Server Stats: ${error.message}`);
    }
}

async function testToolsSection(page, issues, fixes) {
    try {
        // Check for tools section
        const toolsSection = await page.$('.tools-section');
        if (!toolsSection) {
            issues.push('Tools Section: .tools-section not found');
            fixes.push('Tools Section: Add .tools-section container');
            return;
        }
        
        // Check for tools grid
        const toolsGrid = await page.$('#toolsGrid');
        if (!toolsGrid) {
            issues.push('Tools Section: #toolsGrid not found');
            fixes.push('Tools Section: Add #toolsGrid container');
        } else {
            // Check if tools are loaded
            const toolItems = await page.$$('#toolsGrid .tool-item');
            if (toolItems.length === 0) {
                issues.push('Tools Section: No tools loaded in grid');
                fixes.push('Tools Section: Load MCP tools into grid');
            } else {
                console.log(`  🔧 Found ${toolItems.length} tools in grid`);
                
                // Test first few tools
                for (let i = 0; i < Math.min(toolItems.length, 3); i++) {
                    const tool = toolItems[i];
                    const toolName = await tool.$('.tool-name');
                    const toolDesc = await tool.$('.tool-desc');
                    const toolStatus = await tool.$('.tool-status');
                    
                    if (!toolName) {
                        issues.push(`Tools Section: Tool ${i+1} missing .tool-name`);
                        fixes.push(`Tools Section: Add .tool-name to tool ${i+1}`);
                    }
                    
                    if (!toolDesc) {
                        issues.push(`Tools Section: Tool ${i+1} missing .tool-desc`);
                        fixes.push(`Tools Section: Add .tool-desc to tool ${i+1}`);
                    }
                    
                    if (!toolStatus) {
                        issues.push(`Tools Section: Tool ${i+1} missing .tool-status`);
                        fixes.push(`Tools Section: Add .tool-status to tool ${i+1}`);
                    }
                }
            }
        }
        
        // Check tools management buttons
        const managementSection = await page.$('.tools-management');
        if (!managementSection) {
            issues.push('Tools Section: .tools-management section missing');
            fixes.push('Tools Section: Add .tools-management section');
        }
        
        console.log('  ✅ Tools section tested');
        
    } catch (error) {
        issues.push(`Tools Section: ${error.message}`);
    }
}

async function testConfigSection(page, issues, fixes) {
    try {
        // Check for server configuration section
        const configSection = await page.$('.server-config');
        if (!configSection) {
            issues.push('Config Section: .server-config not found');
            fixes.push('Config Section: Add .server-config container');
            return;
        }
        
        // Check for config cards
        const configCards = await page.$$('.server-config .config-card');
        if (configCards.length === 0) {
            issues.push('Config Section: No config cards found');
            fixes.push('Config Section: Add configuration cards');
        } else {
            console.log(`  ⚙️ Found ${configCards.length} config cards`);
            
            // Test config cards
            for (let i = 0; i < configCards.length; i++) {
                const card = configCards[i];
                const header = await card.$('h4');
                const items = await card.$$('.config-item, .capability-list');
                
                if (!header) {
                    issues.push(`Config Section: Config card ${i+1} missing header`);
                    fixes.push(`Config Section: Add h4 header to config card ${i+1}`);
                }
                
                if (items.length === 0) {
                    issues.push(`Config Section: Config card ${i+1} has no config items`);
                    fixes.push(`Config Section: Add config items to card ${i+1}`);
                }
            }
        }
        
        console.log('  ✅ Config section tested');
        
    } catch (error) {
        issues.push(`Config Section: ${error.message}`);
    }
}

async function testActivityLog(page, issues, fixes) {
    try {
        // Check for activity log section
        const activityLog = await page.$('.activity-log');
        if (!activityLog) {
            issues.push('Activity Log: .activity-log not found');
            fixes.push('Activity Log: Add .activity-log container');
            return;
        }
        
        // Check for log entries
        const logEntries = await page.$$('.activity-log .log-entry');
        if (logEntries.length === 0) {
            issues.push('Activity Log: No log entries found');
            fixes.push('Activity Log: Add log entries to activity log');
        } else {
            console.log(`  📝 Found ${logEntries.length} log entries`);
            
            // Test log entries
            for (let i = 0; i < Math.min(logEntries.length, 3); i++) {
                const entry = logEntries[i];
                const entryText = await entry.textContent();
                
                if (!entryText || entryText.trim() === '') {
                    issues.push(`Activity Log: Log entry ${i+1} is empty`);
                    fixes.push(`Activity Log: Add content to log entry ${i+1}`);
                }
                
                // Check if entry has proper class (info, warning, error, success)
                const classList = await entry.getAttribute('class');
                if (!classList.includes('info') && !classList.includes('warning') && 
                    !classList.includes('error') && !classList.includes('success')) {
                    issues.push(`Activity Log: Log entry ${i+1} missing log level class`);
                    fixes.push(`Activity Log: Add log level class to entry ${i+1}`);
                }
            }
        }
        
        console.log('  ✅ Activity log tested');
        
    } catch (error) {
        issues.push(`Activity Log: ${error.message}`);
    }
}

async function testMCPButtons(page, issues, fixes) {
    try {
        // Test refresh/reload tools button
        const reloadBtn = await page.$('[onclick="loadMCPTools()"]');
        if (!reloadBtn) {
            issues.push('MCP Buttons: Reload tools button not found');
            fixes.push('MCP Buttons: Add reload tools button');
        } else {
            try {
                await reloadBtn.click();
                await page.waitForTimeout(1000);
                console.log('  ✅ Reload tools button works');
            } catch (error) {
                issues.push('MCP Buttons: Reload tools button error - ' + error.message);
                fixes.push('MCP Buttons: Fix loadMCPTools() function call');
            }
        }
        
        // Test refresh MCP data function (if exists)
        const refreshBtn = await page.$('[onclick="refreshMCPData()"]');
        if (refreshBtn) {
            try {
                await refreshBtn.click();
                await page.waitForTimeout(1000);
                console.log('  ✅ Refresh MCP button works');
            } catch (error) {
                issues.push('MCP Buttons: Refresh MCP button error - ' + error.message);
                fixes.push('MCP Buttons: Fix refreshMCPData() function');
            }
        }
        
        
        console.log('  ✅ MCP buttons tested');
        
    } catch (error) {
        issues.push(`MCP Buttons: ${error.message}`);
    }
}

async function testRealTimeUpdates(page, issues, fixes) {
    try {
        console.log('  📡 Testing real-time updates (waiting 5 seconds)...');
        
        // Get initial values
        const initialUptime = await page.$eval('#serverUptime', el => el.textContent).catch(() => null);
        const initialTime = await page.$eval('#currentTime', el => el.textContent).catch(() => null);
        
        // Wait for updates
        await page.waitForTimeout(5000);
        
        // Check if values updated
        const updatedUptime = await page.$eval('#serverUptime', el => el.textContent).catch(() => null);
        const updatedTime = await page.$eval('#currentTime', el => el.textContent).catch(() => null);
        
        if (initialUptime === updatedUptime && initialUptime) {
            issues.push('Real-time Updates: Server uptime not updating');
            fixes.push('Real-time Updates: Fix server uptime update interval');
        }
        
        if (initialTime === updatedTime && initialTime) {
            issues.push('Real-time Updates: Current time not updating');
            fixes.push('Real-time Updates: Fix current time update interval');
        }
        
        console.log('  ✅ Real-time updates tested');
        
    } catch (error) {
        issues.push(`Real-time Updates: ${error.message}`);
    }
}

function generateMCPReport(issues, fixes) {
    console.log('\n' + '='.repeat(80));
    console.log('🔍 MCP TAB COMPREHENSIVE TEST REPORT');
    console.log('='.repeat(80));
    
    console.log('\n❌ MCP TAB ISSUES FOUND:');
    console.log('----------------------------------------');
    if (issues.length === 0) {
        console.log('🎉 NO ISSUES FOUND - MCP TAB PERFECT!');
    } else {
        issues.forEach((issue, index) => console.log(`❌ ${index + 1}. ${issue}`));
    }
    
    console.log('\n🔧 REQUIRED MCP TAB FIXES:');
    console.log('----------------------------------------');
    if (fixes.length === 0) {
        console.log('✅ No fixes needed!');
    } else {
        fixes.forEach((fix, index) => console.log(`🔧 ${index + 1}. ${fix}`));
    }
    
    console.log('\n📊 MCP TAB SUMMARY:');
    console.log('----------------------------------------');
    console.log(`❌ Total MCP Issues: ${issues.length}`);
    console.log(`🔧 Required MCP Fixes: ${fixes.length}`);
    
    if (issues.length === 0) {
        console.log('\n🏆 MCP TAB IS FULLY FUNCTIONAL!');
    } else {
        console.log('\n⚠️  MCP TAB NEEDS FIXES');
    }
    
    console.log('\n' + '='.repeat(80));
    
    // Save MCP-specific report
    const report = {
        timestamp: new Date().toISOString(),
        focus: 'MCP_TAB_ONLY',
        totalIssues: issues.length,
        totalFixes: fixes.length,
        issues,
        fixes,
        status: issues.length === 0 ? 'FULLY_FUNCTIONAL' : 'NEEDS_FIXES'
    };
    
    require('fs').writeFileSync('D:\\Ultimate-MCP-Server\\mcp-tab-test-report.json', JSON.stringify(report, null, 2));
    console.log('📄 MCP Tab report saved to: D:\\Ultimate-MCP-Server\\mcp-tab-test-report.json');
}

// Run the MCP tab focused test
testMCPTabOnly().catch(console.error);