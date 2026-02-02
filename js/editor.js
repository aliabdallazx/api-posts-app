/**
 * PostFlow Pro - Editor Module
 * Advanced rich text editor with markdown support
 */

const Editor = {
    // Editor state
    state: {
        content: '',
        selectionStart: 0,
        selectionEnd: 0,
        isDirty: false,
        lastSaved: null,
        history: [],
        historyIndex: -1,
        autoSaveInterval: null
    },

    // Editor configuration
    config: {
        maxHistorySize: 100,
        autoSaveDelay: 30000, // 30 seconds
        maxFileSize: 5242880, // 5MB
        allowedFileTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        markdownShortcuts: true,
        spellCheck: true,
        lineNumbers: false,
        wordWrap: true
    },

    // Formatting shortcuts
    FORMATTING: {
        BOLD: { prefix: '**', suffix: '**', html: '<strong>$1</strong>' },
        ITALIC: { prefix: '*', suffix: '*', html: '<em>$1</em>' },
        UNDERLINE: { prefix: '<u>', suffix: '</u>', html: '<u>$1</u>' },
        STRIKETHROUGH: { prefix: '~~', suffix: '~~', html: '<s>$1</s>' },
        CODE: { prefix: '`', suffix: '`', html: '<code>$1</code>' },
        CODE_BLOCK: { prefix: '```\n', suffix: '\n```', html: '<pre><code>$1</code></pre>' },
        LINK: { prefix: '[', middle: '](', suffix: ')', html: '<a href="$2" target="_blank">$1</a>' },
        IMAGE: { prefix: '![', middle: '](', suffix: ')', html: '<img src="$2" alt="$1">' },
        QUOTE: { prefix: '> ', suffix: '', html: '<blockquote>$1</blockquote>' },
        HEADING_1: { prefix: '# ', suffix: '', html: '<h1>$1</h1>' },
        HEADING_2: { prefix: '## ', suffix: '', html: '<h2>$1</h2>' },
        HEADING_3: { prefix: '### ', suffix: '', html: '<h3>$1</h3>' },
        LIST_ITEM: { prefix: '- ', suffix: '', html: '<li>$1</li>' },
        ORDERED_LIST_ITEM: { prefix: '1. ', suffix: '', html: '<li>$1</li>' }
    },

    /**
     * Initialize editor
     */
    init(editorId = 'post-content', toolbarId = 'editor-toolbar') {
        this.logger = Utils.Logging.createLogger('Editor');
        this.editor = document.getElementById(editorId);
        this.toolbar = document.getElementById(toolbarId);

        if (!this.editor) {
            this.logger.error(`Editor element not found: ${editorId}`);
            return;
        }

        this._setupEditor();
        this._setupToolbar();
        this._setupEventListeners();
        this._setupAutoSave();

        this.logger.info('Editor initialized');
    },

    /**
     * Get editor content
     */
    getContent() {
        return this.editor.value;
    },

    /**
     * Set editor content
     */
    setContent(content, clearHistory = false) {
        this.editor.value = content;
        this.state.content = content;
        this.state.isDirty = false;

        if (clearHistory) {
            this.state.history = [content];
            this.state.historyIndex = 0;
        } else {
            this._addToHistory(content);
        }

        this._updateWordCount();
        this._updateCharCount();
        this._triggerChange();
    },

    /**
     * Clear editor
     */
    clear() {
        this.setContent('');
        this.state.isDirty = false;
        this.state.lastSaved = null;
    },

    /**
     * Insert text at cursor position
     */
    insertText(text, select = false) {
        const start = this.editor.selectionStart;
        const end = this.editor.selectionEnd;
        const content = this.editor.value;

        const newContent = content.substring(0, start) + text + content.substring(end);
        this.setContent(newContent);

        // Set cursor position
        const newPosition = start + text.length;
        this.editor.setSelectionRange(select ? start : newPosition, newPosition);
        this.editor.focus();
    },

    /**
     * Insert formatting
     */
    insertFormatting(formatType, selectedText = null) {
        const format = this.FORMATTING[formatType];
        if (!format) {
            this.logger.error(`Unknown format type: ${formatType}`);
            return;
        }

        const start = this.editor.selectionStart;
        const end = this.editor.selectionEnd;
        let text = selectedText || this.editor.value.substring(start, end);

        let formattedText;
        if (format.middle) {
            // For formats like links and images
            if (formatType === 'LINK') {
                const url = prompt('Enter URL:', 'https://');
                if (!url) return;
                formattedText = `${format.prefix}${text}${format.middle}${url}${format.suffix}`;
            } else if (formatType === 'IMAGE') {
                const url = prompt('Enter image URL:', 'https://');
                if (!url) return;
                const alt = prompt('Enter alt text:', text || 'image');
                formattedText = `${format.prefix}${alt}${format.middle}${url}${format.suffix}`;
            }
        } else {
            formattedText = `${format.prefix}${text}${format.suffix}`;
        }

        this.insertText(formattedText, text.length > 0);
    },

    /**
     * Undo last change
     */
    undo() {
        if (this.state.historyIndex > 0) {
            this.state.historyIndex--;
            const content = this.state.history[this.state.historyIndex];
            this.editor.value = content;
            this.state.content = content;
            this._triggerChange();
            this.logger.debug('Undo performed');
        }
    },

    /**
     * Redo last change
     */
    redo() {
        if (this.state.historyIndex < this.state.history.length - 1) {
            this.state.historyIndex++;
            const content = this.state.history[this.state.historyIndex];
            this.editor.value = content;
            this.state.content = content;
            this._triggerChange();
            this.logger.debug('Redo performed');
        }
    },

    /**
     * Save current state
     */
    save() {
        const content = this.getContent();
        this.state.lastSaved = Date.now();
        this.state.isDirty = false;
        
        // Store in localStorage
        Utils.Storage.set('editor_draft', {
            content,
            timestamp: this.state.lastSaved,
            title: document.getElementById('post-title')?.value || ''
        });

        this.logger.debug('Editor content saved');
        return content;
    },

    /**
     * Load saved draft
     */
    loadDraft() {
        const draft = Utils.Storage.get('editor_draft');
        if (draft && draft.content) {
            this.setContent(draft.content);
            if (draft.title && document.getElementById('post-title')) {
                document.getElementById('post-title').value = draft.title;
            }
            this.logger.info('Draft loaded from storage');
            return true;
        }
        return false;
    },

    /**
     * Clear draft
     */
    clearDraft() {
        Utils.Storage.remove('editor_draft');
        this.logger.debug('Draft cleared');
    },

    /**
     * Upload image
     */
    async uploadImage(file) {
        try {
            // Validate file
            if (!this.config.allowedFileTypes.includes(file.type)) {
                throw new Error(`File type not allowed: ${file.type}`);
            }

            if (file.size > this.config.maxFileSize) {
                throw new Error(`File too large: ${Utils.Number.bytesToSize(file.size)}`);
            }

            // Create preview
            const reader = new FileReader();
            const preview = await new Promise((resolve, reject) => {
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(new Error('Failed to read file'));
                reader.readAsDataURL(file);
            });

            // Insert image markdown
            const alt = file.name.replace(/\.[^/.]+$/, '');
            const imageMarkdown = `![${alt}](${preview})`;
            this.insertText(imageMarkdown);

            this.logger.info(`Image uploaded: ${file.name}`);
            return { success: true, preview };
            
        } catch (error) {
            this.logger.error('Image upload failed:', error);
            this._showNotification(`Upload failed: ${error.message}`, 'error');
            return { success: false, error: error.message };
        }
    },

    /**
     * Convert markdown to HTML
     */
    markdownToHTML(markdown) {
        let html = markdown;

        // Convert headings
        html = html.replace(/^# (.*$)/gm, '<h1>$1</h1>');
        html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');
        html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');

        // Convert bold and italic
        html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
        html = html.replace(/__(.*?)__/g, '<strong>$1</strong>');
        html = html.replace(/_(.*?)_/g, '<em>$1</em>');

        // Convert strikethrough
        html = html.replace(/~~(.*?)~~/g, '<s>$1</s>');

        // Convert code and code blocks
        html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
        html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');

        // Convert blockquotes
        html = html.replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>');

        // Convert lists
        html = html.replace(/^\s*[-*] (.*$)/gm, '<li>$1</li>');
        html = html.replace(/^\s*\d+\. (.*$)/gm, '<li>$1</li>');

        // Wrap list items in ul/ol
        const lines = html.split('\n');
        let inList = false;
        let listType = '';
        
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].startsWith('<li>')) {
                if (!inList) {
                    inList = true;
                    listType = lines[i - 1] && lines[i - 1].match(/^\s*\d+\./) ? 'ol' : 'ul';
                    lines[i] = `<${listType}>\n${lines[i]}`;
                }
            } else if (inList && !lines[i].startsWith('<li>') && !lines[i].startsWith('</')) {
                inList = false;
                lines[i - 1] += `\n</${listType}>`;
            }
        }

        if (inList) {
            lines[lines.length - 1] += `\n</${listType}>`;
        }

        html = lines.join('\n');

        // Convert links
        html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');

        // Convert images
        html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">');

        // Convert line breaks
        html = html.replace(/\n/g, '<br>');

        return html;
    },

    /**
     * Get word count
     */
    getWordCount() {
        const content = this.getContent();
        return Utils.String.wordCount(content);
    },

    /**
     * Get character count
     */
    getCharCount() {
        return this.getContent().length;
    },

    /**
     * Get reading time
     */
    getReadingTime(wordsPerMinute = 200) {
        const wordCount = this.getWordCount();
        return Math.ceil(wordCount / wordsPerMinute);
    },

    /**
     * Focus editor
     */
    focus() {
        this.editor.focus();
    },

    /**
     * Destroy editor
     */
    destroy() {
        if (this.state.autoSaveInterval) {
            clearInterval(this.state.autoSaveInterval);
        }

        this._removeEventListeners();
        
        this.editor = null;
        this.toolbar = null;
        
        this.logger.info('Editor destroyed');
    },

    /**
     * ============================================================================
     * PRIVATE METHODS
     * ============================================================================
     */

    /**
     * Setup editor
     */
    _setupEditor() {
        // Set editor properties
        this.editor.spellcheck = this.config.spellCheck;
        this.editor.wrap = this.config.wordWrap ? 'soft' : 'off';
        
        // Add CSS classes
        this.editor.classList.add('editor-textarea');

        // Initialize state
        this.state.content = this.editor.value;
        this._addToHistory(this.state.content);
    },

    /**
     * Setup toolbar
     */
    _setupToolbar() {
        if (!this.toolbar) return;

        // Create toolbar buttons
        const buttons = [
            { icon: 'bold', title: 'Bold (Ctrl+B)', format: 'BOLD' },
            { icon: 'italic', title: 'Italic (Ctrl+I)', format: 'ITALIC' },
            { icon: 'underline', title: 'Underline (Ctrl+U)', format: 'UNDERLINE' },
            { separator: true },
            { icon: 'heading', title: 'Heading 1', format: 'HEADING_1' },
            { icon: 'heading', title: 'Heading 2', format: 'HEADING_2' },
            { separator: true },
            { icon: 'list-ul', title: 'Bulleted List', format: 'LIST_ITEM' },
            { icon: 'list-ol', title: 'Numbered List', format: 'ORDERED_LIST_ITEM' },
            { separator: true },
            { icon: 'link', title: 'Insert Link', format: 'LINK' },
            { icon: 'image', title: 'Insert Image', format: 'IMAGE' },
            { icon: 'code', title: 'Code Block', format: 'CODE_BLOCK' },
            { separator: true },
            { icon: 'undo', title: 'Undo (Ctrl+Z)', action: 'undo' },
            { icon: 'redo', title: 'Redo (Ctrl+Y)', action: 'redo' },
            { separator: true },
            { icon: 'save', title: 'Save Draft (Ctrl+S)', action: 'save' }
        ];

        // Clear existing toolbar
        this.toolbar.innerHTML = '';

        // Create buttons
        buttons.forEach(button => {
            if (button.separator) {
                const separator = document.createElement('span');
                separator.className = 'toolbar-separator';
                this.toolbar.appendChild(separator);
                return;
            }

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'editor-btn';
            btn.title = button.title;
            btn.innerHTML = `<i class="fas fa-${button.icon}"></i>`;

            if (button.format) {
                btn.dataset.format = button.format;
                btn.addEventListener('click', () => this.insertFormatting(button.format));
            } else if (button.action) {
                btn.addEventListener('click', () => this[button.action]());
            }

            this.toolbar.appendChild(btn);
        });

        // Add file upload button
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = this.config.allowedFileTypes.join(',');
        fileInput.style.display = 'none';
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.uploadImage(file);
            }
            fileInput.value = '';
        });

        const uploadBtn = document.createElement('button');
        uploadBtn.type = 'button';
        uploadBtn.className = 'editor-btn';
        uploadBtn.title = 'Upload Image';
        uploadBtn.innerHTML = '<i class="fas fa-upload"></i>';
        uploadBtn.addEventListener('click', () => fileInput.click());

        this.toolbar.appendChild(uploadBtn);
        this.toolbar.appendChild(fileInput);
    },

    /**
     * Setup event listeners
     */
    _setupEventListeners() {
        // Editor events
        this.editor.addEventListener('input', this._handleInput.bind(this));
        this.editor.addEventListener('change', this._handleChange.bind(this));
        this.editor.addEventListener('keydown', this._handleKeydown.bind(this));
        this.editor.addEventListener('select', this._handleSelect.bind(this));

        // Window events
        window.addEventListener('beforeunload', this._handleBeforeUnload.bind(this));

        // Keyboard shortcuts
        document.addEventListener('keydown', this._handleGlobalKeydown.bind(this));
    },

    /**
     * Remove event listeners
     */
    _removeEventListeners() {
        // Remove all listeners
        const newEditor = this.editor.cloneNode(true);
        this.editor.parentNode.replaceChild(newEditor, this.editor);
    },

    /**
     * Setup auto-save
     */
    _setupAutoSave() {
        if (this.state.autoSaveInterval) {
            clearInterval(this.state.autoSaveInterval);
        }

        this.state.autoSaveInterval = setInterval(() => {
            if (this.state.isDirty) {
                this.save();
                this.logger.debug('Auto-save performed');
            }
        }, this.config.autoSaveDelay);
    },

    /**
     * Add content to history
     */
    _addToHistory(content) {
        // Don't add if same as last history entry
        if (this.state.history.length > 0 && 
            this.state.history[this.state.historyIndex] === content) {
            return;
        }

        // Remove future history if we're not at the end
        if (this.state.historyIndex < this.state.history.length - 1) {
            this.state.history = this.state.history.slice(0, this.state.historyIndex + 1);
        }

        // Add new entry
        this.state.history.push(content);
        this.state.historyIndex = this.state.history.length - 1;

        // Limit history size
        if (this.state.history.length > this.config.maxHistorySize) {
            this.state.history.shift();
            this.state.historyIndex--;
        }
    },

    /**
     * Update word count display
     */
    _updateWordCount() {
        const wordCountElement = document.getElementById('word-count');
        if (wordCountElement) {
            wordCountElement.textContent = this.getWordCount();
        }
    },

    /**
     * Update character count display
     */
    _updateCharCount() {
        const charCountElement = document.getElementById('char-count');
        const progressFill = document.getElementById('progress-fill');
        
        if (charCountElement) {
            const charCount = this.getCharCount();
            const maxChars = Config.VALIDATION.CONTENT.MAX_LENGTH;
            charCountElement.textContent = charCount;

            if (progressFill) {
                const percentage = (charCount / maxChars) * 100;
                progressFill.style.width = `${Math.min(percentage, 100)}%`;
                
                // Change color based on percentage
                if (percentage > 90) {
                    progressFill.style.backgroundColor = '#f44336';
                } else if (percentage > 75) {
                    progressFill.style.backgroundColor = '#ff9800';
                } else {
                    progressFill.style.backgroundColor = '#4caf50';
                }
            }
        }
    },

    /**
     * Trigger change event
     */
    _triggerChange() {
        this.editor.dispatchEvent(new Event('change', { bubbles: true }));
    },

    /**
     * Show notification
     */
    _showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `editor-notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 4px;
            color: white;
            font-size: 14px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;

        if (type === 'success') {
            notification.style.backgroundColor = '#4caf50';
        } else if (type === 'error') {
            notification.style.backgroundColor = '#f44336';
        } else if (type === 'warning') {
            notification.style.backgroundColor = '#ff9800';
        } else {
            notification.style.backgroundColor = '#2196f3';
        }

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    },

    /**
     * Event handlers
     */
    _handleInput(e) {
        const content = e.target.value;
        this.state.content = content;
        this.state.isDirty = true;
        
        this._addToHistory(content);
        this._updateWordCount();
        this._updateCharCount();
    },

    _handleChange(e) {
        this.state.content = e.target.value;
        this._updateWordCount();
        this._updateCharCount();
    },

    _handleKeydown(e) {
        // Update selection
        setTimeout(() => {
            this.state.selectionStart = e.target.selectionStart;
            this.state.selectionEnd = e.target.selectionEnd;
        }, 0);

        // Handle Tab key for indentation
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = e.target.selectionStart;
            const end = e.target.selectionEnd;
            
            // Insert tab character
            const tab = '\t';
            const newValue = e.target.value.substring(0, start) + tab + e.target.value.substring(end);
            e.target.value = newValue;
            
            // Set cursor position after tab
            e.target.selectionStart = e.target.selectionEnd = start + tab.length;
            
            this.state.content = newValue;
            this.state.isDirty = true;
            this._triggerChange();
        }

        // Markdown shortcuts
        if (this.config.markdownShortcuts) {
            this._handleMarkdownShortcuts(e);
        }
    },

    _handleSelect(e) {
        this.state.selectionStart = e.target.selectionStart;
        this.state.selectionEnd = e.target.selectionEnd;
    },

    _handleBeforeUnload(e) {
        if (this.state.isDirty) {
            e.preventDefault();
            e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
            return e.returnValue;
        }
    },

    _handleGlobalKeydown(e) {
        // Editor-specific shortcuts
        if (e.target === this.editor || document.activeElement === this.editor) {
            // Bold: Ctrl+B
            if (e.ctrlKey && e.key === 'b') {
                e.preventDefault();
                this.insertFormatting('BOLD');
            }
            // Italic: Ctrl+I
            else if (e.ctrlKey && e.key === 'i') {
                e.preventDefault();
                this.insertFormatting('ITALIC');
            }
            // Underline: Ctrl+U
            else if (e.ctrlKey && e.key === 'u') {
                e.preventDefault();
                this.insertFormatting('UNDERLINE');
            }
            // Save: Ctrl+S
            else if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.save();
                this._showNotification('Draft saved', 'success');
            }
            // Undo: Ctrl+Z
            else if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                this.undo();
            }
            // Redo: Ctrl+Y or Ctrl+Shift+Z
            else if ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'z')) {
                e.preventDefault();
                this.redo();
            }
        }
    },

    _handleMarkdownShortcuts(e) {
        // Only handle when typing regular characters
        if (e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) {
            return;
        }

        const text = e.target.value;
        const pos = e.target.selectionStart;
        
        // Check for markdown patterns
        const lineStart = text.lastIndexOf('\n', pos - 1) + 1;
        const line = text.substring(lineStart, pos);

        // Heading shortcut: # + space
        if (line === '#' && e.key === ' ') {
            e.preventDefault();
            const newText = text.substring(0, pos - 1) + '# ' + text.substring(pos);
            e.target.value = newText;
            e.target.selectionStart = e.target.selectionEnd = pos + 1;
            this._triggerChange();
        }
        // List item shortcut: - + space
        else if (line === '-' && e.key === ' ') {
            e.preventDefault();
            const newText = text.substring(0, pos - 1) + '- ' + text.substring(pos);
            e.target.value = newText;
            e.target.selectionStart = e.target.selectionEnd = pos + 1;
            this._triggerChange();
        }
        // Numbered list shortcut: 1. + space
        else if (line === '1.' && e.key === ' ') {
            e.preventDefault();
            const newText = text.substring(0, pos - 2) + '1. ' + text.substring(pos);
            e.target.value = newText;
            e.target.selectionStart = e.target.selectionEnd = pos + 1;
            this._triggerChange();
        }
    }
};

// Initialize editor when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Check if editor exists on page
    if (document.getElementById('post-content')) {
        Editor.init();
        
        // Try to load draft
        setTimeout(() => {
            const loaded = Editor.loadDraft();
            if (loaded) {
                Editor._showNotification('Draft loaded from previous session', 'info');
            }
        }, 1000);
    }
});

// Export Editor
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Editor;
}