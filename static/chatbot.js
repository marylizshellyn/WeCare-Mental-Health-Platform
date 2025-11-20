     let currentMode = 'default';
        let isWaitingResponse = false;

        // Menu endpoints mapping
        const menuEndpoints = {
            'Seminar': '/seminar',
            'Curhat': '/curhat', 
            'Konsultasi': '/konsul',
            'Komunitas': '/komunitas',
            'Mood Tracker': '/mood',
            'Diagnosa': '/diagnosa'
        };

        // Menu descriptions
        const menuDescriptions = {
            'Seminar': 'Mode Seminar - Info workshop & acara mental health',
            'Curhat': 'Mode Curhat - Tempat aman untuk berbagi perasaan',
            'Konsultasi': 'Mode Konsultasi Psikolog/Psikiater - Cari tahu mengenai bantuan profesional',
            'Komunitas': 'Mode Komunitas - Temukan support group & teman',
            'Mood Tracker': 'Mode Mood Tracker - Pantau suasana hati harian',
            'Diagnosa': 'Mode Diagnosa - Screening kesehatan mental',
            'default': 'Mode Default - Chat umum dengan bot'
        };

        function toggleMenu() {
            const menuOptions = document.getElementById('menuOptions');
            const isShown = menuOptions.classList.contains('show');
            
            if (isShown) {
                menuOptions.classList.remove('show');
            } else {
                menuOptions.classList.add('show');
            }
        }

        function selectMenu(menu) {
            currentMode = menu;
            updateMenuIndicator(menu);
            
            // Hide menu after selection
            document.getElementById('menuOptions').classList.remove('show');
            
            const welcomeMessages = {
                'Seminar': '📚 Selamat datang di mode Seminar!\n\nDi sini kamu bisa cari info tentang:\n• Workshop mental health\n• Webinar psikologi\n• Seminar kesehatan mental\n• Pelatihan self-care\n\nApa yang ingin kamu ketahui?',
                'Curhat': '💭 Selamat datang di ruang curhat yang aman!\n\nDi sini kamu bisa:\n• Berbagi perasaan tanpa judgment\n• Mendapat dukungan emosional\n• Tips mengatasi stress\n• Saran self-care\n\nAku siap mendengarkan ceritamu ❤️',
                'Konsultasi': '👨‍⚕️ Selamat datang di mode Konsultasi!\n\nAku bisa bantu kamu:\n• Cari psikolog terdekat\n• Info layanan konseling\n• Panduan konsultasi\n• Rujukan profesional\n\nAda yang ingin kamu konsultasikan?',
                'Komunitas': '👥 Selamat datang di mode Komunitas!\n\nDi sini kamu bisa:\n• Cari support group\n• Info komunitas mental health\n• Forum diskusi\n• Teman seperjuangan\n\nYuk cari komunitas yang tepat untukmu!',
                'Mood Tracker': '📊 Selamat datang di Mood Tracker!\n\nAku bisa bantu kamu:\n• Cara track mood harian\n• Analisis pola emosi\n• Tips mood management\n• Jurnal perasaan\n\nMulai tracking mood yuk!',
                'Diagnosa': '🔍 Selamat datang di mode Diagnosa!\n\n⚠️ Penting: Ini hanya screening awal, bukan diagnosis medis.\n\nAku bisa bantu:\n• Self-assessment mental health\n• Screening depresi/anxiety\n• Info gejala umum\n• Rujukan profesional\n\nMau coba screening apa?'
            };

            addBotMessage(welcomeMessages[menu] || 'Mode dipilih: ' + menu);
        }

        function resetMenu() {
            currentMode = 'default';
            updateMenuIndicator('default');
            
            // Hide menu after reset
            document.getElementById('menuOptions').classList.remove('show');
            
            addBotMessage('🔄 Kembali ke mode default!\n\nSekarang kita bisa ngobrol tentang apa aja. Pilih menu lagi kalau butuh bantuan khusus, atau langsung tanya aja!');
        }

        function updateMenuIndicator(mode) {
            const indicator = document.getElementById('menuIndicator');
            indicator.textContent = menuDescriptions[mode] || mode + ' Mode';
        }

        function sendMessage() {
            if (isWaitingResponse) return;
            
            const input = document.getElementById('messageInput');
            const message = input.value.trim();
            
            if (message === '') return;
            
            // Add user message to chat
            addUserMessage(message);
            input.value = '';
            
            // Show typing indicator
            showTyping(true);
            isWaitingResponse = true;
            document.getElementById('sendButton').disabled = true;
            
            // Handle default mode - give general response without backend call
            if (currentMode === 'default') {
                setTimeout(() => {
                    showTyping(false);
                    const defaultResponse = getDefaultResponse(message);
                    addBotMessage(defaultResponse);
                    isWaitingResponse = false;
                    document.getElementById('sendButton').disabled = false;
                }, 1000);
                return;
            }
            
            // Send message to appropriate endpoint for specific menus
            const endpoint = menuEndpoints[currentMode];
            
            if (!endpoint) {
                showTyping(false);
                addErrorMessage('Menu tidak dikenali. Silakan pilih menu yang tersedia.');
                isWaitingResponse = false;
                document.getElementById('sendButton').disabled = false;
                return;
            }
            
            fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ message: message })
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                showTyping(false);
                addBotMessage(data.reply);
            })
            .catch(error => {
                console.error('Error:', error);
                showTyping(false);
                addErrorMessage('Maaf, terjadi kesalahan. Pastikan server berjalan dan coba lagi.');
            })
            .finally(() => {
                isWaitingResponse = false;
                document.getElementById('sendButton').disabled = false;
            });
        }

        function getDefaultResponse(message) {
            const msg = message.toLowerCase();
            
            // Basic responses untuk mode default
            if (msg.includes('hai') || msg.includes('halo') || msg.includes('hi')) {
                return 'Hai! Selamat datang di Mental Health Chatbot 😊\n\nUntuk mendapatkan bantuan yang lebih spesifik, silakan pilih menu yang tersedia:\n• Seminar - Info workshop & acara\n• Curhat - Tempat berbagi perasaan\n• Konsultasi - Bantuan profesional\n• Komunitas - Cari support group\n• Mood Tracker - Pantau suasana hati\n• Diagnosa - Screening kesehatan mental\n\nPilih menu di atas atau tanya apa saja!';
            }
            
            if (msg.includes('help') || msg.includes('bantuan')) {
                return 'Aku bisa bantu kamu dengan berbagai hal terkait kesehatan mental!\n\nGunakan menu di atas untuk:\n📚 Seminar - Info acara mental health\n💭 Curhat - Berbagi perasaan\n👨‍⚕️ Konsultasi - Cari bantuan profesional\n👥 Komunitas - Support group\n📊 Mood Tracker - Catat mood harian\n🔍 Diagnosa - Self-assessment\n\nAtau langsung tanya tentang topik yang ingin kamu bahas!';
            }
            
            if (msg.includes('sedih') || msg.includes('stress') || msg.includes('cemas')) {
                return 'Aku paham kamu sedang tidak baik-baik saja. Perasaan seperti ini sangat wajar dan kamu tidak sendirian.\n\nUntuk mendapat dukungan yang lebih tepat, coba pilih menu:\n💭 Curhat - untuk berbagi perasaan dengan aman\n👨‍⚕️ Konsultasi - untuk bantuan profesional\n\nAtau langsung cerita saja, aku siap mendengarkan ❤️';
            }
            
            if (msg.includes('terima kasih') || msg.includes('makasih')) {
                return 'Sama-sama! Senang bisa membantu 😊\n\nJangan ragu untuk kembali kapan saja kalau butuh teman ngobrol atau bantuan. Kesehatan mentalmu penting!';
            }
            
            // Default general response
            return 'Terima kasih sudah berbagi! Aku di sini untuk mendampingi perjalanan kesehatan mentalmu.\n\nKalau butuh bantuan lebih spesifik, jangan lupa gunakan menu yang tersedia ya. Setiap menu punya fokus yang berbeda untuk kebutuhanmu.\n\nAda lagi yang ingin kamu ceritakan atau tanyakan?';
        }

        function addUserMessage(message) {
            const chatMessages = document.getElementById('chatMessages');
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message user';
            messageDiv.innerHTML = `<div class="message-content">${escapeHtml(message)}</div>`;
            chatMessages.appendChild(messageDiv);
            scrollToBottom();
        }

        function addBotMessage(message) {
            const chatMessages = document.getElementById('chatMessages');
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message bot';
            messageDiv.innerHTML = `<div class="message-content">${escapeHtml(message)}</div>`;
            chatMessages.appendChild(messageDiv);
            scrollToBottom();
        }

        function addErrorMessage(message) {
            const chatMessages = document.getElementById('chatMessages');
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = message;
            chatMessages.appendChild(errorDiv);
            scrollToBottom();
        }

        function showTyping(show) {
            const typingIndicator = document.getElementById('typingIndicator');
            typingIndicator.style.display = show ? 'flex' : 'none';
            if (show) scrollToBottom();
        }

        function scrollToBottom() {
            const chatMessages = document.getElementById('chatMessages');
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML.replace(/\n/g, '<br>');
        }

        // Enter key to send message
        document.getElementById('messageInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        // Auto-focus input
        document.getElementById('messageInput').focus();

        // Test connection on load
        window.addEventListener('load', function() {
            fetch('/test-data')
            .then(response => response.json())
            .then(data => {
                console.log('Data files status:', data);
                const summary = data.summary || 'Status tidak diketahui';
                console.log('Summary:', summary);
                
                // Only show error if no files are found
                if (summary.includes('0 out of')) {
                    addErrorMessage('⚠️ Tidak ada file data yang ditemukan. Pastikan file JSON tersedia.');
                }
            })
            .catch(error => {
                console.error('Connection test failed:', error);
                addErrorMessage('⚠️ Koneksi ke server bermasalah. Pastikan Flask server berjalan.');
            });
        });