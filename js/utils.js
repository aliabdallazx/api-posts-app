/**
 * PostFlow Pro - Utility Functions Module
 * Comprehensive utility functions for enterprise applications
 */

const Utils = {
    /**
     * DOM Utilities
     */
    DOM: {
        /**
         * Create a DOM element with attributes and children
         */
        createElement(tag, attributes = {}, children = []) {
            const element = document.createElement(tag);
            
            // Set attributes
            Object.entries(attributes).forEach(([key, value]) => {
                if (key === 'className') {
                    element.className = value;
                } else if (key === 'textContent') {
                    element.textContent = value;
                } else if (key === 'innerHTML') {
                    element.innerHTML = value;
                } else if (key === 'dataset') {
                    Object.entries(value).forEach(([dataKey, dataValue]) => {
                        element.dataset[dataKey] = dataValue;
                    });
                } else if (key.startsWith('on') && typeof value === 'function') {
                    element.addEventListener(key.substring(2).toLowerCase(), value);
                } else {
                    element.setAttribute(key, value);
                }
            });
            
            // Append children
            children.forEach(child => {
                if (typeof child === 'string') {
                    element.appendChild(document.createTextNode(child));
                } else if (child instanceof Node) {
                    element.appendChild(child);
                }
            });
            
            return element;
        },
        
        /**
         * Get element by selector
         */
        get(selector) {
            return document.querySelector(selector);
        },
        
        /**
         * Get all elements by selector
         */
        getAll(selector) {
            return document.querySelectorAll(selector);
        },
        
        /**
         * Add event listener with delegation support
         */
        on(element, event, selector, handler) {
            if (typeof selector === 'function') {
                element.addEventListener(event, selector);
                return;
            }
            
            element.addEventListener(event, (e) => {
                if (e.target.matches(selector)) {
                    handler(e);
                }
            });
        },
        
        /**
         * Remove event listener
         */
        off(element, event, handler) {
            element.removeEventListener(event, handler);
        },
        
        /**
         * Toggle element visibility
         */
        toggle(element, force) {
            if (force !== undefined) {
                element.style.display = force ? '' : 'none';
            } else {
                element.style.display = element.style.display === 'none' ? '' : 'none';
            }
        },
        
        /**
         * Show element
         */
        show(element) {
            element.style.display = '';
        },
        
        /**
         * Hide element
         */
        hide(element) {
            element.style.display = 'none';
        },
        
        /**
         * Add CSS class
         */
        addClass(element, className) {
            element.classList.add(className);
        },
        
        /**
         * Remove CSS class
         */
        removeClass(element, className) {
            element.classList.remove(className);
        },
        
        /**
         * Toggle CSS class
         */
        toggleClass(element, className, force) {
            element.classList.toggle(className, force);
        },
        
        /**
         * Check if element has CSS class
         */
        hasClass(element, className) {
            return element.classList.contains(className);
        },
        
        /**
         * Get computed style
         */
        getStyle(element, property) {
            return window.getComputedStyle(element).getPropertyValue(property);
        },
        
        /**
         * Set multiple styles
         */
        setStyles(element, styles) {
            Object.assign(element.style, styles);
        },
        
        /**
         * Animate element
         */
        animate(element, keyframes, options) {
            return element.animate(keyframes, options);
        }
    },
    
    /**
     * String Utilities
     */
    String: {
        /**
         * Capitalize first letter
         */
        capitalize(str) {
            return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
        },
        
        /**
         * Convert to camelCase
         */
        camelCase(str) {
            return str.replace(/[-_\s]+(.)?/g, (_, c) => c ? c.toUpperCase() : '')
                     .replace(/^(.)/, (_, c) => c.toLowerCase());
        },
        
        /**
         * Convert to kebab-case
         */
        kebabCase(str) {
            return str.replace(/([a-z])([A-Z])/g, '$1-$2')
                     .replace(/[\s_]+/g, '-')
                     .toLowerCase();
        },
        
        /**
         * Convert to snake_case
         */
        snakeCase(str) {
            return str.replace(/([a-z])([A-Z])/g, '$1_$2')
                     .replace(/[\s-]+/g, '_')
                     .toLowerCase();
        },
        
        /**
         * Truncate string with ellipsis
         */
        truncate(str, length, suffix = '...') {
            if (str.length <= length) return str;
            return str.substring(0, length - suffix.length) + suffix;
        },
        
        /**
         * Generate random string
         */
        random(length = 10) {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
            let result = '';
            for (let i = 0; i < length; i++) {
                result += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return result;
        },
        
        /**
         * Check if string is empty
         */
        isEmpty(str) {
            return !str || str.trim().length === 0;
        },
        
        /**
         * Check if string is valid JSON
         */
        isJSON(str) {
            try {
                JSON.parse(str);
                return true;
            } catch {
                return false;
            }
        },
        
        /**
         * Escape HTML special characters
         */
        escapeHTML(str) {
            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        },
        
        /**
         * Unescape HTML special characters
         */
        unescapeHTML(str) {
            const div = document.createElement('div');
            div.innerHTML = str;
            return div.textContent;
        },
        
        /**
         * Format string with placeholders
         */
        format(str, ...args) {
            return str.replace(/{(\d+)}/g, (match, number) => {
                return typeof args[number] !== 'undefined' ? args[number] : match;
            });
        },
        
        /**
         * Count words in string
         */
        wordCount(str) {
            return str.trim().split(/\s+/).filter(word => word.length > 0).length;
        },
        
        /**
         * Generate slug from string
         */
        slugify(str) {
            return str
                .toLowerCase()
                .replace(/[^\w\s-]/g, '')
                .replace(/[\s_-]+/g, '-')
                .replace(/^-+|-+$/g, '');
        }
    },
    
    /**
     * Number Utilities
     */
    Number: {
        /**
         * Format number with commas
         */
        format(num, decimals = 0) {
            return new Intl.NumberFormat('en-US', {
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            }).format(num);
        },
        
        /**
         * Format as currency
         */
        formatCurrency(num, currency = 'USD') {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: currency
            }).format(num);
        },
        
        /**
         * Format as percentage
         */
        formatPercent(num, decimals = 1) {
            return new Intl.NumberFormat('en-US', {
                style: 'percent',
                minimumFractionDigits: decimals,
                maximumFractionDigits: decimals
            }).format(num / 100);
        },
        
        /**
         * Generate random number in range
         */
        random(min, max) {
            return Math.floor(Math.random() * (max - min + 1)) + min;
        },
        
        /**
         * Clamp number between min and max
         */
        clamp(num, min, max) {
            return Math.min(Math.max(num, min), max);
        },
        
        /**
         * Round to specific decimal places
         */
        round(num, decimals = 0) {
            const factor = Math.pow(10, decimals);
            return Math.round(num * factor) / factor;
        },
        
        /**
         * Check if number is in range
         */
        inRange(num, min, max) {
            return num >= min && num <= max;
        },
        
        /**
         * Convert bytes to human readable format
         */
        bytesToSize(bytes) {
            const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
            if (bytes === 0) return '0 Byte';
            const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
            return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
        }
    },
    
    /**
     * Date and Time Utilities
     */
    Date: {
        /**
         * Format date using Intl.DateTimeFormat
         */
        format(date, format = 'medium') {
            const options = {
                short: {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                },
                medium: {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    weekday: 'short'
                },
                long: {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    weekday: 'long',
                    hour: '2-digit',
                    minute: '2-digit'
                },
                time: {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                }
            };
            
            const option = options[format] || options.medium;
            return new Intl.DateTimeFormat('en-US', option).format(date);
        },
        
        /**
         * Format date relative to now
         */
        relative(date) {
            const now = new Date();
            const diff = now - date;
            
            const minute = 60 * 1000;
            const hour = 60 * minute;
            const day = 24 * hour;
            const week = 7 * day;
            const month = 30 * day;
            const year = 365 * day;
            
            if (diff < minute) {
                return 'Just now';
            } else if (diff < hour) {
                const minutes = Math.floor(diff / minute);
                return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
            } else if (diff < day) {
                const hours = Math.floor(diff / hour);
                return `${hours} hour${hours > 1 ? 's' : ''} ago`;
            } else if (diff < week) {
                const days = Math.floor(diff / day);
                return `${days} day${days > 1 ? 's' : ''} ago`;
            } else if (diff < month) {
                const weeks = Math.floor(diff / week);
                return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
            } else if (diff < year) {
                const months = Math.floor(diff / month);
                return `${months} month${months > 1 ? 's' : ''} ago`;
            } else {
                const years = Math.floor(diff / year);
                return `${years} year${years > 1 ? 's' : ''} ago`;
            }
        },
        
        /**
         * Get time difference in milliseconds
         */
        difference(date1, date2) {
            return Math.abs(date1 - date2);
        },
        
        /**
         * Add time to date
         */
        add(date, amount, unit) {
            const result = new Date(date);
            const units = {
                milliseconds: 1,
                seconds: 1000,
                minutes: 60 * 1000,
                hours: 60 * 60 * 1000,
                days: 24 * 60 * 60 * 1000,
                weeks: 7 * 24 * 60 * 60 * 1000,
                months: 30 * 24 * 60 * 60 * 1000,
                years: 365 * 24 * 60 * 60 * 1000
            };
            
            result.setTime(result.getTime() + amount * (units[unit] || units.days));
            return result;
        },
        
        /**
         * Subtract time from date
         */
        subtract(date, amount, unit) {
            return this.add(date, -amount, unit);
        },
        
        /**
         * Check if date is today
         */
        isToday(date) {
            const today = new Date();
            return date.getDate() === today.getDate() &&
                   date.getMonth() === today.getMonth() &&
                   date.getFullYear() === today.getFullYear();
        },
        
        /**
         * Check if date is in the past
         */
        isPast(date) {
            return date < new Date();
        },
        
        /**
         * Check if date is in the future
         */
        isFuture(date) {
            return date > new Date();
        },
        
        /**
         * Get start of day
         */
        startOfDay(date) {
            const result = new Date(date);
            result.setHours(0, 0, 0, 0);
            return result;
        },
        
        /**
         * Get end of day
         */
        endOfDay(date) {
            const result = new Date(date);
            result.setHours(23, 59, 59, 999);
            return result;
        },
        
        /**
         * Get days in month
         */
        daysInMonth(year, month) {
            return new Date(year, month + 1, 0).getDate();
        },
        
        /**
         * Check if year is leap year
         */
        isLeapYear(year) {
            return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
        }
    },
    
    /**
     * Array Utilities
     */
    Array: {
        /**
         * Remove duplicates from array
         */
        unique(array) {
            return [...new Set(array)];
        },
        
        /**
         * Sort array by property
         */
        sortBy(array, property, order = 'asc') {
            return [...array].sort((a, b) => {
                let aValue = a[property];
                let bValue = b[property];
                
                if (typeof aValue === 'string') {
                    aValue = aValue.toLowerCase();
                    bValue = bValue.toLowerCase();
                }
                
                if (aValue < bValue) return order === 'asc' ? -1 : 1;
                if (aValue > bValue) return order === 'asc' ? 1 : -1;
                return 0;
            });
        },
        
        /**
         * Group array by property
         */
        groupBy(array, property) {
            return array.reduce((groups, item) => {
                const key = item[property];
                if (!groups[key]) {
                    groups[key] = [];
                }
                groups[key].push(item);
                return groups;
            }, {});
        },
        
        /**
         * Flatten nested array
         */
        flatten(array) {
            return array.reduce((flat, item) => {
                return flat.concat(Array.isArray(item) ? this.flatten(item) : item);
            }, []);
        },
        
        /**
         * Chunk array into smaller arrays
         */
        chunk(array, size) {
            const chunks = [];
            for (let i = 0; i < array.length; i += size) {
                chunks.push(array.slice(i, i + size));
            }
            return chunks;
        },
        
        /**
         * Shuffle array
         */
        shuffle(array) {
            const result = [...array];
            for (let i = result.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [result[i], result[j]] = [result[j], result[i]];
            }
            return result;
        },
        
        /**
         * Get random element from array
         */
        random(array) {
            return array[Math.floor(Math.random() * array.length)];
        },
        
        /**
         * Remove element from array
         */
        remove(array, element) {
            const index = array.indexOf(element);
            if (index > -1) {
                array.splice(index, 1);
            }
            return array;
        },
        
        /**
         * Find element by property
         */
        findBy(array, property, value) {
            return array.find(item => item[property] === value);
        },
        
        /**
         * Filter array by property
         */
        filterBy(array, property, value) {
            return array.filter(item => item[property] === value);
        },
        
        /**
         * Map array to object
         */
        mapToObject(array, keyProperty, valueProperty) {
            return array.reduce((obj, item) => {
                obj[item[keyProperty]] = valueProperty ? item[valueProperty] : item;
                return obj;
            }, {});
        },
        
        /**
         * Calculate sum of array values
         */
        sum(array, property) {
            return array.reduce((total, item) => {
                return total + (property ? item[property] : item);
            }, 0);
        },
        
        /**
         * Calculate average of array values
         */
        average(array, property) {
            return this.sum(array, property) / array.length;
        },
        
        /**
         * Get min value from array
         */
        min(array, property) {
            return Math.min(...array.map(item => property ? item[property] : item));
        },
        
        /**
         * Get max value from array
         */
        max(array, property) {
            return Math.max(...array.map(item => property ? item[property] : item));
        }
    },
    
    /**
     * Object Utilities
     */
    Object: {
        /**
         * Deep clone object
         */
        clone(obj) {
            if (obj === null || typeof obj !== 'object') return obj;
            if (obj instanceof Date) return new Date(obj);
            if (obj instanceof Array) return obj.map(item => this.clone(item));
            if (typeof obj === 'object') {
                const cloned = {};
                for (const key in obj) {
                    if (obj.hasOwnProperty(key)) {
                        cloned[key] = this.clone(obj[key]);
                    }
                }
                return cloned;
            }
            return obj;
        },
        
        /**
         * Merge objects deeply
         */
        merge(target, ...sources) {
            if (!sources.length) return target;
            const source = sources.shift();
            
            if (this.isObject(target) && this.isObject(source)) {
                for (const key in source) {
                    if (this.isObject(source[key])) {
                        if (!target[key]) Object.assign(target, { [key]: {} });
                        this.merge(target[key], source[key]);
                    } else {
                        Object.assign(target, { [key]: source[key] });
                    }
                }
            }
            
            return this.merge(target, ...sources);
        },
        
        /**
         * Check if value is object
         */
        isObject(value) {
            return value && typeof value === 'object' && !Array.isArray(value);
        },
        
        /**
         * Check if object is empty
         */
        isEmpty(obj) {
            return Object.keys(obj).length === 0;
        },
        
        /**
         * Pick specific properties from object
         */
        pick(obj, keys) {
            return keys.reduce((result, key) => {
                if (obj.hasOwnProperty(key)) {
                    result[key] = obj[key];
                }
                return result;
            }, {});
        },
        
        /**
         * Omit specific properties from object
         */
        omit(obj, keys) {
            const result = { ...obj };
            keys.forEach(key => delete result[key]);
            return result;
        },
        
        /**
         * Get object keys
         */
        keys(obj) {
            return Object.keys(obj);
        },
        
        /**
         * Get object values
         */
        values(obj) {
            return Object.values(obj);
        },
        
        /**
         * Get object entries
         */
        entries(obj) {
            return Object.entries(obj);
        },
        
        /**
         * Invert object keys and values
         */
        invert(obj) {
            return Object.entries(obj).reduce((result, [key, value]) => {
                result[value] = key;
                return result;
            }, {});
        },
        
        /**
         * Map object values
         */
        map(obj, fn) {
            return Object.entries(obj).reduce((result, [key, value]) => {
                result[key] = fn(value, key, obj);
                return result;
            }, {});
        },
        
        /**
         * Filter object properties
         */
        filter(obj, fn) {
            return Object.entries(obj).reduce((result, [key, value]) => {
                if (fn(value, key, obj)) {
                    result[key] = value;
                }
                return result;
            }, {});
        },
        
        /**
         * Deep freeze object
         */
        deepFreeze(obj) {
            Object.keys(obj).forEach(key => {
                const value = obj[key];
                if (value && typeof value === 'object') {
                    this.deepFreeze(value);
                }
            });
            return Object.freeze(obj);
        }
    },
    
    /**
     * Function Utilities
     */
    Function: {
        /**
         * Debounce function
         */
        debounce(fn, delay) {
            let timeout;
            return (...args) => {
                clearTimeout(timeout);
                timeout = setTimeout(() => fn.apply(this, args), delay);
            };
        },
        
        /**
         * Throttle function
         */
        throttle(fn, limit) {
            let inThrottle;
            return (...args) => {
                if (!inThrottle) {
                    fn.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },
        
        /**
         * Memoize function
         */
        memoize(fn) {
            const cache = new Map();
            return (...args) => {
                const key = JSON.stringify(args);
                if (cache.has(key)) {
                    return cache.get(key);
                }
                const result = fn(...args);
                cache.set(key, result);
                return result;
            };
        },
        
        /**
         * Once function
         */
        once(fn) {
            let called = false;
            let result;
            return (...args) => {
                if (!called) {
                    called = true;
                    result = fn.apply(this, args);
                }
                return result;
            };
        },
        
        /**
         * Pipe functions
         */
        pipe(...fns) {
            return (arg) => fns.reduce((acc, fn) => fn(acc), arg);
        },
        
        /**
         * Compose functions
         */
        compose(...fns) {
            return (arg) => fns.reduceRight((acc, fn) => fn(acc), arg);
        },
        
        /**
         * Curry function
         */
        curry(fn) {
            return function curried(...args) {
                if (args.length >= fn.length) {
                    return fn.apply(this, args);
                } else {
                    return (...moreArgs) => curried.apply(this, [...args, ...moreArgs]);
                }
            };
        },
        
        /**
         * Partial application
         */
        partial(fn, ...args) {
            return (...moreArgs) => fn.apply(this, [...args, ...moreArgs]);
        },
        
        /**
         * Sleep/delay function
         */
        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        },
        
        /**
         * Retry function with exponential backoff
         */
        retry(fn, retries = 3, delay = 1000) {
            return async (...args) => {
                let lastError;
                for (let i = 0; i < retries; i++) {
                    try {
                        return await fn(...args);
                    } catch (error) {
                        lastError = error;
                        if (i < retries - 1) {
                            await this.sleep(delay * Math.pow(2, i));
                        }
                    }
                }
                throw lastError;
            };
        }
    },
    
    /**
     * Storage Utilities
     */
    Storage: {
        /**
         * Set item in localStorage with expiration
         */
        set(key, value, expiration = null) {
            const item = {
                value: value,
                timestamp: Date.now(),
                expiration: expiration ? Date.now() + expiration : null
            };
            localStorage.setItem(key, JSON.stringify(item));
        },
        
        /**
         * Get item from localStorage
         */
        get(key) {
            const item = localStorage.getItem(key);
            if (!item) return null;
            
            try {
                const parsed = JSON.parse(item);
                
                // Check if expired
                if (parsed.expiration && Date.now() > parsed.expiration) {
                    localStorage.removeItem(key);
                    return null;
                }
                
                return parsed.value;
            } catch {
                return null;
            }
        },
        
        /**
         * Remove item from localStorage
         */
        remove(key) {
            localStorage.removeItem(key);
        },
        
        /**
         * Clear all items from localStorage
         */
        clear() {
            localStorage.clear();
        },
        
        /**
         * Get all keys from localStorage
         */
        keys() {
            return Object.keys(localStorage);
        },
        
        /**
         * Check if key exists in localStorage
         */
        has(key) {
            return localStorage.getItem(key) !== null;
        },
        
        /**
         * Get size of localStorage in bytes
         */
        size() {
            return new Blob(Object.values(localStorage)).size;
        },
        
        /**
         * Get remaining space in localStorage
         */
        remaining() {
            // localStorage doesn't have a direct way to check remaining space
            // This is an approximation
            try {
                let data = '';
                for (let i = 0; i < 1024; i++) {
                    data += 'x';
                }
                localStorage.setItem('test', data);
                localStorage.removeItem('test');
                return Infinity; // If we can write, assume plenty of space
            } catch {
                return 0;
            }
        }
    },
    
    /**
     * Validation Utilities
     */
    Validation: {
        /**
         * Check if value is email
         */
        isEmail(value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(value);
        },
        
        /**
         * Check if value is URL
         */
        isURL(value) {
            try {
                new URL(value);
                return true;
            } catch {
                return false;
            }
        },
        
        /**
         * Check if value is phone number
         */
        isPhone(value) {
            const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
            return phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''));
        },
        
        /**
         * Check if value is numeric
         */
        isNumeric(value) {
            return !isNaN(parseFloat(value)) && isFinite(value);
        },
        
        /**
         * Check if value is integer
         */
        isInteger(value) {
            return Number.isInteger(Number(value));
        },
        
        /**
         * Check if value is boolean
         */
        isBoolean(value) {
            return typeof value === 'boolean' || value === 'true' || value === 'false';
        },
        
        /**
         * Check if value is date
         */
        isDate(value) {
            return !isNaN(Date.parse(value));
        },
        
        /**
         * Check if value is empty
         */
        isEmpty(value) {
            return value === null || value === undefined || 
                   (typeof value === 'string' && value.trim() === '') ||
                   (Array.isArray(value) && value.length === 0) ||
                   (typeof value === 'object' && Object.keys(value).length === 0);
        },
        
        /**
         * Check if value is between min and max
         */
        isBetween(value, min, max) {
            const num = Number(value);
            return num >= min && num <= max;
        },
        
        /**
         * Check if value has minimum length
         */
        hasMinLength(value, min) {
            if (typeof value === 'string') {
                return value.length >= min;
            } else if (Array.isArray(value)) {
                return value.length >= min;
            }
            return false;
        },
        
        /**
         * Check if value has maximum length
         */
        hasMaxLength(value, max) {
            if (typeof value === 'string') {
                return value.length <= max;
            } else if (Array.isArray(value)) {
                return value.length <= max;
            }
            return false;
        },
        
        /**
         * Check if value matches pattern
         */
        matches(value, pattern) {
            return pattern.test(value);
        },
        
        /**
         * Validate object against schema
         */
        validate(schema, object) {
            const errors = {};
            
            for (const [field, rules] of Object.entries(schema)) {
                const value = object[field];
                
                for (const [rule, options] of Object.entries(rules)) {
                    let isValid = true;
                    let message = '';
                    
                    switch (rule) {
                        case 'required':
                            isValid = !this.isEmpty(value);
                            message = `${field} is required`;
                            break;
                        case 'email':
                            isValid = this.isEmail(value);
                            message = `${field} must be a valid email`;
                            break;
                        case 'minLength':
                            isValid = this.hasMinLength(value, options);
                            message = `${field} must be at least ${options} characters`;
                            break;
                        case 'maxLength':
                            isValid = this.hasMaxLength(value, options);
                            message = `${field} must be at most ${options} characters`;
                            break;
                        case 'min':
                            isValid = Number(value) >= options;
                            message = `${field} must be at least ${options}`;
                            break;
                        case 'max':
                            isValid = Number(value) <= options;
                            message = `${field} must be at most ${options}`;
                            break;
                        case 'pattern':
                            isValid = this.matches(value, options);
                            message = `${field} format is invalid`;
                            break;
                    }
                    
                    if (!isValid) {
                        if (!errors[field]) errors[field] = [];
                        errors[field].push(message);
                    }
                }
            }
            
            return {
                isValid: Object.keys(errors).length === 0,
                errors: errors
            };
        }
    },
    
    /**
     * Network Utilities
     */
    Network: {
        /**
         * Check if online
         */
        isOnline() {
            return navigator.onLine;
        },
        
        /**
         * Check connection type
         */
        connectionType() {
            return navigator.connection ? navigator.connection.effectiveType : 'unknown';
        },
        
        /**
         * Check connection speed
         */
        connectionSpeed() {
            if (!navigator.connection) return 'unknown';
            const speed = navigator.connection.downlink;
            if (speed > 10) return 'fast';
            if (speed > 2) return 'medium';
            return 'slow';
        },
        
        /**
         * Make HTTP request
         */
        async request(url, options = {}) {
            const defaultOptions = {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                timeout: 30000
            };
            
            const config = { ...defaultOptions, ...options };
            
            // Add timeout support
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), config.timeout);
            config.signal = controller.signal;
            
            try {
                const response = await fetch(url, config);
                clearTimeout(timeoutId);
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    return await response.json();
                }
                
                return await response.text();
            } catch (error) {
                clearTimeout(timeoutId);
                throw error;
            }
        },
        
        /**
         * Upload file
         */
        async uploadFile(url, file, options = {}) {
            const formData = new FormData();
            formData.append('file', file);
            
            const config = {
                method: 'POST',
                body: formData,
                ...options
            };
            
            return await this.request(url, config);
        },
        
        /**
         * Download file
         */
        downloadFile(url, filename) {
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        },
        
        /**
         * Create WebSocket connection
         */
        createWebSocket(url, protocols) {
            return new WebSocket(url, protocols);
        }
    },
    
    /**
     * Browser Utilities
     */
    Browser: {
        /**
         * Get browser information
         */
        info() {
            const ua = navigator.userAgent;
            let browser = 'Unknown';
            let version = 'Unknown';
            
            // Chrome
            if (ua.indexOf('Chrome') > -1) {
                browser = 'Chrome';
                const temp = ua.match(/Chrome\/(\d+\.\d+)/);
                if (temp) version = temp[1];
            }
            // Firefox
            else if (ua.indexOf('Firefox') > -1) {
                browser = 'Firefox';
                const temp = ua.match(/Firefox\/(\d+\.\d+)/);
                if (temp) version = temp[1];
            }
            // Safari
            else if (ua.indexOf('Safari') > -1) {
                browser = 'Safari';
                const temp = ua.match(/Version\/(\d+\.\d+)/);
                if (temp) version = temp[1];
            }
            // Edge
            else if (ua.indexOf('Edge') > -1) {
                browser = 'Edge';
                const temp = ua.match(/Edge\/(\d+\.\d+)/);
                if (temp) version = temp[1];
            }
            // IE
            else if (ua.indexOf('Trident') > -1) {
                browser = 'Internet Explorer';
                const temp = ua.match(/rv:(\d+\.\d+)/);
                if (temp) version = temp[1];
            }
            
            return { browser, version };
        },
        
        /**
         * Get operating system
         */
        os() {
            const ua = navigator.userAgent;
            let os = 'Unknown';
            
            if (ua.indexOf('Win') > -1) os = 'Windows';
            else if (ua.indexOf('Mac') > -1) os = 'macOS';
            else if (ua.indexOf('Linux') > -1) os = 'Linux';
            else if (ua.indexOf('Android') > -1) os = 'Android';
            else if (ua.indexOf('like Mac') > -1) os = 'iOS';
            
            return os;
        },
        
        /**
         * Get screen information
         */
        screen() {
            return {
                width: screen.width,
                height: screen.height,
                availWidth: screen.availWidth,
                availHeight: screen.availHeight,
                colorDepth: screen.colorDepth,
                pixelDepth: screen.pixelDepth,
                orientation: screen.orientation
            };
        },
        
        /**
         * Get viewport information
         */
        viewport() {
            return {
                width: window.innerWidth,
                height: window.innerHeight,
                devicePixelRatio: window.devicePixelRatio
            };
        },
        
        /**
         * Check if mobile device
         */
        isMobile() {
            return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        },
        
        /**
         * Check if tablet device
         */
        isTablet() {
            return /iPad|Android(?!.*Mobile)|Tablet/i.test(navigator.userAgent);
        },
        
        /**
         * Check if desktop device
         */
        isDesktop() {
            return !this.isMobile() && !this.isTablet();
        },
        
        /**
         * Get language
         */
        language() {
            return navigator.language || navigator.userLanguage || 'en';
        },
        
        /**
         * Get timezone
         */
        timezone() {
            return Intl.DateTimeFormat().resolvedOptions().timeZone;
        },
        
        /**
         * Check if cookies enabled
         */
        cookiesEnabled() {
            return navigator.cookieEnabled;
        },
        
        /**
         * Check if JavaScript enabled
         */
        javascriptEnabled() {
            return true; // If this code runs, JavaScript is enabled
        },
        
        /**
         * Get geolocation
         */
        async geolocation() {
            return new Promise((resolve, reject) => {
                if (!navigator.geolocation) {
                    reject(new Error('Geolocation not supported'));
                    return;
                }
                
                navigator.geolocation.getCurrentPosition(
                    position => resolve(position.coords),
                    error => reject(error),
                    { timeout: 10000 }
                );
            });
        }
    },
    
    /**
     * Performance Utilities
     */
    Performance: {
        /**
         * Measure execution time
         */
        measure(fn) {
            const start = performance.now();
            const result = fn();
            const end = performance.now();
            return {
                result,
                time: end - start
            };
        },
        
        /**
         * Get memory usage (if available)
         */
        memory() {
            if (performance.memory) {
                return {
                    totalJSHeapSize: performance.memory.totalJSHeapSize,
                    usedJSHeapSize: performance.memory.usedJSHeapSize,
                    jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
                };
            }
            return null;
        },
        
        /**
         * Get navigation timing
         */
        navigationTiming() {
            if (performance.getEntriesByType) {
                const navigation = performance.getEntriesByType('navigation')[0];
                if (navigation) {
                    return {
                        dns: navigation.domainLookupEnd - navigation.domainLookupStart,
                        tcp: navigation.connectEnd - navigation.connectStart,
                        request: navigation.responseStart - navigation.requestStart,
                        response: navigation.responseEnd - navigation.responseStart,
                        dom: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
                        load: navigation.loadEventEnd - navigation.loadEventStart,
                        total: navigation.loadEventEnd - navigation.startTime
                    };
                }
            }
            return null;
        },
        
        /**
         * Get resource timing
         */
        resourceTiming() {
            if (performance.getEntriesByType) {
                return performance.getEntriesByType('resource');
            }
            return [];
        },
        
        /**
         * Get paint timing
         */
        paintTiming() {
            if (performance.getEntriesByType) {
                return performance.getEntriesByType('paint');
            }
            return [];
        }
    },
    
    /**
     * Event Utilities
     */
    Event: {
        /**
         * Create custom event
         */
        create(name, detail = {}) {
            return new CustomEvent(name, { detail });
        },
        
        /**
         * Dispatch event
         */
        dispatch(element, event) {
            element.dispatchEvent(event);
        },
        
        /**
         * Listen to event
         */
        listen(element, event, handler, options = {}) {
            element.addEventListener(event, handler, options);
            return () => element.removeEventListener(event, handler, options);
        },
        
        /**
         * Listen to event once
         */
        once(element, event, handler) {
            const onceHandler = (e) => {
                handler(e);
                element.removeEventListener(event, onceHandler);
            };
            element.addEventListener(event, onceHandler);
        },
        
        /**
         * Debounce event
         */
        debounce(element, event, handler, delay) {
            const debouncedHandler = Utils.Function.debounce(handler, delay);
            return this.listen(element, event, debouncedHandler);
        },
        
        /**
         * Throttle event
         */
        throttle(element, event, handler, limit) {
            const throttledHandler = Utils.Function.throttle(handler, limit);
            return this.listen(element, event, throttledHandler);
        },
        
        /**
         * Prevent default
         */
        preventDefault(event) {
            event.preventDefault();
        },
        
        /**
         * Stop propagation
         */
        stopPropagation(event) {
            event.stopPropagation();
        },
        
        /**
         * Stop immediate propagation
         */
        stopImmediatePropagation(event) {
            event.stopImmediatePropagation();
        }
    },
    
    /**
     * Color Utilities
     */
    Color: {
        /**
         * Convert hex to RGB
         */
        hexToRgb(hex) {
            const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            return result ? {
                r: parseInt(result[1], 16),
                g: parseInt(result[2], 16),
                b: parseInt(result[3], 16)
            } : null;
        },
        
        /**
         * Convert RGB to hex
         */
        rgbToHex(r, g, b) {
            return '#' + [r, g, b].map(x => {
                const hex = x.toString(16);
                return hex.length === 1 ? '0' + hex : hex;
            }).join('');
        },
        
        /**
         * Convert RGB to HSL
         */
        rgbToHsl(r, g, b) {
            r /= 255;
            g /= 255;
            b /= 255;
            
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            let h, s, l = (max + min) / 2;
            
            if (max === min) {
                h = s = 0; // achromatic
            } else {
                const d = max - min;
                s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
                
                switch (max) {
                    case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                    case g: h = (b - r) / d + 2; break;
                    case b: h = (r - g) / d + 4; break;
                }
                
                h /= 6;
            }
            
            return {
                h: Math.round(h * 360),
                s: Math.round(s * 100),
                l: Math.round(l * 100)
            };
        },
        
        /**
         * Convert HSL to RGB
         */
        hslToRgb(h, s, l) {
            h /= 360;
            s /= 100;
            l /= 100;
            
            let r, g, b;
            
            if (s === 0) {
                r = g = b = l; // achromatic
            } else {
                const hue2rgb = (p, q, t) => {
                    if (t < 0) t += 1;
                    if (t > 1) t -= 1;
                    if (t < 1/6) return p + (q - p) * 6 * t;
                    if (t < 1/2) return q;
                    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                    return p;
                };
                
                const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
                const p = 2 * l - q;
                
                r = hue2rgb(p, q, h + 1/3);
                g = hue2rgb(p, q, h);
                b = hue2rgb(p, q, h - 1/3);
            }
            
            return {
                r: Math.round(r * 255),
                g: Math.round(g * 255),
                b: Math.round(b * 255)
            };
        },
        
        /**
         * Lighten color
         */
        lighten(color, percent) {
            const rgb = this.hexToRgb(color);
            if (!rgb) return color;
            
            const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b);
            hsl.l = Math.min(100, hsl.l + percent);
            
            const newRgb = this.hslToRgb(hsl.h, hsl.s, hsl.l);
            return this.rgbToHex(newRgb.r, newRgb.g, newRgb.b);
        },
        
        /**
         * Darken color
         */
        darken(color, percent) {
            const rgb = this.hexToRgb(color);
            if (!rgb) return color;
            
            const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b);
            hsl.l = Math.max(0, hsl.l - percent);
            
            const newRgb = this.hslToRgb(hsl.h, hsl.s, hsl.l);
            return this.rgbToHex(newRgb.r, newRgb.g, newRgb.b);
        },
        
        /**
         * Get contrast color
         */
        contrast(color) {
            const rgb = this.hexToRgb(color);
            if (!rgb) return '#000000';
            
            // Calculate luminance
            const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
            return luminance > 0.5 ? '#000000' : '#ffffff';
        },
        
        /**
         * Generate random color
         */
        random() {
            return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
        },
        
        /**
         * Generate gradient
         */
        gradient(color1, color2, steps) {
            const rgb1 = this.hexToRgb(color1);
            const rgb2 = this.hexToRgb(color2);
            
            if (!rgb1 || !rgb2) return [];
            
            const gradient = [];
            for (let i = 0; i < steps; i++) {
                const ratio = i / (steps - 1);
                const r = Math.round(rgb1.r + (rgb2.r - rgb1.r) * ratio);
                const g = Math.round(rgb1.g + (rgb2.g - rgb1.g) * ratio);
                const b = Math.round(rgb1.b + (rgb2.b - rgb1.b) * ratio);
                gradient.push(this.rgbToHex(r, g, b));
            }
            
            return gradient;
        }
    },
    
    /**
     * File Utilities
     */
    File: {
        /**
         * Read file as text
         */
        readAsText(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(reader.error);
                reader.readAsText(file);
            });
        },
        
        /**
         * Read file as data URL
         */
        readAsDataURL(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(reader.error);
                reader.readAsDataURL(file);
            });
        },
        
        /**
         * Read file as array buffer
         */
        readAsArrayBuffer(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(reader.error);
                reader.readAsArrayBuffer(file);
            });
        },
        
        /**
         * Get file extension
         */
        getExtension(filename) {
            return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
        },
        
        /**
         * Get file size
         */
        getSize(file) {
            return file.size;
        },
        
        /**
         * Get file type
         */
        getType(file) {
            return file.type;
        },
        
        /**
         * Get file name without extension
         */
        getNameWithoutExtension(filename) {
            return filename.replace(/\.[^/.]+$/, '');
        },
        
        /**
         * Validate file type
         */
        validateType(file, allowedTypes) {
            if (!allowedTypes || allowedTypes.length === 0) return true;
            return allowedTypes.some(type => {
                if (type.startsWith('.')) {
                    return file.name.toLowerCase().endsWith(type.toLowerCase());
                }
                return file.type.startsWith(type);
            });
        },
        
        /**
         * Validate file size
         */
        validateSize(file, maxSize) {
            return file.size <= maxSize;
        },
        
        /**
         * Download file
         */
        download(filename, content, type = 'text/plain') {
            const blob = new Blob([content], { type });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        },
        
        /**
         * Convert file to base64
         */
        toBase64(file) {
            return this.readAsDataURL(file).then(dataURL => {
                return dataURL.split(',')[1];
            });
        }
    },
    
    /**
     * Security Utilities
     */
    Security: {
        /**
         * Sanitize HTML
         */
        sanitizeHTML(html) {
            const div = document.createElement('div');
            div.textContent = html;
            return div.innerHTML;
        },
        
        /**
         * Escape RegExp special characters
         */
        escapeRegExp(string) {
            return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        },
        
        /**
         * Generate CSRF token
         */
        generateCSRFToken() {
            return 'csrf_' + Math.random().toString(36).substr(2) + '_' + Date.now();
        },
        
        /**
         * Validate CSRF token
         */
        validateCSRFToken(token, storedToken) {
            return token === storedToken;
        },
        
        /**
         * Hash string (simple implementation)
         */
        hash(string) {
            let hash = 0;
            for (let i = 0; i < string.length; i++) {
                const char = string.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash = hash & hash; // Convert to 32-bit integer
            }
            return Math.abs(hash).toString(16);
        },
        
        /**
         * Generate UUID
         */
        generateUUID() {
            return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
                const r = Math.random() * 16 | 0;
                const v = c === 'x' ? r : (r & 0x3 | 0x8);
                return v.toString(16);
            });
        },
        
        /**
         * Encrypt data (simple base64 encoding)
         */
        encrypt(data, key) {
            const encoded = btoa(encodeURIComponent(JSON.stringify(data)));
            return encoded;
        },
        
        /**
         * Decrypt data (simple base64 decoding)
         */
        decrypt(data, key) {
            try {
                const decoded = decodeURIComponent(atob(data));
                return JSON.parse(decoded);
            } catch {
                return null;
            }
        }
    },
    
    /**
     * Export Utilities
     */
    Export: {
        /**
         * Export data as JSON
         */
        toJSON(data, filename = 'data.json') {
            const json = JSON.stringify(data, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            Utils.File.download(filename, json, 'application/json');
        },
        
        /**
         * Export data as CSV
         */
        toCSV(data, filename = 'data.csv') {
            if (!Array.isArray(data) || data.length === 0) {
                throw new Error('Data must be a non-empty array');
            }
            
            const headers = Object.keys(data[0]);
            const rows = data.map(row => 
                headers.map(header => {
                    const value = row[header];
                    if (value === null || value === undefined) return '';
                    const string = String(value);
                    return string.includes(',') || string.includes('"') || string.includes('\n') 
                        ? `"${string.replace(/"/g, '""')}"` 
                        : string;
                }).join(',')
            );
            
            const csv = [headers.join(','), ...rows].join('\n');
            Utils.File.download(filename, csv, 'text/csv');
        },
        
        /**
         * Export data as Excel
         */
        toExcel(data, filename = 'data.xlsx') {
            // This is a simplified version - in production, use a library like SheetJS
            const html = `
                <html xmlns:o="urn:schemas-microsoft-com:office:office" 
                      xmlns:x="urn:schemas-microsoft-com:office:excel" 
                      xmlns="http://www.w3.org/TR/REC-html40">
                <head>
                    <meta charset="UTF-8">
                    <!--[if gte mso 9]>
                    <xml>
                        <x:ExcelWorkbook>
                            <x:ExcelWorksheets>
                                <x:ExcelWorksheet>
                                    <x:Name>Data</x:Name>
                                    <x:WorksheetOptions>
                                        <x:DisplayGridlines/>
                                    </x:WorksheetOptions>
                                </x:ExcelWorksheet>
                            </x:ExcelWorksheets>
                        </x:ExcelWorkbook>
                    </xml>
                    <![endif]-->
                </head>
                <body>
                    <table>
                        ${this._dataToHTMLTable(data)}
                    </table>
                </body>
                </html>
            `;
            
            Utils.File.download(filename, html, 'application/vnd.ms-excel');
        },
        
        /**
         * Export data as PDF
         */
        toPDF(data, filename = 'data.pdf') {
            // This is a simplified version - in production, use a library like jsPDF
            const html = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <style>
                        body { font-family: Arial, sans-serif; }
                        table { width: 100%; border-collapse: collapse; }
                        th, td { border: 1px solid #000; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                    </style>
                </head>
                <body>
                    <h1>Data Export</h1>
                    <p>Generated: ${new Date().toLocaleString()}</p>
                    ${this._dataToHTMLTable(data)}
                </body>
                </html>
            `;
            
            Utils.File.download(filename, html, 'application/pdf');
        },
        
        /**
         * Helper: Convert data to HTML table
         */
        _dataToHTMLTable(data) {
            if (!Array.isArray(data) || data.length === 0) {
                return '<p>No data available</p>';
            }
            
            const headers = Object.keys(data[0]);
            const headerRow = `<tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>`;
            const dataRows = data.map(row => 
                `<tr>${headers.map(h => `<td>${row[h]}</td>`).join('')}</tr>`
            ).join('');
            
            return `<table>${headerRow}${dataRows}</table>`;
        }
    },
    
    /**
     * Import Utilities
     */
    Import: {
        /**
         * Import data from JSON file
         */
        fromJSON(file) {
            return Utils.File.readAsText(file).then(text => {
                try {
                    return JSON.parse(text);
                } catch (error) {
                    throw new Error('Invalid JSON format');
                }
            });
        },
        
        /**
         * Import data from CSV file
         */
        fromCSV(file, delimiter = ',') {
            return Utils.File.readAsText(file).then(text => {
                const lines = text.trim().split('\n');
                if (lines.length === 0) return [];
                
                const headers = lines[0].split(delimiter).map(h => h.trim());
                const data = [];
                
                for (let i = 1; i < lines.length; i++) {
                    const values = this._parseCSVLine(lines[i], delimiter);
                    if (values.length !== headers.length) continue;
                    
                    const row = {};
                    headers.forEach((header, index) => {
                        row[header] = values[index];
                    });
                    data.push(row);
                }
                
                return data;
            });
        },
        
        /**
         * Helper: Parse CSV line
         */
        _parseCSVLine(line, delimiter) {
            const values = [];
            let current = '';
            let inQuotes = false;
            
            for (let i = 0; i < line.length; i++) {
                const char = line[i];
                const nextChar = line[i + 1];
                
                if (char === '"') {
                    if (inQuotes && nextChar === '"') {
                        current += '"';
                        i++; // Skip next quote
                    } else {
                        inQuotes = !inQuotes;
                    }
                } else if (char === delimiter && !inQuotes) {
                    values.push(current);
                    current = '';
                } else {
                    current += char;
                }
            }
            
            values.push(current);
            return values.map(v => v.trim());
        },
        
        /**
         * Import data from Excel file
         */
        fromExcel(file) {
            // This is a simplified version - in production, use a library like SheetJS
            return this.fromCSV(file, ',');
        },
        
        /**
         * Import data from text file
         */
        fromText(file) {
            return Utils.File.readAsText(file);
        }
    },
    
    /**
     * Analytics Utilities
     */
    Analytics: {
        /**
         * Track event
         */
        track(event, properties = {}) {
            if (!Config.ANALYTICS.ENABLED) return;
            
            const data = {
                event,
                properties: {
                    ...properties,
                    timestamp: Date.now(),
                    userAgent: navigator.userAgent,
                    url: window.location.href,
                    referrer: document.referrer
                }
            };
            
            // Store in localStorage for later sync
            const events = Utils.Storage.get('analytics_events') || [];
            events.push(data);
            Utils.Storage.set('analytics_events', events);
            
            // Send to analytics endpoint (in production)
            // this._sendToAnalytics(data);
        },
        
        /**
         * Track page view
         */
        trackPageView(page, properties = {}) {
            this.track('page_view', { page, ...properties });
        },
        
        /**
         * Track error
         */
        trackError(error, properties = {}) {
            this.track('error', {
                message: error.message,
                stack: error.stack,
                ...properties
            });
        },
        
        /**
         * Track performance
         */
        trackPerformance(metric, value, properties = {}) {
            this.track('performance', {
                metric,
                value,
                ...properties
            });
        },
        
        /**
         * Get analytics data
         */
        getData() {
            return Utils.Storage.get('analytics_events') || [];
        },
        
        /**
         * Clear analytics data
         */
        clearData() {
            Utils.Storage.remove('analytics_events');
        },
        
        /**
         * Helper: Send to analytics endpoint
         */
        _sendToAnalytics(data) {
            // In production, this would send data to your analytics service
            console.log('Analytics event:', data);
        }
    },
    
    /**
     * Logging Utilities
     */
    Logging: {
        /**
         * Log levels
         */
        LEVELS: {
            DEBUG: 0,
            INFO: 1,
            WARN: 2,
            ERROR: 3,
            NONE: 4
        },
        
        /**
         * Current log level
         */
        level: 1,
        
        /**
         * Log debug message
         */
        debug(message, ...args) {
            if (this.level <= this.LEVELS.DEBUG) {
                console.debug(`[DEBUG] ${message}`, ...args);
            }
        },
        
        /**
         * Log info message
         */
        info(message, ...args) {
            if (this.level <= this.LEVELS.INFO) {
                console.info(`[INFO] ${message}`, ...args);
            }
        },
        
        /**
         * Log warning message
         */
        warn(message, ...args) {
            if (this.level <= this.LEVELS.WARN) {
                console.warn(`[WARN] ${message}`, ...args);
            }
        },
        
        /**
         * Log error message
         */
        error(message, ...args) {
            if (this.level <= this.LEVELS.ERROR) {
                console.error(`[ERROR] ${message}`, ...args);
            }
        },
        
        /**
         * Set log level
         */
        setLevel(level) {
            this.level = level;
        },
        
        /**
         * Get log level
         */
        getLevel() {
            return this.level;
        },
        
        /**
         * Create logger for specific module
         */
        createLogger(module) {
            return {
                debug: (message, ...args) => this.debug(`[${module}] ${message}`, ...args),
                info: (message, ...args) => this.info(`[${module}] ${message}`, ...args),
                warn: (message, ...args) => this.warn(`[${module}] ${message}`, ...args),
                error: (message, ...args) => this.error(`[${module}] ${message}`, ...args)
            };
        }
    }
};

// Initialize logging
Utils.Logging.setLevel(Config.DEBUG ? Utils.Logging.LEVELS.DEBUG : Utils.Logging.LEVELS.INFO);

// Export utilities
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Utils;
}