/**
 * PostFlow Pro - Charts Module
 * Advanced charting and data visualization system
 */

const Charts = {
    // Chart instances
    instances: new Map(),
    
    // Chart configuration
    config: {
        DEFAULT_COLORS: [
            '#4361ee', '#7209b7', '#4cc9f0', '#f8961e', '#f72585',
            '#3a0ca3', '#2a9d8f', '#e9c46a', '#e76f51', '#264653'
        ],
        THEME: {
            light: {
                backgroundColor: 'white',
                borderColor: '#e5e7eb',
                textColor: '#374151',
                gridColor: '#f3f4f6'
            },
            dark: {
                backgroundColor: '#1f2937',
                borderColor: '#374151',
                textColor: '#f9fafb',
                gridColor: '#374151'
            }
        },
        ANIMATION: {
            duration: 1000,
            easing: 'easeOutQuart'
        }
    },

    /**
     * Initialize charts module
     */
    init() {
        this.logger = Utils.Logging.createLogger('Charts');
        this.currentTheme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
        this._setupThemeListener();
        this.logger.info('Charts module initialized');
    },

    /**
     * Create activity timeline chart
     */
    createActivityChart(canvasId, data) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            this.logger.error(`Canvas not found: ${canvasId}`);
            return null;
        }

        // Destroy existing chart
        if (this.instances.has(canvasId)) {
            this.instances.get(canvasId).destroy();
        }

        const ctx = canvas.getContext('2d');
        const theme = this.config.THEME[this.currentTheme];

        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels || [],
                datasets: [{
                    label: 'Posts Created',
                    data: data.datasets?.posts || [],
                    borderColor: this.config.DEFAULT_COLORS[0],
                    backgroundColor: this._hexToRgba(this.config.DEFAULT_COLORS[0], 0.1),
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: this.config.DEFAULT_COLORS[0],
                    pointBorderColor: 'white',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }, {
                    label: 'Posts Updated',
                    data: data.datasets?.updates || [],
                    borderColor: this.config.DEFAULT_COLORS[1],
                    backgroundColor: this._hexToRgba(this.config.DEFAULT_COLORS[1], 0.1),
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: this.config.DEFAULT_COLORS[1],
                    pointBorderColor: 'white',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: theme.textColor,
                            font: {
                                size: 12
                            },
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        backgroundColor: theme.backgroundColor,
                        titleColor: theme.textColor,
                        bodyColor: theme.textColor,
                        borderColor: theme.borderColor,
                        borderWidth: 1,
                        cornerRadius: 6,
                        padding: 12,
                        displayColors: false,
                        callbacks: {
                            label: (context) => {
                                return `${context.dataset.label}: ${context.parsed.y}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: theme.gridColor,
                            borderDash: [5, 5]
                        },
                        ticks: {
                            color: theme.textColor,
                            font: {
                                size: 11
                            }
                        },
                        border: {
                            color: theme.borderColor
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: theme.gridColor,
                            borderDash: [5, 5]
                        },
                        ticks: {
                            color: theme.textColor,
                            font: {
                                size: 11
                            },
                            precision: 0
                        },
                        border: {
                            color: theme.borderColor
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                animation: {
                    duration: this.config.ANIMATION.duration,
                    easing: this.config.ANIMATION.easing
                }
            }
        });

        this.instances.set(canvasId, chart);
        return chart;
    },

    /**
     * Create engagement chart
     */
    createEngagementChart(canvasId, data) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            this.logger.error(`Canvas not found: ${canvasId}`);
            return null;
        }

        if (this.instances.has(canvasId)) {
            this.instances.get(canvasId).destroy();
        }

        const ctx = canvas.getContext('2d');
        const theme = this.config.THEME[this.currentTheme];

        const chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels || [],
                datasets: [{
                    label: 'Views',
                    data: data.datasets?.views || [],
                    backgroundColor: this._hexToRgba(this.config.DEFAULT_COLORS[0], 0.8),
                    borderColor: this.config.DEFAULT_COLORS[0],
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false
                }, {
                    label: 'Likes',
                    data: data.datasets?.likes || [],
                    backgroundColor: this._hexToRgba(this.config.DEFAULT_COLORS[1], 0.8),
                    borderColor: this.config.DEFAULT_COLORS[1],
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false
                }, {
                    label: 'Comments',
                    data: data.datasets?.comments || [],
                    backgroundColor: this._hexToRgba(this.config.DEFAULT_COLORS[2], 0.8),
                    borderColor: this.config.DEFAULT_COLORS[2],
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: theme.textColor,
                            font: {
                                size: 12
                            },
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        backgroundColor: theme.backgroundColor,
                        titleColor: theme.textColor,
                        bodyColor: theme.textColor,
                        borderColor: theme.borderColor,
                        borderWidth: 1,
                        cornerRadius: 6,
                        padding: 12,
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: theme.gridColor,
                            display: false
                        },
                        ticks: {
                            color: theme.textColor,
                            font: {
                                size: 11
                            }
                        },
                        border: {
                            color: theme.borderColor
                        },
                        stacked: true
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: theme.gridColor,
                            borderDash: [5, 5]
                        },
                        ticks: {
                            color: theme.textColor,
                            font: {
                                size: 11
                            },
                            precision: 0
                        },
                        border: {
                            color: theme.borderColor
                        },
                        stacked: true
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                animation: {
                    duration: this.config.ANIMATION.duration,
                    easing: this.config.ANIMATION.easing
                }
            }
        });

        this.instances.set(canvasId, chart);
        return chart;
    },

    /**
     * Create posts by category chart
     */
    createCategoryChart(canvasId, data) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            this.logger.error(`Canvas not found: ${canvasId}`);
            return null;
        }

        if (this.instances.has(canvasId)) {
            this.instances.get(canvasId).destroy();
        }

        const ctx = canvas.getContext('2d');
        const theme = this.config.THEME[this.currentTheme];

        // Prepare data for pie/doughnut chart
        const labels = Object.keys(data);
        const values = Object.values(data);
        const backgroundColors = labels.map((_, index) => 
            this.config.DEFAULT_COLORS[index % this.config.DEFAULT_COLORS.length]
        );

        const chart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: backgroundColors,
                    borderColor: theme.backgroundColor,
                    borderWidth: 2,
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: theme.textColor,
                            font: {
                                size: 12
                            },
                            padding: 20,
                            usePointStyle: true,
                            boxWidth: 12
                        }
                    },
                    tooltip: {
                        backgroundColor: theme.backgroundColor,
                        titleColor: theme.textColor,
                        bodyColor: theme.textColor,
                        borderColor: theme.borderColor,
                        borderWidth: 1,
                        cornerRadius: 6,
                        padding: 12,
                        callbacks: {
                            label: (context) => {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '60%',
                animation: {
                    animateScale: true,
                    animateRotate: true,
                    duration: this.config.ANIMATION.duration,
                    easing: this.config.ANIMATION.easing
                }
            }
        });

        this.instances.set(canvasId, chart);
        return chart;
    },

    /**
     * Create posts by status chart
     */
    createStatusChart(canvasId, data) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            this.logger.error(`Canvas not found: ${canvasId}`);
            return null;
        }

        if (this.instances.has(canvasId)) {
            this.instances.get(canvasId).destroy();
        }

        const ctx = canvas.getContext('2d');
        const theme = this.config.THEME[this.currentTheme];

        // Status-specific colors
        const statusColors = {
            published: '#4caf50',
            draft: '#ff9800',
            scheduled: '#2196f3',
            archived: '#9e9e9e'
        };

        const labels = Object.keys(data);
        const values = Object.values(data);
        const backgroundColors = labels.map(status => statusColors[status] || '#9e9e9e');

        const chart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: backgroundColors,
                    borderColor: theme.backgroundColor,
                    borderWidth: 2,
                    hoverOffset: 15
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: theme.textColor,
                            font: {
                                size: 12
                            },
                            padding: 20,
                            usePointStyle: true,
                            boxWidth: 12
                        }
                    },
                    tooltip: {
                        backgroundColor: theme.backgroundColor,
                        titleColor: theme.textColor,
                        bodyColor: theme.textColor,
                        borderColor: theme.borderColor,
                        borderWidth: 1,
                        cornerRadius: 6,
                        padding: 12
                    }
                },
                animation: {
                    animateScale: true,
                    animateRotate: true,
                    duration: this.config.ANIMATION.duration,
                    easing: this.config.ANIMATION.easing
                }
            }
        });

        this.instances.set(canvasId, chart);
        return chart;
    },

    /**
     * Create daily posts chart
     */
    createDailyPostsChart(canvasId, data) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            this.logger.error(`Canvas not found: ${canvasId}`);
            return null;
        }

        if (this.instances.has(canvasId)) {
            this.instances.get(canvasId).destroy();
        }

        const ctx = canvas.getContext('2d');
        const theme = this.config.THEME[this.currentTheme];

        const chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(item => Utils.Date.format(new Date(item.date), 'short')),
                datasets: [{
                    label: 'Posts',
                    data: data.map(item => item.count),
                    backgroundColor: this._hexToRgba(this.config.DEFAULT_COLORS[0], 0.7),
                    borderColor: this.config.DEFAULT_COLORS[0],
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: theme.backgroundColor,
                        titleColor: theme.textColor,
                        bodyColor: theme.textColor,
                        borderColor: theme.borderColor,
                        borderWidth: 1,
                        cornerRadius: 6,
                        padding: 12,
                        callbacks: {
                            title: (context) => {
                                const date = new Date(data[context[0].dataIndex].date);
                                return Utils.Date.format(date, 'medium');
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: theme.gridColor,
                            display: false
                        },
                        ticks: {
                            color: theme.textColor,
                            font: {
                                size: 11
                            }
                        },
                        border: {
                            color: theme.borderColor
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: theme.gridColor,
                            borderDash: [5, 5]
                        },
                        ticks: {
                            color: theme.textColor,
                            font: {
                                size: 11
                            },
                            precision: 0
                        },
                        border: {
                            color: theme.borderColor
                        }
                    }
                },
                animation: {
                    duration: this.config.ANIMATION.duration,
                    easing: this.config.ANIMATION.easing
                }
            }
        });

        this.instances.set(canvasId, chart);
        return chart;
    },

    /**
     * Create performance metrics chart
     */
    createPerformanceChart(canvasId, data) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            this.logger.error(`Canvas not found: ${canvasId}`);
            return null;
        }

        if (this.instances.has(canvasId)) {
            this.instances.get(canvasId).destroy();
        }

        const ctx = canvas.getContext('2d');
        const theme = this.config.THEME[this.currentTheme];

        const chart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Views', 'Engagement', 'Shares', 'Comments', 'Growth'],
                datasets: [{
                    label: 'Performance',
                    data: [
                        data.views || 0,
                        data.engagement || 0,
                        data.shares || 0,
                        data.comments || 0,
                        data.growth || 0
                    ],
                    backgroundColor: this._hexToRgba(this.config.DEFAULT_COLORS[0], 0.2),
                    borderColor: this.config.DEFAULT_COLORS[0],
                    borderWidth: 2,
                    pointBackgroundColor: this.config.DEFAULT_COLORS[0],
                    pointBorderColor: 'white',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: theme.textColor,
                            font: {
                                size: 12
                            },
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: theme.backgroundColor,
                        titleColor: theme.textColor,
                        bodyColor: theme.textColor,
                        borderColor: theme.borderColor,
                        borderWidth: 1,
                        cornerRadius: 6,
                        padding: 12
                    }
                },
                scales: {
                    r: {
                        angleLines: {
                            color: theme.gridColor
                        },
                        grid: {
                            color: theme.gridColor,
                            circular: true
                        },
                        pointLabels: {
                            color: theme.textColor,
                            font: {
                                size: 11
                            }
                        },
                        ticks: {
                            color: theme.textColor,
                            font: {
                                size: 10
                            },
                            backdropColor: 'transparent',
                            precision: 0
                        },
                        beginAtZero: true,
                        min: 0,
                        max: 100
                    }
                },
                animation: {
                    duration: this.config.ANIMATION.duration,
                    easing: this.config.ANIMATION.easing
                }
            }
        });

        this.instances.set(canvasId, chart);
        return chart;
    },

    /**
     * Create real-time updates chart
     */
    createRealTimeChart(canvasId, initialData = []) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) {
            this.logger.error(`Canvas not found: ${canvasId}`);
            return null;
        }

        if (this.instances.has(canvasId)) {
            this.instances.get(canvasId).destroy();
        }

        const ctx = canvas.getContext('2d');
        const theme = this.config.THEME[this.currentTheme];

        const data = {
            labels: [],
            datasets: [{
                label: 'Real-time Activity',
                data: initialData,
                borderColor: this.config.DEFAULT_COLORS[3],
                backgroundColor: this._hexToRgba(this.config.DEFAULT_COLORS[3], 0.1),
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 0
            }]
        };

        const chart = new Chart(ctx, {
            type: 'line',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        enabled: false
                    }
                },
                scales: {
                    x: {
                        display: false
                    },
                    y: {
                        display: false,
                        beginAtZero: true
                    }
                },
                animation: false,
                elements: {
                    line: {
                        tension: 0.4
                    }
                }
            }
        });

        this.instances.set(canvasId, chart);

        // Setup real-time updates
        this._setupRealTimeUpdates(canvasId, data);

        return chart;
    },

    /**
     * Update chart data
     */
    updateChart(canvasId, newData) {
        const chart = this.instances.get(canvasId);
        if (!chart) {
            this.logger.error(`Chart not found: ${canvasId}`);
            return false;
        }

        chart.data = newData;
        chart.update();
        return true;
    },

    /**
     * Update chart dataset
     */
    updateDataset(canvasId, datasetIndex, newData) {
        const chart = this.instances.get(canvasId);
        if (!chart) {
            this.logger.error(`Chart not found: ${canvasId}`);
            return false;
        }

        if (chart.data.datasets[datasetIndex]) {
            chart.data.datasets[datasetIndex].data = newData;
            chart.update();
            return true;
        }

        return false;
    },

    /**
     * Add data point to chart
     */
    addDataPoint(canvasId, label, dataPoint) {
        const chart = this.instances.get(canvasId);
        if (!chart) {
            this.logger.error(`Chart not found: ${canvasId}`);
            return false;
        }

        chart.data.labels.push(label);
        chart.data.datasets.forEach((dataset, index) => {
            dataset.data.push(dataPoint[index] || 0);
        });

        // Keep only last 20 data points
        if (chart.data.labels.length > 20) {
            chart.data.labels.shift();
            chart.data.datasets.forEach(dataset => {
                dataset.data.shift();
            });
        }

        chart.update();
        return true;
    },

    /**
     * Destroy chart
     */
    destroyChart(canvasId) {
        const chart = this.instances.get(canvasId);
        if (chart) {
            chart.destroy();
            this.instances.delete(canvasId);
            this.logger.debug(`Chart destroyed: ${canvasId}`);
            return true;
        }
        return false;
    },

    /**
     * Destroy all charts
     */
    destroyAll() {
        this.instances.forEach((chart, canvasId) => {
            chart.destroy();
            this.logger.debug(`Chart destroyed: ${canvasId}`);
        });
        this.instances.clear();
        this.logger.info('All charts destroyed');
    },

    /**
     * Export chart as image
     */
    exportChart(canvasId, format = 'png', quality = 1.0) {
        const chart = this.instances.get(canvasId);
        if (!chart) {
            this.logger.error(`Chart not found: ${canvasId}`);
            return null;
        }

        const canvas = chart.canvas;
        const image = canvas.toDataURL(`image/${format}`, quality);
        
        return {
            dataUrl: image,
            width: canvas.width,
            height: canvas.height,
            format: format
        };
    },

    /**
     * Download chart as image
     */
    downloadChart(canvasId, filename = null, format = 'png') {
        const chart = this.instances.get(canvasId);
        if (!chart) {
            this.logger.error(`Chart not found: ${canvasId}`);
            return false;
        }

        const exportData = this.exportChart(canvasId, format);
        if (!exportData) {
            return false;
        }

        const link = document.createElement('a');
        link.download = filename || `chart_${canvasId}_${Date.now()}.${format}`;
        link.href = exportData.dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.logger.debug(`Chart downloaded: ${canvasId}`);
        return true;
    },

    /**
     * Generate sample data for charts
     */
    generateSampleData(type, count = 7) {
        const now = new Date();
        const data = {
            labels: [],
            datasets: []
        };

        switch (type) {
            case 'daily':
                for (let i = count - 1; i >= 0; i--) {
                    const date = new Date(now);
                    date.setDate(date.getDate() - i);
                    data.labels.push(Utils.Date.format(date, 'short'));
                }
                
                data.datasets = [{
                    label: 'Posts',
                    data: Array.from({ length: count }, () => Math.floor(Math.random() * 50) + 10)
                }];
                break;

            case 'engagement':
                data.labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                data.datasets = [
                    {
                        label: 'Views',
                        data: Array.from({ length: 7 }, () => Math.floor(Math.random() * 1000) + 500)
                    },
                    {
                        label: 'Likes',
                        data: Array.from({ length: 7 }, () => Math.floor(Math.random() * 500) + 100)
                    },
                    {
                        label: 'Comments',
                        data: Array.from({ length: 7 }, () => Math.floor(Math.random() * 200) + 50)
                    }
                ];
                break;

            case 'category':
                const categories = ['Technology', 'Business', 'Design', 'Marketing', 'Development', 'Lifestyle'];
                data.labels = categories.slice(0, 6);
                data.datasets = [{
                    data: Array.from({ length: 6 }, () => Math.floor(Math.random() * 100) + 20)
                }];
                break;

            case 'status':
                data.labels = ['Published', 'Draft', 'Scheduled', 'Archived'];
                data.datasets = [{
                    data: [65, 15, 10, 10]
                }];
                break;
        }

        return data;
    },

    /**
     * ============================================================================
     * PRIVATE METHODS
     * ============================================================================
     */

    /**
     * Setup theme change listener
     */
    _setupThemeListener() {
        // Listen for theme changes
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === 'class') {
                    const newTheme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
                    if (newTheme !== this.currentTheme) {
                        this.currentTheme = newTheme;
                        this._updateAllChartsTheme();
                    }
                }
            });
        });

        observer.observe(document.documentElement, { attributes: true });
    },

    /**
     * Update theme for all charts
     */
    _updateAllChartsTheme() {
        const theme = this.config.THEME[this.currentTheme];

        this.instances.forEach((chart, canvasId) => {
            try {
                // Update chart options
                chart.options.plugins.legend.labels.color = theme.textColor;
                chart.options.plugins.tooltip.backgroundColor = theme.backgroundColor;
                chart.options.plugins.tooltip.titleColor = theme.textColor;
                chart.options.plugins.tooltip.bodyColor = theme.textColor;
                chart.options.plugins.tooltip.borderColor = theme.borderColor;

                // Update scales
                if (chart.options.scales) {
                    Object.values(chart.options.scales).forEach(scale => {
                        if (scale.ticks) {
                            scale.ticks.color = theme.textColor;
                        }
                        if (scale.grid) {
                            scale.grid.color = theme.gridColor;
                        }
                        if (scale.border) {
                            scale.border.color = theme.borderColor;
                        }
                        if (scale.angleLines) {
                            scale.angleLines.color = theme.gridColor;
                        }
                        if (scale.pointLabels) {
                            scale.pointLabels.color = theme.textColor;
                        }
                    });
                }

                // Special handling for radar charts
                if (chart.options.scales?.r?.pointLabels) {
                    chart.options.scales.r.pointLabels.color = theme.textColor;
                }

                chart.update();
                this.logger.debug(`Chart theme updated: ${canvasId}`);

            } catch (error) {
                this.logger.error(`Failed to update chart theme for ${canvasId}:`, error);
            }
        });
    },

    /**
     * Setup real-time updates for chart
     */
    _setupRealTimeUpdates(canvasId, chartData) {
        // Clear any existing interval
        if (this._realTimeInterval) {
            clearInterval(this._realTimeInterval);
        }

        // Setup new interval
        this._realTimeInterval = setInterval(() => {
            const chart = this.instances.get(canvasId);
            if (!chart) {
                clearInterval(this._realTimeInterval);
                return;
            }

            // Add new data point
            const now = new Date();
            const label = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
            const value = Math.floor(Math.random() * 100) + 20;

            this.addDataPoint(canvasId, label, [value]);

        }, 5000); // Update every 5 seconds
    },

    /**
     * Convert hex color to rgba
     */
    _hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
};

// Initialize charts module
document.addEventListener('DOMContentLoaded', () => {
    Charts.init();
});

// Export Charts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Charts;
}