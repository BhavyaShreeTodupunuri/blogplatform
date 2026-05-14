// ===== AUTH HELPERS =====
function getUser() {
    const user = localStorage.getItem('blog_user');
    return user ? JSON.parse(user) : null;
}

function getToken() {
    return localStorage.getItem('blog_token');
}

function logout() {
    localStorage.removeItem('blog_token');
    localStorage.removeItem('blog_user');
    window.location.href = 'index.html';
}

// ===== TOAST =====
function showToast(message, type = 'success') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ===== FORMAT DATE =====
function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
}

// ===== NAVBAR =====
function updateNavbar() {
    const user = getUser();
    const navAuth = document.getElementById('navAuth');
    if (!navAuth) return;

    if (user) {
        navAuth.innerHTML = `
            <div class="nav-user-menu">
                <button class="nav-user-btn" onclick="toggleUserMenu()">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=c8b4e8&color=fff&size=100" alt="${user.name}" class="nav-avatar">
                    <span>${user.name.split(' ')[0]}</span>
                    <i class="fas fa-chevron-down"></i>
                </button>
                <div class="user-dropdown" id="userDropdown">
                    <div class="dropdown-header">
                        <p class="dropdown-name">${user.name}</p>
                        <p class="dropdown-role">${user.role === 'admin' ? '👑 Admin' : '✍️ Writer'}</p>
                    </div>
                    <a href="create-post.html"><i class="fas fa-pen"></i> Write Post</a>
                    <a href="my-posts.html"><i class="fas fa-file-alt"></i> My Posts</a>
                    ${user.role === 'admin' ? '<a href="admin.html"><i class="fas fa-crown"></i> Admin Panel</a>' : ''}
                    <div class="dropdown-divider"></div>
                    <a href="#" onclick="logout()"><i class="fas fa-sign-out-alt"></i> Logout</a>
                </div>
            </div>`;
    } else {
        navAuth.innerHTML = `
            <a href="login.html" class="btn-nav-login">Login</a>
            <a href="login.html" class="btn-nav-signup">Get Started</a>`;
    }
}

function toggleUserMenu() {
    document.getElementById('userDropdown')?.classList.toggle('open');
}

// Close dropdown on outside click
document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-user-menu')) {
        document.getElementById('userDropdown')?.classList.remove('open');
    }
});

// Navbar scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    navbar?.classList.toggle('scrolled', window.scrollY > 20);
});

// ===== POST CARD =====
function createPostCard(post) {
    return `
        <article class="post-card" onclick="window.location='post.html?id=${post.id}'">
            <div class="post-card-img">
                <img src="${post.image}" alt="${post.title}" loading="lazy">
                <span class="post-category-badge">${post.category}</span>
            </div>
            <div class="post-card-body">
                <div class="post-meta">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(post.author)}&background=c8b4e8&color=fff&size=100" alt="${post.author}" class="post-author-avatar">
                    <span>${post.author}</span>
                    <span class="meta-dot">·</span>
                    <span>${formatDate(post.createdAt)}</span>
                </div>
                <h3 class="post-title">${post.title}</h3>
                <p class="post-excerpt">${post.excerpt}</p>
                <div class="post-footer">
                    <div class="post-tags">
                        ${(post.tags || []).slice(0, 2).map(tag => `<span class="tag">#${tag}</span>`).join('')}
                    </div>
                    <div class="post-likes">
                        <i class="fas fa-heart"></i>
                        <span>${post.likes}</span>
                    </div>
                </div>
            </div>
        </article>`;
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    updateNavbar();
});