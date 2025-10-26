let bugs = [
    {
        id: 1,
        title: "Login button not responding on mobile",
        description: "The login button doesn't work on iOS Safari",
        status: "open",
        priority: "high",
        assignee: "Sarah Chen",
        reporter: "Mike Johnson",
        createdAt: "2025-10-05",
        tags: ["mobile", "authentication"]
    },
    {
        id: 2,
        title: "Dashboard loading slowly",
        description: "Dashboard takes 10+ seconds to load with large datasets",
        status: "in-progress",
        priority: "medium",
        assignee: "Alex Kumar",
        reporter: "Emily Davis",
        createdAt: "2025-10-06",
        tags: ["performance", "dashboard"]
    },
    {
        id: 3,
        title: "Export CSV feature broken",
        description: "CSV export generates corrupted files",
        status: "resolved",
        priority: "high",
        assignee: "Sarah Chen",
        reporter: "Tom Wilson",
        createdAt: "2025-10-04",
        tags: ["export", "data"]
    }
];

let editingBugId = null;
let currentUser = null;


const DEMO_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};


const statusIcons = {
    'open': '⚠️',
    'in-progress': '🕐',
    'resolved': '✅'
};


window.addEventListener('DOMContentLoaded', function() {
    const savedUser = sessionStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = savedUser;
        showApp();
    }
});


document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    if (username === DEMO_CREDENTIALS.username && password === DEMO_CREDENTIALS.password) {
        currentUser = username;
        sessionStorage.setItem('currentUser', username);
        showApp();
    } else {
        alert('Invalid credentials! Please use:\nUsername: admin\nPassword: admin123');
    }
});


function showApp() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('appScreen').style.display = 'block';
    document.getElementById('userName').textContent = currentUser;
    document.getElementById('bugReporter').value = currentUser;
    renderBugs();
}


function logout() {
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        sessionStorage.removeItem('currentUser');
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('appScreen').style.display = 'none';
        document.getElementById('loginForm').reset();
    }
}


function renderBugs() {
    const bugsList = document.getElementById('bugsList');
    const filteredBugs = getFilteredBugs();

    if (filteredBugs.length === 0) {
        bugsList.innerHTML = `
            <div class="empty-state">
                <div class="icon">🐛</div>
                <h3>No bugs found</h3>
                <p>Try adjusting your filters or report a new bug</p>
            </div>
        `;
        return;
    }

    bugsList.innerHTML = filteredBugs.map(bug => `
        <div class="bug-card">
            <div class="bug-header">
                <div class="bug-icon ${bug.status}">
                    ${statusIcons[bug.status]}
                </div>
                <div class="bug-content">
                    <h3 class="bug-title">${escapeHtml(bug.title)}</h3>
                    <p class="bug-description">${escapeHtml(bug.description)}</p>
                    
                    <div class="bug-badges">
                        <span class="badge status-${bug.status}">${bug.status.replace('-', ' ')}</span>
                        <span class="badge priority-${bug.priority}">${bug.priority} priority</span>
                        ${bug.tags.map(tag => `<span class="badge tag">#${escapeHtml(tag)}</span>`).join('')}
                    </div>
                    
                    <div class="bug-meta">
                        <span>Assigned: <strong>${escapeHtml(bug.assignee || 'Unassigned')}</strong></span>
                        <span>Reporter: <strong>${escapeHtml(bug.reporter)}</strong></span>
                        <span>Created: <strong>${bug.createdAt}</strong></span>
                    </div>
                </div>
                <div class="bug-actions">
                    <button class="btn-icon edit" onclick="editBug(${bug.id})" title="Edit bug">✏️</button>
                    <button class="btn-icon delete" onclick="deleteBug(${bug.id})" title="Delete bug">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');

    updateStats();
}


function updateStats() {
    document.getElementById('stat-total').textContent = bugs.length;
    document.getElementById('stat-open').textContent = bugs.filter(b => b.status === 'open').length;
    document.getElementById('stat-progress').textContent = bugs.filter(b => b.status === 'in-progress').length;
    document.getElementById('stat-resolved').textContent = bugs.filter(b => b.status === 'resolved').length;
}


function getFilteredBugs() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const priorityFilter = document.getElementById('priorityFilter').value;

    return bugs.filter(bug => {
        const matchesSearch = bug.title.toLowerCase().includes(search) ||
                            bug.description.toLowerCase().includes(search) ||
                            bug.tags.some(tag => tag.toLowerCase().includes(search));
        const matchesStatus = statusFilter === 'all' || bug.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || bug.priority === priorityFilter;
        
        return matchesSearch && matchesStatus && matchesPriority;
    });
}

function filterBugs() {
    renderBugs();
}


function openModal() {
    editingBugId = null;
    document.getElementById('modalTitle').textContent = 'Report New Bug';
    document.getElementById('bugForm').reset();
    document.getElementById('bugReporter').value = currentUser;
    document.getElementById('bugModal').classList.add('active');
}

function closeModal() {
    document.getElementById('bugModal').classList.remove('active');
    editingBugId = null;
}


function editBug(id) {
    const bug = bugs.find(b => b.id === id);
    if (!bug) return;

    editingBugId = id;
    document.getElementById('modalTitle').textContent = 'Edit Bug';
    document.getElementById('bugTitle').value = bug.title;
    document.getElementById('bugDescription').value = bug.description;
    document.getElementById('bugStatus').value = bug.status;
    document.getElementById('bugPriority').value = bug.priority;
    document.getElementById('bugAssignee').value = bug.assignee;
    document.getElementById('bugReporter').value = bug.reporter;
    document.getElementById('bugTags').value = bug.tags.join(', ');
    
    document.getElementById('bugModal').classList.add('active');
}


function deleteBug(id) {
    if (confirm('Are you sure you want to delete this bug?')) {
        bugs = bugs.filter(b => b.id !== id);
        renderBugs();
    }
}


function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}


document.getElementById('bugForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const title = document.getElementById('bugTitle').value.trim();
    const description = document.getElementById('bugDescription').value.trim();
    const status = document.getElementById('bugStatus').value;
    const priority = document.getElementById('bugPriority').value;
    const assignee = document.getElementById('bugAssignee').value.trim();
    const reporter = document.getElementById('bugReporter').value.trim();
    const tagsInput = document.getElementById('bugTags').value;
    const tags = tagsInput.split(',').map(t => t.trim()).filter(t => t);

   
    if (!title || !description || !reporter) {
        alert('Please fill in all required fields (Title, Description, Reporter)');
        return;
    }

    if (editingBugId) {
       
        const bugIndex = bugs.findIndex(b => b.id === editingBugId);
        bugs[bugIndex] = {
            ...bugs[bugIndex],
            title,
            description,
            status,
            priority,
            assignee,
            reporter,
            tags
        };
    } else {
        
        const newBug = {
            id: Date.now(),
            title,
            description,
            status,
            priority,
            assignee,
            reporter,
            tags,
            createdAt: new Date().toISOString().split('T')[0]
        };
        bugs.unshift(newBug);
    }

    closeModal();
    renderBugs();
});


document.getElementById('bugModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});