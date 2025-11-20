// Mobile menu toggle
function toggleMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
}

// Language toggle
function toggleLanguage() {
    const langButton = document.querySelector('.lang-switch');
    const currentLang = langButton.textContent;
    
    if (currentLang === 'ID/EN') {
        langButton.textContent = 'EN/ID';
        // Here you would implement actual language switching
        alert('Fitur pergantian bahasa akan segera tersedia!');
    } else {
        langButton.textContent = 'ID/EN';
        alert('Language switching feature coming soon!');
    }
}

// Filter functionality
document.addEventListener('DOMContentLoaded', function() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const seminarCards = document.querySelectorAll('.seminar-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');

            const filterValue = this.getAttribute('data-filter');

            seminarCards.forEach(card => {
                if (filterValue === 'all') {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 100);
                } else {
                    const cardCategory = card.getAttribute('data-category');
                    if (cardCategory === filterValue) {
                        card.style.display = 'block';
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 100);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.95)';
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                }
            });
        });
    });

    // View toggle functionality
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            viewButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Here you would implement actual view filtering
            const viewType = this.textContent;
            console.log(`Switching to view: ${viewType}`);
        });
    });

    // Register button functionality
    const registerButtons = document.querySelectorAll('.register-btn');
    registerButtons.forEach(button => {
        button.addEventListener('click', function() {
            const seminarCard = this.closest('.seminar-card');
            const seminarTitle = seminarCard.querySelector('.seminar-title').textContent;
            
            if (this.textContent.includes('Join Sekarang')) {
                // Live seminar - redirect to live session
                alert(`Mengarahkan ke sesi live: "${seminarTitle}"`);
                window.open('https://meet.google.com/wecare-live-session', '_blank');
            } else {
                // Registration for upcoming seminar
                alert(`Pendaftaran untuk seminar: "${seminarTitle}" berhasil! Kami akan mengirimkan detail lebih lanjut via email.`);
                
                // Update button state
                this.innerHTML = '<i class="fas fa-check"></i> Terdaftar';
                this.style.background = '#28a745';
                this.disabled = true;
                
                // Update participant count
                const participantInfo = seminarCard.querySelector('.info-item span');
                if (participantInfo && participantInfo.textContent.includes('/')) {
                    const currentCount = participantInfo.textContent.split('/')[0];
                    const maxCount = participantInfo.textContent.split('/')[1].split(' ')[0];
                    const newCount = parseInt(currentCount) + 1;
                    participantInfo.textContent = `${newCount}/${maxCount} peserta`;
                }
            }
        });
    });

    // Share button functionality
    const shareButtons = document.querySelectorAll('.share-btn');
    shareButtons.forEach(button => {
        button.addEventListener('click', function() {
            const seminarCard = this.closest('.seminar-card');
            const seminarTitle = seminarCard.querySelector('.seminar-title').textContent;
            const seminarDate = seminarCard.querySelector('.seminar-date').textContent;
            
            const shareText = `Ikuti seminar "${seminarTitle}" - ${seminarDate}. Daftar di WeCare: ${window.location.href}`;
            
            if (navigator.share) {
                navigator.share({
                    title: seminarTitle,
                    text: shareText,
                    url: window.location.href
                });
            } else {
                // Fallback: copy to clipboard
                navigator.clipboard.writeText(shareText).then(() => {
                    alert('Link seminar berhasil disalin ke clipboard!');
                }).catch(() => {
                    alert('Gagal menyalin link. Silakan salin manual dari address bar.');
                });
            }
        });
    });

    // Watch button functionality for recorded seminars
    const watchButtons = document.querySelectorAll('.watch-btn');
    watchButtons.forEach(button => {
        button.addEventListener('click', function() {
            const recordedCard = this.closest('.recorded-card');
            const recordedTitle = recordedCard.querySelector('.recorded-title').textContent;
            
            alert(`Membuka video: "${recordedTitle}"`);
            // Here you would redirect to the video player
            window.open(`https://player.wecare.com/watch?title=${encodeURIComponent(recordedTitle)}`, '_blank');
        });
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', function(e) {
        const navMenu = document.querySelector('.nav-menu');
        const hamburger = document.querySelector('.hamburger');
        
        if (navMenu.classList.contains('active') && 
            !navMenu.contains(e.target) && 
            !hamburger.contains(e.target)) {
            toggleMenu();
        }
    });

    // Smooth scroll for navigation links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            
            if (targetId.startsWith('#') && targetId !== '#seminar') {
                // Close mobile menu if open
                const navMenu = document.querySelector('.nav-menu');
                const hamburger = document.querySelector('.hamburger');
                if (navMenu.classList.contains('active')) {
                    hamburger.classList.remove('active');
                    navMenu.classList.remove('active');
                }
                
                // For demo purposes, just show alert
                alert(`Navigasi ke ${this.textContent} akan tersedia di halaman utama WeCare`);
            }
        });
    });

    // Add animation to cards on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationDelay = '0s';
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);

    // Observe all cards
    document.querySelectorAll('.seminar-card, .recorded-card, .benefit-item').forEach(card => {
        observer.observe(card);
    });

    // Add animation styles
    const style = document.createElement('style');
    style.textContent = `
        .animate-in {
            animation: slideInUp 0.6s ease-out forwards;
        }
        
        @keyframes slideInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    `;
    document.head.appendChild(style);
});

// Add auth button functionality
document.addEventListener('DOMContentLoaded', function() {
    const loginBtn = document.querySelector('.btn-login');
    const registerBtn = document.querySelector('.btn-register');
    
    loginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        alert('Halaman login akan segera tersedia!');
    });
    
    registerBtn.addEventListener('click', function(e) {
        e.preventDefault();
        alert('Halaman pendaftaran akan segera tersedia!');
    });
});

// Add loading state for buttons
function addLoadingState(button, originalText) {
    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
    
    setTimeout(() => {
        button.disabled = false;
        button.innerHTML = originalText;
    }, 2000);
}

// Add hover effects enhancement
document.addEventListener('DOMContentLoaded', function() {
    const cards = document.querySelectorAll('.seminar-card, .recorded-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
});