/**
 * PostFlow Pro - Configuration Module
 * Enterprise-grade post management system configuration
 */

const Config = {
    // API Configuration
    API: {
        BASE_URL: 'https://jsonplaceholder.typicode.com',
        ENDPOINTS: {
            POSTS: '/posts',
            POST: '/posts/{id}',
            COMMENTS: '/posts/{id}/comments',
            USERS: '/users/{id}'
        },
        TIMEOUT: 30000,
        MAX_RETRIES: 3,
        CACHE_DURATION: 5 * 60 * 1000 // 5 minutes
    },
    
    // Application Configuration
    APP: {
        NAME: 'PostFlow Pro',
        VERSION: '2.0.0',
        ENVIRONMENT: 'production',
        DEBUG: false,
        MAX_POSTS_PER_PAGE: 12,
        AUTO_SAVE_INTERVAL: 30000, // 30 seconds
        MAX_DRAFT_AGE: 7 * 24 * 60 * 60 * 1000 // 7 days
    },
    
    // Validation Rules
    VALIDATION: {
        TITLE: {
            MIN_LENGTH: 3,
            MAX_LENGTH: 200,
            REQUIRED: true
        },
        CONTENT: {
            MIN_LENGTH: 10,
            MAX_LENGTH: 5000,
            REQUIRED: true
        },
        TAGS: {
            MAX_COUNT: 10,
            MAX_LENGTH_PER_TAG: 20
        }
    },
    
    // UI Configuration
    UI: {
        THEME: {
            PRIMARY: '#4361ee',
            SECONDARY: '#7209b7',
            SUCCESS: '#4cc9f0',
            WARNING: '#f8961e',
            DANGER: '#f72585',
            LIGHT: '#f8f9fa',
            DARK: '#212529'
        },
        ANIMATION: {
            DURATION: 300,
            EASING: 'cubic-bezier(0.4, 0, 0.2, 1)'
        },
        TOAST: {
            DURATION: 5000,
            POSITION: 'bottom-right'
        }
    },
    
    // Storage Configuration
    STORAGE: {
        PREFIX: 'postflow_',
        VERSION: 'v2',
        ENCRYPTION: false
    },
    
    // Analytics Configuration
    ANALYTICS: {
        ENABLED: true,
        TRACK_EVENTS: [
            'post_created',
            'post_updated',
            'post_deleted',
            'post_viewed',
            'search_performed',
            'export_initiated',
            'import_initiated'
        ],
        SESSION_TIMEOUT: 30 * 60 * 1000 // 30 minutes
    },
    
    // Security Configuration
    SECURITY: {
        XSS_PROTECTION: true,
        CSRF_PROTECTION: true,
        CONTENT_SECURITY_POLICY: true,
        RATE_LIMITING: {
            ENABLED: true,
            MAX_REQUESTS: 100,
            TIME_WINDOW: 15 * 60 * 1000 // 15 minutes
        }
    },
    
    // Performance Configuration
    PERFORMANCE: {
        LAZY_LOADING: true,
        IMAGE_OPTIMIZATION: true,
        CODE_SPLITTING: true,
        CACHING: {
            ENABLED: true,
            STRATEGY: 'stale-while-revalidate'
        }
    },
    
    // Feature Flags
    FEATURES: {
        DARK_MODE: true,
        OFFLINE_MODE: true,
        REAL_TIME_UPDATES: true,
        NOTIFICATIONS: true,
        EXPORT_IMPORT: true,
        MULTI_LANGUAGE: false,
        TEAM_COLLABORATION: false,
        ADVANCED_ANALYTICS: true
    },
    
    // Localization
    LOCALIZATION: {
        DEFAULT_LANGUAGE: 'en',
        SUPPORTED_LANGUAGES: ['en'],
        DATE_FORMAT: 'MMM DD, YYYY HH:mm',
        TIMEZONE: 'UTC'
    },
    
    // Default Values
    DEFAULTS: {
        POST: {
            STATUS: 'draft',
            CATEGORY: 'technology',
            VISIBILITY: 'public',
            TAGS: []
        },
        USER: {
            NAME: 'Administrator',
            ROLE: 'admin',
            AVATAR: 'default'
        },
        SETTINGS: {
            THEME: 'light',
            NOTIFICATIONS: true,
            AUTO_SAVE: true,
            PAGE_SIZE: 12
        }
    },
    
    // Error Messages
    ERRORS: {
        NETWORK: 'Network error. Please check your connection.',
        SERVER: 'Server error. Please try again later.',
        VALIDATION: 'Please check the form for errors.',
        NOT_FOUND: 'The requested resource was not found.',
        UNAUTHORIZED: 'You are not authorized to perform this action.',
        RATE_LIMIT: 'Too many requests. Please try again later.',
        OFFLINE: 'You are offline. Changes will be synced when you reconnect.'
    },
    
    // Success Messages
    SUCCESS: {
        POST_CREATED: 'Post created successfully!',
        POST_UPDATED: 'Post updated successfully!',
        POST_DELETED: 'Post deleted successfully!',
        DRAFT_SAVED: 'Draft saved successfully!',
        SETTINGS_SAVED: 'Settings saved successfully!',
        DATA_EXPORTED: 'Data exported successfully!',
        DATA_IMPORTED: 'Data imported successfully!'
    },
    
    // Notification Messages
    NOTIFICATIONS: {
        NEW_POST: 'New post created: {title}',
        POST_UPDATED: 'Post updated: {title}',
        POST_DELETED: 'Post deleted: {title}',
        SYSTEM_UPDATE: 'System update completed',
        BACKUP_CREATED: 'Backup created successfully',
        ERROR_DETECTED: 'System error detected'
    },
    
    // Cache Keys
    CACHE_KEYS: {
        POSTS: 'posts_cache',
        USER: 'user_data',
        SETTINGS: 'user_settings',
        DRAFT: 'current_draft',
        STATISTICS: 'statistics_cache'
    },
    
    // Event Names
    EVENTS: {
        POST_CREATED: 'post:created',
        POST_UPDATED: 'post:updated',
        POST_DELETED: 'post:deleted',
        POST_VIEWED: 'post:viewed',
        SEARCH_PERFORMED: 'search:performed',
        FILTER_CHANGED: 'filter:changed',
        THEME_CHANGED: 'theme:changed',
        SETTINGS_CHANGED: 'settings:changed',
        NETWORK_STATUS_CHANGED: 'network:status:changed',
        DATA_EXPORTED: 'data:exported',
        DATA_IMPORTED: 'data:imported'
    }
};

// Freeze configuration to prevent accidental modifications
Object.freeze(Config);
Object.freeze(Config.API);
Object.freeze(Config.APP);
Object.freeze(Config.VALIDATION);
Object.freeze(Config.UI);
Object.freeze(Config.STORAGE);
Object.freeze(Config.ANALYTICS);
Object.freeze(Config.SECURITY);
Object.freeze(Config.PERFORMANCE);
Object.freeze(Config.FEATURES);
Object.freeze(Config.LOCALIZATION);
Object.freeze(Config.DEFAULTS);
Object.freeze(Config.ERRORS);
Object.freeze(Config.SUCCESS);
Object.freeze(Config.NOTIFICATIONS);
Object.freeze(Config.CACHE_KEYS);
Object.freeze(Config.EVENTS);

// Export configuration
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Config;
}