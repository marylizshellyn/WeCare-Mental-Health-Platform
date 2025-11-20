       // Mobile Navigation
        document.addEventListener('DOMContentLoaded', function() {
            const hamburger = document.querySelector(".hamburger");
            const navMenu = document.querySelector(".nav-menu");

            hamburger.addEventListener("click", () => {
            hamburger.classList.toggle("active");
            navMenu.classList.toggle("active");
            });

            // Close menu when clicking nav links
            document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            }));

            // Animate stats on scroll
            animateStats();

            // Add smooth scrolling
            addSmoothScrolling();
        });

        // Toggle Services
        function toggleServices() {
            const servicesGrid = document.getElementById('servicesGrid');
            const toggleBtn = document.querySelector('.menu-toggle-btn');
            
            servicesGrid.classList.toggle('show');
            
            if (servicesGrid.classList.contains('show')) {
                toggleBtn.innerHTML = '<i class="fas fa-chevron-up"></i> Sembunyikan Layanan';
            } else {
                toggleBtn.innerHTML = '<i class="fas fa-chevron-down"></i> Lihat Semua Layanan';
            }
        }

        // Navigation Functions
        function startChatbot() {
            alert('Membuka Chatbot AI WeCare...\n\nAnda akan diarahkan ke jendela chat untuk memulai percakapan dengan AI assistant yang empati dan siap mendengarkan 24/7.');
            window.location.href = '/chatbot';
        }

        function navigateToSpecialist() {
            alert('Mengarahkan ke Halaman Spesialis...\n\nAnda akan dapat memilih psikolog atau psikiater profesional untuk sesi konsultasi privat atau grup.');
            window.location.href = '/specialist';
        }

        function openMoodTracker() {
            alert('Membuka Mood Tracker...\n\nFitur untuk memantau dan menganalisis mood harian Anda dengan insights personal.');
            window.location.href = '/mood-tracker';
        }

        function openCommunity() {
            alert('Membuka Community Chat...\n\nBergabung dengan komunitas support yang saling peduli dan berbagi pengalaman.');
            window.location.href = '/community';
        }

        function openArticles() {
            alert('Membuka Artikel & Edukasi...\n\nBaca berbagai artikel psikologi, tips mental health, dan panduan praktis.');
            window.location.href = '/articles';
        }

        function openMeditation() {
            alert('Membuka Meditasi & Relaksasi...\n\nAkses audio guided meditation dan latihan pernapasan untuk ketenangan pikiran.');
            window.location.href = '/meditation';
        }

        function scrollToServices() {
            document.querySelector('.services-card').scrollIntoView({
                behavior: 'smooth'
            });
        }

        function toggleLanguage() {
            const currentLang = document.documentElement.lang;
            if (currentLang === 'id') {
                // Switch to English
                alert('Language switching to English - Feature coming soon!');
                // In real app: implement language switching
            } else {
                // Switch to Indonesian
                alert('Mengganti bahasa ke Bahasa Indonesia - Fitur segera hadir!');
            }
        }

        // Animate statistics
        function animateStats() {
            const observerOptions = {
                threshold: 0.7
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const statNumbers = entry.target.querySelectorAll('[data-target]');
                        statNumbers.forEach(stat => {
                            const target = parseInt(stat.getAttribute('data-target'));
                            animateNumber(stat, 0, target, 2000);
                        });
                        observer.unobserve(entry.target);
                    }
                });
            }, observerOptions);

            const statsSection = document.querySelector('.stats-card');
            if (statsSection) {
                observer.observe(statsSection);
            }
        }

        function animateNumber(element, start, end, duration) {
            const startTime = performance.now();
            const range = end - start;

            function updateNumber(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Easing function for smooth animation
                const easeOutQuart = 1 - Math.pow(1 - progress, 4);
                const current = Math.round(start + (range * easeOutQuart));
                
                element.textContent = current.toLocaleString();
                
                if (progress < 1) {
                    requestAnimationFrame(updateNumber);
                }
            }
            
            requestAnimationFrame(updateNumber);
        }

        // Smooth scrolling for anchor links
        function addSmoothScrolling() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', function (e) {
                    e.preventDefault();
                    const target = document.querySelector(this.getAttribute('href'));
                    if (target) {
                        target.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                });
            });
        }

        // Header background on scroll
        window.addEventListener('scroll', function() {
            const header = document.querySelector('.header');
            if (window.scrollY > 50) {
                header.style.background = 'rgba(0, 79, 158, 0.95)';
                header.style.backdropFilter = 'blur(15px)';
            } else {
                header.style.background = 'rgba(255, 255, 255, 0.1)';
                header.style.backdropFilter = 'blur(10px)';
            }
        });

        // Add loading animation
        window.addEventListener('load', function() {
            document.body.style.opacity = '0';
            setTimeout(() => {
                document.body.style.transition = 'opacity 0.5s ease-in-out';
                document.body.style.opacity = '1';
            }, 100);
        });

        // Service items hover effect
        document.addEventListener('DOMContentLoaded', function() {
            const serviceItems = document.querySelectorAll('.service-item');
            serviceItems.forEach(item => {
                item.addEventListener('mouseenter', function() {
                    this.style.transform = 'translateY(-8px) scale(1.02)';
                });
                
                item.addEventListener('mouseleave', function() {
                    this.style.transform = 'translateY(0) scale(1)';
                });
            });
        });
