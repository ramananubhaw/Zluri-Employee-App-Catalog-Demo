// --- MOCK DATA ---
const MOCK_APPS = [
    { id: 1, name: "Slack", category: "Communication", department: "All", status: "Available to Request", score: "95", userRating: 4.5, description: "Real-time communication and collaboration platform. Essential for daily internal team syncs and external partner chats.", support: "IT Support Team", features: ["Channels", "Huddles", "Integrations"], compliance: "High" },
    { id: 2, name: "Figma", category: "Design", department: "Design", status: "Available to Request", score: "88", userRating: 4.2, description: "Cloud-based vector graphics editor and prototyping tool. Used for product design, wireframes, and UI/UX flows.", support: "Product Team", features: ["Prototyping", "Design Systems", "FigmaDev Mode"], compliance: "Medium" },
    { id: 3, name: "Salesforce", category: "CRM", department: "Sales", status: "Request Pending", score: "99", userRating: 4.8, description: "The leading cloud-based customer relationship management (CRM) platform.", support: "Sales Operations", features: ["Sales Cloud", "Service Cloud", "Reporting"], compliance: "High" },
    { id: 4, name: "Jira", category: "Project Management", department: "Engineering", status: "Request Pending", score: "91", userRating: 4.0, description: "The #1 software development tool used by agile teams to plan, track, and release great software.", support: "Engineering Leads", features: ["Scrum Boards", "Kanban Boards", "Roadmaps"], compliance: "High" },
    { id: 5, name: "G Suite (Google Workspace)", category: "Productivity", department: "All", status: "Installed", score: "97", userRating: 4.7, description: "A collection of cloud computing, productivity and collaboration tools developed by Google.", support: "IT Support Team", features: ["Drive", "Docs", "Sheets", "Meet"], compliance: "High" },
    { id: 6, name: "Zoom", category: "Communication", department: "All", status: "Available to Request", score: "85", userRating: 3.9, description: "Video telephony software used for teleconferencing, telecommuting, distance education, and social relations.", support: "IT Support Team", features: ["Video Calls", "Breakout Rooms", "Webinars"], compliance: "Medium" },
    { id: 7, name: "Tableau", category: "Data Visualization", department: "Analytics", status: "Available to Request", score: "93", userRating: 4.1, description: "Powerful business intelligence tool for data analysis and visual insights.", support: "Analytics Team", features: ["Data Blending", "Live Queries", "Dashboards"], compliance: "High" },
    { id: 8, name: "Miro", category: "Collaboration", department: "All", status: "Available to Request", score: "92", userRating: 4.3, description: "Online collaborative whiteboard platform to bring teams together, anytime, anywhere.", support: "IT Support Team", features: ["Infinite Canvas", "Templates", "Integrations"], compliance: "Medium" },
];

const ALL_CATEGORIES = [...new Set(MOCK_APPS.map(app => app.category))].sort();
const ALL_DEPARTMENTS = [...new Set(MOCK_APPS.map(app => app.department))].sort();

// --- STATE MANAGEMENT ---
let state = {
    view: 'catalog', // 'catalog', 'details', 'my_access'
    selectedApp: null,
    activeFilters: {
        category: 'All',
        department: 'All',
        status: 'All'
    },
    requestStep: 1,
    // Clone mock apps to allow for status changes in the prototype
    apps: JSON.parse(JSON.stringify(MOCK_APPS)) 
};

// --- UTILITIES ---

function getStatusClass(status) {
    switch (status) {
        case 'Installed': return 'status-installed';
        case 'Available to Request': return 'status-request';
        case 'Request Pending': return 'status-pending';
        default: return 'status-na';
    }
}

function getStatusLabel(status) {
    return status;
}

// --- RENDERING FUNCTIONS ---

function renderAppCard(app) {
    const statusClass = getStatusClass(app.status);
    const statusLabel = getStatusLabel(app.status);

    // Simple icon based on category
    let icon = '📦';
    if (app.category === 'Communication') icon = '💬';
    if (app.category === 'Design') icon = '🎨';
    if (app.category === 'CRM') icon = '🤝';
    if (app.category === 'Project Management') icon = '📝';
    if (app.category === 'Productivity') icon = '⚙️';
    if (app.category === 'Data Visualization') icon = '📊';

    return `
        <div onclick="showAppDetails(${app.id})" class="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-6 cursor-pointer border-t-4 border-indigo-400">
            <div class="flex items-start justify-between">
                <div class="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center text-2xl">${icon}</div>
                <span class="app-status-badge ${statusClass}">${statusLabel}</span>
            </div>
            <h3 class="mt-4 text-xl font-semibold text-gray-800">${app.name}</h3>
            <p class="text-sm text-indigo-500 font-medium mt-1">${app.category}</p>
            <div class="mt-4 pt-3 border-t border-gray-100">
                <p class="text-xs text-gray-600 line-clamp-2">${app.description.substring(0, 80)}...</p>
                <div class="flex items-center mt-3 text-sm text-gray-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-1 text-yellow-500"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    <span>${app.userRating.toFixed(1)} (${app.score} Security Score)</span>
                </div>
            </div>
        </div>
    `;
}

function renderCatalogView() {
    const { apps, activeFilters } = state;

    // Filtering Logic
    const filteredApps = apps.filter(app => {
        const byCategory = activeFilters.category === 'All' || app.category === activeFilters.category;
        const byDepartment = activeFilters.department === 'All' || app.department === activeFilters.department;
        const byStatus = activeFilters.status === 'All' || app.status === activeFilters.status;
        return byCategory && byDepartment && byStatus;
    });

    const appCards = filteredApps.map(renderAppCard).join('');

    // HTML for the Catalog View (Figure 1)
    return `
        <h2 class="text-3xl font-extrabold text-gray-900 mb-6">Application Catalog</h2>
        
        <!-- Search and Filter Bar -->
        <div class="bg-white p-6 rounded-xl shadow-md mb-8">
            <input type="text" id="search-input" onkeyup="handleSearch(this.value)" placeholder="Search apps by name, function, or project name..." class="w-full border-2 border-gray-200 rounded-lg p-3 text-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150" />
            
            <div class="mt-4 flex flex-wrap gap-4 text-sm font-medium">
                <label class="text-gray-700 w-full sm:w-auto">Filter by:</label>

                <select id="filter-category" onchange="applyFilter('category', this.value)" class="p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
                    <option value="All">All Categories</option>
                    ${ALL_CATEGORIES.map(c => `<option value="${c}" ${activeFilters.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
                
                <select id="filter-department" onchange="applyFilter('department', this.value)" class="p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
                    <option value="All">All Departments</option>
                    ${ALL_DEPARTMENTS.map(d => `<option value="${d}" ${activeFilters.department === d ? 'selected' : ''}>${d}</option>`).join('')}
                </select>

                <select id="filter-status" onchange="applyFilter('status', this.value)" class="p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
                    <option value="All">All Statuses</option>
                    <option value="Installed" class="text-green-600">Installed (My Apps)</option>
                    <option value="Available to Request" class="text-blue-600">Available to Request</option>
                    <option value="Request Pending" class="text-yellow-600">Request Pending</option>
                </select>
            </div>
        </div>

        <!-- Curated Collection - New Employee Onboarding Scenario -->
        <div class="mb-8">
            <h3 class="text-xl font-bold text-gray-800 mb-3 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-2 text-pink-500"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                New Hire Essentials
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                ${MOCK_APPS.filter(app => ['Slack', 'G Suite (Google Workspace)'].includes(app.name)).map(renderAppCard).join('')}
                <div class="p-6 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-700 text-sm font-medium border-2 border-dashed border-indigo-200">
                    + Explore More Collections
                </div>
            </div>
        </div>

        <!-- App Grid -->
        <h3 class="text-xl font-bold text-gray-800 mb-4">All Approved Applications (${filteredApps.length})</h3>
        ${filteredApps.length > 0 
            ? `<div id="app-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                ${appCards}
            </div>`
            : `<div class="text-center p-12 bg-white rounded-xl shadow-inner text-gray-500">
                No applications match your current filters. Try adjusting your selections.
            </div>`
        }
    `;
}

function renderMyAccessView() {
    const myApps = state.apps.filter(app => app.status === 'Installed');
    const myRequests = state.apps.filter(app => app.status === 'Request Pending');

    const appList = (apps) => apps.map(app => `
        <li class="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm mb-3">
            <div class="flex items-center">
                <div class="w-8 h-8 bg-indigo-100 rounded-md flex items-center justify-center text-lg mr-4">⚙️</div>
                <div>
                    <p class="font-semibold text-gray-800">${app.name}</p>
                    <p class="text-sm text-gray-500">${app.category}</p>
                </div>
            </div>
            <div>
                ${app.status === 'Installed' 
                    ? `<button onclick="window.open('https://example.com/${app.name.toLowerCase()}')" class="bg-indigo-500 text-white text-sm font-medium px-3 py-1 rounded-full hover:bg-indigo-600 transition duration-150">Open App</button>`
                    : `<span class="app-status-badge ${getStatusClass(app.status)}">${getStatusLabel(app.status)}</span>`
                }
                ${app.status === 'Installed' 
                    ? `<button class="ml-2 text-red-500 text-sm hover:text-red-700 transition duration-150 font-medium hidden sm:inline" onclick="alert('Simulating Request Removal for ${app.name}')">Request Removal</button>`
                    : `<button class="ml-2 text-red-500 text-sm hover:text-red-700 transition duration-150 font-medium hidden sm:inline" onclick="alert('Simulating Cancel Request for ${app.name}')">Cancel Request</button>`
                }
            </div>
        </li>
    `).join('');

    // HTML for My Access View
    return `
        <h2 class="text-3xl font-extrabold text-gray-900 mb-8">My Access Dashboard</h2>
        
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- My Apps (Launchpad) -->
            <div class="lg:col-span-2">
                <h3 class="text-xl font-bold text-gray-800 mb-4">My Current Applications (${myApps.length})</h3>
                <ul class="space-y-3">
                    ${myApps.length > 0 ? appList(myApps) : '<li class="p-6 bg-white rounded-xl text-gray-500">You have no installed applications listed here.</li>'}
                </ul>
            </div>

            <!-- My Requests (Tracker) -->
            <div class="lg:col-span-1 bg-white p-6 rounded-xl shadow-lg">
                <h3 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-2 text-yellow-500"><path d="M4 17s.5-3 2-3c.4 0 1 .5 1 .5L12 21l4-4c.4 0 1-.5 1-.5 1.5 0 2 3 2 3M21 16V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12l5-2 5 2 5-2 4 2z"/></svg>
                    Pending Requests (${myRequests.length})
                </h3>
                <ul class="space-y-3">
                    ${myRequests.length > 0 ? appList(myRequests) : '<li class="text-gray-500 text-sm">No pending access requests.</li>'}
                </ul>
                <button onclick="changeView('catalog')" class="mt-4 w-full bg-gray-100 text-indigo-600 font-medium py-2 rounded-lg hover:bg-gray-200 transition duration-150">Browse Catalog for More Apps</button>
            </div>
        </div>
    `;
}

// --- VIEW CONTROLLER ---

function changeView(view, app = null) {
    state.view = view;
    state.selectedApp = app;

    document.querySelectorAll('.nav-button').forEach(btn => {
        if (btn.dataset.view === view) {
            btn.classList.remove('text-gray-500', 'border-transparent');
            btn.classList.add('text-indigo-600', 'border-indigo-600');
        } else {
            btn.classList.remove('text-indigo-600', 'border-indigo-600');
            btn.classList.add('text-gray-500', 'border-transparent');
        }
    });

    render();
}

function render() {
    const contentDiv = document.getElementById('content');
    if (state.view === 'catalog') {
        contentDiv.innerHTML = renderCatalogView();
    } else if (state.view === 'my_access') {
        contentDiv.innerHTML = renderMyAccessView();
    }
    // Note: 'details' view is handled by a modal for better UX
}

// --- CATALOG INTERACTION ---

function handleSearch(query) {
    // Simple client-side search simulation
    const normalizedQuery = query.toLowerCase();
    const results = state.apps.filter(app => 
        app.name.toLowerCase().includes(normalizedQuery) ||
        app.category.toLowerCase().includes(normalizedQuery) ||
        app.description.toLowerCase().includes(normalizedQuery)
    );
    document.getElementById('app-grid').innerHTML = results.map(renderAppCard).join('');
}

function applyFilter(key, value) {
    state.activeFilters[key] = value;
    render(); // Re-render the catalog view with new filters
}

// --- APP DETAIL MODAL (FIGURE 2) ---

function renderAppDetailModal(app) {
    const statusClass = getStatusClass(app.status);
    const statusLabel = getStatusLabel(app.status);

    let ctaButton = '';
    if (app.status === 'Installed') {
        ctaButton = `<button class="w-full bg-green-600 text-white text-lg font-semibold py-3 rounded-lg hover:bg-green-700 transition duration-150 shadow-md">Open App Now</button>`;
    } else if (app.status === 'Available to Request') {
        ctaButton = `<button onclick="openRequestModal(${app.id})" class="w-full bg-indigo-600 text-white text-lg font-semibold py-3 rounded-lg hover:bg-indigo-700 transition duration-150 shadow-md">Request Access</button>`;
    } else if (app.status === 'Request Pending') {
        ctaButton = `<button disabled class="w-full bg-yellow-500 text-white text-lg font-semibold py-3 rounded-lg cursor-not-allowed">Request Pending...</button>`;
    }

    const detailHTML = `
        <!-- Left Side: App Info and Reviews -->
        <div class="lg:w-2/3 p-8 custom-scroll max-h-[80vh] overflow-y-auto">
            <div class="flex items-center space-x-4 mb-4">
                <div class="w-16 h-16 bg-indigo-100 rounded-xl flex items-center justify-center text-3xl">⚙️</div>
                <div>
                    <h2 class="text-3xl font-bold text-gray-900">${app.name}</h2>
                    <span class="app-status-badge ${statusClass} mt-1">${statusLabel}</span>
                </div>
            </div>
            
            <p class="text-gray-600 mt-4 text-lg">${app.description}</p>

            <!-- Features -->
            <h4 class="text-xl font-semibold text-gray-800 mt-6 mb-3 border-b pb-2">Key Features</h4>
            <ul class="grid grid-cols-2 gap-4 text-gray-700">
                ${app.features.map(f => `<li class="flex items-center"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-2"><path d="M20 6L9 17L4 12"/></svg>${f}</li>`).join('')}
            </ul>

            <!-- Internal Reviews -->
            <h4 class="text-xl font-semibold text-gray-800 mt-8 mb-3 border-b pb-2">Internal Employee Reviews (4.2/5)</h4>
            <div class="space-y-4">
                <div class="bg-gray-50 p-4 rounded-lg">
                    <p class="font-medium text-gray-800">"Essential tool, great integration with our internal systems." - Jane D. (Product)</p>
                    <div class="text-sm text-yellow-500 mt-1">⭐⭐⭐⭐⭐</div>
                </div>
                <div class="bg-gray-50 p-4 rounded-lg">
                    <p class="font-medium text-gray-800">"A bit of a learning curve, but powerful once mastered." - Alex R. (Engineering)</p>
                    <div class="text-sm text-yellow-500 mt-1">⭐⭐⭐⭐</div>
                </div>
            </div>
        </div>

        <!-- Right Side: Access & Trust Signals -->
        <div class="lg:w-1/3 bg-gray-50 p-8 flex flex-col justify-between">
            <div>
                <!-- Trust Signals -->
                <h4 class="text-lg font-bold text-gray-800 mb-4 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mr-2 text-indigo-600"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                    Trust & Access
                </h4>
                <div class="space-y-3 mb-6">
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Security Score:</span>
                        <span class="font-bold text-green-600">${app.score}%</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">IT Approved:</span>
                        <span class="font-bold text-green-600">Yes</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Compliance Level:</span>
                        <span class="font-bold text-gray-800">${app.compliance}</span>
                    </div>
                    <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Support Contact:</span>
                        <span class="font-bold text-gray-800">${app.support}</span>
                    </div>
                </div>
            </div>

            <!-- CTA and Close Button -->
            <div class="space-y-4">
                ${ctaButton}
                <button onclick="closeAppDetailModal()" class="w-full text-center text-gray-500 hover:text-gray-800 transition duration-150">
                    Close
                </button>
            </div>
        </div>
    `;

    document.getElementById('detail-card').innerHTML = detailHTML;
}

function showAppDetails(appId) {
    const app = state.apps.find(a => a.id === appId);
    state.selectedApp = app;
    renderAppDetailModal(app);
    
    // Show modal and apply transition classes
    const modal = document.getElementById('app-detail-modal');
    const card = document.getElementById('detail-card');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    
    // Trigger transition
    setTimeout(() => {
        card.classList.remove('scale-95', 'opacity-0');
    }, 10);
}

function closeAppDetailModal() {
    const modal = document.getElementById('app-detail-modal');
    const card = document.getElementById('detail-card');

    // Reverse transition
    card.classList.add('scale-95', 'opacity-0');
    
    setTimeout(() => {
        modal.classList.remove('flex');
        modal.classList.add('hidden');
        state.selectedApp = null;
    }, 300);
}

// --- REQUEST FLOW MODAL (FIGURE 3) ---

function openRequestModal(appId) {
    closeAppDetailModal(); // Close detail modal first
    const app = state.apps.find(a => a.id === appId);
    state.selectedApp = app;
    state.requestStep = 1;

    // Reset step visibility
    document.getElementById('request-step-1').classList.remove('hidden');
    document.getElementById('request-step-2').classList.add('hidden');
    document.getElementById('request-step-3').classList.add('hidden');

    // Update app names in the modal
    document.getElementById('request-app-name-1').textContent = app.name;
    document.getElementById('request-app-name-2').textContent = app.name;

    // Update title
    document.getElementById('request-step-title').textContent = 'Request Access: Step 1/3';

    // Show modal
    const modal = document.getElementById('request-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeRequestModal() {
    document.getElementById('request-modal').classList.remove('flex');
    document.getElementById('request-modal').classList.add('hidden');
    state.selectedApp = null;
    state.requestStep = 1;
}

function nextRequestStep() {
    if (state.requestStep === 1) {
        const justification = document.getElementById('justification').value.trim();
        if (justification.length < 5) {
            document.getElementById('justification').focus();
            alert("Please provide a brief justification to proceed.");
            return;
        }
        // Move to Step 2
        document.getElementById('request-step-1').classList.add('hidden');
        document.getElementById('request-step-2').classList.remove('hidden');
        document.getElementById('request-step-title').textContent = 'Review & Confirmation: Step 2/3';
        state.requestStep = 2;
    }
    // Step 2 is 'Submit Request'
}

function prevRequestStep() {
    if (state.requestStep === 2) {
        // Move back to Step 1
        document.getElementById('request-step-2').classList.add('hidden');
        document.getElementById('request-step-1').classList.remove('hidden');
        document.getElementById('request-step-title').textContent = 'Request Access: Step 1/3';
        state.requestStep = 1;
    }
}

function submitRequest() {
    // Find the app and change its status in the state
    const appIndex = state.apps.findIndex(a => a.id === state.selectedApp.id);
    if (appIndex !== -1) {
        state.apps[appIndex].status = 'Request Pending';
    }

    // Move to Step 3 (Confirmation)
    document.getElementById('request-step-2').classList.add('hidden');
    document.getElementById('request-step-3').classList.remove('hidden');
    document.getElementById('request-step-title').textContent = 'Request Submitted: Step 3/3';
    state.requestStep = 3;
    render(); // Re-render the catalog in the background to reflect status change
}

function navigateToMyAccess() {
    closeRequestModal();
    changeView('my_access');
}


// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    // Event listeners for global navigation
    document.getElementById('nav-catalog').addEventListener('click', () => changeView('catalog'));
    document.getElementById('nav-my-access').addEventListener('click', () => changeView('my_access'));
    
    // Initial render
    changeView('catalog');
});