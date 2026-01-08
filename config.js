// NewsFlow Backend Configuration
// Scientific RSS feeds and filtering keywords

module.exports = {
    // ============================================
    // RSS Feeds Configuration
    // ============================================
    // Primary sources: Phys.org and ScienceDaily
    // These feeds provide reliable scientific news
    FEEDS: [
        // Phys.org - All feeds (we'll filter by keywords)
        'https://phys.org/rss-feed/',
        
        // Phys.org - Specific scientific categories
        'https://phys.org/rss-feed/biology-news/biotechnology/',
        'https://phys.org/rss-feed/biology-news/microbiology/',
        'https://phys.org/rss-feed/nanotech-news/bio-medicine/',
        'https://phys.org/rss-feed/chemistry-news/biochemistry/',
        
        // ScienceDaily - Specialized feeds
        'https://www.sciencedaily.com/rss/top/science.xml',
        'https://www.sciencedaily.com/rss/biotechnology.xml',
        'https://www.sciencedaily.com/rss/plants_animals/microbiology.xml',
        'https://www.sciencedaily.com/rss/health_medicine/gene_therapy.xml',
        'https://www.sciencedaily.com/rss/health_medicine/healthy_aging.xml',
        'https://www.sciencedaily.com/rss/plants_animals/crispr_gene_editing.xml',
        
        // Additional reputable science sources
        'https://www.nature.com/nature.rss',
        'https://www.sciencedaily.com/rss/plants_animals/genetics.xml'
    ],

    // ============================================
    // Keyword Filters for Categories
    // ============================================
    // Each category has keywords to filter news content
    KEYWORDS: {
        // Microbiology keywords
        microbiology: [
            'microbiology', 'microbiome', 'bacteria', 'bacterial', 
            'virus', 'viral', 'microbe', 'microbial', 'pathogen',
            'infection', 'antibiotic', 'germ', 'cell biology',
            'probiotic', 'dysbiosis', 'virology', 'bacteriology'
        ],
        
        // Aging / Longevity keywords
        aging: [
            'aging', 'ageing', 'longevity', 'anti-aging', 'antiageing',
            'senescence', 'senolytic', 'telomere', 'gerontology',
            'rejuvenation', 'youth', 'elderly', 'older adults',
            'age-related', 'age related', 'calorie restriction',
            'nmn', 'nad+', 'nmn', 'resveratrol', 'metformin'
        ],
        
        // CRISPR / Gene editing keywords
        crispr: [
            'crispr', 'cas9', 'cas12', 'cas13', 'gene editing',
            'gene-editing', 'genome editing', 'genetic engineering',
            'genome engineering', 'base editing', 'prime editing',
            'gRNA', 'double-strand break', 'homologous recombination',
            'gene therapy', 'gene modification', 'transgenic'
        ],
        
        // Biotechnology keywords
        biotechnology: [
            'biotechnology', 'biotech', 'bio-tech', 'bioengineering',
            'bio-engineering', 'synthetic biology', 'metabolic engineering',
            'biomanufacturing', 'bioprocess', 'fermentation',
            'enzyme engineering', 'protein engineering', 'directed evolution',
            'biosensor', 'biomarker', 'biopharmaceutical'
        ]
    },

    // ============================================
    // Application Settings
    // ============================================
    UPDATE_INTERVAL_CRON: '*/15 * * * *', // Every 15 minutes
    MAX_ITEMS_STORED: 100,                // Maximum cached news items
    REQUEST_TIMEOUT: 30000,               // RSS fetch timeout (ms)
    
    // CORS Settings
    CORS_ORIGIN: '*', // Allow all origins for development
    
    // Logging
    LOG_LEVEL: 'info' // 'debug', 'info', 'warn', 'error'
};
