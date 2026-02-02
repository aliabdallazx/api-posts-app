/**
 * PostFlow Pro - Validation Module
 * Comprehensive validation system for enterprise applications
 */

const Validation = {
    // Validation patterns
    PATTERNS: {
        EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        URL: /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w\.-]*)*\/?$/,
        PHONE: /^[\+]?[1-9][\d]{0,15}$/,
        SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        HEX_COLOR: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
        DATE_ISO: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/,
        USERNAME: /^[a-zA-Z0-9_]{3,30}$/
    },

    // Validation rules
    RULES: {
        REQUIRED: 'required',
        EMAIL: 'email',
        URL: 'url',
        MIN_LENGTH: 'minLength',
        MAX_LENGTH: 'maxLength',
        MIN_VALUE: 'min',
        MAX_VALUE: 'max',
        PATTERN: 'pattern',
        EQUAL_TO: 'equalTo',
        CUSTOM: 'custom'
    },

    // Error messages
    MESSAGES: {
        REQUIRED: '{field} is required',
        EMAIL: '{field} must be a valid email address',
        URL: '{field} must be a valid URL',
        MIN_LENGTH: '{field} must be at least {value} characters',
        MAX_LENGTH: '{field} must be at most {value} characters',
        MIN_VALUE: '{field} must be at least {value}',
        MAX_VALUE: '{field} must be at most {value}',
        PATTERN: '{field} format is invalid',
        EQUAL_TO: '{field} must match {target}',
        CUSTOM: '{field} is invalid'
    },

    /**
     * Initialize validation system
     */
    init() {
        this.logger = Utils.Logging.createLogger('Validation');
        this.logger.info('Validation system initialized');
    },

    /**
     * Validate form
     */
    validateForm(formElement, rules) {
        const errors = {};
        const formData = new FormData(formElement);
        const elements = formElement.elements;

        // Validate each field
        for (const [fieldName, fieldRules] of Object.entries(rules)) {
            const fieldElement = elements[fieldName];
            if (!fieldElement) continue;

            const value = this._getFieldValue(fieldElement);
            const fieldErrors = this._validateField(fieldName, value, fieldRules, formData);

            if (fieldErrors.length > 0) {
                errors[fieldName] = fieldErrors;
                this._showFieldError(fieldElement, fieldErrors[0]);
            } else {
                this._clearFieldError(fieldElement);
            }
        }

        // Validate custom rules
        const customErrors = this._validateCustomRules(rules, formData);
        Object.assign(errors, customErrors);

        return {
            isValid: Object.keys(errors).length === 0,
            errors,
            formData
        };
    },

    /**
     * Validate single field
     */
    validateField(fieldName, value, rules, formData = {}) {
        return this._validateField(fieldName, value, rules, formData);
    },

    /**
     * Validate post data
     */
    validatePost(postData) {
        const rules = {
            title: {
                [this.RULES.REQUIRED]: true,
                [this.RULES.MIN_LENGTH]: Config.VALIDATION.TITLE.MIN_LENGTH,
                [this.RULES.MAX_LENGTH]: Config.VALIDATION.TITLE.MAX_LENGTH
            },
            body: {
                [this.RULES.REQUIRED]: true,
                [this.RULES.MIN_LENGTH]: Config.VALIDATION.CONTENT.MIN_LENGTH,
                [this.RULES.MAX_LENGTH]: Config.VALIDATION.CONTENT.MAX_LENGTH
            },
            tags: {
                [this.RULES.CUSTOM]: (value) => {
                    if (!value || !Array.isArray(value)) return true;
                    if (value.length > Config.VALIDATION.TAGS.MAX_COUNT) {
                        return `Maximum ${Config.VALIDATION.TAGS.MAX_COUNT} tags allowed`;
                    }
                    for (const tag of value) {
                        if (tag.length > Config.VALIDATION.TAGS.MAX_LENGTH_PER_TAG) {
                            return `Tag "${tag}" is too long (max ${Config.VALIDATION.TAGS.MAX_LENGTH_PER_TAG} characters)`;
                        }
                    }
                    return true;
                }
            },
            status: {
                [this.RULES.REQUIRED]: true,
                [this.RULES.PATTERN]: /^(draft|published|scheduled|archived)$/
            },
            category: {
                [this.RULES.REQUIRED]: true
            }
        };

        const errors = {};

        for (const [field, fieldRules] of Object.entries(rules)) {
            const value = postData[field];
            const fieldErrors = this._validateField(field, value, fieldRules, postData);

            if (fieldErrors.length > 0) {
                errors[field] = fieldErrors;
            }
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    },

    /**
     * Validate user data
     */
    validateUser(userData) {
        const rules = {
            name: {
                [this.RULES.REQUIRED]: true,
                [this.RULES.MIN_LENGTH]: 2,
                [this.RULES.MAX_LENGTH]: 50
            },
            email: {
                [this.RULES.REQUIRED]: true,
                [this.RULES.EMAIL]: true
            },
            username: {
                [this.RULES.REQUIRED]: true,
                [this.RULES.PATTERN]: this.PATTERNS.USERNAME
            }
        };

        return this._validateData(userData, rules);
    },

    /**
     * Validate settings
     */
    validateSettings(settings) {
        const rules = {
            theme: {
                [this.RULES.PATTERN]: /^(light|dark|auto)$/
            },
            notifications: {
                [this.RULES.CUSTOM]: (value) => typeof value === 'boolean' || value === 'true' || value === 'false'
            },
            itemsPerPage: {
                [this.RULES.MIN_VALUE]: 5,
                [this.RULES.MAX_VALUE]: 100
            }
        };

        return this._validateData(settings, rules);
    },

    /**
     * Sanitize input
     */
    sanitize(input, type = 'text') {
        if (input === null || input === undefined) return '';

        let sanitized = String(input).trim();

        switch (type) {
            case 'email':
                sanitized = sanitized.toLowerCase();
                break;

            case 'url':
                if (!sanitized.startsWith('http://') && !sanitized.startsWith('https://')) {
                    sanitized = 'https://' + sanitized;
                }
                break;

            case 'html':
                sanitized = this._sanitizeHTML(sanitized);
                break;

            case 'number':
                sanitized = sanitized.replace(/[^\d.-]/g, '');
                const num = parseFloat(sanitized);
                sanitized = isNaN(num) ? '' : num.toString();
                break;

            case 'phone':
                sanitized = sanitized.replace(/[^\d+]/g, '');
                break;

            case 'slug':
                sanitized = sanitized
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, '');
                break;
        }

        return sanitized;
    },

    /**
     * Format validation errors for display
     */
    formatErrors(errors) {
        const formatted = [];

        for (const [field, fieldErrors] of Object.entries(errors)) {
            if (Array.isArray(fieldErrors)) {
                fieldErrors.forEach(error => {
                    formatted.push({
                        field,
                        message: error,
                        timestamp: new Date().toISOString()
                    });
                });
            }
        }

        return formatted;
    },

    /**
     * Create validation schema
     */
    createSchema(schemaDefinition) {
        return {
            validate: (data) => this._validateData(data, schemaDefinition),
            sanitize: (data) => this._sanitizeData(data, schemaDefinition)
        };
    },

    /**
     * ============================================================================
     * PRIVATE METHODS
     * ============================================================================
     */

    /**
     * Validate field with rules
     */
    _validateField(fieldName, value, rules, formData) {
        const errors = [];

        for (const [ruleType, ruleValue] of Object.entries(rules)) {
            let isValid = true;
            let message = '';

            switch (ruleType) {
                case this.RULES.REQUIRED:
                    if (ruleValue && this._isEmpty(value)) {
                        isValid = false;
                        message = this._formatMessage(this.MESSAGES.REQUIRED, fieldName);
                    }
                    break;

                case this.RULES.EMAIL:
                    if (value && !this.PATTERNS.EMAIL.test(value)) {
                        isValid = false;
                        message = this._formatMessage(this.MESSAGES.EMAIL, fieldName);
                    }
                    break;

                case this.RULES.URL:
                    if (value && !this.PATTERNS.URL.test(value)) {
                        isValid = false;
                        message = this._formatMessage(this.MESSAGES.URL, fieldName);
                    }
                    break;

                case this.RULES.MIN_LENGTH:
                    if (value && value.length < ruleValue) {
                        isValid = false;
                        message = this._formatMessage(this.MESSAGES.MIN_LENGTH, fieldName, ruleValue);
                    }
                    break;

                case this.RULES.MAX_LENGTH:
                    if (value && value.length > ruleValue) {
                        isValid = false;
                        message = this._formatMessage(this.MESSAGES.MAX_LENGTH, fieldName, ruleValue);
                    }
                    break;

                case this.RULES.MIN_VALUE:
                    const minNum = parseFloat(value);
                    if (value && !isNaN(minNum) && minNum < ruleValue) {
                        isValid = false;
                        message = this._formatMessage(this.MESSAGES.MIN_VALUE, fieldName, ruleValue);
                    }
                    break;

                case this.RULES.MAX_VALUE:
                    const maxNum = parseFloat(value);
                    if (value && !isNaN(maxNum) && maxNum > ruleValue) {
                        isValid = false;
                        message = this._formatMessage(this.MESSAGES.MAX_VALUE, fieldName, ruleValue);
                    }
                    break;

                case this.RULES.PATTERN:
                    if (value && !ruleValue.test(value)) {
                        isValid = false;
                        message = this._formatMessage(this.MESSAGES.PATTERN, fieldName);
                    }
                    break;

                case this.RULES.EQUAL_TO:
                    if (value !== formData[ruleValue]) {
                        isValid = false;
                        message = this._formatMessage(this.MESSAGES.EQUAL_TO, fieldName, ruleValue);
                    }
                    break;

                case this.RULES.CUSTOM:
                    if (typeof ruleValue === 'function') {
                        const result = ruleValue(value, formData);
                        if (result !== true) {
                            isValid = false;
                            message = result || this._formatMessage(this.MESSAGES.CUSTOM, fieldName);
                        }
                    }
                    break;
            }

            if (!isValid) {
                errors.push(message);
            }
        }

        return errors;
    },

    /**
     * Validate data object
     */
    _validateData(data, rules) {
        const errors = {};

        for (const [field, fieldRules] of Object.entries(rules)) {
            const value = data[field];
            const fieldErrors = this._validateField(field, value, fieldRules, data);

            if (fieldErrors.length > 0) {
                errors[field] = fieldErrors;
            }
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    },

    /**
     * Validate custom rules
     */
    _validateCustomRules(rules, formData) {
        const errors = {};

        // Check for cross-field validation rules
        if (rules._custom) {
            const customRules = rules._custom;
            for (const [ruleName, ruleFn] of Object.entries(customRules)) {
                if (typeof ruleFn === 'function') {
                    const result = ruleFn(formData);
                    if (result !== true) {
                        errors[ruleName] = [result];
                    }
                }
            }
        }

        return errors;
    },

    /**
     * Sanitize data based on schema
     */
    _sanitizeData(data, schema) {
        const sanitized = { ...data };

        for (const [field, fieldRules] of Object.entries(schema)) {
            if (fieldRules.sanitize && sanitized[field] !== undefined) {
                sanitized[field] = this.sanitize(sanitized[field], fieldRules.sanitize);
            }
        }

        return sanitized;
    },

    /**
     * Get field value from element
     */
    _getFieldValue(element) {
        if (!element) return '';

        switch (element.type) {
            case 'checkbox':
                return element.checked;

            case 'radio':
                if (element.checked) return element.value;
                return '';

            case 'file':
                return element.files;

            case 'select-multiple':
                return Array.from(element.selectedOptions).map(option => option.value);

            default:
                return element.value;
        }
    },

    /**
     * Check if value is empty
     */
    _isEmpty(value) {
        if (value === null || value === undefined) return true;
        if (typeof value === 'string' && value.trim() === '') return true;
        if (Array.isArray(value) && value.length === 0) return true;
        if (typeof value === 'object' && Object.keys(value).length === 0) return true;
        return false;
    },

    /**
     * Format error message
     */
    _formatMessage(message, fieldName, value = '') {
        return message
            .replace('{field}', this._formatFieldName(fieldName))
            .replace('{value}', value)
            .replace('{target}', this._formatFieldName(value));
    },

    /**
     * Format field name for display
     */
    _formatFieldName(fieldName) {
        return fieldName
            .replace(/([A-Z])/g, ' $1')
            .replace(/_/g, ' ')
            .replace(/^./, str => str.toUpperCase())
            .trim();
    },

    /**
     * Show field error
     */
    _showFieldError(element, message) {
        // Remove existing error
        this._clearFieldError(element);

        // Add error class
        element.classList.add('error');

        // Create error message element
        const errorElement = document.createElement('div');
        errorElement.className = 'field-error';
        errorElement.textContent = message;
        errorElement.style.cssText = `
            color: #f44336;
            font-size: 0.875rem;
            margin-top: 0.25rem;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        `;

        // Insert after element
        element.parentNode.insertBefore(errorElement, element.nextSibling);

        // Add event listener to clear error on input
        const clearError = () => {
            if (!element.classList.contains('error')) return;
            element.classList.remove('error');
            if (errorElement.parentNode) {
                errorElement.remove();
            }
            element.removeEventListener('input', clearError);
            element.removeEventListener('change', clearError);
        };

        element.addEventListener('input', clearError);
        element.addEventListener('change', clearError);
    },

    /**
     * Clear field error
     */
    _clearFieldError(element) {
        element.classList.remove('error');
        
        const errorElement = element.parentNode.querySelector('.field-error');
        if (errorElement) {
            errorElement.remove();
        }
    },

    /**
     * Sanitize HTML
     */
    _sanitizeHTML(html) {
        const allowedTags = ['b', 'i', 'u', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'code', 'pre', 'blockquote'];
        const allowedAttributes = {
            'a': ['href', 'title', 'target']
        };

        const temp = document.createElement('div');
        temp.innerHTML = html;

        // Remove all elements except allowed ones
        const elements = temp.querySelectorAll('*');
        elements.forEach(element => {
            if (!allowedTags.includes(element.tagName.toLowerCase())) {
                element.parentNode.removeChild(element);
            } else {
                // Remove all attributes except allowed ones
                const attributes = Array.from(element.attributes);
                attributes.forEach(attr => {
                    const tagName = element.tagName.toLowerCase();
                    const allowedAttrs = allowedAttributes[tagName];
                    if (!allowedAttrs || !allowedAttrs.includes(attr.name)) {
                        element.removeAttribute(attr.name);
                    }
                });

                // Sanitize href attributes
                if (element.tagName.toLowerCase() === 'a' && element.href) {
                    const href = element.getAttribute('href');
                    if (!href.startsWith('http://') && !href.startsWith('https://') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
                        element.removeAttribute('href');
                    }
                }
            }
        });

        return temp.innerHTML;
    }
};

// Initialize validation system
document.addEventListener('DOMContentLoaded', () => {
    Validation.init();
});

// Export Validation
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Validation;
}