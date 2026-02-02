class ApiService {
    constructor() {
        this.baseURL = 'https://jsonplaceholder.typicode.com';
        this.posts = [];
        this.nextId = 101;
        this.isOnline = true;
        this.activities = [];
        this.stats = {
            totalPosts: 0,
            apiStatus: 'checking',
            lastActivity: 'Never',
            postsByCategory: {},
            postsByStatus: {}
        };
    }

    async initialize() {
        try {
            // Check API status
            const response = await fetch(`${this.baseURL}/posts/1`, {
                method: 'HEAD',
                timeout: 5000
            });
            this.isOnline = response.ok;
            
            if (this.isOnline) {
                await this.fetchFromAPI();
            } else {
                await this.loadFromLocalStorage();
            }
            
            this.updateStats();
            this.saveToLocalStorage();
            
            return {
                success: true,
                isOnline: this.isOnline,
                totalPosts: this.posts.length
            };
        } catch (error) {
            console.error('Initialization error:', error);
            this.isOnline = false;
            await this.loadFromLocalStorage();
            this.updateStats();
            return {
                success: false,
                isOnline: false,
                totalPosts: this.posts.length
            };
        }
    }

    async fetchFromAPI() {
        try {
            const response = await fetch(`${this.baseURL}/posts`);
            if (!response.ok) throw new Error('API request failed');
            
            const apiPosts = await response.json();
            
            // Transform API posts to our format
            this.posts = apiPosts.slice(0, 20).map((post, index) => ({
                id: post.id,
                title: post.title,
                content: post.body,
                category: this.getRandomCategory(),
                status: index < 15 ? 'published' : 'draft',
                tags: this.generateTags(),
                createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date().toISOString(),
                userId: post.userId
            }));
            
            this.nextId = Math.max(...this.posts.map(p => p.id)) + 1;
            
            // Add activity log
            this.addActivity('Fetched posts from API', 'success');
            
        } catch (error) {
            console.error('Error fetching from API:', error);
            throw error;
        }
    }

    async loadFromLocalStorage() {
        const savedData = localStorage.getItem('postsphere_data');
        
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                this.posts = data.posts || [];
                this.activities = data.activities || [];
                this.nextId = data.nextId || this.posts.length + 101;
                
                // Add activity log
                this.addActivity('Loaded from local storage', 'info');
                
            } catch (error) {
                console.error('Error loading from localStorage:', error);
                await this.createSampleData();
            }
        } else {
            await this.createSampleData();
        }
    }

    async createSampleData() {
        // Create initial sample data
        this.posts = [
            {
                id: 1,
                title: "Welcome to PostSphere",
                content: "This is your first post. Use the dashboard to create, edit, and manage all your posts efficiently.",
                category: "welcome",
                status: "published",
                tags: ["welcome", "getting-started"],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                userId: 1
            },
            {
                id: 2,
                title: "How to Create Amazing Posts",
                content: "Learn how to create engaging posts with our powerful editor and management tools.",
                category: "tutorial",
                status: "published",
                tags: ["tutorial", "guide"],
                createdAt: new Date(Date.now() - 86400000).toISOString(),
                updatedAt: new Date().toISOString(),
                userId: 1
            }
        ];
        
        this.nextId = 3;
        this.activities = [
            {
                id: 1,
                type: 'success',
                message: 'PostSphere initialized successfully',
                timestamp: new Date().toISOString()
            }
        ];
        
        this.addActivity('Created sample data', 'info');
    }

    saveToLocalStorage() {
        const data = {
            posts: this.posts,
            activities: this.activities,
            nextId: this.nextId,
            lastSync: new Date().toISOString()
        };
        
        localStorage.setItem('postsphere_data', JSON.stringify(data));
    }

    addActivity(message, type = 'info') {
        const activity = {
            id: Date.now(),
            type: type,
            message: message,
            timestamp: new Date().toISOString()
        };
        
        this.activities.unshift(activity);
        
        // Keep only last 50 activities
        if (this.activities.length > 50) {
            this.activities = this.activities.slice(0, 50);
        }
        
        this.saveToLocalStorage();
        return activity;
    }

    updateStats() {
        this.stats.totalPosts = this.posts.length;
        this.stats.apiStatus = this.isOnline ? 'online' : 'offline';
        this.stats.lastActivity = this.activities.length > 0 
            ? new Date(this.activities[0].timestamp).toLocaleTimeString() 
            : 'Never';
        
        // Calculate posts by category
        this.stats.postsByCategory = {};
        this.posts.forEach(post => {
            this.stats.postsByCategory[post.category] = (this.stats.postsByCategory[post.category] || 0) + 1;
        });
        
        // Calculate posts by status
        this.stats.postsByStatus = {};
        this.posts.forEach(post => {
            this.stats.postsByStatus[post.status] = (this.stats.postsByStatus[post.status] || 0) + 1;
        });
    }

    getRandomCategory() {
        const categories = ['technology', 'business', 'lifestyle', 'education', 'other'];
        return categories[Math.floor(Math.random() * categories.length)];
    }

    generateTags() {
        const allTags = ['api', 'javascript', 'web-development', 'react', 'nodejs', 'frontend', 'backend', 'tutorial', 'guide', 'tips'];
        const numTags = Math.floor(Math.random() * 3) + 1;
        const tags = [];
        
        for (let i = 0; i < numTags; i++) {
            const randomTag = allTags[Math.floor(Math.random() * allTags.length)];
            if (!tags.includes(randomTag)) {
                tags.push(randomTag);
            }
        }
        
        return tags;
    }

    // CRUD Operations
    async getPosts(filters = {}) {
        let filteredPosts = [...this.posts];
        
        // Apply filters
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            filteredPosts = filteredPosts.filter(post => 
                post.title.toLowerCase().includes(searchTerm) ||
                post.content.toLowerCase().includes(searchTerm) ||
                post.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }
        
        if (filters.category && filters.category !== 'all') {
            filteredPosts = filteredPosts.filter(post => post.category === filters.category);
        }
        
        if (filters.status && filters.status !== 'all') {
            filteredPosts = filteredPosts.filter(post => post.status === filters.status);
        }
        
        // Apply sorting
        switch (filters.sort) {
            case 'newest':
                filteredPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'oldest':
                filteredPosts.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'title':
                filteredPosts.sort((a, b) => a.title.localeCompare(b.title));
                break;
            case 'updated':
                filteredPosts.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
                break;
        }
        
        // Apply pagination
        const page = filters.page || 1;
        const limit = filters.limit || 12;
        const total = filteredPosts.length;
        const totalPages = Math.ceil(total / limit);
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        
        return {
            posts: filteredPosts.slice(startIndex, endIndex),
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        };
    }

    async getPostById(id) {
        const post = this.posts.find(p => p.id === parseInt(id));
        
        if (!post) {
            throw new Error('Post not found');
        }
        
        return post;
    }

    async createPost(postData) {
        const newPost = {
            id: this.nextId++,
            title: postData.title.trim(),
            content: postData.content.trim(),
            category: postData.category || 'other',
            status: postData.status || 'draft',
            tags: postData.tags ? postData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            userId: 1
        };
        
        this.posts.unshift(newPost);
        this.saveToLocalStorage();
        this.updateStats();
        
        // Try to sync with API if online
        if (this.isOnline) {
            try {
                await fetch(`${this.baseURL}/posts`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        title: newPost.title,
                        body: newPost.content,
                        userId: 1
                    })
                });
            } catch (error) {
                console.log('API sync failed, saved locally');
            }
        }
        
        this.addActivity(`Created post: "${newPost.title}"`, 'success');
        return newPost;
    }

    async updatePost(id, postData) {
        const index = this.posts.findIndex(p => p.id === parseInt(id));
        
        if (index === -1) {
            throw new Error('Post not found');
        }
        
        const updatedPost = {
            ...this.posts[index],
            title: postData.title.trim(),
            content: postData.content.trim(),
            category: postData.category || this.posts[index].category,
            status: postData.status || this.posts[index].status,
            tags: postData.tags ? postData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : this.posts[index].tags,
            updatedAt: new Date().toISOString()
        };
        
        this.posts[index] = updatedPost;
        this.saveToLocalStorage();
        this.updateStats();
        
        // Try to sync with API if online
        if (this.isOnline) {
            try {
                await fetch(`${this.baseURL}/posts/${id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        id: id,
                        title: updatedPost.title,
                        body: updatedPost.content,
                        userId: 1
                    })
                });
            } catch (error) {
                console.log('API sync failed, updated locally');
            }
        }
        
        this.addActivity(`Updated post: "${updatedPost.title}"`, 'warning');
        return updatedPost;
    }

    async deletePost(id) {
        const index = this.posts.findIndex(p => p.id === parseInt(id));
        
        if (index === -1) {
            throw new Error('Post not found');
        }
        
        const deletedPost = this.posts[index];
        this.posts.splice(index, 1);
        this.saveToLocalStorage();
        this.updateStats();
        
        // Try to sync with API if online
        if (this.isOnline) {
            try {
                await fetch(`${this.baseURL}/posts/${id}`, {
                    method: 'DELETE'
                });
            } catch (error) {
                console.log('API sync failed, deleted locally');
            }
        }
        
        this.addActivity(`Deleted post: "${deletedPost.title}"`, 'danger');
        return deletedPost;
    }

    async exportData(format = 'json') {
        const data = {
            exportedAt: new Date().toISOString(),
            totalPosts: this.posts.length,
            posts: this.posts
        };
        
        if (format === 'json') {
            return JSON.stringify(data, null, 2);
        } else if (format === 'csv') {
            return this.convertToCSV(data.posts);
        }
        
        return null;
    }

    convertToCSV(posts) {
        const headers = ['ID', 'Title', 'Content', 'Category', 'Status', 'Tags', 'Created At', 'Updated At'];
        const rows = posts.map(post => [
            post.id,
            `"${post.title.replace(/"/g, '""')}"`,
            `"${post.content.replace(/"/g, '""')}"`,
            post.category,
            post.status,
            `"${post.tags.join(', ')}"`,
            post.createdAt,
            post.updatedAt
        ]);
        
        return [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');
    }

    async importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            if (!data.posts || !Array.isArray(data.posts)) {
                throw new Error('Invalid data format');
            }
            
            const existingIds = new Set(this.posts.map(p => p.id));
            const newPosts = [];
            
            data.posts.forEach(post => {
                if (!existingIds.has(post.id)) {
                    const importedPost = {
                        ...post,
                        id: this.nextId++,
                        createdAt: post.createdAt || new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                    
                    this.posts.unshift(importedPost);
                    newPosts.push(importedPost);
                }
            });
            
            this.saveToLocalStorage();
            this.updateStats();
            
            this.addActivity(`Imported ${newPosts.length} posts`, 'info');
            
            return {
                success: true,
                imported: newPosts.length,
                total: this.posts.length
            };
            
        } catch (error) {
            console.error('Import error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    getActivities(limit = 10) {
        return this.activities.slice(0, limit);
    }

    getStats() {
        return this.stats;
    }

    async checkApiStatus() {
        try {
            const response = await fetch(`${this.baseURL}/posts/1`, {
                method: 'HEAD',
                timeout: 3000
            });
            
            this.isOnline = response.ok;
            this.updateStats();
            
            return this.isOnline;
        } catch (error) {
            this.isOnline = false;
            this.updateStats();
            return false;
        }
    }
}