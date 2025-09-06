#!/usr/bin/env node

const { chromium } = require('playwright');
const fs = require('fs');

class WebInterfaceTest {
    constructor() {
        this.browser = null;
        this.page = null;
        this.results = [];
        this.errors = [];
        this.consoleErrors = [];
    }

    async setup() {
        console.log('🚀 Starting Web Interface Test...\n');
        
        this.browser = await chromium.launch({ 
            headless: false,  // Show browser for debugging
            slowMo: 100,      // Slow down for visibility
            args: ['--start-maximized']
        });
        
        this.page = await this.browser.newPage();
        
        // Capture console errors
        this.page.on('console', (message) => {
            if (message.type() === 'error') {
                this.consoleErrors.push(`Console Error: ${message.text()}`);
                console.log(`❌ Console Error: ${message.text()}`);
            }
        });
        
        // Capture page errors
        this.page.on('pageerror', (error) => {
            this.errors.push(`Page Error: ${error.message}`);
            console.log(`❌ Page Error: ${error.message}`);
        });
        
        // Set viewport
        await this.page.setViewportSize({ width: 1920, height: 1080 });
    }

    async test1_PageLoad() {
        console.log('📋 Test 1: Checking if page loads properly...');
        
        try {
            const response = await this.page.goto('http://localhost:8888', { 
                waitUntil: 'networkidle',
                timeout: 10000 
            });
            
            if (response.ok()) {
                this.results.push('✅ Page loads successfully (HTTP 200)');
                console.log('✅ Page loads successfully');
                
                // Check for basic page structure
                const title = await this.page.title();
                this.results.push(`✅ Page title: "${title}"`);
                
                // Wait for main content to be visible
                await this.page.waitForSelector('body', { timeout: 5000 });
                
                // Check if main container exists
                const mainContainer = await this.page.$('.container, main, #app, .main-content');
                if (mainContainer) {
                    this.results.push('✅ Main content container found');
                } else {
                    this.errors.push('❌ Main content container not found');
                }
                
            } else {
                this.errors.push(`❌ Page failed to load (HTTP ${response.status()})`);
            }
            
        } catch (error) {
            this.errors.push(`❌ Page load error: ${error.message}`);
        }
    }

    async test2_NavigationTabs() {
        console.log('\n📋 Test 2: Testing navigation tabs functionality...');
        
        const expectedTabs = ['MCP', 'AUTH', 'TOOLS', 'MONITOR', 'REVENUE', 'STRATEGY', 'MARKET'];
        
        try {
            // Wait a bit for page to fully load
            await this.page.waitForTimeout(2000);
            
            // Look for the specific nav-item structure used in the web interface
            const navItems = await this.page.$$('.nav-item .nav-label');
            let foundTabs = [];
            
            if (navItems.length > 0) {
                for (const element of navItems) {
                    const text = await element.textContent();
                    if (text && text.trim()) {
                        foundTabs.push(text.trim().toUpperCase());
                    }
                }
            } else {
                this.results.push('ℹ️ No navigation tabs found with .nav-item selector');
            }
            
            console.log(`Found tabs: ${foundTabs.join(', ')}`);
            this.results.push(`✅ Found navigation tabs: ${foundTabs.join(', ')}`);
            
            // Check if expected tabs are present
            const missingTabs = expectedTabs.filter(tab => !foundTabs.includes(tab));
            const extraTabs = foundTabs.filter(tab => !expectedTabs.includes(tab));
            
            if (missingTabs.length === 0) {
                this.results.push('✅ All expected navigation tabs are present');
            } else {
                this.errors.push(`❌ Missing navigation tabs: ${missingTabs.join(', ')}`);
            }
            
            if (extraTabs.length > 0) {
                this.results.push(`ℹ️ Additional tabs found: ${extraTabs.join(', ')}`);
            }
            
            // Test clicking on tabs if we found tabs
            if (foundTabs.length > 0) {
                await this.testTabClicking();
            }
            
        } catch (error) {
            this.errors.push(`❌ Navigation test error: ${error.message}`);
        }
    }
    
    async testTabClicking() {
        console.log('\n📋 Test 2b: Testing tab clicking functionality...');
        
        try {
            const tabElements = await this.page.$$('.nav-item');
            
            for (let i = 0; i < Math.min(tabElements.length, 7); i++) {
                const tab = tabElements[i];
                const tabText = await tab.textContent();
                
                try {
                    // Click the tab
                    await tab.click();
                    await this.page.waitForTimeout(500); // Wait for transition
                    
                    // Check if URL changed or active state changed
                    const currentUrl = this.page.url();
                    const hasActiveClass = await tab.evaluate(el => 
                        el.classList.contains('active') || 
                        el.classList.contains('selected') ||
                        el.classList.contains('current')
                    );
                    
                    if (hasActiveClass || currentUrl.includes('#')) {
                        this.results.push(`✅ Tab "${tabText}" responds to clicks`);
                    } else {
                        this.results.push(`⚠️ Tab "${tabText}" clicked but no obvious state change`);
                    }
                    
                } catch (clickError) {
                    this.errors.push(`❌ Failed to click tab "${tabText}": ${clickError.message}`);
                }
            }
            
        } catch (error) {
            this.errors.push(`❌ Tab clicking test error: ${error.message}`);
        }
    }

    async test3_JavaScriptErrors() {
        console.log('\n📋 Test 3: Checking for JavaScript errors...');
        
        // JavaScript errors are captured in setup via page.on('console') and page.on('pageerror')
        
        if (this.consoleErrors.length === 0) {
            this.results.push('✅ No console errors detected');
        } else {
            this.results.push(`❌ Console errors found (${this.consoleErrors.length})`);
            this.consoleErrors.forEach(error => {
                this.errors.push(error);
            });
        }
    }

    async test4_PanelSwitching() {
        console.log('\n📋 Test 4: Testing panel switching...');
        
        try {
            // Look for panels or content areas
            const panelSelectors = [
                '.panel, .content-panel',
                '.tab-content, .tab-pane', 
                '[data-panel], [data-content]',
                '.main-content, .content-area',
                '#content, .page-content'
            ];
            
            let panels = [];
            let workingPanelSelector = null;
            
            for (const selector of panelSelectors) {
                try {
                    const elements = await this.page.$$(selector);
                    if (elements.length > 0) {
                        workingPanelSelector = selector;
                        panels = elements;
                        break;
                    }
                } catch (e) {
                    // Continue
                }
            }
            
            if (panels.length > 0) {
                this.results.push(`✅ Found ${panels.length} content panels`);
                
                // Test visibility switching
                let visibleCount = 0;
                for (const panel of panels) {
                    const isVisible = await panel.isVisible();
                    if (isVisible) visibleCount++;
                }
                
                this.results.push(`ℹ️ ${visibleCount} panels currently visible`);
                
                // Try to click tabs and see if panel visibility changes
                const navElements = await this.page.$$('nav a, .nav a, .tab, button[data-target]');
                if (navElements.length > 0 && panels.length > 1) {
                    await this.testPanelVisibilityChanges(navElements, panels);
                }
                
            } else {
                this.errors.push('❌ No content panels found');
            }
            
        } catch (error) {
            this.errors.push(`❌ Panel switching test error: ${error.message}`);
        }
    }
    
    async testPanelVisibilityChanges(navElements, panels) {
        try {
            // Test first few navigation elements
            for (let i = 0; i < Math.min(navElements.length, 3); i++) {
                const navElement = navElements[i];
                const navText = await navElement.textContent();
                
                // Get initial visibility state
                const initialVisible = [];
                for (let j = 0; j < panels.length; j++) {
                    initialVisible[j] = await panels[j].isVisible();
                }
                
                // Click navigation
                try {
                    await navElement.click();
                    await this.page.waitForTimeout(300);
                    
                    // Check for changes in visibility
                    let changeDetected = false;
                    for (let j = 0; j < panels.length; j++) {
                        const nowVisible = await panels[j].isVisible();
                        if (nowVisible !== initialVisible[j]) {
                            changeDetected = true;
                            break;
                        }
                    }
                    
                    if (changeDetected) {
                        this.results.push(`✅ Panel visibility changes when clicking "${navText}"`);
                    } else {
                        this.results.push(`⚠️ No panel visibility change detected for "${navText}"`);
                    }
                    
                } catch (clickError) {
                    this.results.push(`⚠️ Could not test panel switching for "${navText}"`);
                }
            }
        } catch (error) {
            this.errors.push(`❌ Panel visibility test error: ${error.message}`);
        }
    }

    async test5_APICallTesting() {
        console.log('\n📋 Test 5: Testing real API calls...');
        
        try {
            // Test health endpoint
            const healthResponse = await this.page.evaluate(async () => {
                try {
                    const response = await fetch('/health');
                    return {
                        ok: response.ok,
                        status: response.status,
                        data: await response.json()
                    };
                } catch (error) {
                    return { error: error.message };
                }
            });
            
            if (healthResponse.ok) {
                this.results.push('✅ Health API endpoint working');
                this.results.push(`ℹ️ Server status: ${healthResponse.data.status}`);
            } else {
                this.errors.push(`❌ Health API failed: ${healthResponse.error || healthResponse.status}`);
            }
            
            // Test capabilities endpoint with authentication
            const capabilitiesResponse = await this.page.evaluate(async () => {
                try {
                    const response = await fetch('/api/capabilities', {
                        headers: {
                            'Authorization': 'Bearer 4da8ad1506869535ce053dd23cc2dee8d58c78ab9ffa6abfbcefe13864229242'
                        }
                    });
                    return {
                        ok: response.ok,
                        status: response.status,
                        data: response.ok ? await response.json() : await response.text()
                    };
                } catch (error) {
                    return { error: error.message };
                }
            });
            
            if (capabilitiesResponse.ok) {
                this.results.push('✅ Capabilities API endpoint working');
                if (capabilitiesResponse.data.capabilities) {
                    const caps = Object.keys(capabilitiesResponse.data.capabilities);
                    this.results.push(`ℹ️ Available capabilities: ${caps.join(', ')}`);
                }
            } else {
                this.errors.push(`❌ Capabilities API failed: ${capabilitiesResponse.error || capabilitiesResponse.status}`);
            }
            
        } catch (error) {
            this.errors.push(`❌ API testing error: ${error.message}`);
        }
    }

    async test6_AuthPanel() {
        console.log('\n📋 Test 6: Testing authentication panel...');
        
        try {
            // First click on AUTH tab to make panel visible
            const authTab = await this.page.$('.nav-item .nav-label:has-text("AUTH")');
            if (!authTab) {
                // Alternative selector
                const authTabs = await this.page.$$('.nav-item');
                for (const tab of authTabs) {
                    const label = await tab.$('.nav-label');
                    if (label) {
                        const text = await label.textContent();
                        if (text && text.trim().toUpperCase() === 'AUTH') {
                            await tab.click();
                            await this.page.waitForTimeout(500);
                            break;
                        }
                    }
                }
            } else {
                await authTab.click();
                await this.page.waitForTimeout(500);
            }
            
            // Look for auth-related elements
            const authSelectors = [
                'input[type="password"], input[name="password"]',
                'input[type="text"][placeholder*="key"], input[name="apikey"]',
                '.auth, .authentication, .login',
                'button[type="submit"], .auth-button, .login-button'
            ];
            
            let authElements = [];
            
            for (const selector of authSelectors) {
                try {
                    const elements = await this.page.$$(selector);
                    if (elements.length > 0) {
                        const elementType = selector.split(',')[0].trim();
                        authElements.push(`${elements.length} ${elementType} elements`);
                    }
                } catch (e) {
                    // Continue
                }
            }
            
            if (authElements.length > 0) {
                this.results.push(`✅ Authentication elements found: ${authElements.join(', ')}`);
                
                // Try to find and test auth form
                const authForm = await this.page.$('form, .auth-form, .login-form');
                if (authForm) {
                    this.results.push('✅ Authentication form found');
                    
                    // Test form interaction
                    const passwordInput = await this.page.$('input[type="password"]');
                    if (passwordInput) {
                        await passwordInput.fill('test123');
                        await this.page.waitForTimeout(100);
                        const value = await passwordInput.inputValue();
                        if (value === 'test123') {
                            this.results.push('✅ Password input field working');
                        }
                        await passwordInput.fill(''); // Clear it
                    }
                }
            } else {
                this.results.push('⚠️ No authentication elements found (may be in hidden panel)');
            }
            
        } catch (error) {
            this.errors.push(`❌ Auth panel test error: ${error.message}`);
        }
    }

    async test7_ToolsPanel() {
        console.log('\n📋 Test 7: Testing tools panel functionality...');
        
        try {
            // Look for tools-related elements
            const toolsSelectors = [
                '.tool, .tools .item',
                'button[data-tool], .tool-button',
                '.command, .action-button',
                'input[type="file"], input[accept]',
                'textarea, input[type="text"]'
            ];
            
            let toolsElements = [];
            
            for (const selector of toolsSelectors) {
                try {
                    const elements = await this.page.$$(selector);
                    if (elements.length > 0) {
                        const elementType = selector.split(',')[0].trim();
                        toolsElements.push(`${elements.length} ${elementType} elements`);
                    }
                } catch (e) {
                    // Continue
                }
            }
            
            if (toolsElements.length > 0) {
                this.results.push(`✅ Tools elements found: ${toolsElements.join(', ')}`);
                
                // Test tool buttons if any
                const toolButtons = await this.page.$$('button[data-tool], .tool-button, .action-button');
                if (toolButtons.length > 0) {
                    const firstButton = toolButtons[0];
                    const buttonText = await firstButton.textContent();
                    try {
                        await firstButton.click();
                        await this.page.waitForTimeout(500);
                        this.results.push(`✅ Tool button "${buttonText}" clickable`);
                    } catch (clickError) {
                        this.results.push(`⚠️ Tool button "${buttonText}" not clickable`);
                    }
                }
                
            } else {
                this.results.push('⚠️ No tools elements found (may be in hidden panel)');
            }
            
        } catch (error) {
            this.errors.push(`❌ Tools panel test error: ${error.message}`);
        }
    }

    async test8_MonitoringDashboard() {
        console.log('\n📋 Test 8: Testing monitoring dashboard updates...');
        
        try {
            // Look for monitoring elements
            const monitorSelectors = [
                '.metric, .stats, .counter',
                '.chart, .graph',
                '.status, .health-indicator',
                '.progress, .progress-bar',
                '.dashboard-widget, .widget'
            ];
            
            let monitorElements = [];
            let foundElements = [];
            
            for (const selector of monitorSelectors) {
                try {
                    const elements = await this.page.$$(selector);
                    if (elements.length > 0) {
                        const elementType = selector.split(',')[0].trim();
                        monitorElements.push(`${elements.length} ${elementType}`);
                        foundElements.push(...elements);
                    }
                } catch (e) {
                    // Continue
                }
            }
            
            if (monitorElements.length > 0) {
                this.results.push(`✅ Monitoring elements found: ${monitorElements.join(', ')}`);
                
                // Test for dynamic updates
                if (foundElements.length > 0) {
                    // Get initial values
                    const initialValues = [];
                    for (const element of foundElements.slice(0, 3)) { // Test first 3
                        try {
                            const text = await element.textContent();
                            initialValues.push(text);
                        } catch (e) {
                            initialValues.push('');
                        }
                    }
                    
                    // Wait and check for changes
                    await this.page.waitForTimeout(2000);
                    
                    let updatesDetected = 0;
                    for (let i = 0; i < Math.min(foundElements.length, 3); i++) {
                        try {
                            const newText = await foundElements[i].textContent();
                            if (newText !== initialValues[i]) {
                                updatesDetected++;
                            }
                        } catch (e) {
                            // Continue
                        }
                    }
                    
                    if (updatesDetected > 0) {
                        this.results.push(`✅ ${updatesDetected} monitoring elements updated dynamically`);
                    } else {
                        this.results.push('ℹ️ No dynamic updates detected in monitoring elements');
                    }
                }
                
            } else {
                this.results.push('⚠️ No monitoring elements found (may be in hidden panel)');
            }
            
        } catch (error) {
            this.errors.push(`❌ Monitoring dashboard test error: ${error.message}`);
        }
    }

    async runAllTests() {
        await this.setup();
        
        try {
            await this.test1_PageLoad();
            await this.test2_NavigationTabs();
            await this.test3_JavaScriptErrors();
            await this.test4_PanelSwitching();
            await this.test5_APICallTesting();
            await this.test6_AuthPanel();
            await this.test7_ToolsPanel();
            await this.test8_MonitoringDashboard();
            
        } catch (error) {
            this.errors.push(`❌ Critical test error: ${error.message}`);
        }
        
        await this.generateReport();
        await this.cleanup();
    }

    async generateReport() {
        console.log('\n' + '='.repeat(80));
        console.log('📊 WEB INTERFACE TEST REPORT');
        console.log('='.repeat(80));
        
        console.log('\n✅ SUCCESSFUL TESTS:');
        console.log('-'.repeat(40));
        this.results.forEach(result => {
            console.log(result);
        });
        
        if (this.errors.length > 0) {
            console.log('\n❌ ERRORS AND ISSUES:');
            console.log('-'.repeat(40));
            this.errors.forEach(error => {
                console.log(error);
            });
        }
        
        console.log('\n📈 SUMMARY:');
        console.log('-'.repeat(40));
        console.log(`✅ Successful checks: ${this.results.length}`);
        console.log(`❌ Errors found: ${this.errors.length}`);
        console.log(`🔍 Console errors: ${this.consoleErrors.length}`);
        
        // Save report to file
        const reportData = {
            timestamp: new Date().toISOString(),
            summary: {
                successful_checks: this.results.length,
                errors_found: this.errors.length,
                console_errors: this.consoleErrors.length
            },
            results: this.results,
            errors: this.errors,
            console_errors: this.consoleErrors
        };
        
        const reportPath = 'D:\\Ultimate-MCP-Server\\web-interface-test-report.json';
        fs.writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
        console.log(`\n📄 Detailed report saved to: ${reportPath}`);
        
        console.log('\n' + '='.repeat(80));
    }

    async cleanup() {
        if (this.browser) {
            await this.browser.close();
        }
    }
}

// Run the tests
if (require.main === module) {
    const tester = new WebInterfaceTest();
    tester.runAllTests().catch(console.error);
}

module.exports = WebInterfaceTest;