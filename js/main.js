class App {
    constructor() {
        this.api = new ApiService();
        this.ui = new UIManager();
        this.currentFilter = '';
        this.initializeApp();
    }

    async initializeApp() {
        this.bindEvents();
        
        // Check initial API status
        const isOnline = await this.api.checkStatus();
        this.ui.updateApiStatus(isOnline);
        
        // Load posts
        await this.loadPosts();
        
        // Setup periodic status check
        setInterval(() => this.checkStatus(), 30000);
    }

    bindEvents() {
        // Form submission
        document.getElementById('postForm').addEventListener('submit', (e) => this.handleFormSubmit(e));
        
        // Cancel button
        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.ui.clearForm();
            this.ui.showFormStatus('Form cleared');
        });
        
        // Refresh button
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.loadPosts();
            this.ui.showFormStatus('Posts refreshed');
        });
        
        // Search input
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.currentFilter = e.target.value;
            this.applyFilter();
        });
        
        // Export button
        document.getElementById('exportBtn').addEventListener('click', () => this.handleExport());
        
        // Import button
        document.getElementById('importBtn').addEventListener('click', () => {
            document.getElementById('importFile').click();
        });
        
        // File import
        document.getElementById('importFile').addEventListener('change', (e) => this.handleImport(e));
        
        // Posts container events (event delegation)
        this.postsContainer = document.getElementById('postsContainer');
        this.postsContainer.addEventListener('click', (e) => this.handlePostAction(e));
    }

    async loadPosts() {
        try {
            this.ui.showLoading();
            const posts = await this.api.getPosts();
            this.applyFilter();
            this.ui.hideLoading();
        } catch (error) {
            this.ui.showError('Failed to load posts. Please try again.');
            console.error('Error loading posts:', error);
        }
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = this.ui.getFormData();
        const validation = this.ui.validateFormData(formData);
        
        if (!validation.isValid) {
            this.ui.showValidationErrors(validation.errors);
            return;
        }
        
        this.ui.clearValidationErrors();
        
        try {
            let result;
            
            if (formData.id) {
                // Update existing post
                result = await this.api.updatePost(formData.id, formData);
                this.ui.showFormStatus('✓ Post updated successfully!');
            } else {
                // Create new post
                result = await this.api.createPost(formData);
                this.ui.showFormStatus('✓ Post created successfully!');
            }
            
            this.ui.clearForm();
            await this.loadPosts(); // Reload to show changes
            
        } catch (error) {
            this.ui.showFormStatus('✗ Operation failed. Please try again.', true);
            console.error('Error saving post:', error);
        }
    }

    async handlePostAction(e) {
        const target = e.target.closest('button');
        if (!target) return;
        
        const postId = parseInt(target.dataset.id);
        
        if (target.classList.contains('edit-post')) {
            const post = await this.api.getPostById(postId);
            if (post) {
                this.ui.fillForm(post);
                document.getElementById('title').focus();
                this.ui.showFormStatus('Editing post #' + postId);
            }
        } else if (target.classList.contains('delete-post')) {
            if (confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
                try {
                    await this.api.deletePost(postId);
                    await this.loadPosts();
                    this.ui.showFormStatus('✓ Post deleted successfully!');
                } catch (error) {
                    this.ui.showFormStatus('✗ Failed to delete post.', true);
                    console.error('Error deleting post:', error);
                }
            }
        }
    }

    applyFilter() {
        const filteredPosts = this.api.searchPosts(this.currentFilter);
        this.ui.renderPosts(filteredPosts);
    }

    async checkStatus() {
        const isOnline = await this.api.checkStatus();
        this.ui.updateApiStatus(isOnline);
    }

    handleExport() {
        const format = this.ui.showExportMenu();
        
        // Handle format selection through event delegation
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('export-option')) {
                const format = e.target.dataset.format;
                this.performExport(format);
            }
        });
    }

    performExport(format) {
        let content, filename, mimeType;
        
        if (format === 'json') {
            content = this.api.exportToJSON();
            filename = `posts_${new Date().toISOString().split('T')[0]}.json`;
            mimeType = 'application/json';
        } else {
            content = this.api.exportToCSV();
            filename = `posts_${new Date().toISOString().split('T')[0]}.csv`;
            mimeType = 'text/csv';
        }
        
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.ui.showFormStatus(`Exported ${this.api.posts.length} posts as ${format.toUpperCase()}`);
    }

    async handleImport(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        
        reader.onload = async (event) => {
            try {
                const result = this.api.importFromJSON(event.target.result);
                this.ui.showImportResult(result);
                
                if (result.success) {
                    await this.loadPosts();
                }
            } catch (error) {
                this.ui.showFormStatus('Import failed: Invalid file format', true);
            }
            
            // Reset file input
            e.target.value = '';
        };
        
        reader.readAsText(file);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});