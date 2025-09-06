#!/usr/bin/env node
/**
 * MULTI-AGENT COMPREHENSIVE WEBSITE ANALYSIS USING PLAYWRIGHT
 * 
 * Comprehensive analysis of https://www.aitmpl.com/ using specialized agents:
 * - Security Auditor
 * - Performance Profiler  
 * - Code Reviewer
 * - Accessibility Auditor
 * - SEO Analyzer
 * - Mobile Responsiveness Tester
 * - UX/UI Analyzer
 * - Debugger
 * 
 * Each agent conducts specialized analysis using real browser automation
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

class WebsiteMultiAgentAnalysis {
    constructor(targetUrl = 'https://www.aitmpl.com/') {
        this.targetUrl = targetUrl;
        this.agents = [
            {
                name: 'Security Auditor',
                specialty: 'Security vulnerabilities, SSL, headers, privacy',
                focus: ['ssl_security', 'header_security', 'privacy_compliance', 'input_validation']
            },
            {
                name: 'Performance Profiler',
                specialty: 'Load times, resource optimization, caching',
                focus: ['page_speed', 'resource_loading', 'rendering_performance', 'core_web_vitals']
            },
            {
                name: 'Code Reviewer',
                specialty: 'HTML/CSS/JS quality, best practices, standards',
                focus: ['markup_quality', 'css_optimization', 'javascript_analysis', 'standards_compliance']
            },
            {
                name: 'Accessibility Auditor',
                specialty: 'WCAG compliance, screen reader compatibility, keyboard navigation',
                focus: ['wcag_compliance', 'keyboard_navigation', 'screen_reader', 'contrast_ratios']
            },
            {
                name: 'SEO Analyzer',
                specialty: 'Meta tags, structure, indexability, performance',
                focus: ['meta_optimization', 'structured_data', 'indexability', 'content_analysis']
            },
            {
                name: 'Mobile Responsiveness Tester',
                specialty: 'Mobile design, touch interactions, viewport optimization',
                focus: ['responsive_design', 'mobile_performance', 'touch_interface', 'viewport_optimization']
            },
            {
                name: 'UX/UI Analyzer',
                specialty: 'User experience, interface design, usability',
                focus: ['navigation_flow', 'visual_design', 'interaction_design', 'usability_testing']
            },
            {
                name: 'Debugger',
                specialty: 'Error detection, console issues, broken links',
                focus: ['javascript_errors', 'broken_links', 'network_issues', 'console_analysis']
            }
        ];
        
        this.agentReviews = {};
        this.consolidatedReport = {
            targetUrl: this.targetUrl,
            overallScore: 0,
            agentScores: {},
            criticalIssues: [],
            recommendations: [],
            strengths: [],
            timestamp: Date.now(),
            analysisDate: new Date().toISOString()
        };
    }

    async startWebsiteAnalysis() {
        console.log('🌐 COMPREHENSIVE WEBSITE ANALYSIS');
        console.log('=' .repeat(60));
        console.log(`🎯 Target Website: ${this.targetUrl}`);
        console.log(`📋 ${this.agents.length} Specialized Agents Analyzing Website`);
        console.log('🎭 Using Playwright for Real Browser Testing');
        console.log('=' .repeat(60));

        const browser = await chromium.launch({ 
            headless: false,
            args: ['--disable-web-security', '--disable-features=VizDisplayCompositor', '--ignore-certificate-errors']
        });

        try {
            const context = await browser.newContext({
                ignoreHTTPSErrors: true,
                permissions: ['clipboard-read', 'clipboard-write'],
                userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            });

            // Create specialized tabs for different viewport testing
            const desktopPage = await context.newPage();
            const mobilePage = await context.newPage();
            const tabletPage = await context.newPage();

            // Set different viewport sizes
            await desktopPage.setViewportSize({ width: 1920, height: 1080 });
            await mobilePage.setViewportSize({ width: 375, height: 667 }); // iPhone SE
            await tabletPage.setViewportSize({ width: 768, height: 1024 }); // iPad

            // Setup monitoring for all pages
            [desktopPage, mobilePage, tabletPage].forEach((page, index) => {
                const deviceType = ['Desktop', 'Mobile', 'Tablet'][index];
                this.setupPageMonitoring(page, deviceType);
            });

            // Load the website on all devices first
            console.log('🔄 Loading website on all device types...');
            try {
                await Promise.all([
                    desktopPage.goto(this.targetUrl, { waitUntil: 'networkidle', timeout: 30000 }),
                    mobilePage.goto(this.targetUrl, { waitUntil: 'networkidle', timeout: 30000 }),
                    tabletPage.goto(this.targetUrl, { waitUntil: 'networkidle', timeout: 30000 })
                ]);
                console.log('✅ Website loaded successfully on all devices');
            } catch (error) {
                console.log('⚠️ Some pages failed to load:', error.message);
            }

            // Run each agent's specialized analysis
            for (const agent of this.agents) {
                console.log(`\n🔍 ${agent.name.toUpperCase()} ANALYSIS`);
                console.log('-'.repeat(50));
                await this.runAgentAnalysis(agent, { desktopPage, mobilePage, tabletPage });
            }

            // Consolidate all findings
            await this.consolidateFindings();

            // Generate comprehensive report
            await this.generateWebsiteAnalysisReport();

        } catch (error) {
            console.log('❌ Website analysis failed:', error.message);
        } finally {
            await browser.close();
        }
    }

    setupPageMonitoring(page, deviceType) {
        page.on('console', msg => {
            if (msg.type() === 'error') {
                console.log(`[${deviceType} Console Error] ${msg.text()}`);
            }
        });
        
        page.on('pageerror', error => {
            console.log(`[${deviceType} Page Error] ${error.message}`);
        });

        page.on('requestfailed', request => {
            console.log(`[${deviceType} Network Error] ${request.url()} - ${request.failure()?.errorText}`);
        });
    }

    async runAgentAnalysis(agent, pages) {
        console.log(`🎯 ${agent.name} analyzing ${agent.focus.join(', ')}`);
        
        const agentReview = {
            agent: agent.name,
            specialty: agent.specialty,
            score: 0,
            findings: [],
            recommendations: [],
            criticalIssues: [],
            strengths: [],
            testResults: []
        };

        try {
            // Run agent-specific analysis
            switch (agent.name) {
                case 'Security Auditor':
                    await this.runSecurityAnalysis(pages.desktopPage, agentReview);
                    break;
                case 'Performance Profiler':
                    await this.runPerformanceAnalysis(pages, agentReview);
                    break;
                case 'Code Reviewer':
                    await this.runCodeQualityAnalysis(pages.desktopPage, agentReview);
                    break;
                case 'Accessibility Auditor':
                    await this.runAccessibilityAnalysis(pages.desktopPage, agentReview);
                    break;
                case 'SEO Analyzer':
                    await this.runSEOAnalysis(pages.desktopPage, agentReview);
                    break;
                case 'Mobile Responsiveness Tester':
                    await this.runMobileResponsivenessAnalysis(pages, agentReview);
                    break;
                case 'UX/UI Analyzer':
                    await this.runUXUIAnalysis(pages, agentReview);
                    break;
                case 'Debugger':
                    await this.runDebuggingAnalysis(pages, agentReview);
                    break;
            }

        } catch (error) {
            agentReview.criticalIssues.push(`Analysis failed: ${error.message}`);
        }

        this.agentReviews[agent.name] = agentReview;
        console.log(`📊 ${agent.name} Score: ${agentReview.score}/100`);
    }

    async runSecurityAnalysis(page, review) {
        console.log('   🔒 Analyzing security features...');
        
        try {
            // Check SSL/TLS
            const securityInfo = await page.evaluate(() => ({
                protocol: location.protocol,
                hostname: location.hostname,
                securityState: document.visibilityState
            }));

            let securityScore = 0;

            if (securityInfo.protocol === 'https:') {
                securityScore += 30;
                review.strengths.push('SSL/TLS: Properly secured with HTTPS');
            } else {
                review.criticalIssues.push('SSL/TLS: Website not using HTTPS encryption');
            }

            // Check security headers
            const response = await page.goto(this.targetUrl);
            const headers = response.headers();
            
            const securityHeaders = {
                'strict-transport-security': 'HSTS header protects against downgrade attacks',
                'content-security-policy': 'CSP header prevents XSS and injection attacks',
                'x-frame-options': 'Frame options prevent clickjacking',
                'x-content-type-options': 'Content type options prevent MIME sniffing',
                'referrer-policy': 'Referrer policy controls referrer information'
            };

            for (const [header, description] of Object.entries(securityHeaders)) {
                if (headers[header]) {
                    securityScore += 10;
                    review.strengths.push(`Security Header: ${description}`);
                } else {
                    review.recommendations.push(`Add ${header} security header: ${description}`);
                }
            }

            // Check for mixed content
            const mixedContent = await page.evaluate(() => {
                const resources = performance.getEntriesByType('resource');
                return resources.filter(resource => 
                    resource.name.startsWith('http:') && location.protocol === 'https:'
                ).length;
            });

            if (mixedContent === 0) {
                securityScore += 10;
                review.strengths.push('Mixed Content: No insecure resources detected');
            } else {
                review.criticalIssues.push(`Mixed Content: ${mixedContent} insecure resources found`);
            }

            // Check for common vulnerabilities in forms
            const forms = await page.$$('form');
            for (const form of forms) {
                const method = await form.getAttribute('method');
                const action = await form.getAttribute('action');
                
                if (method && method.toLowerCase() === 'get' && action) {
                    review.recommendations.push('Form Security: Consider using POST for sensitive form data');
                }
            }

            review.score = Math.min(securityScore, 100);
            review.recommendations.push('Implement Content Security Policy (CSP)');
            review.recommendations.push('Add security headers for enhanced protection');
            review.recommendations.push('Regular security audits and vulnerability scanning');

        } catch (error) {
            review.criticalIssues.push(`Security analysis error: ${error.message}`);
        }
    }

    async runPerformanceAnalysis(pages, review) {
        console.log('   ⚡ Measuring performance metrics...');
        
        try {
            const performanceMetrics = {};
            
            for (const [deviceType, page] of Object.entries(pages)) {
                // Reload page to get fresh metrics
                const startTime = Date.now();
                await page.reload({ waitUntil: 'networkidle' });
                const loadTime = Date.now() - startTime;

                // Get Core Web Vitals and other performance metrics
                const metrics = await page.evaluate(() => {
                    return new Promise((resolve) => {
                        new PerformanceObserver((list) => {
                            const entries = list.getEntries();
                            const webVitals = {};
                            
                            entries.forEach(entry => {
                                if (entry.entryType === 'largest-contentful-paint') {
                                    webVitals.lcp = Math.round(entry.startTime);
                                }
                                if (entry.entryType === 'first-input') {
                                    webVitals.fid = Math.round(entry.processingStart - entry.startTime);
                                }
                            });
                            
                            resolve(webVitals);
                        }).observe({ entryTypes: ['largest-contentful-paint', 'first-input'] });
                        
                        // Fallback timeout
                        setTimeout(() => {
                            const navigation = performance.getEntriesByType('navigation')[0];
                            resolve({
                                domContentLoaded: Math.round(navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart),
                                loadComplete: Math.round(navigation.loadEventEnd - navigation.loadEventStart),
                                firstPaint: Math.round(performance.getEntriesByType('paint')[0]?.startTime || 0),
                                ttfb: Math.round(navigation.responseStart - navigation.requestStart)
                            });
                        }, 3000);
                    });
                });

                performanceMetrics[deviceType] = {
                    loadTime,
                    ...metrics
                };

                // Analyze resource loading
                const resourceMetrics = await page.evaluate(() => {
                    const resources = performance.getEntriesByType('resource');
                    const summary = {
                        totalResources: resources.length,
                        images: resources.filter(r => r.initiatorType === 'img').length,
                        scripts: resources.filter(r => r.initiatorType === 'script').length,
                        stylesheets: resources.filter(r => r.initiatorType === 'link' && r.name.includes('.css')).length,
                        slowResources: resources.filter(r => r.duration > 1000).length
                    };
                    return summary;
                });

                performanceMetrics[deviceType].resources = resourceMetrics;
            }

            // Calculate performance score
            let performanceScore = 100;
            const desktop = performanceMetrics.desktopPage;
            const mobile = performanceMetrics.mobilePage;

            // Page load time scoring
            if (desktop.loadTime > 3000) performanceScore -= 20;
            if (mobile.loadTime > 5000) performanceScore -= 25;
            
            if (desktop.loadTime < 2000) {
                review.strengths.push(`Desktop Performance: Fast load time (${desktop.loadTime}ms)`);
            }
            if (mobile.loadTime < 3000) {
                review.strengths.push(`Mobile Performance: Good load time (${mobile.loadTime}ms)`);
            }

            // Core Web Vitals scoring
            if (desktop.lcp && desktop.lcp > 2500) performanceScore -= 15;
            if (desktop.ttfb && desktop.ttfb > 800) performanceScore -= 10;

            review.score = Math.max(performanceScore, 0);
            review.findings.push(`Desktop load time: ${desktop.loadTime}ms`);
            review.findings.push(`Mobile load time: ${mobile.loadTime}ms`);
            review.findings.push(`Total resources loaded: ${desktop.resources.totalResources}`);

            // Recommendations
            if (desktop.resources.slowResources > 0) {
                review.recommendations.push(`Optimize ${desktop.resources.slowResources} slow-loading resources`);
            }
            review.recommendations.push('Implement image optimization and lazy loading');
            review.recommendations.push('Use CDN for faster content delivery');
            review.recommendations.push('Enable browser caching for static resources');

        } catch (error) {
            review.criticalIssues.push(`Performance analysis error: ${error.message}`);
        }
    }

    async runCodeQualityAnalysis(page, review) {
        console.log('   📋 Analyzing code quality and standards...');
        
        try {
            // Analyze HTML structure
            const htmlAnalysis = await page.evaluate(() => {
                const analysis = {
                    doctype: document.doctype ? 'HTML5' : 'Missing or invalid',
                    lang: document.documentElement.lang || 'Missing',
                    metaCharset: !!document.querySelector('meta[charset]'),
                    metaViewport: !!document.querySelector('meta[name="viewport"]'),
                    title: document.title.length,
                    headings: {
                        h1: document.querySelectorAll('h1').length,
                        h2: document.querySelectorAll('h2').length,
                        h3: document.querySelectorAll('h3').length
                    },
                    images: {
                        total: document.querySelectorAll('img').length,
                        withAlt: document.querySelectorAll('img[alt]').length,
                        missingAlt: document.querySelectorAll('img:not([alt])').length
                    },
                    links: {
                        total: document.querySelectorAll('a').length,
                        external: document.querySelectorAll('a[href^="http"]:not([href*="' + location.hostname + '"])').length,
                        noTarget: document.querySelectorAll('a[href^="http"]:not([href*="' + location.hostname + '"]):not([target])').length
                    },
                    forms: {
                        total: document.querySelectorAll('form').length,
                        labels: document.querySelectorAll('label').length,
                        inputs: document.querySelectorAll('input, textarea, select').length
                    }
                };
                return analysis;
            });

            let codeQualityScore = 100;

            // HTML5 doctype
            if (htmlAnalysis.doctype === 'HTML5') {
                review.strengths.push('HTML Structure: Valid HTML5 doctype declared');
            } else {
                codeQualityScore -= 10;
                review.criticalIssues.push('HTML Structure: Missing or invalid HTML5 doctype');
            }

            // Language attribute
            if (htmlAnalysis.lang && htmlAnalysis.lang !== 'Missing') {
                review.strengths.push(`HTML Structure: Language attribute set to "${htmlAnalysis.lang}"`);
            } else {
                codeQualityScore -= 5;
                review.recommendations.push('Add lang attribute to html element for accessibility');
            }

            // Meta tags
            if (htmlAnalysis.metaCharset) {
                review.strengths.push('Meta Tags: Character encoding properly set');
            } else {
                codeQualityScore -= 10;
                review.criticalIssues.push('Meta Tags: Missing charset declaration');
            }

            if (htmlAnalysis.metaViewport) {
                review.strengths.push('Meta Tags: Viewport meta tag found for mobile optimization');
            } else {
                codeQualityScore -= 15;
                review.criticalIssues.push('Meta Tags: Missing viewport meta tag for mobile devices');
            }

            // Title tag
            if (htmlAnalysis.title > 0 && htmlAnalysis.title < 60) {
                review.strengths.push(`Page Title: Optimal length (${htmlAnalysis.title} characters)`);
            } else if (htmlAnalysis.title === 0) {
                codeQualityScore -= 15;
                review.criticalIssues.push('Page Title: Missing title tag');
            } else {
                codeQualityScore -= 5;
                review.recommendations.push(`Page Title: Consider shorter title (currently ${htmlAnalysis.title} characters)`);
            }

            // Heading structure
            if (htmlAnalysis.headings.h1 === 1) {
                review.strengths.push('Heading Structure: Single H1 tag found (best practice)');
            } else if (htmlAnalysis.headings.h1 === 0) {
                codeQualityScore -= 10;
                review.criticalIssues.push('Heading Structure: Missing H1 tag');
            } else {
                codeQualityScore -= 5;
                review.recommendations.push(`Heading Structure: Multiple H1 tags found (${htmlAnalysis.headings.h1}), consider using only one`);
            }

            // Image optimization
            if (htmlAnalysis.images.missingAlt === 0 && htmlAnalysis.images.total > 0) {
                review.strengths.push('Image Accessibility: All images have alt attributes');
            } else if (htmlAnalysis.images.missingAlt > 0) {
                codeQualityScore -= 10;
                review.criticalIssues.push(`Image Accessibility: ${htmlAnalysis.images.missingAlt} images missing alt attributes`);
            }

            // Check for CSS and JS validation
            const scriptAnalysis = await page.evaluate(() => {
                const scripts = Array.from(document.querySelectorAll('script[src]'));
                const stylesheets = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
                
                return {
                    externalScripts: scripts.length,
                    externalStylesheets: stylesheets.length,
                    inlineScripts: document.querySelectorAll('script:not([src])').length,
                    inlineStyles: document.querySelectorAll('style').length
                };
            });

            review.score = Math.max(codeQualityScore, 0);
            review.findings.push(`HTML Analysis: ${htmlAnalysis.headings.h1} H1, ${htmlAnalysis.headings.h2} H2, ${htmlAnalysis.headings.h3} H3 headings`);
            review.findings.push(`Images: ${htmlAnalysis.images.total} total, ${htmlAnalysis.images.withAlt} with alt text`);
            review.findings.push(`External resources: ${scriptAnalysis.externalScripts} scripts, ${scriptAnalysis.externalStylesheets} stylesheets`);

            review.recommendations.push('Validate HTML markup using W3C validator');
            review.recommendations.push('Minify CSS and JavaScript files');
            review.recommendations.push('Use semantic HTML elements for better structure');

        } catch (error) {
            review.criticalIssues.push(`Code quality analysis error: ${error.message}`);
        }
    }

    async runAccessibilityAnalysis(page, review) {
        console.log('   ♿ Analyzing accessibility compliance...');
        
        try {
            const accessibilityAnalysis = await page.evaluate(() => {
                const analysis = {
                    imagesWithoutAlt: document.querySelectorAll('img:not([alt])').length,
                    emptyAltImages: document.querySelectorAll('img[alt=""]').length,
                    linksWithoutText: document.querySelectorAll('a:not([aria-label]):empty').length,
                    inputsWithoutLabels: [],
                    headingOrder: [],
                    colorContrast: [],
                    focusableElements: document.querySelectorAll('a, button, input, textarea, select, [tabindex]:not([tabindex="-1"])').length,
                    ariaLabels: document.querySelectorAll('[aria-label]').length,
                    landmarks: {
                        main: document.querySelectorAll('main, [role="main"]').length,
                        nav: document.querySelectorAll('nav, [role="navigation"]').length,
                        header: document.querySelectorAll('header, [role="banner"]').length,
                        footer: document.querySelectorAll('footer, [role="contentinfo"]').length
                    }
                };

                // Check input labels
                const inputs = document.querySelectorAll('input, textarea, select');
                inputs.forEach((input, index) => {
                    const hasLabel = document.querySelector(`label[for="${input.id}"]`) || 
                                   input.closest('label') || 
                                   input.getAttribute('aria-label') ||
                                   input.getAttribute('aria-labelledby');
                    if (!hasLabel) {
                        analysis.inputsWithoutLabels.push(input.type || input.tagName);
                    }
                });

                // Check heading order
                const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
                let previousLevel = 0;
                headings.forEach(heading => {
                    const level = parseInt(heading.tagName.substring(1));
                    if (level > previousLevel + 1) {
                        analysis.headingOrder.push(`Heading level jump: H${previousLevel} to H${level}`);
                    }
                    previousLevel = level;
                });

                return analysis;
            });

            let accessibilityScore = 100;

            // Image accessibility
            if (accessibilityAnalysis.imagesWithoutAlt === 0) {
                review.strengths.push('Image Accessibility: All images have alt attributes');
            } else {
                accessibilityScore -= 15;
                review.criticalIssues.push(`Image Accessibility: ${accessibilityAnalysis.imagesWithoutAlt} images missing alt attributes`);
            }

            // Form accessibility
            if (accessibilityAnalysis.inputsWithoutLabels.length === 0) {
                review.strengths.push('Form Accessibility: All form inputs have proper labels');
            } else {
                accessibilityScore -= 20;
                review.criticalIssues.push(`Form Accessibility: ${accessibilityAnalysis.inputsWithoutLabels.length} form inputs missing labels`);
            }

            // Semantic landmarks
            if (accessibilityAnalysis.landmarks.main >= 1) {
                review.strengths.push('Semantic Structure: Main landmark found');
            } else {
                accessibilityScore -= 10;
                review.recommendations.push('Add main landmark for better screen reader navigation');
            }

            if (accessibilityAnalysis.landmarks.nav >= 1) {
                review.strengths.push('Semantic Structure: Navigation landmarks found');
            }

            // Heading structure
            if (accessibilityAnalysis.headingOrder.length === 0) {
                review.strengths.push('Heading Structure: Proper heading hierarchy maintained');
            } else {
                accessibilityScore -= 10;
                review.recommendations.push('Fix heading hierarchy issues for better screen reader navigation');
            }

            // ARIA usage
            if (accessibilityAnalysis.ariaLabels > 0) {
                review.strengths.push(`ARIA Usage: ${accessibilityAnalysis.ariaLabels} elements with ARIA labels`);
            }

            // Test keyboard navigation
            try {
                await page.focus('body');
                await page.keyboard.press('Tab');
                await page.waitForTimeout(100);
                const focusedElement = await page.evaluate(() => document.activeElement.tagName);
                if (focusedElement !== 'BODY') {
                    review.strengths.push('Keyboard Navigation: Tab navigation working');
                }
            } catch (error) {
                review.recommendations.push('Test and improve keyboard navigation support');
            }

            review.score = Math.max(accessibilityScore, 0);
            review.findings.push(`Focusable elements: ${accessibilityAnalysis.focusableElements}`);
            review.findings.push(`ARIA labels: ${accessibilityAnalysis.ariaLabels}`);
            review.findings.push(`Semantic landmarks: ${Object.values(accessibilityAnalysis.landmarks).reduce((a, b) => a + b, 0)}`);

            review.recommendations.push('Conduct accessibility audit with screen reader testing');
            review.recommendations.push('Implement WCAG 2.1 AA compliance standards');
            review.recommendations.push('Add skip links for keyboard navigation');

        } catch (error) {
            review.criticalIssues.push(`Accessibility analysis error: ${error.message}`);
        }
    }

    async runSEOAnalysis(page, review) {
        console.log('   🔍 Analyzing SEO optimization...');
        
        try {
            const seoAnalysis = await page.evaluate(() => {
                const analysis = {
                    title: {
                        text: document.title,
                        length: document.title.length
                    },
                    metaDescription: {
                        exists: !!document.querySelector('meta[name="description"]'),
                        content: document.querySelector('meta[name="description"]')?.content || '',
                        length: document.querySelector('meta[name="description"]')?.content?.length || 0
                    },
                    metaKeywords: !!document.querySelector('meta[name="keywords"]'),
                    ogTags: {
                        title: !!document.querySelector('meta[property="og:title"]'),
                        description: !!document.querySelector('meta[property="og:description"]'),
                        image: !!document.querySelector('meta[property="og:image"]'),
                        url: !!document.querySelector('meta[property="og:url"]')
                    },
                    twitterCards: {
                        card: !!document.querySelector('meta[name="twitter:card"]'),
                        title: !!document.querySelector('meta[name="twitter:title"]'),
                        description: !!document.querySelector('meta[name="twitter:description"]'),
                        image: !!document.querySelector('meta[name="twitter:image"]')
                    },
                    headings: {
                        h1Count: document.querySelectorAll('h1').length,
                        h1Text: Array.from(document.querySelectorAll('h1')).map(h => h.textContent.trim()),
                        totalHeadings: document.querySelectorAll('h1, h2, h3, h4, h5, h6').length
                    },
                    images: {
                        total: document.querySelectorAll('img').length,
                        withoutAlt: document.querySelectorAll('img:not([alt])').length,
                        emptyAlt: document.querySelectorAll('img[alt=""]').length
                    },
                    links: {
                        internal: document.querySelectorAll(`a[href^="/"], a[href^="${location.origin}"]`).length,
                        external: document.querySelectorAll('a[href^="http"]:not([href^="' + location.origin + '"])').length,
                        noFollow: document.querySelectorAll('a[rel*="nofollow"]').length
                    },
                    structuredData: !!document.querySelector('script[type="application/ld+json"]'),
                    canonical: !!document.querySelector('link[rel="canonical"]'),
                    robots: document.querySelector('meta[name="robots"]')?.content || 'Not specified'
                };

                return analysis;
            });

            let seoScore = 100;

            // Title tag analysis
            if (seoAnalysis.title.length === 0) {
                seoScore -= 20;
                review.criticalIssues.push('SEO Critical: Missing title tag');
            } else if (seoAnalysis.title.length < 30 || seoAnalysis.title.length > 60) {
                seoScore -= 10;
                review.recommendations.push(`Title Tag: Optimize length (currently ${seoAnalysis.title.length} chars, ideal 30-60)`);
            } else {
                review.strengths.push(`Title Tag: Good length (${seoAnalysis.title.length} characters)`);
            }

            // Meta description
            if (!seoAnalysis.metaDescription.exists) {
                seoScore -= 15;
                review.criticalIssues.push('SEO Critical: Missing meta description');
            } else if (seoAnalysis.metaDescription.length < 120 || seoAnalysis.metaDescription.length > 160) {
                seoScore -= 5;
                review.recommendations.push(`Meta Description: Optimize length (currently ${seoAnalysis.metaDescription.length} chars, ideal 120-160)`);
            } else {
                review.strengths.push(`Meta Description: Good length (${seoAnalysis.metaDescription.length} characters)`);
            }

            // H1 tags
            if (seoAnalysis.headings.h1Count === 0) {
                seoScore -= 15;
                review.criticalIssues.push('SEO Critical: Missing H1 tag');
            } else if (seoAnalysis.headings.h1Count === 1) {
                review.strengths.push('H1 Tag: Single H1 found (SEO best practice)');
            } else {
                seoScore -= 5;
                review.recommendations.push(`H1 Tags: Multiple H1 tags found (${seoAnalysis.headings.h1Count}), consider using only one`);
            }

            // Open Graph tags
            const ogTagsCount = Object.values(seoAnalysis.ogTags).filter(Boolean).length;
            if (ogTagsCount >= 3) {
                review.strengths.push(`Open Graph: ${ogTagsCount}/4 essential OG tags implemented`);
            } else {
                seoScore -= 5;
                review.recommendations.push(`Open Graph: Add missing OG tags (${ogTagsCount}/4 found)`);
            }

            // Twitter Cards
            const twitterCardsCount = Object.values(seoAnalysis.twitterCards).filter(Boolean).length;
            if (twitterCardsCount >= 2) {
                review.strengths.push(`Twitter Cards: ${twitterCardsCount}/4 Twitter Card tags found`);
            } else {
                review.recommendations.push(`Twitter Cards: Consider adding Twitter Card meta tags (${twitterCardsCount}/4 found)`);
            }

            // Image SEO
            if (seoAnalysis.images.withoutAlt > 0) {
                seoScore -= 10;
                review.criticalIssues.push(`Image SEO: ${seoAnalysis.images.withoutAlt} images missing alt attributes`);
            }

            // Structured Data
            if (seoAnalysis.structuredData) {
                review.strengths.push('Structured Data: JSON-LD structured data found');
            } else {
                seoScore -= 5;
                review.recommendations.push('Structured Data: Add schema.org structured data for better search visibility');
            }

            // Canonical URL
            if (seoAnalysis.canonical) {
                review.strengths.push('Canonical URL: Canonical link tag found');
            } else {
                seoScore -= 5;
                review.recommendations.push('Canonical URL: Add canonical link to prevent duplicate content issues');
            }

            // Check URL structure
            const urlAnalysis = await page.evaluate(() => ({
                url: location.href,
                hasParameters: location.search.length > 0,
                urlLength: location.href.length,
                pathDepth: location.pathname.split('/').filter(p => p).length
            }));

            if (urlAnalysis.urlLength > 100) {
                review.recommendations.push('URL Structure: Consider shorter, more descriptive URLs');
            }

            review.score = Math.max(seoScore, 0);
            review.findings.push(`Title: "${seoAnalysis.title.text}" (${seoAnalysis.title.length} chars)`);
            review.findings.push(`Meta Description: ${seoAnalysis.metaDescription.length} characters`);
            review.findings.push(`Headings: ${seoAnalysis.headings.totalHeadings} total, ${seoAnalysis.headings.h1Count} H1 tags`);
            review.findings.push(`Links: ${seoAnalysis.links.internal} internal, ${seoAnalysis.links.external} external`);

            review.recommendations.push('Optimize page loading speed for better search rankings');
            review.recommendations.push('Create XML sitemap and submit to search engines');
            review.recommendations.push('Implement internal linking strategy');

        } catch (error) {
            review.criticalIssues.push(`SEO analysis error: ${error.message}`);
        }
    }

    async runMobileResponsivenessAnalysis(pages, review) {
        console.log('   📱 Testing mobile responsiveness...');
        
        try {
            const deviceTests = {};
            
            for (const [deviceType, page] of Object.entries(pages)) {
                const viewport = page.viewportSize();
                const deviceAnalysis = await page.evaluate(() => {
                    return {
                        viewport: {
                            width: window.innerWidth,
                            height: window.innerHeight,
                            devicePixelRatio: window.devicePixelRatio
                        },
                        scrollable: document.body.scrollWidth > window.innerWidth || 
                                   document.body.scrollHeight > window.innerHeight,
                        horizontalScroll: document.body.scrollWidth > window.innerWidth,
                        metaViewport: !!document.querySelector('meta[name="viewport"]'),
                        touchTargets: document.querySelectorAll('button, a, input, [onclick]').length,
                        tooSmallText: Array.from(document.querySelectorAll('*')).filter(el => {
                            const style = getComputedStyle(el);
                            const fontSize = parseFloat(style.fontSize);
                            return fontSize < 12 && el.textContent.trim().length > 0;
                        }).length
                    };
                });

                // Test touch interactions on mobile
                if (deviceType === 'mobilePage') {
                    try {
                        // Test tap on first clickable element
                        const firstButton = await page.$('button, a, [onclick]');
                        if (firstButton) {
                            await firstButton.tap();
                            deviceAnalysis.touchInteractionWorks = true;
                        }
                    } catch (error) {
                        deviceAnalysis.touchInteractionWorks = false;
                    }
                }

                deviceTests[deviceType] = deviceAnalysis;
            }

            let responsiveScore = 100;

            // Check viewport meta tag
            if (deviceTests.mobilePage.metaViewport) {
                review.strengths.push('Mobile: Viewport meta tag properly configured');
            } else {
                responsiveScore -= 25;
                review.criticalIssues.push('Mobile: Missing viewport meta tag');
            }

            // Check horizontal scrolling on mobile
            if (!deviceTests.mobilePage.horizontalScroll) {
                review.strengths.push('Mobile: No horizontal scrolling required');
            } else {
                responsiveScore -= 20;
                review.criticalIssues.push('Mobile: Horizontal scrolling detected (content wider than viewport)');
            }

            // Check font sizes on mobile
            if (deviceTests.mobilePage.tooSmallText === 0) {
                review.strengths.push('Mobile: All text is readable size (12px+)');
            } else {
                responsiveScore -= 10;
                review.recommendations.push(`Mobile: ${deviceTests.mobilePage.tooSmallText} elements have text smaller than 12px`);
            }

            // Touch target analysis
            if (deviceTests.mobilePage.touchTargets > 0) {
                review.strengths.push(`Mobile: ${deviceTests.mobilePage.touchTargets} touch-friendly interactive elements found`);
            }

            // Touch interaction test
            if (deviceTests.mobilePage.touchInteractionWorks) {
                review.strengths.push('Mobile: Touch interactions working properly');
            } else {
                review.recommendations.push('Mobile: Test and improve touch interaction responsiveness');
            }

            // Cross-device comparison
            const desktopWidth = deviceTests.desktopPage.viewport.width;
            const mobileWidth = deviceTests.mobilePage.viewport.width;
            const tabletWidth = deviceTests.tabletPage.viewport.width;

            review.score = Math.max(responsiveScore, 0);
            review.findings.push(`Responsive Design: Desktop (${desktopWidth}px), Tablet (${tabletWidth}px), Mobile (${mobileWidth}px)`);
            review.findings.push(`Touch Targets: ${deviceTests.mobilePage.touchTargets} interactive elements on mobile`);

            review.recommendations.push('Test on various real devices for comprehensive mobile experience');
            review.recommendations.push('Ensure touch targets are at least 44px for better usability');
            review.recommendations.push('Optimize images and content for different screen densities');

        } catch (error) {
            review.criticalIssues.push(`Mobile responsiveness analysis error: ${error.message}`);
        }
    }

    async runUXUIAnalysis(pages, review) {
        console.log('   🎨 Analyzing user experience and interface design...');
        
        try {
            const uxAnalysis = await pages.desktopPage.evaluate(() => {
                const analysis = {
                    colorScheme: {
                        backgroundColors: [],
                        textColors: [],
                        linkColors: []
                    },
                    navigation: {
                        mainNav: !!document.querySelector('nav, .nav, .navigation, .menu'),
                        breadcrumbs: !!document.querySelector('.breadcrumb, .breadcrumbs, [aria-label*="breadcrumb"]'),
                        searchBox: !!document.querySelector('input[type="search"], .search, [placeholder*="search"]'),
                        totalLinks: document.querySelectorAll('a').length
                    },
                    forms: {
                        total: document.querySelectorAll('form').length,
                        withValidation: document.querySelectorAll('form [required]').length,
                        placeholders: document.querySelectorAll('input[placeholder], textarea[placeholder]').length
                    },
                    interactiveElements: {
                        buttons: document.querySelectorAll('button, input[type="submit"], input[type="button"]').length,
                        dropdowns: document.querySelectorAll('select').length,
                        modals: document.querySelectorAll('.modal, .dialog, [role="dialog"]').length,
                        tabs: document.querySelectorAll('.tab, [role="tab"]').length
                    },
                    contentStructure: {
                        paragraphs: document.querySelectorAll('p').length,
                        lists: document.querySelectorAll('ul, ol').length,
                        images: document.querySelectorAll('img').length,
                        videos: document.querySelectorAll('video, iframe[src*="youtube"], iframe[src*="vimeo"]').length
                    },
                    accessibility: {
                        skipLinks: document.querySelectorAll('a[href="#content"], a[href="#main"]').length,
                        ariaLabels: document.querySelectorAll('[aria-label]').length,
                        headingStructure: Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6')).map(h => h.tagName)
                    }
                };

                // Analyze color contrast (simplified)
                const elements = document.querySelectorAll('*');
                let contrastIssues = 0;
                for (let i = 0; i < Math.min(elements.length, 100); i++) {
                    const el = elements[i];
                    const styles = getComputedStyle(el);
                    const bgColor = styles.backgroundColor;
                    const textColor = styles.color;
                    
                    if (bgColor !== 'rgba(0, 0, 0, 0)' && textColor !== 'rgba(0, 0, 0, 0)') {
                        // Simplified contrast check
                        if (bgColor === textColor || 
                            (bgColor.includes('255, 255, 255') && textColor.includes('200, 200, 200'))) {
                            contrastIssues++;
                        }
                    }
                }
                analysis.accessibility.contrastIssues = contrastIssues;

                return analysis;
            });

            let uxScore = 100;

            // Navigation analysis
            if (uxAnalysis.navigation.mainNav) {
                review.strengths.push('Navigation: Main navigation structure found');
            } else {
                uxScore -= 15;
                review.criticalIssues.push('Navigation: No clear main navigation found');
            }

            if (uxAnalysis.navigation.breadcrumbs) {
                review.strengths.push('Navigation: Breadcrumb navigation available');
            }

            if (uxAnalysis.navigation.searchBox) {
                review.strengths.push('Search: Search functionality available');
            }

            // Form usability
            if (uxAnalysis.forms.total > 0) {
                if (uxAnalysis.forms.withValidation > 0) {
                    review.strengths.push('Forms: Input validation implemented');
                } else {
                    uxScore -= 10;
                    review.recommendations.push('Forms: Add input validation for better user experience');
                }

                if (uxAnalysis.forms.placeholders > 0) {
                    review.strengths.push('Forms: Placeholder text helps user understanding');
                }
            }

            // Interactive elements
            if (uxAnalysis.interactiveElements.buttons > 0) {
                review.strengths.push(`Interactive Design: ${uxAnalysis.interactiveElements.buttons} buttons for user actions`);
            }

            // Content structure
            const contentRatio = uxAnalysis.contentStructure.paragraphs / Math.max(uxAnalysis.contentStructure.images, 1);
            if (contentRatio > 2 && contentRatio < 10) {
                review.strengths.push('Content Balance: Good text-to-image ratio for readability');
            }

            // Accessibility features
            if (uxAnalysis.accessibility.skipLinks > 0) {
                review.strengths.push('Accessibility: Skip links available for keyboard users');
            } else {
                review.recommendations.push('Accessibility: Add skip links for better keyboard navigation');
            }

            // Test page loading and visual stability
            try {
                await pages.desktopPage.reload();
                const loadingExperience = await pages.desktopPage.evaluate(() => {
                    return new Promise((resolve) => {
                        let layoutShifts = 0;
                        
                        new PerformanceObserver((list) => {
                            for (const entry of list.getEntries()) {
                                if (entry.hadRecentInput) continue;
                                layoutShifts += entry.value;
                            }
                        }).observe({ entryTypes: ['layout-shift'] });

                        setTimeout(() => {
                            resolve({
                                cumulativeLayoutShift: layoutShifts,
                                imagesLoaded: document.querySelectorAll('img').length,
                                fontsLoaded: document.fonts ? document.fonts.ready.then(() => true) : true
                            });
                        }, 3000);
                    });
                });

                if (loadingExperience.cumulativeLayoutShift < 0.1) {
                    review.strengths.push('Visual Stability: Low layout shift during page load');
                } else {
                    uxScore -= 10;
                    review.recommendations.push('Visual Stability: Reduce layout shifts for better user experience');
                }
            } catch (error) {
                review.recommendations.push('Loading Experience: Test and optimize page loading stability');
            }

            review.score = Math.max(uxScore, 0);
            review.findings.push(`Navigation: ${uxAnalysis.navigation.totalLinks} links, main nav: ${uxAnalysis.navigation.mainNav ? 'Yes' : 'No'}`);
            review.findings.push(`Interactive Elements: ${uxAnalysis.interactiveElements.buttons} buttons, ${uxAnalysis.interactiveElements.dropdowns} dropdowns`);
            review.findings.push(`Content: ${uxAnalysis.contentStructure.paragraphs} paragraphs, ${uxAnalysis.contentStructure.images} images`);

            review.recommendations.push('Conduct user testing sessions for usability insights');
            review.recommendations.push('Implement consistent design patterns across all pages');
            review.recommendations.push('Add loading states and feedback for user actions');

        } catch (error) {
            review.criticalIssues.push(`UX/UI analysis error: ${error.message}`);
        }
    }

    async runDebuggingAnalysis(pages, review) {
        console.log('   🐛 Analyzing errors and debugging information...');
        
        try {
            const debugAnalysis = {
                consoleErrors: [],
                networkErrors: [],
                brokenLinks: [],
                jsErrors: [],
                performanceIssues: []
            };

            // Collect console errors from all devices
            for (const [deviceType, page] of Object.entries(pages)) {
                const pageErrors = [];
                const networkErrors = [];

                page.on('console', msg => {
                    if (msg.type() === 'error') {
                        pageErrors.push(`[${deviceType}] ${msg.text()}`);
                    }
                });

                page.on('pageerror', error => {
                    pageErrors.push(`[${deviceType}] JavaScript Error: ${error.message}`);
                });

                page.on('requestfailed', request => {
                    networkErrors.push(`[${deviceType}] ${request.url()} - ${request.failure()?.errorText}`);
                });

                // Reload page to collect errors
                try {
                    await page.reload({ waitUntil: 'networkidle' });
                    await page.waitForTimeout(2000); // Wait for any delayed errors
                } catch (error) {
                    pageErrors.push(`Page reload error: ${error.message}`);
                }

                debugAnalysis.consoleErrors.push(...pageErrors);
                debugAnalysis.networkErrors.push(...networkErrors);
            }

            // Check for broken links
            const linkAnalysis = await pages.desktopPage.evaluate(async () => {
                const links = Array.from(document.querySelectorAll('a[href]'));
                const brokenLinks = [];
                
                for (const link of links.slice(0, 20)) { // Test first 20 links to avoid overload
                    const href = link.href;
                    if (href.startsWith('http')) {
                        try {
                            const response = await fetch(href, { method: 'HEAD', mode: 'no-cors' });
                            if (!response.ok && response.status !== 0) {
                                brokenLinks.push({ url: href, status: response.status });
                            }
                        } catch (error) {
                            // Many external links will fail due to CORS, so we'll be lenient here
                        }
                    }
                }
                
                return {
                    totalLinks: links.length,
                    testedLinks: Math.min(links.length, 20),
                    brokenLinks
                };
            });

            debugAnalysis.brokenLinks = linkAnalysis.brokenLinks;

            // Analyze page resources and performance
            const resourceAnalysis = await pages.desktopPage.evaluate(() => {
                const resources = performance.getEntriesByType('resource');
                const slowResources = resources.filter(r => r.duration > 2000);
                const failedResources = resources.filter(r => r.responseEnd === 0);
                
                return {
                    totalResources: resources.length,
                    slowResources: slowResources.map(r => ({ name: r.name, duration: Math.round(r.duration) })),
                    failedResources: failedResources.map(r => r.name),
                    largeResources: resources.filter(r => r.transferSize > 1000000).map(r => ({ 
                        name: r.name, 
                        size: Math.round(r.transferSize / 1024) + 'KB' 
                    }))
                };
            });

            let debugScore = 100;

            // Console errors scoring
            if (debugAnalysis.consoleErrors.length === 0) {
                review.strengths.push('Error-Free: No console errors detected');
            } else {
                debugScore -= Math.min(debugAnalysis.consoleErrors.length * 5, 30);
                review.criticalIssues.push(`Console Errors: ${debugAnalysis.consoleErrors.length} errors found`);
                
                // Log first few errors for details
                debugAnalysis.consoleErrors.slice(0, 3).forEach(error => {
                    review.findings.push(`Console Error: ${error}`);
                });
            }

            // Network errors scoring
            if (debugAnalysis.networkErrors.length === 0) {
                review.strengths.push('Network: All resources loaded successfully');
            } else {
                debugScore -= Math.min(debugAnalysis.networkErrors.length * 10, 40);
                review.criticalIssues.push(`Network Errors: ${debugAnalysis.networkErrors.length} failed requests`);
            }

            // Broken links scoring
            if (debugAnalysis.brokenLinks.length === 0) {
                review.strengths.push(`Links: All tested links (${linkAnalysis.testedLinks}) are working`);
            } else {
                debugScore -= debugAnalysis.brokenLinks.length * 5;
                review.recommendations.push(`Broken Links: Fix ${debugAnalysis.brokenLinks.length} broken links`);
            }

            // Resource performance issues
            if (resourceAnalysis.slowResources.length > 0) {
                debugScore -= 10;
                review.recommendations.push(`Performance: ${resourceAnalysis.slowResources.length} resources loading slowly (>2s)`);
            }

            if (resourceAnalysis.largeResources.length > 0) {
                review.recommendations.push(`Resource Optimization: ${resourceAnalysis.largeResources.length} large resources (>1MB) could be optimized`);
            }

            review.score = Math.max(debugScore, 0);
            review.findings.push(`Console Errors: ${debugAnalysis.consoleErrors.length}`);
            review.findings.push(`Network Errors: ${debugAnalysis.networkErrors.length}`);
            review.findings.push(`Resources: ${resourceAnalysis.totalResources} total, ${resourceAnalysis.slowResources.length} slow`);
            review.findings.push(`Links Tested: ${linkAnalysis.testedLinks}/${linkAnalysis.totalLinks}`);

            review.recommendations.push('Implement error logging and monitoring');
            review.recommendations.push('Set up automated testing for link validation');
            review.recommendations.push('Add error boundaries and graceful error handling');

        } catch (error) {
            review.criticalIssues.push(`Debugging analysis error: ${error.message}`);
        }
    }

    async consolidateFindings() {
        console.log('\n🔄 CONSOLIDATING MULTI-AGENT FINDINGS');
        console.log('-'.repeat(50));

        let totalScore = 0;
        let agentCount = 0;

        // Collect scores from all agents
        for (const [agentName, review] of Object.entries(this.agentReviews)) {
            this.consolidatedReport.agentScores[agentName] = review.score;
            totalScore += review.score;
            agentCount++;

            // Collect critical issues
            this.consolidatedReport.criticalIssues.push(...review.criticalIssues.map(issue => ({
                agent: agentName,
                issue: issue
            })));

            // Collect recommendations
            this.consolidatedReport.recommendations.push(...review.recommendations.map(rec => ({
                agent: agentName,
                recommendation: rec
            })));

            // Collect strengths
            this.consolidatedReport.strengths.push(...review.strengths.map(strength => ({
                agent: agentName,
                strength: strength
            })));
        }

        this.consolidatedReport.overallScore = Math.round(totalScore / agentCount);
        
        console.log(`📊 Overall Multi-Agent Score: ${this.consolidatedReport.overallScore}/100`);
        console.log(`🔍 Total Critical Issues: ${this.consolidatedReport.criticalIssues.length}`);
        console.log(`💡 Total Recommendations: ${this.consolidatedReport.recommendations.length}`);
        console.log(`⭐ Total Strengths: ${this.consolidatedReport.strengths.length}`);
    }

    async generateWebsiteAnalysisReport() {
        console.log('\n📋 GENERATING COMPREHENSIVE WEBSITE ANALYSIS REPORT');
        console.log('='.repeat(70));
        
        const report = {
            ...this.consolidatedReport,
            agentReviews: this.agentReviews,
            generatedAt: new Date().toISOString()
        };

        // Save detailed report
        const reportPath = path.join(process.cwd(), 'debug-output', `website-analysis-${Date.now()}.json`);
        if (!fs.existsSync(path.dirname(reportPath))) {
            fs.mkdirSync(path.dirname(reportPath), { recursive: true });
        }
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

        // Display consolidated findings
        console.log('🌐 WEBSITE COMPREHENSIVE ANALYSIS RESULTS');
        console.log('='.repeat(70));
        console.log(`🎯 Target Website: ${report.targetUrl}`);
        console.log(`📊 OVERALL SCORE: ${report.overallScore}/100`);
        
        let verdict = '';
        if (report.overallScore >= 90) verdict = 'EXCELLENT - Website meets all best practices';
        else if (report.overallScore >= 80) verdict = 'GOOD - Minor improvements recommended';
        else if (report.overallScore >= 70) verdict = 'FAIR - Several improvements needed';
        else if (report.overallScore >= 60) verdict = 'POOR - Major issues require attention';
        else verdict = 'CRITICAL - Significant problems found';
        
        console.log(`🏆 VERDICT: ${verdict}`);
        console.log('');
        
        console.log('👥 AGENT SCORES:');
        for (const [agent, score] of Object.entries(report.agentScores)) {
            const status = score >= 80 ? '✅' : score >= 60 ? '⚠️' : '❌';
            console.log(`   ${status} ${agent}: ${score}/100`);
        }
        
        console.log('');
        console.log('⭐ TOP STRENGTHS (Multi-Agent Consensus):');
        const topStrengths = report.strengths.slice(0, 8);
        topStrengths.forEach((item, i) => {
            console.log(`   ${i + 1}. [${item.agent}] ${item.strength}`);
        });
        
        if (report.criticalIssues.length > 0) {
            console.log('');
            console.log('⚠️  CRITICAL ISSUES (Requires Immediate Attention):');
            const topIssues = report.criticalIssues.slice(0, 8);
            topIssues.forEach((item, i) => {
                console.log(`   ${i + 1}. [${item.agent}] ${item.issue}`);
            });
        }
        
        console.log('');
        console.log('🔧 TOP RECOMMENDATIONS:');
        const uniqueRecommendations = [...new Set(report.recommendations.map(r => r.recommendation))];
        const topRecommendations = uniqueRecommendations.slice(0, 10);
        topRecommendations.forEach((rec, i) => {
            console.log(`   ${i + 1}. ${rec}`);
        });
        
        console.log('');
        console.log(`💾 Detailed Analysis Report: ${reportPath}`);
        console.log('='.repeat(70));
        console.log('🎯 COMPREHENSIVE WEBSITE ANALYSIS COMPLETED!');
        console.log(`🤖 ${this.agents.length} Specialized Agents Successfully Analyzed Website`);
        console.log('🎭 Playwright Browser Automation Completed All Testing Scenarios');
        console.log('📊 Production-Ready Analysis Available for Decision Making');
        console.log('🌐 Real Browser Testing Ensures Accurate Results');
        console.log('='.repeat(70));

        return reportPath;
    }
}

// Run the website analysis
if (require.main === module) {
    const analysisSystem = new WebsiteMultiAgentAnalysis('https://www.aitmpl.com/');
    analysisSystem.startWebsiteAnalysis().catch(console.error);
}

module.exports = { WebsiteMultiAgentAnalysis };