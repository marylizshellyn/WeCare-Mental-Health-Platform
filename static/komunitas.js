
        // Current user state
        let currentUser = {
            name: "Andi",
            avatar: "A",
            joinedGroups: [2] // Self-Love Journey
        };

        let currentWhatsAppLink = '';

        // Mobile menu toggle
        document.addEventListener('DOMContentLoaded', function() {
            const hamburger = document.querySelector('.hamburger');
            const navMenu = document.querySelector('.nav-menu');

            hamburger.addEventListener('click', function() {
                hamburger.classList.toggle('active');
                navMenu.classList.toggle('active');
            });

            // Close menu when link is clicked
            document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            }));

            // Mood selector functionality
            const moodBtns = document.querySelectorAll('.mood-btn');
            const moodSlider = document.getElementById('mood-level');
            const moodDisplay = document.getElementById('mood-level-display');
            let selectedMood = null;

            // Mood button selection
            moodBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    moodBtns.forEach(b => b.classList.remove('active'));
                    this.classList.add('active');
                    selectedMood = this.dataset.mood;
                });
            });

            // Mood slider
            if (moodSlider) {
                moodSlider.addEventListener('input', function() {
                    moodDisplay.textContent = this.value;
                });
            }

            // Modal functionality
            const modals = document.querySelectorAll('.modal');
            const closeBtns = document.querySelectorAll('.close');

            closeBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    const modal = this.closest('.modal');
                    modal.style.display = 'none';
                });
            });

            // Close modal when clicking outside
            window.addEventListener('click', function(event) {
                if (event.target.classList.contains('modal')) {
                    event.target.style.display = 'none';
                }
            });
        });

        // Share mood functionality
        function shareMood() {
            const selectedMood = document.querySelector('.mood-btn.active');
            const moodLevel = document.getElementById('mood-level').value;
            const description = document.querySelector('.mood-textarea').value;
            const isAnonymous = document.getElementById('anonymous-mood').checked;

            if (!selectedMood) {
                alert('Pilih mood Anda terlebih dahulu!');
                return;
            }

            // Simulate sharing mood
            const moodData = {
                mood: selectedMood.dataset.mood,
                level: moodLevel,
                description: description,
                anonymous: isAnonymous,
                timestamp: new Date()
            };

            console.log('Sharing mood:', moodData);
            
            // Show success message
            showNotification('Mood berhasil dibagikan! Terima kasih sudah berbagi 💚', 'success');
            
            // Reset form
            document.querySelectorAll('.mood-btn').forEach(btn => btn.classList.remove('active'));
            document.querySelector('.mood-textarea').value = '';
            document.getElementById('anonymous-mood').checked = false;
            document.getElementById('mood-level').value = 5;
            document.getElementById('mood-level-display').textContent = '5';
        }

        // React to mood functionality
        function reactToMood(moodId, reactionType) {
            console.log(`Reacting to mood ${moodId} with ${reactionType}`);
            showNotification('Reaksi berhasil dikirim!', 'success');
            
            // Update reaction count (simulated)
            const btn = event.target.closest('.reaction-btn');
            const currentCount = parseInt(btn.textContent.match(/\d+/)?.[0] || 0);
            btn.innerHTML = btn.innerHTML.replace(/\(\d+\)/, `(${currentCount + 1})`);
        }

        // Open support message modal
        function openSupportMessage(moodId) {
            document.getElementById('supportModal').style.display = 'block';
            document.getElementById('supportModal').dataset.moodId = moodId;
        }

        // Send support message
        function sendSupportMessage() {
            const message = document.querySelector('#supportModal textarea').value.trim();
            const isAnonymous = document.getElementById('anonymous-support').checked;
            const moodId = document.getElementById('supportModal').dataset.moodId;

            if (!message) {
                alert('Tulis pesan dukungan terlebih dahulu!');
                return;
            }

            console.log('Sending support message:', {
                moodId: moodId,
                message: message,
                anonymous: isAnonymous
            });

            showNotification('Pesan dukungan berhasil dikirim! 💙', 'success');
            document.getElementById('supportModal').style.display = 'none';
            document.querySelector('#supportModal textarea').value = '';
            document.getElementById('anonymous-support').checked = false;
        }

        // Join WhatsApp group functionality
        function joinWhatsAppGroup(groupId, event) {
            event.preventDefault();
            
            const groupNames = {
                1: 'Support Circle - Anxiety',
                2: 'Self-Love Journey',
                3: 'Working Professionals Mental Health',
                4: 'Mindful Living Community',
                5: 'Depression Support Network',
                6: 'Young Adults Mental Health'
            };

            const whatsappLinks = {
                1: 'https://chat.whatsapp.com/anxiety-support',
                2: 'https://chat.whatsapp.com/self-love-journey',
                3: 'https://chat.whatsapp.com/workplace-support',
                4: 'https://chat.whatsapp.com/mindful-living',
                5: 'https://chat.whatsapp.com/depression-support',
                6: 'https://chat.whatsapp.com/young-adults-mh'
            };

            currentWhatsAppLink = whatsappLinks[groupId];
            document.getElementById('group-title').textContent = groupNames[groupId];
            document.getElementById('whatsappJoinModal').style.display = 'block';
        }

        function proceedToWhatsApp() {
            const agreeGuidelines = document.getElementById('agree-guidelines').checked;
            
            if (!agreeGuidelines) {
                alert('Anda harus menyetujui pedoman grup terlebih dahulu!');
                return;
            }

            showNotification('Mengarahkan ke WhatsApp... Selamat datang di komunitas! 🎉', 'success');
            
            // Close modal
            document.getElementById('whatsappJoinModal').style.display = 'none';
            document.getElementById('agree-guidelines').checked = false;
            
            // In a real implementation, this would open WhatsApp
            setTimeout(() => {
                window.open(currentWhatsAppLink, '_blank');
            }, 1000);
        }

        // Open category
        function openCategory(categoryType) {
            console.log(`Opening category: ${categoryType}`);
            showNotification(`Membuka kategori: ${categoryType}`, 'info');
            // In a real implementation, this would navigate to the category page
            // window.location.href = `/categories/${categoryType}`;
        }
        // Create new post
        function createPost() {
            const category = document.getElementById('post-category').value;
            const title = document.querySelector('#newPostModal input[type="text"]').value.trim();
            const content = document.querySelector('#newPostModal textarea').value.trim();
            const isAnonymous = document.getElementById('anonymous-post').checked;

            if (!title || !content) {
                alert('Judul dan konten post tidak boleh kosong!');
                return;
            }

            console.log('Creating new post:', {
                category: category,
                title: title,
                content: content,
                anonymous: isAnonymous
            });

            showNotification('Post baru berhasil dibuat! Terima kasih sudah berkontribusi 💬', 'success');
            document.getElementById('newPostModal').style.display = 'none';
            document.getElementById('post-category').value = 'stress';
            document.querySelector('#newPostModal input[type="text"]').value = '';
            document.querySelector('#newPostModal textarea').value = '';
            document.getElementById('anonymous-post').checked = false;
        }
        // Notification function
        function showNotification(message, type) {
            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.textContent = message;

            document.body.appendChild(notification);

            setTimeout(() => {
                notification.classList.add('show');
            }, 100); // Allow time for DOM insertion

            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300); // Match the CSS transition duration
            }, 3000);
        }