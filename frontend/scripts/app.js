// App Configuration
const config = {
    apiUrl: 'http://localhost:8080/api', // Spring Boot API
    nodeApiUrl: 'http://localhost:3000/api', // Node.js API
};

// State Management
const state = {
    currentUser: null,
    isAuthenticated: false,
};

// Router
const router = {
    init() {
        this.handleRoute();
        window.addEventListener('hashchange', () => this.handleRoute());
    },

    async handleRoute() {
        const hash = window.location.hash || '#dashboard';
        const contentDiv = document.getElementById('main-content');
        
        // Common table structure for all pages
        const getTableStructure = (columns) => `
            <table class="table">
                <thead>
                    <tr>${columns.map(col => `<th>${col}</th>`).join('')}</tr>
                </thead>
                <tbody>
                    <!-- Data will be loaded here -->
                </tbody>
            </table>
        `;

        const pageContent = {
            '#dashboard': {
                title: 'Dashboard',
                content: `
                    <div class="row mt-4">
                        <div class="col-md-3">
                            <div class="card">
                                <div class="card-body">
                                    <h5 class="card-title">Total Patients</h5>
                                    <p class="card-text">Loading...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                `
            },
            '#patients': {
                title: 'Patients Management',
                button: 'Add New Patient',
                columns: ['ID', 'Name', 'Age', 'Actions']
            },
            '#doctors': {
                title: 'Doctors Management',
                button: 'Add New Doctor',
                columns: ['ID', 'Name', 'Specialization', 'Actions']
            },
            '#appointments': {
                title: 'Appointments',
                button: 'Schedule Appointment',
                columns: ['ID', 'Patient', 'Doctor', 'Date', 'Status', 'Actions']
            }
        };

        const page = pageContent[hash] || { title: 'Page Not Found' };
        
        if (page.columns) {
            contentDiv.innerHTML = `
                <h2>${page.title}</h2>
                <div class="row mt-4">
                    <div class="col-12">
                        <button class="btn btn-primary mb-3">${page.button}</button>
                        ${getTableStructure(page.columns)}
                    </div>
                </div>
            `;
        } else {
            contentDiv.innerHTML = `
                <h2>${page.title}</h2>
                ${page.content || ''}
            `;
        }
    }
};

// API Service with error handling and caching
const api = {
    cache: new Map(),
    cacheTimeout: 5 * 60 * 1000, // 5 minutes

    async request(endpoint, options = {}) {
        try {
            const cacheKey = `${options.method || 'GET'}-${endpoint}`;
            const cached = this.cache.get(cacheKey);
            
            if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
                return cached.data;
            }

            const response = await fetch(`${config.apiUrl}${endpoint}`, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                }
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();
            
            if (options.method === 'GET') {
                this.cache.set(cacheKey, {
                    timestamp: Date.now(),
                    data
                });
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    get: (endpoint) => api.request(endpoint),
    post: (endpoint, data) => api.request(endpoint, {
        method: 'POST',
        body: JSON.stringify(data)
    })
};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    router.init();
}); 