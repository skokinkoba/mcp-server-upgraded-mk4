const { chromium } = require('playwright');

async function runClaudeCodeTemplate() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    console.log('🚀 Starting Claude Code Template automation...');
    
    // Navigate to a terminal or command interface
    await page.goto('https://www.npmjs.com/package/claude-code-templates');
    await page.waitForTimeout(2000);
    
    // Open new terminal tab/window to run the command
    const newPage = await context.newPage();
    
    // Navigate to a web-based terminal or use local system
    console.log('📋 Executing: npx claude-code-templates@latest --agent=development-tools/debugger --yes');
    
    // Since we need to run this in actual terminal, let's create a script
    const { exec } = require('child_process');
    
    const command = 'npx claude-code-templates@latest --agent=development-tools/debugger --yes';
    
    exec(command, { cwd: process.cwd() }, (error, stdout, stderr) => {
      if (error) {
        console.error('❌ Error executing Claude Code template:', error);
        return;
      }
      
      if (stderr) {
        console.log('⚠️ Template stderr:', stderr);
      }
      
      console.log('✅ Claude Code template output:');
      console.log(stdout);
    });
    
    // Monitor for completion
    await page.waitForTimeout(10000);
    
    console.log('🎯 Claude Code template execution initiated through Playwright automation');
    
  } catch (error) {
    console.error('❌ Playwright automation error:', error);
  } finally {
    await browser.close();
  }
}

// Run the automation
runClaudeCodeTemplate().catch(console.error);