// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initMobileMenu();
    initProjectFilters();
    initSmoothScrolling();
    initContactForm();
    initScrollEffects();
    initProjectCards();
    initStatistics();
    initSearchFunctionality();
    initAuthentication();
});

// Mobile Menu Functionality
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close menu when clicking on a link
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

// Project Filtering System
function initProjectFilters() {
    const filterTabs = document.querySelectorAll('.filter-tab');
    const projectCards = document.querySelectorAll('.project-card');
    
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            filterTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            this.classList.add('active');
            
            const category = this.textContent.trim();
            filterProjects(category);
        });
    });
    
    function filterProjects(category) {
        const searchTerm = document.getElementById('projectSearch').value.toLowerCase();
        const difficultyFilter = document.getElementById('difficultyFilter').value;
        const technologyFilter = document.getElementById('technologyFilter').value;
        
        projectCards.forEach(card => {
            const cardCategory = card.querySelector('.project-category').textContent.trim();
            const title = card.querySelector('.project-title').textContent.toLowerCase();
            const description = card.querySelector('.project-description').textContent.toLowerCase();
            const difficulty = card.querySelector('.project-difficulty').textContent;
            const tags = Array.from(card.querySelectorAll('.tag')).map(tag => tag.textContent);
            
            // Check category filter
            const matchesCategory = category === 'All Projects' || cardCategory === category;
            
            // Check search term
            const matchesSearch = !searchTerm || 
                title.includes(searchTerm) || 
                description.includes(searchTerm) ||
                tags.some(tag => tag.toLowerCase().includes(searchTerm));
                
            // Check difficulty filter
            const matchesDifficulty = !difficultyFilter || difficulty === difficultyFilter;
            
            // Check technology filter
            const matchesTechnology = !technologyFilter || tags.includes(technologyFilter);
            
            if (matchesCategory && matchesSearch && matchesDifficulty && matchesTechnology) {
                card.style.display = 'block';
                card.style.animation = 'fadeInUp 0.5s ease';
            } else {
                card.style.display = 'none';
            }
        });
        
        // Update results count
        updateResultsCount();
    }
}

// Smooth Scrolling for Navigation Links
function initSmoothScrolling() {
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetSection.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Contact Form Handling
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(this);
            const name = formData.get('name');
            const email = formData.get('email');
            const role = formData.get('role');
            const subject = formData.get('subject');
            const message = formData.get('message');
            
            // Basic validation
            if (!name || !email || !message) {
                showNotification('Please fill in all required fields.', 'error');
                return;
            }
            
            if (!isValidEmail(email)) {
                showNotification('Please enter a valid email address.', 'error');
                return;
            }
            
            // Simulate form submission
            showNotification('Sending message...', 'info');
            
            setTimeout(() => {
                showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
                contactForm.reset();
            }, 2000);
        });
    }
}

// Email validation helper
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element 
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.remove();
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Scroll Effects and Animations
function initScrollEffects() {
    // Header background change on scroll
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            header.style.background = 'rgba(102, 126, 234, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
            header.style.backdropFilter = 'none';
        }
    });
    
    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animateElements = document.querySelectorAll('.about-card, .project-card, .service-card');
    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Project Cards Interactive Features
function initProjectCards() {
    const projectCards = document.querySelectorAll('.project-card');
    
    projectCards.forEach(card => {
        const applyBtn = card.querySelector('.btn-primary');
        
        if (applyBtn) {
            applyBtn.addEventListener('click', function(e) {
                e.preventDefault();
                
                const projectTitle = card.querySelector('.project-title').textContent;
                const projectCategory = card.querySelector('.project-category').textContent;
                
                // Show application modal or redirect
                showProjectApplication(projectTitle, projectCategory);
            });
        }
        
        // Add hover effects
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

// Project Application Modal
function showProjectApplication(projectTitle, category) {
    const modal = document.createElement('div');
    modal.className = 'project-modal';
    modal.innerHTML = `
        <div class="modal-overlay">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Apply for: ${projectTitle}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <p><strong>Category:</strong> ${category}</p>
                    <form id="applicationForm">
                        <div class="form-group">
                            <label for="applicantName">Your Name *</label>
                            <input type="text" id="applicantName" required>
                        </div>
                        <div class="form-group">
                            <label for="applicantEmail">Email *</label>
                            <input type="email" id="applicantEmail" required>
                        </div>
                        <div class="form-group">
                            <label for="applicantSkills">Relevant Skills *</label>
                            <textarea id="applicantSkills" placeholder="List your skills related to this project..." required></textarea>
                        </div>
                        <div class="form-group">
                            <label for="applicantExperience">Experience Level</label>
                            <select id="applicantExperience">
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="applicantMotivation">Why are you interested in this project? *</label>
                            <textarea id="applicantMotivation" placeholder="Tell us why you want to work on this project..." required></textarea>
                        </div>
                        <div class="modal-actions">
                            <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
                            <button type="submit" class="btn btn-primary">Submit Application</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;
    
    // Add modal styles
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 10000;
        animation: fadeIn 0.3s ease;
    `;
    
    document.body.appendChild(modal);
    
    // Handle form submission
    const applicationForm = modal.querySelector('#applicationForm');
    applicationForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        showNotification('Application submitted successfully! Project owner will contact you soon.', 'success');
        closeModal();
    });
    
    // Close modal functionality
    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', closeModal);
    
    // Close on overlay click
    const overlay = modal.querySelector('.modal-overlay');
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            closeModal();
        }
    });
}

// Close modal function
function closeModal() {
    const modal = document.querySelector('.project-modal');
    if (modal) {
        modal.remove();
    }
}

// Animated Statistics Counter
function initStatistics() {
    const stats = document.querySelectorAll('.text-center .text-center > div > div:first-child');
    
    const observerOptions = {
        threshold: 0.5
    };
    
    const statsObserver = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                statsObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    stats.forEach(stat => {
        statsObserver.observe(stat);
    });
}

function animateCounter(element) {
    const target = parseInt(element.textContent.replace(/\D/g, ''));
    const suffix = element.textContent.replace(/\d/g, '');
    let current = 0;
    const increment = target / 50;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current) + suffix;
    }, 30);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    .modal-overlay {
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        padding: 20px;
    }
    
    .modal-content {
        background: white;
        border-radius: 12px;
        max-width: 500px;
        width: 100%;
        max-height: 90vh;
        overflow-y: auto;
        animation: fadeIn 0.3s ease;
    }
    
    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 20px;
        border-bottom: 1px solid #eee;
    }
    
    .modal-header h3 {
        margin: 0;
        color: #2c3e50;
    }
    
    .modal-close {
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: #666;
    }
    
    .modal-body {
        padding: 20px;
    }
    
    .modal-actions {
        display: flex;
        gap: 10px;
        justify-content: flex-end;
        margin-top: 20px;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 18px;
        cursor: pointer;
        margin-left: 10px;
    }
    
    @media (max-width: 768px) {
        .modal-content {
            margin: 10px;
            max-height: 95vh;
        }
        
        .modal-actions {
            flex-direction: column;
        }
    }
`;

document.head.appendChild(style);

// Export functions for global access
window.closeModal = closeModal;
window.showNotification = showNotification;
window.showDownloadModal = showDownloadModal;
window.downloadProjectCode = downloadProjectCode;

// Download System Functionality
function showDownloadModal(projectTitle, category) {
    const modal = document.createElement('div');
    modal.className = 'download-modal';
    modal.innerHTML = `
        <div class="modal-overlay">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>📥 Download Source Code</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="project-info">
                        <h4>${projectTitle}</h4>
                        <p><strong>Category:</strong> ${category}</p>
                    </div>
                    
                    <div class="download-options">
                        <h5>Choose Download Option:</h5>
                        
                        <div class="download-option">
                            <div class="option-header">
                                <span class="option-icon">📦</span>
                                <div>
                                    <h6>Complete Project Package</h6>
                                    <p>Full source code with documentation and setup instructions</p>
                                </div>
                            </div>
                            <button class="btn btn-primary" onclick="downloadProjectCode('${projectTitle}', 'complete')">
                                Download Complete Package
                            </button>
                        </div>
                        
                        <div class="download-option">
                            <div class="option-header">
                                <span class="option-icon">📄</span>
                                <div>
                                    <h6>Source Code Only</h6>
                                    <p>Just the source code files without documentation</p>
                                </div>
                            </div>
                            <button class="btn btn-secondary" onclick="downloadProjectCode('${projectTitle}', 'source')">
                                Download Source Code
                            </button>
                        </div>
                        
                        <div class="download-option">
                            <div class="option-header">
                                <span class="option-icon">📚</span>
                                <div>
                                    <h6>Documentation & Guide</h6>
                                    <p>Setup instructions, API documentation, and user guide</p>
                                </div>
                            </div>
                            <button class="btn btn-secondary" onclick="downloadProjectCode('${projectTitle}', 'docs')">
                                Download Documentation
                            </button>
                        </div>
                    </div>
                    
                    <div class="download-info">
                        <h5>📋 What's Included:</h5>
                        <ul>
                            <li>✅ Complete source code with comments</li>
                            <li>✅ Step-by-step setup instructions</li>
                            <li>✅ Dependencies and requirements</li>
                            <li>✅ API documentation (if applicable)</li>
                            <li>✅ Testing instructions</li>
                            <li>✅ Deployment guide</li>
                        </ul>
                    </div>
                    
                    <div class="download-note">
                        <p><strong>Note:</strong> This is a learning resource. Please respect the project owner's intellectual property and use this code for educational purposes only.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add modal styles
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 10000;
        animation: fadeIn 0.3s ease;
    `;
    
    document.body.appendChild(modal);
    
    // Close modal functionality
    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => {
        modal.remove();
    });
    
    // Close on overlay click
    const overlay = modal.querySelector('.modal-overlay');
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            modal.remove();
        }
    });
}

function downloadProjectCode(projectTitle, downloadType) {
    // Simulate download process
    showNotification('Preparing download...', 'info');
    
    setTimeout(() => {
        // Create a sample file content based on project type
        let fileName, fileContent;
        
        switch(downloadType) {
            case 'complete':
                fileName = `${projectTitle.replace(/\s+/g, '_')}_Complete_Package.zip`;
                fileContent = `# ${projectTitle} - Complete Package

## 📦 Contents
- Source code files
- Documentation
- Setup instructions
- Dependencies list
- Testing files
- Deployment guide

## 🚀 Quick Start
1. Extract the package
2. Install dependencies
3. Follow setup instructions
4. Run the application

## 📚 Documentation
See the docs/ folder for detailed documentation.

## 🤝 Support
For questions, contact the project owner through our platform.

---
Generated by ProjectWorld - Online Project Marketplace
`;
                break;
                
            case 'source':
                fileName = `${projectTitle.replace(/\s+/g, '_')}_Source_Code.zip`;
                fileContent = `# ${projectTitle} - Source Code

## 📁 Source Files
- Main application files
- Configuration files
- Assets and resources

## 🔧 Setup
1. Install required dependencies
2. Configure environment variables
3. Run the application

---
Generated by ProjectWorld - Online Project Marketplace
`;
                break;
                
            case 'docs':
                fileName = `${projectTitle.replace(/\s+/g, '_')}_Documentation.pdf`;
                fileContent = `# ${projectTitle} - Documentation

## 📖 Table of Contents
1. Project Overview
2. Installation Guide
3. Configuration
4. API Reference
5. Testing Guide
6. Deployment Instructions
7. Troubleshooting

## 🎯 Project Overview
${projectTitle} is a comprehensive solution that demonstrates modern development practices and technologies.

## 🛠️ Installation
Detailed step-by-step installation instructions...

## 🔌 Configuration
Environment setup and configuration options...

## 📡 API Reference
Complete API documentation with examples...

## 🧪 Testing
How to run tests and validate functionality...

## 🚀 Deployment
Production deployment guide...

---
Generated by ProjectWorld - Online Project Marketplace
`;
                break;
        }
        
        // Create and trigger download
        const blob = new Blob([fileContent], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        // Show success notification
        showNotification(`✅ ${fileName} downloaded successfully!`, 'success');
        
        // Track download analytics
        trackDownload(projectTitle, downloadType);
        
        // Close modal
        const modal = document.querySelector('.download-modal');
        if (modal) {
            modal.remove();
        }
    }, 1500);
}

function trackDownload(projectTitle, downloadType) {
    // Analytics tracking (in a real app, this would send data to analytics service)
    console.log(`Download tracked: ${projectTitle} - ${downloadType}`);
    
    // You could integrate with Google Analytics, Mixpanel, etc.
    // Example:
    // gtag('event', 'download', {
    //     'project_title': projectTitle,
    //     'download_type': downloadType
    // });
}

// Add CSS for download modal
const downloadStyles = document.createElement('style');
downloadStyles.textContent = `
    .download-options {
        margin: 2rem 0;
    }
    
    .download-option {
        border: 2px solid #e1e8ed;
        border-radius: 12px;
        padding: 1.5rem;
        margin-bottom: 1rem;
        transition: all 0.3s ease;
    }
    
    .download-option:hover {
        border-color: #667eea;
        box-shadow: 0 5px 15px rgba(102, 126, 234, 0.1);
    }
    
    .option-header {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        margin-bottom: 1rem;
    }
    
    .option-icon {
        font-size: 2rem;
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }
    
    .option-header h6 {
        margin: 0 0 0.5rem 0;
        color: #2c3e50;
        font-size: 1.1rem;
    }
    
    .option-header p {
        margin: 0;
        color: #666;
        font-size: 0.9rem;
    }
    
    .download-info {
        background: #f8f9fa;
        padding: 1.5rem;
        border-radius: 8px;
        margin: 1.5rem 0;
    }
    
    .download-info h5 {
        margin: 0 0 1rem 0;
        color: #2c3e50;
    }
    
    .download-info ul {
        margin: 0;
        padding-left: 1.5rem;
    }
    
    .download-info li {
        margin-bottom: 0.5rem;
        color: #666;
    }
    
    .download-note {
        background: #fff3cd;
        border: 1px solid #ffeaa7;
        border-radius: 8px;
        padding: 1rem;
        margin-top: 1.5rem;
    }
    
    .download-note p {
        margin: 0;
        color: #856404;
        font-size: 0.9rem;
    }
    
    .project-info {
        text-align: center;
        margin-bottom: 2rem;
        padding-bottom: 1.5rem;
        border-bottom: 1px solid #eee;
    }
    
    .project-info h4 {
        margin: 0 0 0.5rem 0;
        color: #2c3e50;
        font-size: 1.3rem;
    }
    
    .project-info p {
        margin: 0;
        color: #666;
    }
    
    @media (max-width: 768px) {
        .option-header {
            flex-direction: column;
            text-align: center;
        }
        
        .download-option {
            padding: 1rem;
        }
    }
`;

document.head.appendChild(downloadStyles);

// Search Functionality
function initSearchFunctionality() {
    const searchInput = document.getElementById('projectSearch');
    
    if (searchInput) {
        // Real-time search as user types
        searchInput.addEventListener('input', debounce(performSearch, 300));
        
        // Search on Enter key
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

// Debounce function to limit search frequency
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Perform search function
function performSearch() {
    const searchTerm = document.getElementById('projectSearch').value.toLowerCase();
    const difficultyFilter = document.getElementById('difficultyFilter').value;
    const technologyFilter = document.getElementById('technologyFilter').value;
    const projectCards = document.querySelectorAll('.project-card');
    const resultsInfo = document.getElementById('searchResultsInfo');
    const resultsCount = document.getElementById('resultsCount');
    
    let visibleCount = 0;
    let hasResults = false;
    
    projectCards.forEach(card => {
        const title = card.querySelector('.project-title').textContent.toLowerCase();
        const description = card.querySelector('.project-description').textContent.toLowerCase();
        const category = card.querySelector('.project-category').textContent;
        const difficulty = card.querySelector('.project-difficulty').textContent;
        const tags = Array.from(card.querySelectorAll('.tag')).map(tag => tag.textContent);
        
        // Check if card matches search criteria
        const matchesSearch = !searchTerm || 
            title.includes(searchTerm) || 
            description.includes(searchTerm) ||
            tags.some(tag => tag.toLowerCase().includes(searchTerm));
            
        const matchesDifficulty = !difficultyFilter || difficulty === difficultyFilter;
        const matchesTechnology = !technologyFilter || tags.includes(technologyFilter);
        
        if (matchesSearch && matchesDifficulty && matchesTechnology) {
            card.classList.remove('hidden');
            card.classList.add('highlight');
            visibleCount++;
            hasResults = true;
            
            // Remove highlight after animation
            setTimeout(() => {
                card.classList.remove('highlight');
            }, 600);
        } else {
            card.classList.add('hidden');
        }
    });
    
    // Update results info
    if (searchTerm || difficultyFilter || technologyFilter) {
        resultsInfo.style.display = 'block';
        
        if (hasResults) {
            resultsCount.textContent = `Found ${visibleCount} project${visibleCount !== 1 ? 's' : ''} matching your search`;
        } else {
            resultsCount.textContent = 'No projects found matching your search criteria';
            showNoResultsMessage(searchTerm);
        }
    } else {
        resultsInfo.style.display = 'none';
        hideNoResultsMessage();
    }
}

// Show no results message with suggestions
function showNoResultsMessage(searchTerm) {
    // Remove existing no results message
    hideNoResultsMessage();
    
    const projectsGrid = document.querySelector('.projects-grid');
    const noResultsDiv = document.createElement('div');
    noResultsDiv.className = 'no-results';
    noResultsDiv.innerHTML = `
        <h3>🔍 No Projects Found</h3>
        <p>We couldn't find any projects matching "${searchTerm}". Try adjusting your search terms or filters.</p>
        <div class="suggested-searches">
            <span class="suggested-tag" onclick="searchByTag('React')">React</span>
            <span class="suggested-tag" onclick="searchByTag('Python')">Python</span>
            <span class="suggested-tag" onclick="searchByTag('Mobile')">Mobile</span>
            <span class="suggested-tag" onclick="searchByTag('AI')">AI/ML</span>
            <span class="suggested-tag" onclick="searchByTag('IoT')">IoT</span>
            <span class="suggested-tag" onclick="searchByTag('Web')">Web Development</span>
        </div>
    `;
    
    projectsGrid.appendChild(noResultsDiv);
}

// Hide no results message
function hideNoResultsMessage() {
    const existingNoResults = document.querySelector('.no-results');
    if (existingNoResults) {
        existingNoResults.remove();
    }
}

// Search by suggested tag
function searchByTag(tag) {
    document.getElementById('projectSearch').value = tag;
    performSearch();
}

// Clear all filters
function clearFilters() {
    document.getElementById('projectSearch').value = '';
    document.getElementById('difficultyFilter').value = '';
    document.getElementById('technologyFilter').value = '';
    
    // Reset category tabs
    const filterTabs = document.querySelectorAll('.filter-tab');
    filterTabs.forEach(tab => tab.classList.remove('active'));
    filterTabs[0].classList.add('active'); // "All Projects" tab
    
    // Show all projects
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach(card => {
        card.classList.remove('hidden');
    });
    
    // Hide results info
    document.getElementById('searchResultsInfo').style.display = 'none';
    hideNoResultsMessage();
    
    // Show notification
    showNotification('All filters cleared!', 'info');
}

// Update results count
function updateResultsCount() {
    const visibleCards = document.querySelectorAll('.project-card:not(.hidden)');
    const resultsInfo = document.getElementById('searchResultsInfo');
    const resultsCount = document.getElementById('resultsCount');
    
    if (visibleCards.length > 0) {
        resultsInfo.style.display = 'block';
        resultsCount.textContent = `Showing ${visibleCards.length} project${visibleCards.length !== 1 ? 's' : ''}`;
    } else {
        resultsInfo.style.display = 'none';
    }
}

// Export search functions for global access
window.performSearch = performSearch;
window.clearFilters = clearFilters;
window.searchByTag = searchByTag;

// Authentication System
function initAuthentication() {
    // Check if user is already logged in
    checkAuthStatus();
    
    // Initialize auth forms
    initLoginForm();
    initSignupForm();
    initPasswordStrength();
}

// Check authentication status
function checkAuthStatus() {
    const user = JSON.parse(localStorage.getItem('projectworld_user'));
    if (user) {
        showUserMenu(user);
    } else {
        showAuthButtons();
    }
}

// Show user menu when logged in
function showUserMenu(user) {
    const authButtons = document.querySelector('.auth-buttons');
    const userMenu = document.querySelector('.user-menu');
    const userName = document.querySelector('.user-name');
    
    if (authButtons) authButtons.style.display = 'none';
    if (userMenu) {
        userMenu.style.display = 'block';
        if (userName) userName.textContent = user.name;
    }
}

// Show auth buttons when logged out
function showAuthButtons() {
    const authButtons = document.querySelector('.auth-buttons');
    const userMenu = document.querySelector('.user-menu');
    
    if (authButtons) authButtons.style.display = 'flex';
    if (userMenu) userMenu.style.display = 'none';
}

// Show login modal
function showLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
    document.getElementById('loginEmail').focus();
}

// Show signup modal
function showSignupModal() {
    document.getElementById('signupModal').style.display = 'block';
    document.getElementById('signupName').focus();
}

// Close auth modal
function closeAuthModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Switch between login and signup
function switchToSignup() {
    closeAuthModal('loginModal');
    showSignupModal();
}

function switchToLogin() {
    closeAuthModal('signupModal');
    showLoginModal();
}

// Initialize login form
function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            const rememberMe = document.getElementById('rememberMe').checked;
            
            // Basic validation
            if (!email || !password) {
                showNotification('Please fill in all fields.', 'error');
                return;
            }
            
            if (!isValidEmail(email)) {
                showNotification('Please enter a valid email address.', 'error');
                return;
            }
            
            // Simulate login process
            showNotification('Logging in...', 'info');
            
            setTimeout(() => {
                // Create user object
                const user = {
                    id: Date.now(),
                    name: email.split('@')[0],
                    email: email,
                    role: 'student',
                    joinDate: new Date().toISOString()
                };
                
                // Store user data
                localStorage.setItem('projectworld_user', JSON.stringify(user));
                if (rememberMe) {
                    localStorage.setItem('projectworld_remember', 'true');
                }
                
                // Update UI
                showUserMenu(user);
                closeAuthModal('loginModal');
                showNotification('Welcome back! You are now logged in.', 'success');
                
                // Reset form
                loginForm.reset();
            }, 1500);
        });
    }
}

// Initialize signup form
function initSignupForm() {
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const role = document.getElementById('signupRole').value;
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('signupConfirmPassword').value;
            const agreeTerms = document.getElementById('agreeTerms').checked;
            
            // Validation
            if (!name || !email || !role || !password || !confirmPassword) {
                showNotification('Please fill in all required fields.', 'error');
                return;
            }
            
            if (!isValidEmail(email)) {
                showNotification('Please enter a valid email address.', 'error');
                return;
            }
            
            if (password !== confirmPassword) {
                showNotification('Passwords do not match.', 'error');
                return;
            }
            
            if (password.length < 8) {
                showNotification('Password must be at least 8 characters long.', 'error');
                return;
            }
            
            if (!agreeTerms) {
                showNotification('Please agree to the Terms of Service and Privacy Policy.', 'error');
                return;
            }
            
            // Simulate signup process
            showNotification('Creating your account...', 'info');
            
            setTimeout(() => {
                // Create user object
                const user = {
                    id: Date.now(),
                    name: name,
                    email: email,
                    role: role,
                    joinDate: new Date().toISOString(),
                    applications: [],
                    projects: [],
                    downloads: 0
                };
                
                // Store user data
                localStorage.setItem('projectworld_user', JSON.stringify(user));
                
                // Update UI
                showUserMenu(user);
                closeAuthModal('signupModal');
                showNotification('Account created successfully! Welcome to ProjectWorld!', 'success');
                
                // Reset form
                signupForm.reset();
            }, 2000);
        });
    }
}

// Password strength checker
function initPasswordStrength() {
    const passwordInput = document.getElementById('signupPassword');
    const strengthIndicator = document.getElementById('passwordStrength');
    
    if (passwordInput && strengthIndicator) {
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            const strength = checkPasswordStrength(password);
            
            strengthIndicator.className = 'password-strength ' + strength.level;
        });
    }
}

function checkPasswordStrength(password) {
    let score = 0;
    
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    
    if (score < 2) return { level: 'weak', score: score };
    if (score < 3) return { level: 'fair', score: score };
    if (score < 5) return { level: 'good', score: score };
    return { level: 'strong', score: score };
}

// Logout function
function logout() {
    localStorage.removeItem('projectworld_user');
    localStorage.removeItem('projectworld_remember');
    
    showAuthButtons();
    showNotification('You have been logged out successfully.', 'info');
}

// User dashboard functions
function showUserDashboard() {
    const user = JSON.parse(localStorage.getItem('projectworld_user'));
    if (!user) {
        showNotification('Please log in to access your dashboard.', 'error');
        return;
    }
    
    // Update dashboard stats
    updateDashboardStats(user);
    
    // Show dashboard modal
    document.getElementById('userDashboardModal').style.display = 'block';
}

function updateDashboardStats(user) {
    document.getElementById('applicationsCount').textContent = user.applications ? user.applications.length : 0;
    document.getElementById('projectsCount').textContent = user.projects ? user.projects.length : 0;
    document.getElementById('downloadsCount').textContent = user.downloads || 0;
}

function showUserProfile() {
    showNotification('Profile page coming soon!', 'info');
}

function showUserApplications() {
    showNotification('Applications page coming soon!', 'info');
}

function showUserProjects() {
    showNotification('My Projects page coming soon!', 'info');
}

// Social authentication (placeholder functions)
function showForgotPassword() {
    showNotification('Password reset feature coming soon!', 'info');
}

function showTerms() {
    showNotification('Terms of Service page coming soon!', 'info');
}

function showPrivacy() {
    showNotification('Privacy Policy page coming soon!', 'info');
}

// Export auth functions for global access
window.showLoginModal = showLoginModal;
window.showSignupModal = showSignupModal;
window.closeAuthModal = closeAuthModal;
window.switchToSignup = switchToSignup;
window.switchToLogin = switchToLogin;
window.logout = logout;
window.showUserDashboard = showUserDashboard;
window.showUserProfile = showUserProfile;
window.showUserApplications = showUserApplications;
window.showUserProjects = showUserProjects;
window.showForgotPassword = showForgotPassword;
window.showTerms = showTerms;
window.showPrivacy = showPrivacy;

// Project Details Modal Functions
function showProjectDetails(projectName, category, difficulty) {
    const modal = document.getElementById('projectDetailsModal');
    const title = document.getElementById('projectDetailsTitle');
    const categoryEl = document.getElementById('projectCategory');
    const difficultyEl = document.getElementById('projectDifficulty');
    
    // Set basic project info
    title.textContent = projectName;
    categoryEl.textContent = category;
    difficultyEl.textContent = difficulty;
    
    // Get project data based on name and category
    const projectData = getProjectData(projectName, category);
    
    // Update modal content with project-specific data
    updateProjectDetailsContent(projectData);
    
    // Show modal
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Add animation
    setTimeout(() => {
        modal.querySelector('.modal-content').style.transform = 'translateY(0)';
        modal.querySelector('.modal-content').style.opacity = '1';
    }, 10);
}

function closeProjectDetails() {
    const modal = document.getElementById('projectDetailsModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function getProjectData(projectName, category) {
    // Project database with detailed information
    const projectDatabase = {
        'E-commerce Dashboard': {
            duration: '4-6 weeks',
            teamSize: '1-3 students',
            overview: 'This comprehensive e-commerce dashboard project will teach you modern web development practices while building a real-world application. You\'ll work with React for the frontend, Node.js for the backend, and MongoDB for data storage.',
            learningOutcomes: [
                'React component architecture and state management',
                'RESTful API development with Express.js',
                'Database design and MongoDB integration',
                'Real-time data visualization with Chart.js',
                'User authentication and authorization',
                'Responsive design and mobile optimization'
            ],
            technicalSkills: [
                'Basic knowledge of JavaScript/ES6',
                'Understanding of HTML/CSS',
                'Familiarity with React basics',
                'Basic understanding of APIs'
            ],
            toolsSoftware: [
                'VS Code or similar code editor',
                'Node.js (v14 or higher)',
                'MongoDB Community Edition',
                'Git for version control'
            ],
            features: [
                { icon: '📊', title: 'Analytics Dashboard', description: 'Real-time sales analytics and performance metrics' },
                { icon: '📦', title: 'Inventory Management', description: 'Product catalog with stock tracking and alerts' },
                { icon: '👥', title: 'User Management', description: 'Admin panel for user roles and permissions' },
                { icon: '📈', title: 'Reporting System', description: 'Generate and export business reports' }
            ],
            timeline: [
                { week: '1-2', title: 'Setup & Planning', description: 'Project setup, database design, and API planning' },
                { week: '3-4', title: 'Backend Development', description: 'API development, database integration, and authentication' },
                { week: '5-6', title: 'Frontend Development', description: 'React components, dashboard UI, and data visualization' },
                { week: '7-8', title: 'Testing & Deployment', description: 'Testing, bug fixes, and deployment preparation' }
            ],
            deliverables: [
                { icon: '💻', text: 'Fully functional e-commerce dashboard' },
                { icon: '📚', text: 'Complete documentation and setup guide' },
                { icon: '🎥', text: 'Demo video showcasing all features' },
                { icon: '📄', text: 'Project report and learning outcomes' }
            ]
        },
        'Mobile App Development': {
            duration: '6-8 weeks',
            teamSize: '2-4 students',
            overview: 'Develop a cross-platform mobile application using React Native. This project covers mobile UI/UX design, state management, API integration, and app store deployment.',
            learningOutcomes: [
                'React Native development fundamentals',
                'Mobile UI/UX design principles',
                'State management with Redux',
                'API integration and data handling',
                'Mobile app testing and debugging',
                'App store submission process'
            ],
            technicalSkills: [
                'JavaScript/ES6 knowledge',
                'Basic understanding of React',
                'Familiarity with mobile development concepts',
                'Understanding of APIs and JSON'
            ],
            toolsSoftware: [
                'React Native CLI',
                'Expo development tools',
                'Android Studio / Xcode',
                'VS Code with React Native extensions'
            ],
            features: [
                { icon: '📱', title: 'Cross-Platform App', description: 'Single codebase for iOS and Android' },
                { icon: '🎨', title: 'Modern UI Design', description: 'Beautiful and intuitive user interface' },
                { icon: '🔄', title: 'Real-time Sync', description: 'Data synchronization across devices' },
                { icon: '🔔', title: 'Push Notifications', description: 'User engagement through notifications' }
            ],
            timeline: [
                { week: '1-2', title: 'Project Setup & Design', description: 'Environment setup, UI/UX design, and project planning' },
                { week: '3-4', title: 'Core Development', description: 'Basic app structure and navigation implementation' },
                { week: '5-6', title: 'Feature Implementation', description: 'Core features and API integration' },
                { week: '7-8', title: 'Testing & Deployment', description: 'Testing, optimization, and app store preparation' }
            ],
            deliverables: [
                { icon: '📱', text: 'Fully functional mobile application' },
                { icon: '📚', text: 'Development documentation and guide' },
                { icon: '🎥', text: 'App demo and walkthrough video' },
                { icon: '📄', text: 'Technical documentation and API docs' }
            ]
        },
        'AI Chatbot': {
            duration: '3-4 weeks',
            teamSize: '1-2 students',
            overview: 'Build an intelligent chatbot using Python and natural language processing. Learn about AI/ML concepts, API integration, and conversational design.',
            learningOutcomes: [
                'Python programming fundamentals',
                'Natural Language Processing basics',
                'Machine learning concepts',
                'API development and integration',
                'Conversational UI design',
                'Data preprocessing and analysis'
            ],
            technicalSkills: [
                'Python programming knowledge',
                'Basic understanding of APIs',
                'Familiarity with web development',
                'Interest in AI/ML concepts'
            ],
            toolsSoftware: [
                'Python 3.8+',
                'Jupyter Notebook',
                'Flask or FastAPI',
                'Natural Language Toolkit (NLTK)'
            ],
            features: [
                { icon: '🤖', title: 'Intelligent Responses', description: 'AI-powered natural language understanding' },
                { icon: '💬', title: 'Multi-platform Support', description: 'Web, mobile, and messaging platform integration' },
                { icon: '📊', title: 'Analytics Dashboard', description: 'Conversation analytics and insights' },
                { icon: '🔧', title: 'Easy Customization', description: 'Simple training and customization process' }
            ],
            timeline: [
                { week: '1', title: 'Setup & Research', description: 'Environment setup and NLP research' },
                { week: '2', title: 'Core Development', description: 'Chatbot logic and API development' },
                { week: '3', title: 'Integration & Testing', description: 'Platform integration and testing' },
                { week: '4', title: 'Optimization & Deployment', description: 'Performance optimization and deployment' }
            ],
            deliverables: [
                { icon: '🤖', text: 'Functional AI chatbot application' },
                { icon: '📚', text: 'Technical documentation and API guide' },
                { icon: '🎥', text: 'Demo video and conversation examples' },
                { icon: '📄', text: 'Research paper and methodology' }
            ]
        }
    };
    
    return projectDatabase[projectName] || projectDatabase['E-commerce Dashboard'];
}

function updateProjectDetailsContent(projectData) {
    // Update duration and team size
    document.getElementById('projectDuration').textContent = projectData.duration;
    document.getElementById('projectTeamSize').textContent = projectData.teamSize;
    
    // Update overview and learning outcomes
    const descriptionEl = document.getElementById('projectDescriptionFull');
    descriptionEl.innerHTML = `
        <h4>Project Overview</h4>
        <p>${projectData.overview}</p>
        
        <h4>What You'll Learn</h4>
        <ul>
            ${projectData.learningOutcomes.map(outcome => `<li>${outcome}</li>`).join('')}
        </ul>
    `;
    
    // Update technical skills
    const technicalSkillsEl = document.getElementById('technicalSkills');
    technicalSkillsEl.innerHTML = projectData.technicalSkills.map(skill => `<li>${skill}</li>`).join('');
    
    // Update tools and software
    const toolsSoftwareEl = document.getElementById('toolsSoftware');
    toolsSoftwareEl.innerHTML = projectData.toolsSoftware.map(tool => `<li>${tool}</li>`).join('');
    
    // Update features
    const featuresEl = document.getElementById('projectFeatures');
    featuresEl.innerHTML = projectData.features.map(feature => `
        <div class="feature-item">
            <span class="feature-icon">${feature.icon}</span>
            <div>
                <h5>${feature.title}</h5>
                <p>${feature.description}</p>
            </div>
        </div>
    `).join('');
    
    // Update timeline
    const timelineEl = document.getElementById('projectTimeline');
    timelineEl.innerHTML = projectData.timeline.map((item, index) => `
        <div class="timeline-item">
            <div class="timeline-marker">${index + 1}</div>
            <div class="timeline-content">
                <h5>Week ${item.week}: ${item.title}</h5>
                <p>${item.description}</p>
            </div>
        </div>
    `).join('');
    
    // Update deliverables
    const deliverablesEl = document.getElementById('projectDeliverables');
    deliverablesEl.innerHTML = projectData.deliverables.map(deliverable => `
        <div class="deliverable-item">
            <span class="deliverable-icon">${deliverable.icon}</span>
            <span>${deliverable.text}</span>
        </div>
    `).join('');
}

function applyToProject() {
    if (!isLoggedIn()) {
        showNotification('Please log in to apply for projects', 'warning');
        closeProjectDetails();
        showAuthModal('loginModal');
        return;
    }
    
    const projectName = document.getElementById('projectDetailsTitle').textContent;
    const category = document.getElementById('projectCategory').textContent;
    
    // Add to user's applications
    const applications = JSON.parse(localStorage.getItem('userApplications') || '[]');
    const newApplication = {
        id: Date.now(),
        projectName,
        category,
        status: 'Pending',
        appliedDate: new Date().toISOString(),
        userId: getCurrentUser().id
    };
    
    applications.push(newApplication);
    localStorage.setItem('userApplications', JSON.stringify(applications));
    
    // Update dashboard
    updateUserDashboard();
    
    // Show success message
    showNotification(`Successfully applied for ${projectName}!`, 'success');
    closeProjectDetails();
    
    // Track analytics
    trackEvent('project_application', {
        project_name: projectName,
        category: category,
        user_id: getCurrentUser().id
    });
}

function shareProject() {
    const projectName = document.getElementById('projectDetailsTitle').textContent;
    const shareText = `Check out this amazing project: ${projectName} on ProjectWorld!`;
    const shareUrl = window.location.href;
    
    if (navigator.share) {
        navigator.share({
            title: projectName,
            text: shareText,
            url: shareUrl
        });
    } else {
        // Fallback: copy to clipboard
        const shareData = `${shareText}\n${shareUrl}`;
        navigator.clipboard.writeText(shareData).then(() => {
            showNotification('Project link copied to clipboard!', 'success');
        }).catch(() => {
            showNotification('Failed to copy link', 'error');
        });
    }
    
    // Track analytics
    trackEvent('project_share', {
        project_name: projectName,
        share_method: navigator.share ? 'native' : 'clipboard'
    });
}

// Close project details modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('projectDetailsModal');
    if (event.target === modal) {
        closeProjectDetails();
    }
});

// Close project details modal with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeProjectDetails();
    }
});

// Make functions globally accessible
window.showProjectDetails = showProjectDetails;
window.closeProjectDetails = closeProjectDetails;
window.applyToProject = applyToProject;
window.shareProject = shareProject;

// Collaboration System Functions
let currentConversation = null;
let selectedTeam = null;

function showCollaborationModal() {
    if (!isLoggedIn()) {
        showNotification('Please log in to access collaboration features', 'warning');
        showAuthModal('loginModal');
        return;
    }
    
    const modal = document.getElementById('collaborationModal');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Load initial data
    loadTeams();
    loadConversations();
    loadTeamRequests();
    
    // Add animation
    setTimeout(() => {
        modal.querySelector('.modal-content').style.transform = 'translateY(0)';
        modal.querySelector('.modal-content').style.opacity = '1';
    }, 10);
}

function closeCollaborationModal() {
    const modal = document.getElementById('collaborationModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    currentConversation = null;
    selectedTeam = null;
}

function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    // Load data based on tab
    switch(tabName) {
        case 'teams':
            loadTeams();
            loadTeamRequests();
            break;
        case 'messages':
            loadConversations();
            break;
        case 'create':
            // Form is already loaded
            break;
    }
}

// Team Management Functions
function loadTeams() {
    const teamsGrid = document.getElementById('teamsGrid');
    const teams = JSON.parse(localStorage.getItem('teams') || '[]');
    
    if (teams.length === 0) {
        teamsGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1; text-align: center; padding: 2rem; color: #718096;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">👥</div>
                <h4>No teams available</h4>
                <p>Be the first to create a team for your project!</p>
                <button class="btn btn-primary" onclick="switchTab('create')">Create Team</button>
            </div>
        `;
        return;
    }
    
    teamsGrid.innerHTML = teams.map(team => `
        <div class="team-card">
            <div class="team-header">
                <div>
                    <div class="team-name">${team.name}</div>
                    <div class="team-project">${team.project}</div>
                </div>
                <div class="team-status ${team.members.length >= team.maxSize ? 'full' : 'open'}">
                    ${team.members.length >= team.maxSize ? 'Full' : 'Open'}
                </div>
            </div>
            
            <div class="team-info">
                <div class="team-members">
                    ${team.members.map(member => `
                        <div class="member-avatar" title="${member.name}">
                            ${member.name.charAt(0).toUpperCase()}
                        </div>
                    `).join('')}
                    <span class="member-count">${team.members.length}/${team.maxSize} members</span>
                </div>
                
                <div class="team-skills">
                    ${team.requiredSkills.map(skill => `
                        <span class="skill-tag">${skill}</span>
                    `).join('')}
                </div>
                
                <div class="team-description">${team.description}</div>
            </div>
            
            <div class="team-actions">
                ${team.members.length < team.maxSize && !team.members.find(m => m.id === getCurrentUser().id) ? 
                    `<button class="btn-join" onclick="requestToJoinTeam('${team.id}')">Join Team</button>` : 
                    team.members.find(m => m.id === getCurrentUser().id) ? 
                    `<span style="color: #48bb78; font-weight: 500;">✓ You're a member</span>` : 
                    `<span style="color: #e53e3e; font-weight: 500;">Team is full</span>`
                }
                <button class="btn-message" onclick="messageTeam('${team.id}')">Message</button>
            </div>
        </div>
    `).join('');
}

function createTeam(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const teamName = document.getElementById('teamName').value;
    const teamProject = document.getElementById('teamProject').value;
    const teamSize = parseInt(document.getElementById('teamSize').value);
    const teamDescription = document.getElementById('teamDescription').value;
    const requiredSkills = Array.from(document.querySelectorAll('.skill-tag-input')).map(tag => tag.textContent.replace('×', '').trim());
    
    if (!teamName || !teamProject || !teamSize || requiredSkills.length === 0) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    const currentUser = getCurrentUser();
    const newTeam = {
        id: Date.now().toString(),
        name: teamName,
        project: teamProject,
        maxSize: teamSize,
        description: teamDescription,
        requiredSkills: requiredSkills,
        members: [{
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            role: 'Leader'
        }],
        createdAt: new Date().toISOString(),
        createdBy: currentUser.id
    };
    
    // Save team
    const teams = JSON.parse(localStorage.getItem('teams') || '[]');
    teams.push(newTeam);
    localStorage.setItem('teams', JSON.stringify(teams));
    
    // Clear form
    event.target.reset();
    document.getElementById('skillsTags').innerHTML = '';
    
    // Show success message
    showNotification('Team created successfully!', 'success');
    
    // Switch to teams tab and reload
    switchTab('teams');
    
    // Track analytics
    trackEvent('team_created', {
        team_name: teamName,
        project: teamProject,
        team_size: teamSize,
        user_id: currentUser.id
    });
}

function addSkill() {
    const skillInput = document.getElementById('skillInput');
    const skill = skillInput.value.trim();
    
    if (!skill) return;
    
    const skillsTags = document.getElementById('skillsTags');
    const skillTag = document.createElement('div');
    skillTag.className = 'skill-tag-input';
    skillTag.innerHTML = `
        ${skill}
        <button type="button" class="remove-skill" onclick="removeSkill(this)">×</button>
    `;
    
    skillsTags.appendChild(skillTag);
    skillInput.value = '';
}

function removeSkill(button) {
    button.parentElement.remove();
}

function requestToJoinTeam(teamId) {
    const teams = JSON.parse(localStorage.getItem('teams') || '[]');
    const team = teams.find(t => t.id === teamId);
    const currentUser = getCurrentUser();
    
    if (!team) {
        showNotification('Team not found', 'error');
        return;
    }
    
    // Check if user is already a member
    if (team.members.find(m => m.id === currentUser.id)) {
        showNotification('You are already a member of this team', 'warning');
        return;
    }
    
    // Check if team is full
    if (team.members.length >= team.maxSize) {
        showNotification('This team is already full', 'warning');
        return;
    }
    
    // Create join request
    const request = {
        id: Date.now().toString(),
        teamId: teamId,
        teamName: team.name,
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email,
        message: `Hi! I'd like to join your team for the ${team.project} project. I'm interested in collaborating and contributing to the project.`,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    // Save request
    const requests = JSON.parse(localStorage.getItem('teamRequests') || '[]');
    requests.push(request);
    localStorage.setItem('teamRequests', JSON.stringify(requests));
    
    showNotification('Join request sent successfully!', 'success');
    loadTeamRequests();
    
    // Track analytics
    trackEvent('team_join_request', {
        team_id: teamId,
        team_name: team.name,
        user_id: currentUser.id
    });
}

function loadTeamRequests() {
    const requestsList = document.getElementById('teamRequests');
    const requests = JSON.parse(localStorage.getItem('teamRequests') || '[]');
    const currentUser = getCurrentUser();
    
    // Filter requests for current user (as team leader) or from current user
    const userRequests = requests.filter(req => 
        req.userId === currentUser.id || 
        req.teamId && JSON.parse(localStorage.getItem('teams') || '[]').find(t => t.id === req.teamId)?.createdBy === currentUser.id
    );
    
    if (userRequests.length === 0) {
        requestsList.innerHTML = `
            <div style="text-align: center; padding: 1rem; color: #718096;">
                <p>No team requests</p>
            </div>
        `;
        return;
    }
    
    requestsList.innerHTML = userRequests.map(request => {
        const isIncoming = request.userId !== currentUser.id;
        return `
            <div class="request-item">
                <div class="request-info">
                    <div class="request-user">
                        ${isIncoming ? request.userName : `Request to join ${request.teamName}`}
                    </div>
                    <div class="request-message">${request.message}</div>
                </div>
                <div class="request-actions">
                    ${isIncoming ? `
                        <button class="btn-accept" onclick="acceptTeamRequest('${request.id}')">Accept</button>
                        <button class="btn-decline" onclick="declineTeamRequest('${request.id}')">Decline</button>
                    ` : `
                        <span style="color: #718096; font-size: 0.9rem;">${request.status}</span>
                    `}
                </div>
            </div>
        `;
    }).join('');
}

function acceptTeamRequest(requestId) {
    const requests = JSON.parse(localStorage.getItem('teamRequests') || '[]');
    const request = requests.find(r => r.id === requestId);
    const teams = JSON.parse(localStorage.getItem('teams') || '[]');
    const team = teams.find(t => t.id === request.teamId);
    
    if (!request || !team) {
        showNotification('Request or team not found', 'error');
        return;
    }
    
    // Add user to team
    team.members.push({
        id: request.userId,
        name: request.userName,
        email: request.userEmail,
        role: 'Member'
    });
    
    // Update request status
    request.status = 'accepted';
    
    // Save changes
    localStorage.setItem('teams', JSON.stringify(teams));
    localStorage.setItem('teamRequests', JSON.stringify(requests));
    
    showNotification('Team request accepted!', 'success');
    loadTeams();
    loadTeamRequests();
    
    // Track analytics
    trackEvent('team_request_accepted', {
        team_id: request.teamId,
        user_id: request.userId
    });
}

function declineTeamRequest(requestId) {
    const requests = JSON.parse(localStorage.getItem('teamRequests') || '[]');
    const request = requests.find(r => r.id === requestId);
    
    if (!request) {
        showNotification('Request not found', 'error');
        return;
    }
    
    // Update request status
    request.status = 'declined';
    
    // Save changes
    localStorage.setItem('teamRequests', JSON.stringify(requests));
    
    showNotification('Team request declined', 'info');
    loadTeamRequests();
    
    // Track analytics
    trackEvent('team_request_declined', {
        team_id: request.teamId,
        user_id: request.userId
    });
}

// Messaging Functions
function loadConversations() {
    const conversationsList = document.getElementById('conversationsList');
    const conversations = JSON.parse(localStorage.getItem('conversations') || '[]');
    const currentUser = getCurrentUser();
    
    // Get conversations for current user
    const userConversations = conversations.filter(conv => 
        conv.participants.includes(currentUser.id)
    );
    
    if (userConversations.length === 0) {
        conversationsList.innerHTML = `
            <div style="text-align: center; padding: 1rem; color: #718096;">
                <p>No conversations yet</p>
                <p style="font-size: 0.9rem;">Start by joining a team or messaging team members</p>
            </div>
        `;
        return;
    }
    
    conversationsList.innerHTML = userConversations.map(conv => {
        const otherParticipant = conv.participants.find(p => p !== currentUser.id);
        const otherUser = JSON.parse(localStorage.getItem('users') || '[]').find(u => u.id === otherParticipant);
        const lastMessage = conv.messages[conv.messages.length - 1];
        
        return `
            <div class="conversation-item ${currentConversation?.id === conv.id ? 'active' : ''}" 
                 onclick="selectConversation('${conv.id}')">
                <div class="conversation-header">
                    <div class="conversation-name">${otherUser ? otherUser.name : 'Unknown User'}</div>
                    <div class="conversation-time">${formatTime(lastMessage?.timestamp)}</div>
                </div>
                <div class="conversation-preview">${lastMessage?.content || 'No messages yet'}</div>
            </div>
        `;
    }).join('');
}

function selectConversation(conversationId) {
    const conversations = JSON.parse(localStorage.getItem('conversations') || '[]');
    const conversation = conversations.find(c => c.id === conversationId);
    const currentUser = getCurrentUser();
    
    if (!conversation) return;
    
    currentConversation = conversation;
    
    // Update UI
    document.querySelectorAll('.conversation-item').forEach(item => item.classList.remove('active'));
    event.target.closest('.conversation-item').classList.add('active');
    
    // Load messages
    loadMessages(conversation);
    
    // Update chat title
    const otherParticipant = conversation.participants.find(p => p !== currentUser.id);
    const otherUser = JSON.parse(localStorage.getItem('users') || '[]').find(u => u.id === otherParticipant);
    document.getElementById('chatTitle').textContent = otherUser ? otherUser.name : 'Unknown User';
}

function loadMessages(conversation) {
    const chatMessages = document.getElementById('chatMessages');
    const currentUser = getCurrentUser();
    
    chatMessages.innerHTML = conversation.messages.map(message => `
        <div class="message ${message.senderId === currentUser.id ? 'sent' : 'received'}">
            <div class="message-header">
                <span class="message-sender">${message.senderName}</span>
                <span class="message-time">${formatTime(message.timestamp)}</span>
            </div>
            <div class="message-content">${message.content}</div>
        </div>
    `).join('');
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendMessage() {
    if (!currentConversation) {
        showNotification('Please select a conversation first', 'warning');
        return;
    }
    
    const messageInput = document.getElementById('messageInput');
    const content = messageInput.value.trim();
    
    if (!content) return;
    
    const currentUser = getCurrentUser();
    const newMessage = {
        id: Date.now().toString(),
        senderId: currentUser.id,
        senderName: currentUser.name,
        content: content,
        timestamp: new Date().toISOString()
    };
    
    // Add message to conversation
    const conversations = JSON.parse(localStorage.getItem('conversations') || '[]');
    const conversation = conversations.find(c => c.id === currentConversation.id);
    
    if (!conversation) return;
    
    conversation.messages.push(newMessage);
    localStorage.setItem('conversations', JSON.stringify(conversations));
    
    // Update UI
    loadMessages(conversation);
    loadConversations();
    
    // Clear input
    messageInput.value = '';
    
    // Track analytics
    trackEvent('message_sent', {
        conversation_id: currentConversation.id,
        user_id: currentUser.id
    });
}

function handleMessageKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function messageTeam(teamId) {
    const teams = JSON.parse(localStorage.getItem('teams') || '[]');
    const team = teams.find(t => t.id === teamId);
    const currentUser = getCurrentUser();
    
    if (!team) {
        showNotification('Team not found', 'error');
        return;
    }
    
    // Find team leader
    const teamLeader = team.members.find(m => m.role === 'Leader');
    
    if (!teamLeader) {
        showNotification('Team leader not found', 'error');
        return;
    }
    
    // Create or find conversation
    const conversations = JSON.parse(localStorage.getItem('conversations') || '[]');
    let conversation = conversations.find(c => 
        c.participants.includes(currentUser.id) && c.participants.includes(teamLeader.id)
    );
    
    if (!conversation) {
        conversation = {
            id: Date.now().toString(),
            participants: [currentUser.id, teamLeader.id],
            messages: [],
            createdAt: new Date().toISOString()
        };
        conversations.push(conversation);
        localStorage.setItem('conversations', JSON.stringify(conversations));
    }
    
    // Switch to messages tab and select conversation
    switchTab('messages');
    setTimeout(() => {
        selectConversation(conversation.id);
    }, 100);
}

// Utility Functions
function formatTime(timestamp) {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 48) {
        return 'Yesterday';
    } else {
        return date.toLocaleDateString();
    }
}

// Close collaboration modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('collaborationModal');
    if (event.target === modal) {
        closeCollaborationModal();
    }
});

// Close collaboration modal with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeCollaborationModal();
    }
});

// Certificate Generation System
let selectedTemplate = 'classic';
let userCertificates = JSON.parse(localStorage.getItem('userCertificates')) || [];
let currentCertificate = null;

// Certificate Modal Functions
function showCertificateModal() {
    if (!isLoggedIn()) {
        showNotification('Please log in to access certificate generation', 'warning');
        return;
    }
    document.getElementById('certificateModal').style.display = 'flex';
    loadUserCertificates();
    setDefaultCertificateDate();
    updateCertificatePreview();
}

function closeCertificateModal() {
    document.getElementById('certificateModal').style.display = 'none';
    resetCertificateForm();
}

function switchCertificateTab(tabName) {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => content.classList.remove('active'));
    
    // Remove active class from all tab buttons
    const tabButtons = document.querySelectorAll('.certificate-tabs .tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab content
    document.getElementById(tabName + '-tab').classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
    
    if (tabName === 'my-certificates') {
        loadUserCertificates();
    }
}

// Template Selection
function selectTemplate(template) {
    selectedTemplate = template;
    
    // Remove active class from all template options
    const templateOptions = document.querySelectorAll('.template-option');
    templateOptions.forEach(option => option.classList.remove('active'));
    
    // Add active class to selected template
    event.target.closest('.template-option').classList.add('active');
    
    updateCertificatePreview();
}

function previewTemplate(template) {
    selectedTemplate = template;
    switchCertificateTab('generate');
    
    // Update template selection
    const templateOptions = document.querySelectorAll('.template-option');
    templateOptions.forEach(option => option.classList.remove('active'));
    
    const selectedOption = document.querySelector(`[onclick="selectTemplate('${template}')"]`);
    if (selectedOption) {
        selectedOption.classList.add('active');
    }
    
    updateCertificatePreview();
}

// Certificate Form Functions
function setDefaultCertificateDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('certificateDate').value = today;
}

function loadProjectDetails() {
    const projectSelect = document.getElementById('certificateProject');
    const projectName = projectSelect.value;
    
    if (projectName) {
        // Auto-fill skills based on project
        const skillsMap = {
            'E-commerce Dashboard': 'React.js, Node.js, MongoDB, Payment Integration, UI/UX Design',
            'Mobile App Development': 'React Native, JavaScript, Mobile UI Design, API Integration',
            'AI Chatbot': 'Python, Natural Language Processing, Machine Learning, API Development',
            'Social Media Platform': 'React.js, Node.js, Socket.io, Real-time Communication, Database Design',
            'Task Management System': 'Vue.js, Express.js, PostgreSQL, Project Management, Agile Development',
            'Food Delivery App': 'Flutter, Firebase, Google Maps API, Payment Processing, Real-time Tracking',
            'Stock Market Analyzer': 'Python, Pandas, NumPy, Data Visualization, Financial Analysis',
            'Weather Station': 'Arduino, IoT, Sensor Integration, Data Logging, Web APIs',
            'Image Recognition System': 'Python, OpenCV, TensorFlow, Computer Vision, Deep Learning',
            'E-learning Platform': 'React.js, Node.js, Video Streaming, User Management, Content Management',
            'Language Learning App': 'React Native, Speech Recognition, Gamification, Progress Tracking',
            'Customer Segmentation': 'Python, Scikit-learn, Data Analysis, Machine Learning, Visualization',
            'Smart Garden System': 'IoT, Arduino, Sensor Networks, Automation, Mobile App Development',
            'Recommendation Engine': 'Python, Collaborative Filtering, Machine Learning, Data Processing',
            'Real Estate Portal': 'React.js, Node.js, Google Maps API, Search Filters, Property Management',
            'Event Management App': 'React Native, Calendar Integration, Push Notifications, Social Features',
            'Fraud Detection System': 'Python, Machine Learning, Data Analysis, Security, Pattern Recognition',
            'Smart Parking System': 'IoT, Arduino, Mobile App, Real-time Updates, Payment Integration'
        };
        
        const skillsTextarea = document.getElementById('certificateSkills');
        skillsTextarea.value = skillsMap[projectName] || '';
        
        updateCertificatePreview();
    }
}

function updateCertificatePreview() {
    const preview = document.getElementById('certificatePreview');
    const name = document.getElementById('certificateName').value || 'Your Name';
    const project = document.getElementById('certificateProject').value || 'Project Name';
    const date = document.getElementById('certificateDate').value || new Date().toISOString().split('T')[0];
    const score = document.getElementById('certificateScore').value;
    const instructor = document.getElementById('certificateInstructor').value || 'Project Mentor';
    const skills = document.getElementById('certificateSkills').value || 'Skills acquired through this project';
    const message = document.getElementById('certificateMessage').value;
    const color = document.getElementById('certificateColor').value;
    const font = document.getElementById('certificateFont').value;
    
    // Remove existing classes
    preview.className = 'certificate-preview';
    preview.classList.add(selectedTemplate);
    
    // Set custom styles
    preview.style.setProperty('--certificate-color', color);
    preview.style.fontFamily = font;
    
    const formattedDate = new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const verificationCode = generateVerificationCode(name, project, date);
    
    preview.innerHTML = `
        <div class="certificate-header">
            <div class="certificate-title">Certificate of Completion</div>
            <div class="certificate-subtitle">Project World - Online Learning Platform</div>
        </div>
        
        <div class="certificate-body">
            <div class="certificate-text">
                This is to certify that
            </div>
            <div class="certificate-name">${name}</div>
            <div class="certificate-text">
                has successfully completed the project
            </div>
            <div class="certificate-project">"${project}"</div>
            ${score ? `<div class="certificate-score">with a score of ${score}%</div>` : ''}
            <div class="certificate-text">
                demonstrating proficiency in the following skills:
            </div>
            <div class="certificate-skills">${skills}</div>
            ${message ? `<div class="certificate-message">"${message}"</div>` : ''}
        </div>
        
        <div class="certificate-footer">
            <div class="certificate-date">Issued on ${formattedDate}</div>
            <div class="certificate-signature">
                <div>
                    <div class="signature-line"></div>
                    <div class="signature-text">${instructor}</div>
                </div>
                <div>
                    <div class="signature-line"></div>
                    <div class="signature-text">Project World</div>
                </div>
            </div>
            <div class="certificate-verification">
                <small>Verification Code: <span class="verification-code">${verificationCode}</span></small>
            </div>
        </div>
    `;
}

function generateVerificationCode(name, project, date) {
    const data = `${name}-${project}-${date}`;
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
        const char = data.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36).toUpperCase().substring(0, 8);
}

// Certificate Generation
function generateCertificate() {
    const name = document.getElementById('certificateName').value;
    const project = document.getElementById('certificateProject').value;
    const date = document.getElementById('certificateDate').value;
    
    if (!name || !project || !date) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    const certificate = {
        id: Date.now(),
        name: name,
        project: project,
        date: date,
        score: document.getElementById('certificateScore').value,
        instructor: document.getElementById('certificateInstructor').value,
        skills: document.getElementById('certificateSkills').value,
        message: document.getElementById('certificateMessage').value,
        template: selectedTemplate,
        color: document.getElementById('certificateColor').value,
        font: document.getElementById('certificateFont').value,
        verificationCode: generateVerificationCode(name, project, date),
        generatedAt: new Date().toISOString()
    };
    
    // Save certificate
    userCertificates.push(certificate);
    localStorage.setItem('userCertificates', JSON.stringify(userCertificates));
    
    currentCertificate = certificate;
    
    showNotification('Certificate generated successfully!', 'success');
    
    // Switch to my certificates tab
    switchCertificateTab('my-certificates');
    
    // Track analytics
    trackAnalytics('certificate_generated', {
        project: project,
        template: selectedTemplate
    });
}

// Certificate Management
function loadUserCertificates() {
    const certificatesList = document.getElementById('certificatesList');
    
    if (userCertificates.length === 0) {
        certificatesList.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: #718096;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">🏆</div>
                <h3>No Certificates Yet</h3>
                <p>Complete your first project to generate a certificate!</p>
                <button class="btn btn-primary" onclick="switchCertificateTab('generate')">Generate Certificate</button>
            </div>
        `;
        return;
    }
    
    certificatesList.innerHTML = userCertificates.map(cert => `
        <div class="certificate-item" onclick="viewCertificate(${cert.id})">
            <div class="certificate-item-header">
                <div>
                    <div class="certificate-item-title">${cert.name}</div>
                    <div class="certificate-item-project">${cert.project}</div>
                </div>
                <div class="certificate-item-date">${new Date(cert.date).toLocaleDateString()}</div>
            </div>
            
            <div class="certificate-item-preview ${cert.template}-preview">
                <div class="preview-content">
                    <h6>Certificate Preview</h6>
                    <p>Template: ${cert.template}</p>
                </div>
            </div>
            
            <div class="certificate-item-actions">
                <button class="btn btn-primary" onclick="event.stopPropagation(); downloadCertificate(${cert.id})">📥 Download</button>
                <button class="btn btn-secondary" onclick="event.stopPropagation(); shareCertificate(${cert.id})">📤 Share</button>
                <button class="btn btn-outline" onclick="event.stopPropagation(); verifyCertificate(${cert.id})">🔍 Verify</button>
                <button class="btn btn-outline" onclick="event.stopPropagation(); deleteCertificate(${cert.id})">🗑️ Delete</button>
            </div>
        </div>
    `).join('');
}

function viewCertificate(certificateId) {
    const certificate = userCertificates.find(cert => cert.id === certificateId);
    if (!certificate) return;
    
    currentCertificate = certificate;
    
    // Populate form with certificate data
    document.getElementById('certificateName').value = certificate.name;
    document.getElementById('certificateProject').value = certificate.project;
    document.getElementById('certificateDate').value = certificate.date;
    document.getElementById('certificateScore').value = certificate.score || '';
    document.getElementById('certificateInstructor').value = certificate.instructor || '';
    document.getElementById('certificateSkills').value = certificate.skills || '';
    document.getElementById('certificateMessage').value = certificate.message || '';
    document.getElementById('certificateColor').value = certificate.color || '#667eea';
    document.getElementById('certificateFont').value = certificate.font || 'serif';
    
    // Select template
    selectedTemplate = certificate.template;
    const templateOptions = document.querySelectorAll('.template-option');
    templateOptions.forEach(option => option.classList.remove('active'));
    
    const selectedOption = document.querySelector(`[onclick="selectTemplate('${certificate.template}')"]`);
    if (selectedOption) {
        selectedOption.classList.add('active');
    }
    
    updateCertificatePreview();
    switchCertificateTab('generate');
}

function downloadCertificate(certificateId = null) {
    const certificate = certificateId ? 
        userCertificates.find(cert => cert.id === certificateId) : 
        currentCertificate;
    
    if (!certificate) {
        showNotification('No certificate selected', 'error');
        return;
    }
    
    // Simulate PDF generation
    showNotification('Generating PDF...', 'info');
    
    setTimeout(() => {
        // Create download link
        const link = document.createElement('a');
        link.href = `data:text/plain;charset=utf-8,${encodeURIComponent(`
Certificate of Completion
Project World - Online Learning Platform

This is to certify that ${certificate.name} has successfully completed the project "${certificate.project}" on ${new Date(certificate.date).toLocaleDateString()}.

Verification Code: ${certificate.verificationCode}

Generated on: ${new Date(certificate.generatedAt).toLocaleString()}
        `)}`;
        link.download = `certificate-${certificate.project.replace(/\s+/g, '-')}-${certificate.name.replace(/\s+/g, '-')}.txt`;
        link.click();
        
        showNotification('Certificate downloaded successfully!', 'success');
        
        // Track analytics
        trackAnalytics('certificate_downloaded', {
            project: certificate.project,
            template: certificate.template
        });
    }, 2000);
}

function shareCertificate(certificateId = null) {
    const certificate = certificateId ? 
        userCertificates.find(cert => cert.id === certificateId) : 
        currentCertificate;
    
    if (!certificate) {
        showNotification('No certificate selected', 'error');
        return;
    }
    
    const shareText = `I just completed the "${certificate.project}" project and earned a certificate from Project World! 🏆\n\nVerification Code: ${certificate.verificationCode}`;
    const shareUrl = window.location.href;
    
    if (navigator.share) {
        navigator.share({
            title: 'Project World Certificate',
            text: shareText,
            url: shareUrl
        });
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(shareText).then(() => {
            showNotification('Certificate details copied to clipboard!', 'success');
        });
    }
    
    // Track analytics
    trackAnalytics('certificate_shared', {
        project: certificate.project
    });
}

function verifyCertificate(certificateId) {
    const certificate = userCertificates.find(cert => cert.id === certificateId);
    if (!certificate) return;
    
    const verificationCode = certificate.verificationCode;
    
    showNotification(`Certificate Verification Code: ${verificationCode}`, 'info');
    
    // Track analytics
    trackAnalytics('certificate_verified', {
        project: certificate.project
    });
}

function deleteCertificate(certificateId) {
    if (confirm('Are you sure you want to delete this certificate? This action cannot be undone.')) {
        userCertificates = userCertificates.filter(cert => cert.id !== certificateId);
        localStorage.setItem('userCertificates', JSON.stringify(userCertificates));
        
        showNotification('Certificate deleted successfully', 'success');
        loadUserCertificates();
        
        // Track analytics
        trackAnalytics('certificate_deleted');
    }
}

function resetCertificateForm() {
    document.getElementById('certificateName').value = '';
    document.getElementById('certificateProject').value = '';
    document.getElementById('certificateDate').value = '';
    document.getElementById('certificateScore').value = '';
    document.getElementById('certificateInstructor').value = '';
    document.getElementById('certificateSkills').value = '';
    document.getElementById('certificateMessage').value = '';
    document.getElementById('certificateColor').value = '#667eea';
    document.getElementById('certificateFont').value = 'serif';
    
    selectedTemplate = 'classic';
    const templateOptions = document.querySelectorAll('.template-option');
    templateOptions.forEach(option => option.classList.remove('active'));
    document.querySelector('[onclick="selectTemplate(\'classic\')"]').classList.add('active');
    
    currentCertificate = null;
}

// Event Listeners for Certificate Form
document.addEventListener('DOMContentLoaded', function() {
    // Add event listeners for real-time preview updates
    const certificateInputs = [
        'certificateName', 'certificateProject', 'certificateDate', 
        'certificateScore', 'certificateInstructor', 'certificateSkills', 
        'certificateMessage', 'certificateColor', 'certificateFont'
    ];
    
    certificateInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('input', updateCertificatePreview);
            input.addEventListener('change', updateCertificatePreview);
        }
    });
});

// Make functions globally accessible
window.showCertificateModal = showCertificateModal;
window.closeCertificateModal = closeCertificateModal;
window.switchCertificateTab = switchCertificateTab;
window.selectTemplate = selectTemplate;
window.previewTemplate = previewTemplate;
window.loadProjectDetails = loadProjectDetails;
window.generateCertificate = generateCertificate;
window.downloadCertificate = downloadCertificate;
window.shareCertificate = shareCertificate;
window.verifyCertificate = verifyCertificate;
window.deleteCertificate = deleteCertificate;
window.viewCertificate = viewCertificate;
