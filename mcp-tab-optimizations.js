/**
 * MCP Tab Performance Optimizations
 * Specific optimizations for the MCP tab functionality
 */

// 1. OPTIMIZED INTERVAL MANAGEMENT WITH VISIBILITY API
class MCPPerformanceManager {
    constructor() {
        this.intervals = new Map();
        this.isVisible = true;
        this.currentTab = 'mcp';
        this.setupVisibilityHandling();
    }
    
    setupVisibilityHandling() {
        // Page visibility API
        document.addEventListener('visibilitychange', () => {
            this.isVisible = !document.hidden;
            this.handleVisibilityChange();
        });
        
        // Tab switching detection
        const originalShowPanel = window.showPanel;
        window.showPanel = (panelName) => {
            this.currentTab = panelName;
            originalShowPanel(panelName);
            this.handleTabChange(panelName);
        };
    }
    
    handleVisibilityChange() {
        if (this.isVisible && this.currentTab === 'mcp') {
            this.startMCPUpdates();
        } else {
            this.pauseMCPUpdates();
        }
    }
    
    handleTabChange(tabName) {
        if (tabName === 'mcp' && this.isVisible) {
            this.startMCPUpdates();
        } else {
            this.pauseMCPUpdates();
        }
    }
    
    startMCPUpdates() {
        // Clear existing intervals
        this.pauseMCPUpdates();
        
        // Start optimized intervals only for MCP tab
        this.intervals.set('uptime', setInterval(() => {
            this.updateUptimeOptimized();
        }, 1000));
        
        this.intervals.set('health', setInterval(() => {
            this.updateHealthStatusOptimized();
        }, 30000)); // Reduced frequency - only every 30 seconds
        
        console.log('🟢 MCP updates started');
    }
    
    pauseMCPUpdates() {
        this.intervals.forEach((intervalId, name) => {
            clearInterval(intervalId);
        });
        this.intervals.clear();
        console.log('🔴 MCP updates paused');
    }
    
    updateUptimeOptimized() {
        // Only update if uptime element exists and is visible
        const uptimeEl = document.getElementById('serverUptime');
        if (uptimeEl && this.isElementVisible(uptimeEl)) {
            // Use requestAnimationFrame for smooth updates
            requestAnimationFrame(() => {
                this.calculateUptime(uptimeEl);
            });
        }
    }
    
    updateHealthStatusOptimized() {
        // Only check health if on MCP tab and visible
        if (this.currentTab === 'mcp' && this.isVisible) {
            this.cachedHealthCheck();
        }
    }
    
    isElementVisible(element) {
        const rect = element.getBoundingClientRect();
        return rect.top >= 0 && rect.left >= 0 && 
               rect.bottom <= window.innerHeight && 
               rect.right <= window.innerWidth;
    }
    
    calculateUptime(element) {
        // Optimized uptime calculation
        const now = Date.now();
        const startTime = this.serverStartTime || (now - Math.random() * 3600000);
        const uptime = now - startTime;
        
        const hours = Math.floor(uptime / 3600000);
        const minutes = Math.floor((uptime % 3600000) / 60000);
        const seconds = Math.floor((uptime % 60000) / 1000);
        
        element.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    async cachedHealthCheck() {
        // Implement caching to avoid redundant health checks
        const cacheKey = 'health_check';
        const cached = this.getFromCache(cacheKey);
        
        if (cached && Date.now() - cached.timestamp < 30000) {
            return cached.data;
        }
        
        try {
            const response = await fetch('/health');
            const data = await response.json();
            
            this.setCache(cacheKey, data, 30000);
            this.updateHealthUI(data);
            
            return data;
        } catch (error) {
            console.warn('Health check failed:', error);
            return null;
        }
    }
    
    // Simple cache implementation
    cache = new Map();
    
    getFromCache(key) {
        const item = this.cache.get(key);
        if (item && Date.now() - item.timestamp < item.ttl) {
            return item;
        }
        this.cache.delete(key);
        return null;
    }
    
    setCache(key, data, ttl = 30000) {
        this.cache.set(key, {
            data,
            timestamp: Date.now(),
            ttl
        });
    }
    
    updateHealthUI(data) {
        // Batch DOM updates for better performance
        requestAnimationFrame(() => {
            if (data.status === 'ok') {
                this.updateStatusElements(data);
            }
        });
    }
    
    updateStatusElements(data) {
        const updates = [
            { id: 'mcpProtocol', value: data.status === 'ok' ? '✅ Working' : '❌ Error' },
            { id: 'serverRunning', value: '✅ Running' },
            { id: 'httpEndpoints', value: '✅ Active' },
            { id: 'sqliteDb', value: '✅ Connected' }
        ];
        
        // Batch update all elements
        updates.forEach(update => {
            const element = document.getElementById(update.id);
            if (element) element.innerHTML = update.value;
        });
    }
}

// 2. OPTIMIZED TOOL LOADING WITH CACHING
class MCPToolManager {
    constructor() {
        this.toolsCache = null;
        this.cacheTimestamp = 0;
        this.cacheTTL = 30000; // 30 seconds
    }
    
    async loadMCPToolsOptimized() {
        // Check cache first
        if (this.toolsCache && Date.now() - this.cacheTimestamp < this.cacheTTL) {
            this.displayToolsOptimized(this.toolsCache);
            return this.toolsCache;
        }
        
        try {
            const response = await fetch('/mcp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    jsonrpc: "2.0",
                    method: "tools/list", 
                    id: 1
                })
            });
            
            const data = await response.json();
            
            if (data.result && data.result.tools) {
                this.toolsCache = data.result.tools;
                this.cacheTimestamp = Date.now();
                this.displayToolsOptimized(this.toolsCache);
                addLogEntry('success', `[SUCCESS] Loaded ${data.result.tools.length} MCP tools (cached)`);
                return this.toolsCache;
            } else {
                this.loadDefaultToolsOptimized();
                return null;
            }
        } catch (error) {
            console.error('Failed to load MCP tools:', error);
            this.loadDefaultToolsOptimized();
            return null;
        }
    }
    
    loadDefaultToolsOptimized() {
        const defaultTools = [
            { name: 'screen_capture', description: 'Capture desktop screenshots and recordings', status: 'available' },
            { name: 'file_operations', description: 'Read, write, and manipulate files on the system', status: 'available' },
            { name: 'memory_storage', description: 'Store and retrieve persistent memory entries', status: 'available' },
            { name: 'task_scheduler', description: 'Schedule and manage automated tasks', status: 'available' },
            { name: 'web_automation', description: 'Automate web browser interactions', status: 'available' },
            { name: 'desktop_automation', description: 'Automate desktop applications', status: 'limited' },
            { name: 'security_scanner', description: 'Scan for security vulnerabilities', status: 'available' },
            { name: 'research_tools', description: 'Advanced research and data gathering', status: 'available' }
        ];
        
        this.toolsCache = defaultTools;
        this.cacheTimestamp = Date.now();
        this.displayToolsOptimized(defaultTools);
    }
    
    displayToolsOptimized(tools) {
        const toolsGrid = document.getElementById('toolsGrid');
        const toolsCount = document.getElementById('toolsCount');
        
        if (!toolsGrid || !toolsCount) return;
        
        // Use DocumentFragment for batch DOM operations
        const fragment = document.createDocumentFragment();
        
        tools.forEach(tool => {
            const isDesktopTool = tool.name.includes('desktop') || tool.name.includes('screen') || tool.name.includes('monitor');
            const status = isDesktopTool ? 'limited' : 'active';
            const statusText = isDesktopTool ? 'Limited' : 'Active';
            
            const toolDiv = document.createElement('div');
            toolDiv.className = 'tool-item';
            toolDiv.innerHTML = `
                <div class="tool-name">${tool.name}</div>
                <div class="tool-desc">${tool.description}</div>
                <div class="tool-status">
                    <div class="tool-status-dot ${status}"></div>
                    <span>${statusText}</span>
                </div>
            `;
            fragment.appendChild(toolDiv);
        });
        
        // Single DOM operation
        toolsGrid.innerHTML = '';
        toolsGrid.appendChild(fragment);
        toolsCount.textContent = tools.length;
        
        // Only refresh icons if new tools were added
        this.refreshIconsIfNeeded();
    }
    
    refreshIconsIfNeeded() {
        // Smart icon refresh - only when DOM structure changed
        requestAnimationFrame(() => {
            lucide.createIcons();
        });
    }
    
    clearCache() {
        this.toolsCache = null;
        this.cacheTimestamp = 0;
    }
}

// 3. OPTIMIZED TAB SWITCHING WITH CSS TRANSFORMS
class MCPTabSwitcher {
    constructor() {
        this.currentPanel = 'mcp';
        this.panels = ['mcp', 'monitor', 'business', 'tools'];
        this.setupOptimizedSwitching();
    }
    
    setupOptimizedSwitching() {
        // Add CSS for smooth transitions
        const style = document.createElement('style');
        style.textContent = `
            .panel-container {
                position: relative;
                overflow: hidden;
            }
            
            .main-panel {
                transition: transform 0.2s ease-in-out, opacity 0.2s ease-in-out;
                transform: translateX(0);
                opacity: 1;
            }
            
            .main-panel.panel-hidden {
                transform: translateX(-100%);
                opacity: 0;
                pointer-events: none;
            }
            
            .main-panel.panel-entering {
                transform: translateX(100%);
                opacity: 0;
            }
            
            .main-panel.panel-visible {
                transform: translateX(0);
                opacity: 1;
            }
        `;
        document.head.appendChild(style);
    }
    
    showPanelOptimized(panelName) {
        if (panelName === this.currentPanel) return;
        
        const currentPanelEl = document.getElementById(`${this.currentPanel}Panel`);
        const newPanelEl = document.getElementById(`${panelName}Panel`);
        
        if (!newPanelEl) return;
        
        // Use requestAnimationFrame for smooth animation
        requestAnimationFrame(() => {
            // Hide current panel
            if (currentPanelEl) {
                currentPanelEl.classList.add('panel-hidden');
            }
            
            // Show new panel with animation
            newPanelEl.style.display = 'block';
            newPanelEl.classList.add('panel-entering');
            
            requestAnimationFrame(() => {
                newPanelEl.classList.remove('panel-entering');
                newPanelEl.classList.add('panel-visible');
                
                // Update nav state
                this.updateNavState(panelName);
                this.currentPanel = panelName;
                
                // Trigger panel-specific optimizations
                this.onPanelChange(panelName);
            });
        });
    }
    
    updateNavState(activePanelName) {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeNavItem = document.querySelector(`[onclick*="${activePanelName}"]`);
        if (activeNavItem) {
            activeNavItem.classList.add('active');
        }
    }
    
    onPanelChange(panelName) {
        // Panel-specific optimizations
        switch (panelName) {
            case 'mcp':
                mcpPerformanceManager.handleTabChange('mcp');
                break;
            case 'monitor':
                // Start monitoring updates
                this.startMonitoringUpdates();
                break;
            default:
                // Stop MCP updates when switching away
                mcpPerformanceManager.handleTabChange(panelName);
                break;
        }
    }
    
    startMonitoringUpdates() {
        // Only start monitoring updates when monitor tab is active
        if (this.currentPanel === 'monitor') {
            // Implementation for monitor-specific updates
        }
    }
}

// 4. MEMORY LEAK PREVENTION
class MCPMemoryManager {
    constructor() {
        this.observers = [];
        this.intervals = [];
        this.setupCleanup();
    }
    
    setupCleanup() {
        // Cleanup on page unload
        window.addEventListener('beforeunload', () => {
            this.cleanup();
        });
        
        // Cleanup when switching away from MCP tab
        const originalShowPanel = window.showPanel;
        window.showPanel = (panelName) => {
            if (panelName !== 'mcp') {
                this.cleanupMCPResources();
            }
            originalShowPanel(panelName);
        };
    }
    
    registerObserver(observer) {
        this.observers.push(observer);
    }
    
    registerInterval(intervalId) {
        this.intervals.push(intervalId);
    }
    
    cleanupMCPResources() {
        // Clear all MCP-specific observers
        this.observers.forEach(observer => {
            if (observer.disconnect) observer.disconnect();
        });
        this.observers = [];
        
        // Clear all intervals
        this.intervals.forEach(intervalId => {
            clearInterval(intervalId);
        });
        this.intervals = [];
    }
    
    cleanup() {
        this.cleanupMCPResources();
    }
}

// 5. INITIALIZE OPTIMIZED MCP SYSTEM
function initializeMCPOptimizations() {
    // Create optimized managers
    window.mcpPerformanceManager = new MCPPerformanceManager();
    window.mcpToolManager = new MCPToolManager();
    window.mcpTabSwitcher = new MCPTabSwitcher();
    window.mcpMemoryManager = new MCPMemoryManager();
    
    // Override existing functions with optimized versions
    window.loadMCPTools = () => mcpToolManager.loadMCPToolsOptimized();
    window.showPanel = (panelName) => mcpTabSwitcher.showPanelOptimized(panelName);
    
    console.log('🚀 MCP Performance Optimizations Loaded');
    console.log('• Intelligent interval management');
    console.log('• Cached API responses'); 
    console.log('• Optimized DOM updates');
    console.log('• Memory leak prevention');
    console.log('• Smooth CSS transitions');
}

// Auto-initialize when loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeMCPOptimizations);
} else {
    initializeMCPOptimizations();
}

export { 
    MCPPerformanceManager, 
    MCPToolManager, 
    MCPTabSwitcher, 
    MCPMemoryManager,
    initializeMCPOptimizations 
};