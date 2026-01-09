// NewsFlow Backend Configuration
const CONFIG = {
    // Настройки приложения
    APP_NAME: 'NewsFlow Scientific Aggregator',
    VERSION: '1.0.0',
    
    // Настройки порта
    PORT: process.env.PORT || 3000,
    
    // Настройки CORS - РАЗРЕШАЕМ ВСЕ ИСТОЧНИКИ
    CORS_ORIGIN: '*',
    
    // RSS ленты - РУССКИЕ ИСТОЧНИКИ
    FEEDS: [
        // Технологии
        'https://habr.com/rss/all/all/',
        'https://www.ixbt.com/export/articles.rss',
        'https://3dnews.ru/feed',
        'https://ferra.ru/rss.xml',
        
        // Наука
        'https://naked-science.ru/rss',
        'https://www.bbc.com/russian/index.xml',
        'https://news.rambler.ru/rss/last.xml',
        'https://lenta.ru/rss/news',
        
        // Безопасность и IT
        'https://securitylab.ru/rss/news/',
        'https://habr.com/ru/rss/flows/develop/all/',
        'https://habr.com/ru/rss/flows/design/all/',
        
        // Дополнительные
        'https://www.sciencedaily.com/rss/top/science.xml'
    ],
    
    // Фильтры по ключевым словам для категорий
    KEYWORDS: {
        // Микробиология
        microbiology: [
            'микробиолог', 'микроб', 'бактерия', 'вирус', 'инфекция',
            'микробиом', 'antibiotic', 'пробиотик', 'микрофлора',
            'pathogen', 'microbial', 'bacteria', 'virology'
        ],
        
        // Старение и долголетие
        aging: [
            'старение', 'долголетие', 'омоложение', 'продление жизни',
            'senescence', 'senolytic', 'telomere', 'rejuvenation',
            'longevity', 'anti-aging', 'возраст'
        ],
        
        // CRISPR и генетика
        crispr: [
            'crispr', 'cas9', 'gene editing', 'генетика',
            'редактирование генома', 'генная терапия',
            'genome editing', 'base editing', 'genetics'
        ],
        
        // Биотехнологии
        biotechnology: [
            'биотехнолог', 'биотехнологи', 'синтетическая биология',
            'biotechnology', 'biotech', 'synthetic biology',
            'ферментер', 'биоинженерия', 'biomanufacturing'
        ]
    },
    
    // Настройки обновления
    UPDATE_INTERVAL_MINUTES: 15,
    UPDATE_INTERVAL_CRON: '*/15 * * * *',
    
    // Лимиты
    MAX_ITEMS_STORED: 100,
    MAX_ITEMS_PER_FEED: 20,
    MAX_AGE_HOURS: 48,
    
    // Настройки запросов
    REQUEST_TIMEOUT: 30000,
    PARSE_TIMEOUT: 60000,
    RETRY_ATTEMPTS: 2,
    RETRY_DELAY: 5000,
    
    // Настройки кэша
    CACHE_TTL_MINUTES: 15,
    
    // User-Agent для запросов
    USER_AGENT: 'NewsFlow-Aggregator/1.0',
    
    // Логирование
    LOG_LEVEL: 'info',
    LOG_FILE: 'app.log',
    
    // Режим отладки
    DEBUG: true
};

module.exports = CONFIG;
