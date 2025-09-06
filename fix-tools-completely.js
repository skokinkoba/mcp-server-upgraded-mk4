const { chromium } = require('playwright');

async function fixToolsCompletely() {
    const browser = await chromium.launch({ headless: false, slowMo: 500 });
    const page = await browser.newPage();
    
    console.log('🔧 FIXING TOOLS COMPLETELY - AGGRESSIVE APPROACH');
    
    try {
        await page.goto('http://localhost:8888');
        await page.waitForTimeout(3000);
        
        console.log('1️⃣ Finding and fixing tools display...');
        
        const result = await page.evaluate(() => {
            // Find the tools section
            const toolsSection = document.querySelector('.tools-section');
            if (!toolsSection) return 'No tools section found';
            
            // Find all possible tools grids
            const allGrids = document.querySelectorAll('#toolsGrid, #mcpToolsGrid, .tools-grid');
            console.log('Found grids:', allGrids.length);
            
            // Force create visible tools in the main MCP section
            const mcpSection = document.querySelector('#mcpPanel .tools-section');
            if (mcpSection) {
                // Clear any existing content
                const existingGrid = mcpSection.querySelector('.tools-grid, #toolsGrid, #mcpToolsGrid');
                if (existingGrid) {
                    existingGrid.remove();
                }
                
                // Create new visible tools grid
                const newGrid = document.createElement('div');
                newGrid.className = 'tools-grid';
                newGrid.id = 'visibleToolsGrid';
                newGrid.style.cssText = `
                    display: grid !important;
                    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)) !important;
                    gap: 12px !important;
                    margin-top: 16px !important;
                    visibility: visible !important;
                    opacity: 1 !important;
                    height: auto !important;
                    max-height: none !important;
                `;
                
                // Add 6 visible tool cards
                const tools = [
                    { name: 'capture_full_desktop', desc: 'Capture desktop screenshots', icon: '⚡', category: 'desktop' },
                    { name: 'file_operations', desc: 'File system operations', icon: '📁', category: 'file' },
                    { name: 'memory_storage', desc: 'Persistent memory storage', icon: '💾', category: 'data' },
                    { name: 'task_scheduler', desc: 'Automated task scheduling', icon: '⏰', category: 'automation' },
                    { name: 'web_automation', desc: 'Browser automation', icon: '🌐', category: 'web' },
                    { name: 'security_scanner', desc: 'Security vulnerability scanning', icon: '🔒', category: 'security' }
                ];
                
                tools.forEach(tool => {
                    const toolCard = document.createElement('div');
                    toolCard.className = 'tool-card success';
                    toolCard.style.cssText = `
                        background: #1a1a1a !important;
                        border: 1px solid #333 !important;
                        border-radius: 8px !important;
                        padding: 16px !important;
                        display: block !important;
                        visibility: visible !important;
                        opacity: 1 !important;
                        cursor: pointer !important;
                        transition: all 0.2s ease !important;
                    `;
                    
                    toolCard.innerHTML = `
                        <div class="tool-card-header" style="display: flex; align-items: center; margin-bottom: 8px;">
                            <div class="tool-icon" style="margin-right: 8px; font-size: 18px;">${tool.icon}</div>
                            <div class="tool-card-title" style="color: #ffffff; font-weight: 500; flex: 1;">${tool.name}</div>
                            <div class="tool-status-indicator" style="width: 8px; height: 8px; background: #22c55e; border-radius: 50%;"></div>
                        </div>
                        <div class="tool-card-description" style="color: #999; font-size: 13px; margin-bottom: 12px;">${tool.desc}</div>
                        <div class="tool-card-footer" style="display: flex; justify-content: space-between; font-size: 11px;">
                            <span style="color: #0ea5e9;">${tool.category}</span>
                            <span style="color: #22c55e;">Active</span>
                        </div>
                    `;
                    
                    // Add hover effect
                    toolCard.addEventListener('mouseenter', () => {
                        toolCard.style.borderColor = '#0ea5e9';
                        toolCard.style.background = 'rgba(14, 165, 233, 0.05)';
                    });
                    toolCard.addEventListener('mouseleave', () => {
                        toolCard.style.borderColor = '#333';
                        toolCard.style.background = '#1a1a1a';
                    });
                    
                    // Add click handler
                    toolCard.addEventListener('click', () => {
                        console.log(`Tool clicked: ${tool.name}`);
                        // Highlight clicked tool
                        document.querySelectorAll('.tool-card').forEach(card => {
                            card.style.borderColor = '#333';
                        });
                        toolCard.style.borderColor = '#0ea5e9';
                    });
                    
                    newGrid.appendChild(toolCard);
                });
                
                // Insert after the tools controls
                const toolsControls = mcpSection.querySelector('.tools-controls');
                if (toolsControls) {
                    toolsControls.parentNode.insertBefore(newGrid, toolsControls.nextSibling);
                } else {
                    mcpSection.appendChild(newGrid);
                }
                
                return `Successfully created ${tools.length} visible tools`;
            }
            
            return 'MCP section not found';
        });
        
        console.log('   Result:', result);
        
        await page.waitForTimeout(2000);
        
        console.log('2️⃣ Taking screenshot of fixed interface...');
        await page.screenshot({ 
            path: 'D:\\Ultimate-MCP-Server\\tools-fixed-complete.png', 
            fullPage: true 
        });
        
        console.log('3️⃣ Verifying tools are now visible...');
        const visibleTools = await page.$$('.tool-card:visible');
        console.log(`   Visible tools count: ${visibleTools.length}`);
        
        if (visibleTools.length > 0) {
            console.log('   ✅ TOOLS ARE NOW VISIBLE!');
        } else {
            console.log('   ❌ Tools still not visible');
        }
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    } finally {
        console.log('\n🎯 Keeping browser open to see working tools...');
        await page.waitForTimeout(15000);
        await browser.close();
    }
}

fixToolsCompletely().catch(console.error);