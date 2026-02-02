class UIManager {
    constructor() {
        this.chart = null;
        this.currentSection = 'dashboard';
        this.currentPostId = null;
        this.currentPage = 1;
        this.filters = {
            search: '',
            category: 'all',
            status: 'all',
            sort: 'newest',
            limit: 12
        };
        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        // Navigation
        this.sidebar = document.querySelector('.sidebar');
        this.menuToggle = document.getElementById('menuToggle');
        this.navItems = document.querySelectorAll('.nav-item');
        this.contentSections = document.querySelectorAll('.content-section');
        
        // Dashboard elements
        this.postsCount = document.getElementById('postsCount');
        this.totalPosts = document.getElementById('totalPosts');
        this.lastUpdated = document.getElementById('lastUpdated');
        this.apiStatusBadge = document.getElementById('apiStatusBadge');
        this.statTotalPosts = document.getElementById('statTotalPosts');
        this.statApiStatus = document.getElementById('statApiStatus');
        this.statApiDetail = document.getElementById('statApiDetail');
        this.statLastActivity = document.getElementById('statLastActivity');
        this.activityList = document.getElementById('activityList');
        this.dataChart = document.getElementById('dataChart');
        this.refreshChart = document.getElementById('refreshChart');
        this.quickStats = document.getElementById('quickStats');
        this.actionBtns = document.querySelectorAll('.action-btn');
        
        // Posts section elements
        this.postsContainer = document.getElementById('postsContainer');
        this.postsLoading = document.getElementById('postsLoading');
        this.postsError = document.getElementById('postsError');
        this.retryLoad = document.getElementById('retryLoad');
        this.filterSort = document.getElementById('filterSort');
        this.filterStatus = document.getElementById('filterStatus');
        this.globalSearch = document.getElementById('globalSearch');
        this.clearSearch = document.getElementById('clearSearch');
        this.viewBtns = document.querySelectorAll('.view-btn');
        this.sectionActions = document.querySelectorAll('.section-actions');
        this.pagination = document.getElementById('pagination');
        this.prevPage = document.getElementById('prevPage');
        this.nextPage = document.getElementById('nextPage');
        this.pageNumbers = document.getElementById('pageNumbers');
        this.showingCount = document.getElementById('showingCount');
        this.totalCount = document.getElementById('totalCount');
        this.exportPostsBtn = document.getElementById('exportPostsBtn');
        this.newPostBtn = document.getElementById('newPostBtn');
        
        // Form elements
        this.postForm = document.getElementById('postForm');
        this.postId = document.getElementById('postId');
        this.postTitle = document.getElementById('postTitle');
        this.postContent = document.getElementById('postContent');
        this.postCategory = document.getElementById('postCategory');
        this.postStatus = document.getElementById('postStatus');
        this.postTags = document.getElementById('postTags');
        this.titleCharCount = document.getElementById('titleCharCount');
        this.contentCharCount = document.getElementById('contentCharCount');
        this.titleError = document.getElementById('titleError');
        this.contentError = document.getElementById('contentError');
        this.formStatus = document.getElementById('formStatus');
        this.formMetaInfo = document.getElementById('formMetaInfo');
        this.submitBtnText = document.getElementById('submitBtnText');
        this.formTitle = document.getElementById('formTitle');
        this.submitForm = document.getElementById('submitForm');
        this.cancelForm = document.getElementById('cancelForm');
        this.clearForm = document.getElementById('clearForm');
        this.editorBtns = document.querySelectorAll('.editor-btn');
        
        // Export/Import elements
        this.exportBtns = document.querySelectorAll('.export-btn');
        this.exportPreview = document.getElementById('exportPreview');
        this.copyPreview = document.getElementById('copyPreview');
        this.refreshExport = document.getElementById('refreshExport');
        this.importModal = document.getElementById('importModal');
        this.importZone = document.getElementById('importZone');
        this.importFile = document.getElementById('importFile');
        this.browseFiles = document.getElementById('browseFiles');
        this.filePreviewContent = document.getElementById('filePreviewContent');
        this.confirmImport = document.getElementById('confirmImport');
        this.cancelImport = document.getElementById('cancelImport');
        this.closeImportModal = document.getElementById('closeImportModal');
        
        // Modals & overlays
        this.confirmModal = document.getElementById('confirmModal');
        this.confirmTitle = document.getElementById('confirmTitle');
        this.confirmMessage = document.getElementById('confirmMessage');
        this.cancelConfirm = document.getElementById('cancelConfirm');
        this.confirmAction = document.getElementById('confirmAction');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.loadingMessage = document.getElementById('loadingMessage');
        this.loadingSubtext = document.getElementById('loadingSubtext');
        
        // Header elements
        this.refreshBtn = document.getElementById('refreshBtn');
        this.notificationsBtn = document.getElementById('notificationsBtn');
        
        // Toast container
        this.toastContainer = document.getElementById('toastContainer');
        
        // System status
        this.systemStatusIcon = document.getElementById('systemStatusIcon');
        this.systemStatusText = document.getElementById('systemStatusText');
    }

    bindEvents() {
        // Navigation
        this.menuToggle.addEventListener('click', () => this.toggleSidebar());
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                this.showSection(section);
                this.setActiveNav(item);
            });
        });
        
        // Action buttons
        this.actionBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                this.handleAction(action);
            });
        });
        
        // Posts section
        this.filterSort.addEventListener('change', () => this.handleFilterChange());
        this.filterStatus.addEventListener('change', () => this.handleFilterChange());
        this.globalSearch.addEventListener('input', () => this.handleSearch());
        this.clearSearch.addEventListener('click', () => this.clearSearchInput());
        this.viewBtns.forEach(btn => {
            btn.addEventListener('click', () => this.changeView(btn.dataset.view));
        });
        this.retryLoad.addEventListener('click', () => this.retryLoadingPosts());
        this.exportPostsBtn.addEventListener('click', () => this.handleExport());
        this.newPostBtn.addEventListener('click', () => this.showCreateForm());
        
        // Pagination
        this.prevPage.addEventListener('click', () => this.changePage('prev'));
        this.nextPage.addEventListener('click', () => this.changePage('next'));
        
        // Form
        this.postForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        this.cancelForm.addEventListener('click', () => this.cancelEdit());
        this.clearForm.addEventListener('click', () => this.clearForm());
        this.postTitle.addEventListener('input', () => this.updateCharCount(this.postTitle, this.titleCharCount, 120));
        this.postContent.addEventListener('input', () => this.updateCharCount(this.postContent, this.contentCharCount, 2000));
        
        // Editor buttons
        this.editorBtns.forEach(btn => {
            btn.addEventListener('click', () => this.handleEditorCommand(btn.dataset.command));
        });
        
        // Export/Import
        this.exportBtns.forEach(btn => {
            btn.addEventListener('click', () => this.handleExportClick(btn.dataset.format));
        });
        this.copyPreview.addEventListener('click', () => this.copyExportPreview());
        this.refreshExport.addEventListener('click', () => this.refreshExportData());
        this.browseFiles.addEventListener('click', () => this.importFile.click());
        this.importFile.addEventListener('change', (e) => this.handleFileSelect(e));
        this.confirmImport.addEventListener('click', () => this.confirmImportData());
        this.cancelImport.addEventListener('click', () => this.closeModal(this.importModal));
        this.closeImportModal.addEventListener('click', () => this.closeModal(this.importModal));
        
        // Import zone drag & drop
        this.importZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.importZone.classList.add('dragover');
        });
        
        this.importZone.addEventListener('dragleave', () => {
            this.importZone.classList.remove('dragover');
        });
        
        this.importZone.addEventListener('drop', (e) => {
            e.preventDefault();
            this.importZone.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (file && file.type === 'application/json') {
                this.previewFile(file);
            }
        });
        
        // Header actions
        this.refreshBtn.addEventListener('click', () => this.refreshData());
        this.notificationsBtn.addEventListener('click', () => this.showNotifications());
        
        // Quick stats
        this.quickStats.addEventListener('click', () => this.showQuickStats());
        this.refreshChart.addEventListener('click', () => this.updateChart());
    }

    // Navigation Methods
    toggleSidebar() {
        this.sidebar.classList.toggle('active');
    }

    showSection(sectionId) {
        // Hide all sections
        this.contentSections.forEach(section => {
            section.classList.remove('active');
        });
        
        // Show selected section
        const section = document.getElementById(`${sectionId}Section`);
        if (section) {
            section.classList.add('active');
            this.currentSection = sectionId;
            
            // Update breadcrumb
            this.updateBreadcrumb(sectionId);
            
            // Load section data
            this.loadSectionData(sectionId);
        }
    }

    setActiveNav(activeItem) {
        this.navItems.forEach(item => {
            item.classList.remove('active');
        });
        activeItem.classList.add('active');
    }

    updateBreadcrumb(sectionId) {
        const breadcrumb = document.querySelector('.breadcrumb');
        let lastPart = '';
        
        switch(sectionId) {
            case 'dashboard':
                lastPart = 'Dashboard';
                break;
            case 'posts':
                lastPart = 'Posts Management';
                break;
            case 'create':
                lastPart = 'Create Post';
                break;
            case 'export':
                lastPart = 'Export Data';
                break;
            case 'import':
                lastPart = 'Import Data';
                break;
            case 'settings':
                lastPart = 'Settings';
                break;
        }
        
        breadcrumb.innerHTML = `
            <span>Dashboard</span>
            <i class="fas fa-chevron-right"></i>
            <span>${lastPart}</span>
        `;
    }

    async loadSectionData(sectionId) {
        switch(sectionId) {
            case 'dashboard':
                await this.loadDashboardData();
                break;
            case 'posts':
                await this.loadPosts();
                break;
            case 'create':
                this.prepareForm();
                break;
            case 'export':
                await this.loadExportData();
                break;
        }
    }

    // Dashboard Methods
    async loadDashboardData() {
        try {
            const stats = app.api.getStats();
            const activities = app.api.getActivities(5);
            
            // Update stats
            this.updateDashboardStats(stats);
            
            // Update activity list
            this.updateActivityList(activities);
            
            // Update chart
            this.updateChart();
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    updateDashboardStats(stats) {
        this.statTotalPosts.textContent = stats.totalPosts;
        this.postsCount.textContent = stats.totalPosts;
        this.totalPosts.textContent = stats.totalPosts;
        
        if (stats.apiStatus === 'online') {
            this.statApiStatus.textContent = 'Online';
            this.statApiDetail.textContent = 'Live connection';
            this.apiStatusBadge.textContent = 'Online';
            this.apiStatusBadge.style.color = 'var(--success-color)';
            this.systemStatusIcon.className = 'fas fa-circle status-indicator online';
            this.systemStatusText.textContent = 'System Operational';
        } else {
            this.statApiStatus.textContent = 'Offline';
            this.statApiDetail.textContent = 'Local mode';
            this.apiStatusBadge.textContent = 'Offline';
            this.apiStatusBadge.style.color = 'var(--warning-color)';
            this.systemStatusIcon.className = 'fas fa-circle status-indicator offline';
            this.systemStatusText.textContent = 'Offline Mode';
        }
        
        this.statLastActivity.textContent = stats.lastActivity;
        this.lastUpdated.textContent = stats.lastActivity;
    }

    updateActivityList(activities) {
        this.activityList.innerHTML = '';
        
        activities.forEach(activity => {
            const iconClass = activity.type === 'success' ? 'fa-check-circle' :
                            activity.type === 'warning' ? 'fa-exclamation-circle' :
                            activity.type === 'danger' ? 'fa-times-circle' : 'fa-info-circle';
            
            const activityElement = document.createElement('div');
            activityElement.className = 'activity-item';
            activityElement.innerHTML = `
                <i class="fas ${iconClass} activity-icon ${activity.type}"></i>
                <div class="activity-content">
                    <p>${activity.message}</p>
                    <span class="activity-time">${this.formatTime(activity.timestamp)}</span>
                </div>
            `;
            this.activityList.appendChild(activityElement);
        });
    }

    updateChart() {
        if (!this.dataChart) return;
        
        const stats = app.api.getStats();
        const ctx = this.dataChart.getContext('2d');
        
        if (this.chart) {
            this.chart.destroy();
        }
        
        const categories = Object.keys(stats.postsByCategory);
        const values = Object.values(stats.postsByCategory);
        
        this.chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: categories,
                datasets: [{
                    data: values,
                    backgroundColor: [
                        'rgba(67, 97, 238, 0.8)',
                        'rgba(114, 9, 183, 0.8)',
                        'rgba(76, 201, 240, 0.8)',
                        'rgba(248, 150, 30, 0.8)',
                        'rgba(239, 68, 68, 0.8)'
                    ],
                    borderColor: [
                        'rgba(67, 97, 238, 1)',
                        'rgba(114, 9, 183, 1)',
                        'rgba(76, 201, 240, 1)',
                        'rgba(248, 150, 30, 1)',
                        'rgba(239, 68, 68, 1)'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            font: {
                                size: 11
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.raw} posts`;
                            }
                        }
                    }
                },
                cutout: '70%'
            }
        });
    }

    // Posts Methods
    async loadPosts() {
        try {
            this.showLoading(this.postsLoading);
            this.hideError(this.postsError);
            
            const result = await app.api.getPosts({
                ...this.filters,
                page: this.currentPage
            });
            
            this.renderPosts(result.posts);
            this.updatePagination(result.pagination);
            
            this.hideLoading(this.postsLoading);
            
        } catch (error) {
            console.error('Error loading posts:', error);
            this.showError(this.postsError, 'Failed to load posts. Please try again.');
            this.hideLoading(this.postsLoading);
        }
    }

    renderPosts(posts) {
        this.postsContainer.innerHTML = '';
        
        if (posts.length === 0) {
            this.postsContainer.innerHTML = `
                <div class="no-posts" style="grid-column: 1 / -1; text-align: center; padding: 60px 24px;">
                    <i class="fas fa-inbox" style="font-size: 3rem; color: var(--gray-light); margin-bottom: 20px;"></i>
                    <h3 style="color: var(--dark-color); margin-bottom: 12px;">No posts found</h3>
                    <p style="color: var(--gray-color); margin-bottom: 24px;">
                        ${this.filters.search ? 'Try a different search term' : 'Create your first post to get started'}
                    </p>
                    <button class="btn btn-primary" id="createFirstPost">
                        <i class="fas fa-plus-circle"></i>
                        Create Your First Post
                    </button>
                </div>
            `;
            
            document.getElementById('createFirstPost')?.addEventListener('click', () => {
                this.showSection('create');
            });
            
            return;
        }
        
        posts.forEach(post => {
            const postElement = this.createPostElement(post);
            this.postsContainer.appendChild(postElement);
        });
        
        // Add event listeners to post action buttons
        this.addPostEventListeners();
    }

    createPostElement(post) {
        const div = document.createElement('div');
        div.className = 'post-card';
        div.dataset.id = post.id;
        
        const statusClass = `status-${post.status}`;
        const formattedDate = this.formatDate(post.updatedAt);
        
        div.innerHTML = `
            <div class="post-card-header">
                <span class="post-id">#${post.id}</span>
                <span class="post-status ${statusClass}">${post.status}</span>
            </div>
            <div class="post-card-body">
                <h3 class="post-title">${this.escapeHtml(post.title)}</h3>
                <p class="post-content">${this.escapeHtml(post.content)}</p>
                <div class="post-meta">
                    <span class="meta-item">
                        <i class="fas fa-tag"></i>
                        ${post.category}
                    </span>
                    <span class="meta-item">
                        <i class="fas fa-calendar"></i>
                        ${formattedDate}
                    </span>
                </div>
            </div>
            <div class="post-card-footer">
                <div class="post-tags">
                    ${post.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                </div>
                <div class="post-actions">
                    <button class="btn btn-icon edit-post" data-id="${post.id}" title="Edit Post">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-icon delete-post" data-id="${post.id}" title="Delete Post">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        
        return div;
    }

    addPostEventListeners() {
        document.querySelectorAll('.edit-post').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const postId = btn.dataset.id;
                this.editPost(postId);
            });
        });
        
        document.querySelectorAll('.delete-post').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const postId = btn.dataset.id;
                this.confirmDelete(postId);
            });
        });
        
        document.querySelectorAll('.post-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.post-actions')) {
                    const postId = card.dataset.id;
                    this.viewPost(postId);
                }
            });
        });
    }

    async editPost(postId) {
        try {
            this.showLoadingOverlay('Loading post...');
            const post = await app.api.getPostById(postId);
            this.hideLoadingOverlay();
            
            this.currentPostId = postId;
            this.fillForm(post);
            this.showSection('create');
            
        } catch (error) {
            this.hideLoadingOverlay();
            this.showToast('Error', 'Failed to load post for editing', 'error');
        }
    }

    async viewPost(postId) {
        try {
            this.showLoadingOverlay('Loading post...');
            const post = await app.api.getPostById(postId);
            this.hideLoadingOverlay();
            
            // Show post in a modal or detailed view
            this.showPostDetail(post);
            
        } catch (error) {
            this.hideLoadingOverlay();
            this.showToast('Error', 'Failed to load post', 'error');
        }
    }

    showPostDetail(post) {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3><i class="fas fa-eye"></i> Post Details</h3>
                    <button class="modal-close close-detail">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="post-detail">
                        <div class="detail-header">
                            <span class="post-id">#${post.id}</span>
                            <span class="post-status status-${post.status}">${post.status}</span>
                            <span class="post-category">${post.category}</span>
                        </div>
                        <h2 class="detail-title">${this.escapeHtml(post.title)}</h2>
                        <div class="detail-content">
                            ${this.escapeHtml(post.content).replace(/\n/g, '<br>')}
                        </div>
                        <div class="detail-meta">
                            <div class="meta-item">
                                <i class="fas fa-calendar-plus"></i>
                                <strong>Created:</strong> ${this.formatDate(post.createdAt, true)}
                            </div>
                            <div class="meta-item">
                                <i class="fas fa-calendar-check"></i>
                                <strong>Updated:</strong> ${this.formatDate(post.updatedAt, true)}
                            </div>
                        </div>
                        <div class="detail-tags">
                            ${post.tags.map(tag => `<span class="tag">${this.escapeHtml(tag)}</span>`).join('')}
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary close-detail">
                        Close
                    </button>
                    <button class="btn btn-primary edit-from-detail" data-id="${post.id}">
                        <i class="fas fa-edit"></i>
                        Edit Post
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add event listeners
        modal.querySelectorAll('.close-detail').forEach(btn => {
            btn.addEventListener('click', () => modal.remove());
        });
        
        modal.querySelector('.edit-from-detail').addEventListener('click', () => {
            modal.remove();
            this.editPost(post.id);
        });
    }

    updatePagination(pagination) {
        this.showingCount.textContent = Math.min(pagination.page * pagination.limit, pagination.total);
        this.totalCount.textContent = pagination.total;
        
        // Update pagination buttons
        this.prevPage.disabled = !pagination.hasPrev;
        this.nextPage.disabled = !pagination.hasNext;
        
        // Update page numbers
        this.pageNumbers.innerHTML = '';
        
        const totalPages = pagination.totalPages;
        const currentPage = pagination.page;
        const maxVisible = 5;
        
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);
        
        if (endPage - startPage + 1 < maxVisible) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }
        
        // First page
        if (startPage > 1) {
            const firstPage = document.createElement('span');
            firstPage.className = 'page-number';
            firstPage.textContent = '1';
            firstPage.addEventListener('click', () => this.goToPage(1));
            this.pageNumbers.appendChild(firstPage);
            
            if (startPage > 2) {
                const ellipsis = document.createElement('span');
                ellipsis.className = 'page-number';
                ellipsis.textContent = '...';
                ellipsis.style.pointerEvents = 'none';
                this.pageNumbers.appendChild(ellipsis);
            }
        }
        
        // Page numbers
        for (let i = startPage; i <= endPage; i++) {
            const pageNumber = document.createElement('span');
            pageNumber.className = `page-number ${i === currentPage ? 'active' : ''}`;
            pageNumber.textContent = i;
            pageNumber.addEventListener('click', () => this.goToPage(i));
            this.pageNumbers.appendChild(pageNumber);
        }
        
        // Last page
        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                const ellipsis = document.createElement('span');
                ellipsis.className = 'page-number';
                ellipsis.textContent = '...';
                ellipsis.style.pointerEvents = 'none';
                this.pageNumbers.appendChild(ellipsis);
            }
            
            const lastPage = document.createElement('span');
            lastPage.className = 'page-number';
            lastPage.textContent = totalPages;
            lastPage.addEventListener('click', () => this.goToPage(totalPages));
            this.pageNumbers.appendChild(lastPage);
        }
    }

    goToPage(page) {
        this.currentPage = page;
        this.loadPosts();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    changePage(direction) {
        if (direction === 'prev') {
            this.currentPage--;
        } else {
            this.currentPage++;
        }
        this.loadPosts();
    }

    handleFilterChange() {
        this.filters.sort = this.filterSort.value;
        this.filters.status = this.filterStatus.value;
        this.currentPage = 1;
        this.loadPosts();
    }

    handleSearch() {
        const searchTerm = this.globalSearch.value.trim();
        this.filters.search = searchTerm;
        this.currentPage = 1;
        
        if (searchTerm) {
            this.clearSearch.style.display = 'block';
        } else {
            this.clearSearch.style.display = 'none';
        }
        
        // Debounce the search
        clearTimeout(this.searchTimeout);
        this.searchTimeout = setTimeout(() => {
            this.loadPosts();
        }, 300);
    }

    clearSearchInput() {
        this.globalSearch.value = '';
        this.filters.search = '';
        this.clearSearch.style.display = 'none';
        this.loadPosts();
    }

    changeView(view) {
        this.viewBtns.forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        
        if (view === 'list') {
            this.postsContainer.classList.add('list-view');
        } else {
            this.postsContainer.classList.remove('list-view');
        }
    }

    // Form Methods
    prepareForm() {
        if (this.currentPostId) {
            this.formTitle.textContent = 'Edit Post';
            this.submitBtnText.textContent = 'Update Post';
            this.submitForm.className = 'btn btn-warning';
        } else {
            this.formTitle.textContent = 'Create New Post';
            this.submitBtnText.textContent = 'Create Post';
            this.submitForm.className = 'btn btn-primary';
        }
    }

    fillForm(post) {
        this.postId.value = post.id;
        this.postTitle.value = post.title;
        this.postContent.value = post.content;
        this.postCategory.value = post.category;
        this.postStatus.value = post.status;
        this.postTags.value = post.tags.join(', ');
        
        this.updateCharCount(this.postTitle, this.titleCharCount, 120);
        this.updateCharCount(this.postContent, this.contentCharCount, 2000);
        
        this.formMetaInfo.textContent = `Last updated: ${this.formatDate(post.updatedAt, true)}`;
    }

    clearForm() {
        this.currentPostId = null;
        this.postForm.reset();
        this.postId.value = '';
        this.titleError.textContent = '';
        this.contentError.textContent = '';
        this.formStatus.textContent = '';
        this.formMetaInfo.textContent = '';
        
        this.updateCharCount(this.postTitle, this.titleCharCount, 120);
        this.updateCharCount(this.postContent, this.contentCharCount, 2000);
        
        this.prepareForm();
        this.showToast('Form Cleared', 'All form fields have been reset', 'info');
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        
        // Validate form
        if (!this.validateForm()) {
            return;
        }
        
        try {
            this.showLoadingOverlay(this.currentPostId ? 'Updating post...' : 'Creating post...');
            
            const formData = {
                title: this.postTitle.value,
                content: this.postContent.value,
                category: this.postCategory.value,
                status: this.postStatus.value,
                tags: this.postTags.value
            };
            
            let result;
            if (this.currentPostId) {
                result = await app.api.updatePost(this.currentPostId, formData);
                this.showToast('Success', 'Post updated successfully!', 'success');
            } else {
                result = await app.api.createPost(formData);
                this.showToast('Success', 'Post created successfully!', 'success');
            }
            
            this.hideLoadingOverlay();
            this.clearForm();
            
            // If we're in posts section, reload posts
            if (this.currentSection === 'posts') {
                await this.loadPosts();
            }
            
            // Update dashboard stats
            await this.loadDashboardData();
            
            // Switch to posts section
            this.showSection('posts');
            
        } catch (error) {
            this.hideLoadingOverlay();
            this.showToast('Error', 'Failed to save post. Please try again.', 'error');
        }
    }

    validateForm() {
        let isValid = true;
        
        // Clear previous errors
        this.titleError.textContent = '';
        this.contentError.textContent = '';
        
        // Validate title
        if (!this.postTitle.value.trim()) {
            this.titleError.textContent = 'Title is required';
            isValid = false;
        } else if (this.postTitle.value.trim().length < 3) {
            this.titleError.textContent = 'Title must be at least 3 characters';
            isValid = false;
        } else if (this.postTitle.value.trim().length > 120) {
            this.titleError.textContent = 'Title must be less than 120 characters';
            isValid = false;
        }
        
        // Validate content
        if (!this.postContent.value.trim()) {
            this.contentError.textContent = 'Content is required';
            isValid = false;
        } else if (this.postContent.value.trim().length < 10) {
            this.contentError.textContent = 'Content must be at least 10 characters';
            isValid = false;
        } else if (this.postContent.value.trim().length > 2000) {
            this.contentError.textContent = 'Content must be less than 2000 characters';
            isValid = false;
        }
        
        return isValid;
    }

    updateCharCount(element, counterElement, maxLength) {
        const length = element.value.length;
        counterElement.textContent = `${length}/${maxLength}`;
        
        if (length > maxLength * 0.9) {
            counterElement.style.color = 'var(--warning-color)';
        } else if (length > maxLength) {
            counterElement.style.color = 'var(--danger-color)';
        } else {
            counterElement.style.color = 'var(--gray-color)';
        }
    }

    handleEditorCommand(command) {
        const textarea = this.postContent;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = textarea.value.substring(start, end);
        let newText = '';
        
        switch(command) {
            case 'bold':
                newText = `**${selectedText}**`;
                break;
            case 'italic':
                newText = `*${selectedText}*`;
                break;
            case 'link':
                newText = `[${selectedText}](url)`;
                break;
            case 'list':
                newText = `- ${selectedText}`;
                break;
        }
        
        textarea.value = textarea.value.substring(0, start) + newText + textarea.value.substring(end);
        textarea.focus();
        textarea.setSelectionRange(start + newText.length, start + newText.length);
        
        // Trigger input event to update character count
        textarea.dispatchEvent(new Event('input'));
    }

    cancelEdit() {
        if (this.currentPostId) {
            this.currentPostId = null;
            this.showSection('posts');
        } else {
            this.clearForm();
            this.showSection('dashboard');
        }
    }

    // Export/Import Methods
    async loadExportData() {
        try {
            const jsonData = await app.api.exportData('json');
            this.exportPreview.textContent = jsonData;
        } catch (error) {
            console.error('Error loading export data:', error);
        }
    }

    async handleExportClick(format) {
        try {
            this.showLoadingOverlay(`Exporting as ${format.toUpperCase()}...`);
            
            const data = await app.api.exportData(format);
            const blob = new Blob([data], {
                type: format === 'json' ? 'application/json' : 'text/csv'
            });
            
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `posts_${new Date().toISOString().split('T')[0]}.${format}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.hideLoadingOverlay();
            this.showToast('Success', `Exported ${app.api.posts.length} posts as ${format.toUpperCase()}`, 'success');
            
        } catch (error) {
            this.hideLoadingOverlay();
            this.showToast('Error', 'Failed to export data', 'error');
        }
    }

    copyExportPreview() {
        const text = this.exportPreview.textContent;
        navigator.clipboard.writeText(text)
            .then(() => {
                this.showToast('Copied', 'Export preview copied to clipboard', 'success');
            })
            .catch(() => {
                this.showToast('Error', 'Failed to copy to clipboard', 'error');
            });
    }

    async refreshExportData() {
        await this.loadExportData();
        this.showToast('Refreshed', 'Export data updated', 'info');
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file && file.type === 'application/json') {
            this.previewFile(file);
        } else {
            this.showToast('Error', 'Please select a valid JSON file', 'error');
        }
    }

    previewFile(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const jsonData = JSON.parse(e.target.result);
                this.filePreviewContent.textContent = JSON.stringify(jsonData, null, 2);
                this.confirmImport.disabled = false;
                this.currentImportFile = file;
            } catch (error) {
                this.filePreviewContent.textContent = 'Invalid JSON file';
                this.confirmImport.disabled = true;
                this.showToast('Error', 'Invalid JSON format', 'error');
            }
        };
        
        reader.readAsText(file);
    }

    async confirmImportData() {
        if (!this.currentImportFile) return;
        
        try {
            this.showLoadingOverlay('Importing posts...');
            
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const result = await app.api.importData(e.target.result);
                    
                    if (result.success) {
                        this.showToast('Success', `Imported ${result.imported} posts`, 'success');
                        this.closeModal(this.importModal);
                        
                        // Refresh data
                        await this.loadPosts();
                        await this.loadDashboardData();
                        
                        // Clear file input
                        this.importFile.value = '';
                        this.filePreviewContent.textContent = 'No file selected';
                        this.confirmImport.disabled = true;
                        this.currentImportFile = null;
                        
                    } else {
                        throw new Error(result.error);
                    }
                    
                } catch (error) {
                    this.showToast('Error', `Import failed: ${error.message}`, 'error');
                } finally {
                    this.hideLoadingOverlay();
                }
            };
            
            reader.readAsText(this.currentImportFile);
            
        } catch (error) {
            this.hideLoadingOverlay();
            this.showToast('Error', 'Failed to import data', 'error');
        }
    }

    // Delete Confirmation
    confirmDelete(postId) {
        this.currentPostId = postId;
        
        this.confirmTitle.textContent = 'Delete Post';
        this.confirmMessage.textContent = 'Are you sure you want to delete this post? This action cannot be undone.';
        this.confirmAction.textContent = 'Delete';
        this.confirmAction.className = 'btn btn-danger';
        
        this.showModal(this.confirmModal);
        
        // Set up confirmation handler
        this.confirmAction.onclick = async () => {
            await this.deletePost(postId);
            this.closeModal(this.confirmModal);
        };
    }

    async deletePost(postId) {
        try {
            this.showLoadingOverlay('Deleting post...');
            
            await app.api.deletePost(postId);
            
            // Remove post from UI
            const postElement = document.querySelector(`.post-card[data-id="${postId}"]`);
            if (postElement) {
                postElement.classList.add('deleting');
                setTimeout(() => {
                    postElement.remove();
                }, 300);
            }
            
            this.hideLoadingOverlay();
            this.showToast('Success', 'Post deleted successfully', 'success');
            
            // Reload posts if we're on posts page
            if (this.currentSection === 'posts') {
                await this.loadPosts();
            }
            
            // Update dashboard stats
            await this.loadDashboardData();
            
        } catch (error) {
            this.hideLoadingOverlay();
            this.showToast('Error', 'Failed to delete post', 'error');
        }
    }

    // Modal Methods
    showModal(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeModal(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        
        // Reset modal state
        this.currentPostId = null;
        this.currentImportFile = null;
        this.confirmAction.onclick = null;
    }

    // Loading & Error States
    showLoading(element) {
        if (element) {
            element.style.display = 'block';
        }
    }

    hideLoading(element) {
        if (element) {
            element.style.display = 'none';
        }
    }

    showError(element, message) {
        if (element) {
            element.querySelector('p').textContent = message;
            element.style.display = 'block';
        }
    }

    hideError(element) {
        if (element) {
            element.style.display = 'none';
        }
    }

    showLoadingOverlay(message = 'Processing...', subtext = 'Please wait a moment') {
        this.loadingMessage.textContent = message;
        this.loadingSubtext.textContent = subtext;
        this.loadingOverlay.classList.add('active');
    }

    hideLoadingOverlay() {
        this.loadingOverlay.classList.remove('active');
    }

    retryLoadingPosts() {
        this.hideError(this.postsError);
        this.loadPosts();
    }

    // Toast Notifications
    showToast(title, message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = 'toast';
        
        const iconClass = type === 'success' ? 'fa-check-circle' :
                         type === 'error' ? 'fa-times-circle' : 'fa-info-circle';
        
        toast.innerHTML = `
            <div class="toast-icon ${type}">
                <i class="fas ${iconClass}"></i>
            </div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        this.toastContainer.appendChild(toast);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 3000);
        
        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.remove();
        });
    }

    // Utility Methods
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString, includeTime = false) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) {
            return 'Just now';
        } else if (diffMins < 60) {
            return `${diffMins}m ago`;
        } else if (diffHours < 24) {
            return `${diffHours}h ago`;
        } else if (diffDays < 7) {
            return `${diffDays}d ago`;
        } else {
            return date.toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                ...(includeTime && { hour: '2-digit', minute: '2-digit' })
            });
        }
    }

    formatTime(dateString) {
        return this.formatDate(dateString);
    }

    // Action Handlers
    handleAction(action) {
        switch(action) {
            case 'create':
                this.showCreateForm();
                break;
            case 'export':
                this.showSection('export');
                break;
            case 'refresh':
                this.refreshData();
                break;
            case 'import':
                this.showImportModal();
                break;
        }
    }

    showCreateForm() {
        this.currentPostId = null;
        this.clearForm();
        this.showSection('create');
    }

    showImportModal() {
        this.showModal(this.importModal);
    }

    async refreshData() {
        this.showLoadingOverlay('Refreshing data...');
        
        try {
            await app.api.checkApiStatus();
            await app.api.initialize();
            await this.loadDashboardData();
            
            if (this.currentSection === 'posts') {
                await this.loadPosts();
            }
            
            this.showToast('Success', 'Data refreshed successfully', 'success');
            
        } catch (error) {
            this.showToast('Error', 'Failed to refresh data', 'error');
        } finally {
            this.hideLoadingOverlay();
        }
    }

    showNotifications() {
        // Implement notifications functionality
        this.showToast('Notifications', 'No new notifications', 'info');
    }

    showQuickStats() {
        const stats = app.api.getStats();
        
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3><i class="fas fa-chart-bar"></i> Quick Statistics</h3>
                    <button class="modal-close close-stats">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="stats-grid" style="grid-template-columns: 1fr;">
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-file-alt"></i>
                            </div>
                            <div class="stat-content">
                                <h3>Total Posts</h3>
                                <p class="stat-number">${stats.totalPosts}</p>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-bolt"></i>
                            </div>
                            <div class="stat-content">
                                <h3>API Status</h3>
                                <p class="stat-number">${stats.apiStatus}</p>
                            </div>
                        </div>
                        ${Object.entries(stats.postsByCategory).map(([category, count]) => `
                            <div class="stat-card">
                                <div class="stat-icon">
                                    <i class="fas fa-tag"></i>
                                </div>
                                <div class="stat-content">
                                    <h3>${category}</h3>
                                    <p class="stat-number">${count}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary close-stats">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        modal.querySelectorAll('.close-stats').forEach(btn => {
            btn.addEventListener('click', () => modal.remove());
        });
    }
}