/**
 * PostFlow Pro - Storage Module
 * Advanced data storage and management system
 */

const Storage = {
    // Storage configuration
    config: {
        PREFIX: Config.STORAGE.PREFIX,
        VERSION: Config.STORAGE.VERSION,
        ENCRYPTION: Config.STORAGE.ENCRYPTION,
        MAX_ITEMS: 1000,
        AUTO_CLEANUP: true,
        CLEANUP_INTERVAL: 24 * 60 * 60 * 1000, // 24 hours
        BACKUP_INTERVAL: 60 * 60 * 1000, // 1 hour
        COMPRESSION: true
    },

    // Storage state
    state: {
        initialized: false,
        cache: new Map(),
        listeners: new Map(),
        backups: [],
        cleanupInterval: null,
        backupInterval: null
    },

    // Storage schemas
    SCHEMAS: {
        POST: {
            id: 'number',
            title: 'string',
            body: 'string',
            userId: 'number',
            createdAt: 'string',
            updatedAt: 'string',
            status: 'string',
            category: 'string',
            tags: 'array',
            views: 'number',
            likes: 'number',
            comments: 'array',
            visibility: 'string',
            scheduledFor: 'string|null',
            metadata: 'object'
        },
        USER: {
            id: 'number',
            name: 'string',
            username: 'string',
            email: 'string',
            avatar: 'string',
            role: 'string',
            preferences: 'object',
            lastLogin: 'string',
            createdAt: 'string'
        },
        SETTINGS: {
            theme: 'string',
            notifications: 'boolean',
            autoSave: 'boolean',
            itemsPerPage: 'number',
            language: 'string',
            timezone: 'string',
            editorMode: 'string',
            shortcuts: 'object',
            apiSettings: 'object'
        }
    },

    /**
     * Initialize storage system
     */
    init() {
        if (this.state.initialized) {
            return;
        }

        this.logger = Utils.Logging.createLogger('Storage');
        
        // Setup cleanup
        if (this.config.AUTO_CLEANUP) {
            this._setupCleanup();
        }

        // Setup backups
        this._setupBackups();

        // Load cache from localStorage
        this._loadCache();

        // Migrate old data if needed
        this._migrateData();

        this.state.initialized = true;
        this.logger.info('Storage system initialized');
    },

    /**
     * Save data with schema validation
     */
    save(key, data, options = {}) {
        const {
            schema = null,
            ttl = null, // Time to live in milliseconds
            encrypt = this.config.ENCRYPTION,
            compress = this.config.COMPRESSION,
            overwrite = true
        } = options;

        try {
            // Validate key
            if (!this._validateKey(key)) {
                throw new Error(`Invalid storage key: ${key}`);
            }

            // Validate schema if provided
            if (schema && this.SCHEMAS[schema]) {
                const validation = this._validateSchema(data, this.SCHEMAS[schema]);
                if (!validation.isValid) {
                    throw new Error(`Schema validation failed: ${validation.errors.join(', ')}`);
                }
            }

            // Prepare data
            const storageData = {
                data,
                metadata: {
                    version: this.config.VERSION,
                    timestamp: Date.now(),
                    schema,
                    ttl,
                    encrypted: encrypt,
                    compressed: compress
                }
            };

            // Apply transformations
            let processedData = storageData;
            
            if (compress) {
                processedData = this._compress(processedData);
            }

            if (encrypt) {
                processedData = this._encrypt(processedData);
            }

            // Save to localStorage
            const storageKey = this._getStorageKey(key);
            
            if (!overwrite && localStorage.getItem(storageKey)) {
                throw new Error(`Key already exists: ${key}`);
            }

            localStorage.setItem(storageKey, JSON.stringify(processedData));

            // Update cache
            this.state.cache.set(key, {
                data,
                metadata: storageData.metadata,
                cachedAt: Date.now()
            });

            // Notify listeners
            this._notifyListeners(key, 'save', data);

            this.logger.debug(`Data saved: ${key}`);
            return true;

        } catch (error) {
            this.logger.error(`Failed to save data for key ${key}:`, error);
            return false;
        }
    },

    /**
     * Load data from storage
     */
    load(key, options = {}) {
        const {
            defaultValue = null,
            decrypt = this.config.ENCRYPTION,
            decompress = this.config.COMPRESSION,
            validate = true
        } = options;

        try {
            // Check cache first
            if (this.state.cache.has(key)) {
                const cached = this.state.cache.get(key);
                
                // Check if cache is still valid
                if (!this._isExpired(cached.metadata)) {
                    this.logger.debug(`Data loaded from cache: ${key}`);
                    return cached.data;
                } else {
                    // Remove expired cache
                    this.state.cache.delete(key);
                }
            }

            // Load from localStorage
            const storageKey = this._getStorageKey(key);
            const stored = localStorage.getItem(storageKey);

            if (!stored) {
                return defaultValue;
            }

            // Parse and process data
            let parsedData;
            try {
                parsedData = JSON.parse(stored);
            } catch {
                throw new Error('Failed to parse stored data');
            }

            let processedData = parsedData;

            if (decrypt && processedData.metadata?.encrypted) {
                processedData = this._decrypt(processedData);
            }

            if (decompress && processedData.metadata?.compressed) {
                processedData = this._decompress(processedData);
            }

            // Check if expired
            if (this._isExpired(processedData.metadata)) {
                this.remove(key);
                return defaultValue;
            }

            // Validate schema if requested
            if (validate && processedData.metadata?.schema) {
                const schema = this.SCHEMAS[processedData.metadata.schema];
                if (schema) {
                    const validation = this._validateSchema(processedData.data, schema);
                    if (!validation.isValid) {
                        this.logger.warn(`Schema validation failed for ${key}:`, validation.errors);
                        // Still return data, but log warning
                    }
                }
            }

            // Update cache
            this.state.cache.set(key, {
                data: processedData.data,
                metadata: processedData.metadata,
                cachedAt: Date.now()
            });

            this.logger.debug(`Data loaded: ${key}`);
            return processedData.data;

        } catch (error) {
            this.logger.error(`Failed to load data for key ${key}:`, error);
            return defaultValue;
        }
    },

    /**
     * Remove data from storage
     */
    remove(key) {
        try {
            const storageKey = this._getStorageKey(key);
            
            // Remove from localStorage
            localStorage.removeItem(storageKey);
            
            // Remove from cache
            this.state.cache.delete(key);
            
            // Notify listeners
            this._notifyListeners(key, 'remove');
            
            this.logger.debug(`Data removed: ${key}`);
            return true;
            
        } catch (error) {
            this.logger.error(`Failed to remove data for key ${key}:`, error);
            return false;
        }
    },

    /**
     * Check if key exists
     */
    has(key) {
        const storageKey = this._getStorageKey(key);
        return localStorage.getItem(storageKey) !== null;
    },

    /**
     * Get all keys with optional filter
     */
    keys(filter = null) {
        const keys = [];
        const prefix = this.config.PREFIX + this.config.VERSION + '_';
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(prefix)) {
                const cleanKey = key.substring(prefix.length);
                if (!filter || filter(cleanKey)) {
                    keys.push(cleanKey);
                }
            }
        }
        
        return keys;
    },

    /**
     * Clear all application data
     */
    clear() {
        try {
            const keys = this.keys();
            
            keys.forEach(key => {
                this.remove(key);
            });
            
            this.state.cache.clear();
            
            this.logger.info('All storage cleared');
            return true;
            
        } catch (error) {
            this.logger.error('Failed to clear storage:', error);
            return false;
        }
    },

    /**
     * Get storage statistics
     */
    stats() {
        const keys = this.keys();
        let totalSize = 0;
        const bySchema = {};
        
        keys.forEach(key => {
            const storageKey = this._getStorageKey(key);
            const item = localStorage.getItem(storageKey);
            
            if (item) {
                totalSize += item.length * 2; // Approximate byte size
                
                try {
                    const parsed = JSON.parse(item);
                    const schema = parsed.metadata?.schema || 'unknown';
                    bySchema[schema] = (bySchema[schema] || 0) + 1;
                } catch {
                    bySchema['invalid'] = (bySchema['invalid'] || 0) + 1;
                }
            }
        });
        
        return {
            totalItems: keys.length,
            totalSize: Utils.Number.bytesToSize(totalSize),
            cacheSize: this.state.cache.size,
            bySchema,
            backups: this.state.backups.length
        };
    },

    /**
     * Subscribe to storage events
     */
    subscribe(key, callback) {
        if (!this.state.listeners.has(key)) {
            this.state.listeners.set(key, new Set());
        }
        
        this.state.listeners.get(key).add(callback);
        
        // Return unsubscribe function
        return () => {
            const listeners = this.state.listeners.get(key);
            if (listeners) {
                listeners.delete(callback);
                if (listeners.size === 0) {
                    this.state.listeners.delete(key);
                }
            }
        };
    },

    /**
     * Create backup
     */
    backup(name = null) {
        try {
            const timestamp = Date.now();
            const backupName = name || `backup_${timestamp}`;
            
            const backupData = {
                name: backupName,
                timestamp,
                data: {}
            };
            
            // Backup all data
            const keys = this.keys();
            keys.forEach(key => {
                const data = this.load(key, { validate: false });
                if (data !== null) {
                    backupData.data[key] = data;
                }
            });
            
            // Store backup
            const backupKey = `backup_${backupName}`;
            this.save(backupKey, backupData, {
                schema: null,
                ttl: 7 * 24 * 60 * 60 * 1000, // 7 days
                encrypt: false,
                compress: true
            });
            
            // Add to backups list
            this.state.backups.push({
                name: backupName,
                timestamp,
                size: JSON.stringify(backupData).length
            });
            
            // Keep only last 10 backups
            if (this.state.backups.length > 10) {
                const oldBackup = this.state.backups.shift();
                this.remove(`backup_${oldBackup.name}`);
            }
            
            this.logger.info(`Backup created: ${backupName}`);
            return { success: true, name: backupName, timestamp };
            
        } catch (error) {
            this.logger.error('Backup failed:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Restore from backup
     */
    restore(backupName) {
        try {
            const backupKey = `backup_${backupName}`;
            const backupData = this.load(backupKey);
            
            if (!backupData) {
                throw new Error(`Backup not found: ${backupName}`);
            }
            
            // Clear current data
            this.clear();
            
            // Restore data
            Object.entries(backupData.data).forEach(([key, data]) => {
                this.save(key, data, { validate: false });
            });
            
            this.logger.info(`Backup restored: ${backupName}`);
            return { success: true, name: backupName, items: Object.keys(backupData.data).length };
            
        } catch (error) {
            this.logger.error('Restore failed:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Get list of backups
     */
    listBackups() {
        return [...this.state.backups].sort((a, b) => b.timestamp - a.timestamp);
    },

    /**
     * Export data to file
     */
    exportData(format = 'json') {
        try {
            const exportData = {};
            const keys = this.keys();
            
            keys.forEach(key => {
                if (!key.startsWith('backup_')) {
                    const data = this.load(key, { validate: false });
                    if (data !== null) {
                        exportData[key] = data;
                    }
                }
            });
            
            let dataStr, filename, mimeType;
            
            switch (format) {
                case 'json':
                    dataStr = JSON.stringify(exportData, null, 2);
                    filename = `storage_export_${Date.now()}.json`;
                    mimeType = 'application/json';
                    break;
                    
                default:
                    throw new Error(`Unsupported export format: ${format}`);
            }
            
            // Create download
            const blob = new Blob([dataStr], { type: mimeType });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.logger.info(`Data exported: ${filename}`);
            return { success: true, filename, items: keys.length };
            
        } catch (error) {
            this.logger.error('Export failed:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Import data from file
     */
    importData(file) {
        return new Promise((resolve, reject) => {
            try {
                const reader = new FileReader();
                
                reader.onload = (e) => {
                    try {
                        const importData = JSON.parse(e.target.result);
                        let imported = 0;
                        let failed = 0;
                        
                        Object.entries(importData).forEach(([key, data]) => {
                            if (this.save(key, data)) {
                                imported++;
                            } else {
                                failed++;
                            }
                        });
                        
                        this.logger.info(`Data imported: ${imported} successful, ${failed} failed`);
                        resolve({ success: true, imported, failed });
                        
                    } catch (error) {
                        reject(new Error('Invalid import file format'));
                    }
                };
                
                reader.onerror = () => {
                    reject(new Error('Failed to read file'));
                };
                
                reader.readAsText(file);
                
            } catch (error) {
                reject(error);
            }
        });
    },

    /**
     * ============================================================================
     * PRIVATE METHODS
     * ============================================================================
     */

    /**
     * Setup automatic cleanup
     */
    _setupCleanup() {
        if (this.state.cleanupInterval) {
            clearInterval(this.state.cleanupInterval);
        }
        
        this.state.cleanupInterval = setInterval(() => {
            this._cleanupExpired();
        }, this.config.CLEANUP_INTERVAL);
    },

    /**
     * Setup automatic backups
     */
    _setupBackups() {
        if (this.state.backupInterval) {
            clearInterval(this.state.backupInterval);
        }
        
        this.state.backupInterval = setInterval(() => {
            this.backup(`auto_${Date.now()}`);
        }, this.config.BACKUP_INTERVAL);
    },

    /**
     * Load cache from localStorage
     */
    _loadCache() {
        const keys = this.keys();
        
        keys.forEach(key => {
            try {
                const storageKey = this._getStorageKey(key);
                const stored = localStorage.getItem(storageKey);
                
                if (stored) {
                    const parsed = JSON.parse(stored);
                    
                    // Only cache if not expired
                    if (!this._isExpired(parsed.metadata)) {
                        this.state.cache.set(key, {
                            data: parsed.data,
                            metadata: parsed.metadata,
                            cachedAt: Date.now()
                        });
                    }
                }
            } catch (error) {
                this.logger.warn(`Failed to load cache for key ${key}:`, error);
            }
        });
    },

    /**
     * Migrate old data
     */
    _migrateData() {
        // Check for old version data
        const oldPrefix = this.config.PREFIX;
        const newPrefix = this.config.PREFIX + this.config.VERSION + '_';
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            
            if (key.startsWith(oldPrefix) && !key.startsWith(newPrefix)) {
                try {
                    const data = localStorage.getItem(key);
                    const newKey = key.replace(oldPrefix, newPrefix);
                    
                    // Migrate data
                    localStorage.setItem(newKey, data);
                    localStorage.removeItem(key);
                    
                    this.logger.debug(`Migrated data: ${key} -> ${newKey}`);
                    
                } catch (error) {
                    this.logger.warn(`Failed to migrate data for key ${key}:`, error);
                }
            }
        }
    },

    /**
     * Cleanup expired items
     */
    _cleanupExpired() {
        const keys = this.keys();
        let cleaned = 0;
        
        keys.forEach(key => {
            try {
                const storageKey = this._getStorageKey(key);
                const stored = localStorage.getItem(storageKey);
                
                if (stored) {
                    const parsed = JSON.parse(stored);
                    
                    if (this._isExpired(parsed.metadata)) {
                        localStorage.removeItem(storageKey);
                        this.state.cache.delete(key);
                        cleaned++;
                    }
                }
            } catch (error) {
                this.logger.warn(`Failed to check expiration for key ${key}:`, error);
            }
        });
        
        if (cleaned > 0) {
            this.logger.info(`Cleaned up ${cleaned} expired items`);
        }
    },

    /**
     * Validate storage key
     */
    _validateKey(key) {
        if (typeof key !== 'string' || key.length === 0 || key.length > 100) {
            return false;
        }
        
        // Disallow certain characters
        if (/[<>:"/\\|?*]/.test(key)) {
            return false;
        }
        
        return true;
    },

    /**
     * Get full storage key
     */
    _getStorageKey(key) {
        return this.config.PREFIX + this.config.VERSION + '_' + key;
    },

    /**
     * Validate data against schema
     */
    _validateSchema(data, schema) {
        const errors = [];
        
        for (const [field, type] of Object.entries(schema)) {
            const value = data[field];
            const expectedType = type.replace(/\|null$/, '');
            const nullable = type.endsWith('|null');
            
            // Check if required field is present (unless nullable)
            if (value === undefined && !nullable) {
                errors.push(`Missing required field: ${field}`);
                continue;
            }
            
            // Skip null values for nullable fields
            if (value === null && nullable) {
                continue;
            }
            
            // Check type
            const actualType = Array.isArray(value) ? 'array' : typeof value;
            
            if (actualType !== expectedType) {
                errors.push(`Field ${field}: expected ${expectedType}, got ${actualType}`);
            }
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    },

    /**
     * Check if data is expired
     */
    _isExpired(metadata) {
        if (!metadata || !metadata.ttl) {
            return false;
        }
        
        const age = Date.now() - metadata.timestamp;
        return age > metadata.ttl;
    },

    /**
     * Compress data
     */
    _compress(data) {
        // Simple compression for demo
        // In production, use a library like lz-string
        return {
            ...data,
            metadata: {
                ...data.metadata,
                compressed: true
            }
        };
    },

    /**
     * Decompress data
     */
    _decompress(data) {
        return {
            ...data,
            metadata: {
                ...data.metadata,
                compressed: false
            }
        };
    },

    /**
     * Encrypt data
     */
    _encrypt(data) {
        // Simple encryption for demo
        // In production, use Web Crypto API
        const encrypted = btoa(JSON.stringify(data));
        return {
            data: encrypted,
            metadata: {
                ...data.metadata,
                encrypted: true
            }
        };
    },

    /**
     * Decrypt data
     */
    _decrypt(data) {
        try {
            const decrypted = JSON.parse(atob(data.data));
            return {
                ...decrypted,
                metadata: {
                    ...decrypted.metadata,
                    encrypted: false
                }
            };
        } catch {
            return data;
        }
    },

    /**
     * Notify listeners
     */
    _notifyListeners(key, action, data = null) {
        const listeners = this.state.listeners.get(key);
        if (listeners) {
            listeners.forEach(callback => {
                try {
                    callback(key, action, data);
                } catch (error) {
                    this.logger.error(`Listener error for key ${key}:`, error);
                }
            });
        }
        
        // Also notify wildcard listeners
        const wildcardListeners = this.state.listeners.get('*');
        if (wildcardListeners) {
            wildcardListeners.forEach(callback => {
                try {
                    callback(key, action, data);
                } catch (error) {
                    this.logger.error(`Wildcard listener error for key ${key}:`, error);
                }
            });
        }
    }
};

// Initialize storage system
document.addEventListener('DOMContentLoaded', () => {
    Storage.init();
});

// Export Storage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
}