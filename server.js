// ============================================
// NewsFlow Scientific News Aggregator
// Main Server File
// ============================================

const express = require('express');
const Parser = require('rss-parser');
const cron = require('node-cron');
const cors = require('cors');
const config = require('./config');

// Initialize
const app = express();
const parser = new Parser({
    timeout: config.REQUEST_TIMEOUT,
    headers: {
        'User-Agent': 'NewsFlow-Aggregator/1.0'
    }
});
const PORT = process.env.PORT || 3000;

// ============================================
// Middleware
// ============================================
app.use(cors({
    origin: config.CORS_ORIGIN,
    methods: ['GET'],
    allowedHeaders: ['Content-Type']
}));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// ============================================
// In-Memory Cache
// ============================================
let newsCache = [];
let lastUpdated = null;
let updateInProgress = false;

// ============================================
// Utility Functions
// ============================================

/**
 * Check if text matches any keywords for a category
 */
const matchesKeywords = (text, keywords) => {
    if (!text) return false;
    const lowerText = text.toLowerCase();
    return keywords.some(keyword => lowerText.includes(keyword));
};

/**
 * Check if item matches ANY of our categories
 */
const getMatchingCategories = (title, content) => {
    const categories = [];
    const fullText = `${title || ''} ${content || ''}`.toLowerCase();
    
    for (const [category, keywords] of Object.entries(config.KEYWORDS)) {
        if (matchesKeywords(fullText, keywords)) {
            categories.push(category);
        }
    }
    
    return categories;
};

/**
 * Clean and truncate content
 */
const cleanContent = (text, maxLength = 300) => {
    if (!text) return '';
    
    // Remove HTML tags
    let clean = text.replace(/<[^>]*>/g, '');
    
    // Decode HTML entities
    clean = clean.replace(/&nbsp;/g, ' ')
                 .replace(/&amp;/g, '&')
                 .replace(/&lt;/g, '<')
                 .replace(/&gt;/g, '>')
                 .replace(/&quot;/g, '"');
    
    // Remove extra whitespace
    clean = clean.replace(/\s+/g, ' ').trim();
    
    // Truncate if too long
    if (clean.length > maxLength) {
        clean = clean.substring(0, maxLength).replace(/\s+\S*$/, '') + '...';
    }
    
    return clean;
};

/**
 * Generate unique ID from URL
 */
const generateId = (url) => {
    if (!url) return `local-${Date.now()}`;
    // Create a simple hash from URL
    let hash = 0;
    for (let i = 0; i < url.length; i++) {
        const char = url.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
};

// ============================================
// Core Logic: Fetch and Process RSS Feeds
// ============================================

const fetchNews = async () => {
    // Prevent concurrent updates
    if (updateInProgress) {
        console.log('Update already in progress, skipping...');
        return;
    }
    
    updateInProgress = true;
    console.log(`[${new Date().toISOString()}] 🔄 Starting news update...`);
    
    let rawItems = [];
    
    try {
        // Fetch all feeds in parallel
        const feedPromises = config.FEEDS.map(async (feedUrl) => {
            try {
                console.log(`  📡 Fetching: ${feedUrl}`);
                const feed = await parser.parseURL(feedUrl);
                
                // Map RSS items to standardized format
                return feed.items.map(item => {
                    const content = item.contentSnippet || item.content || '';
                    const categories = getMatchingCategories(item.title, content);
                    
                    // Only return items that match at least one category
                    if (categories.length === 0) return null;
                    
                    return {
                        id: generateId(item.link),
                        title: item.title || 'Без названия',
                        link: item.link || '',
                        pubDate: item.pubDate ? new Date(item.pubDate) : new Date(),
                        pubDateISO: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
                        content: cleanContent(content),
                        fullContent: content,
                        source: feed.title || 'Научный источник',
                        sourceUrl: feed.link || '',
                        categories: categories,
                        // Priority for sorting (more specific topics first)
                        priority: categories.length
                    };
                }).filter(item => item !== null); // Remove nulls
                
            } catch (error) {
                console.error(`  ❌ Error fetching ${feedUrl}: ${error.message}`);
                return [];
            }
        });
        
        // Wait for all feeds to be fetched
        const results = await Promise.all(feedPromises);
        
        // Flatten results
        results.forEach(items => rawItems.push(...items));
        
        console.log(`  📊 Raw items fetched: ${rawItems.length}`);
        
        // Deduplicate by link
        const uniqueItemsMap = new Map();
        rawItems.forEach(item => {
            if (!uniqueItemsMap.has(item.link)) {
                uniqueItemsMap.set(item.link, item);
            } else {
                // If duplicate found, merge categories
                const existing = uniqueItemsMap.get(item.link);
                const newCategories = [...new Set([...existing.categories, ...item.categories])];
                existing.categories = newCategories;
                existing.priority = newCategories.length;
            }
        });
        
        const uniqueItems = Array.from(uniqueItemsMap.values());
        
        // Sort by date (newest first) and then by priority
        uniqueItems.sort((a, b) => {
            // First by date
            if (b.pubDate - a.pubDate !== 0) {
                return b.pubDate - a.pubDate;
            }
            // Then by priority (more specific = higher)
            return b.priority - a.priority;
        });
        
        // Update cache
        newsCache = uniqueItems.slice(0, config.MAX_ITEMS_STORED);
        lastUpdated = new Date();
        
        console.log(`[${new Date().toISOString()}] ✅ Update complete! Cached ${newsCache.length} items`);
        
        // Log category distribution
        const categoryCount = {};
        newsCache.forEach(item => {
            item.categories.forEach(cat => {
                categoryCount[cat] = (categoryCount[cat] || 0) + 1;
            });
        });
        console.log('  📈 Category distribution:', categoryCount);
        
    } catch (error) {
        console.error(`[${new Date().toISOString()}] ❌ Update failed:`, error.message);
    } finally {
        updateInProgress = false;
    }
};

// ============================================
// Scheduled Updates (Cron)
// ============================================

cron.schedule(config.UPDATE_INTERVAL_CRON, () => {
    fetchNews();
});

console.log(`⏰ Scheduled updates every 15 minutes`);

// ============================================
// API Endpoints
// ============================================

/**
 * Health check endpoint
 * GET /health
 */
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        service: 'newsflow-backend',
        timestamp: new Date().toISOString(),
        lastUpdated: lastUpdated ? lastUpdated.toISOString() : null,
        cachedItems: newsCache.length,
        updateInProgress: updateInProgress
    });
});

/**
 * Main news API endpoint
 * GET /api/news
 * Query params:
 *   - category: Filter by specific category (microbiology, aging, crispr, biotechnology)
 *   - limit: Maximum number of results (default 20, max 100)
 *   - source: Filter by source name
 */
app.get('/api/news', (req, res) => {
    try {
        let results = [...newsCache];
        
        // Filter by category
        if (req.query.category) {
            const category = req.query.category.toLowerCase().trim();
            results = results.filter(item => 
                item.categories && item.categories.includes(category)
            );
        }
        
        // Filter by source
        if (req.query.source) {
            const source = req.query.source.toLowerCase();
            results = results.filter(item => 
                item.source && item.source.toLowerCase().includes(source)
            );
        }
        
        // Limit results
        const limit = Math.min(parseInt(req.query.limit) || 20, 100);
        results = results.slice(0, limit);
        
        // Format response
        res.json({
            success: true,
            count: results.length,
            totalCached: newsCache.length,
            lastUpdated: lastUpdated ? lastUpdated.toISOString() : null,
            filters: {
                category: req.query.category || null,
                source: req.query.source || null,
                limit: limit
            },
            data: results
        });
        
    } catch (error) {
        console.error('API Error:', error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch news',
            message: error.message
        });
    }
});

/**
 * Get available categories
 * GET /api/categories
 */
app.get('/api/categories', (req, res) => {
    const categories = Object.keys(config.KEYWORDS).map(key => ({
        id: key,
        name: key.charAt(0).toUpperCase() + key.slice(1),
        keywords: config.KEYWORDS[key].slice(0, 5) // Return first 5 keywords as preview
    }));
    
    res.json({
        success: true,
        categories: categories
    });
});

/**
 * Get available sources
 * GET /api/sources
 */
app.get('/api/sources', (req, res) => {
    const sources = [...new Set(newsCache.map(item => item.source))].filter(Boolean);
    
    res.json({
        success: true,
        sources: sources.sort()
    });
});

/**
 * Single news item by ID
 * GET /api/news/:id
 */
app.get('/api/news/:id', (req, res) => {
    const item = newsCache.find(i => i.id === req.params.id);
    
    if (!item) {
        return res.status(404).json({
            success: false,
            error: 'News item not found'
        });
    }
    
    res.json({
        success: true,
        data: item
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Endpoint not found',
        availableEndpoints: [
            'GET /health',
            'GET /api/news',
            'GET /api/news?category=<name>',
            'GET /api/categories',
            'GET /api/sources'
        ]
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server Error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

// ============================================
// Server Startup
// ============================================

const startServer = async () => {
    try {
        // Initial fetch
        console.log('🚀 Starting NewsFlow Backend...');
        await fetchNews();
        
        // Start server
        app.listen(PORT, () => {
            console.log(`\n✅ NewsFlow Scientific Aggregator is running!`);
            console.log(`   Server: http://localhost:${PORT}`);
            console.log(`   API:    http://localhost:${PORT}/api/news`);
            console.log(`   Health: http://localhost:${PORT}/health`);
            console.log(`\n   RSS Feeds configured: ${config.FEEDS.length}`);
            console.log(`   Categories: ${Object.keys(config.KEYWORDS).join(', ')}`);
            console.log(`\n   Press Ctrl+C to stop\n`);
        });
        
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Shutting down gracefully...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n👋 Received SIGTERM, shutting down...');
    process.exit(0);
});

// Start
startServer();
