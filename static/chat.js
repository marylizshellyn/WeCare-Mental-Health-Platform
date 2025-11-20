// Configuration
const SESSION_ID = 1;
const DURATION_MINUTES = 60;
const END_TIME = new Date(Date.now() + DURATION_MINUTES * 60 * 1000);
const USER_NAME = 'Anda';

let timerInterval;
let sessionEnded = false;
let lastMessageId = 0;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadMessages();
    startTimer();
    // Poll untuk pesan baru setiap 3 detik
    setInterval(loadMessages, 3000);
});

// Timer function
function startTimer() {
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
}

function updateTimer() {
    const now = new Date();
    const diff = END_TIME - now;
    
    if (diff <= 0) {
        clearInterval(timerInterval);
        document.getElementById('timer').textContent = '00:00';
        document.getElementById('timer').classList.add('danger');
        autoEndSession();
        return;
    }
    
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    
    const timerEl = document.getElementById('timer');
    timerEl.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    if (minutes < 5) {
        timerEl.classList.add('danger');
        document.getElementById('statusBadge').className = 'status-badge ending';
        document.getElementById('statusBadge').textContent = '⚠ Sesi Akan Berakhir';
    } else if (minutes < 10) {
        timerEl.classList.add('warning');
    }
}

// Load messages dari server
async function loadMessages() {
    if (sessionEnded) return;
    
    try {
        const response = await fetch(`/api/messages/${SESSION_ID}`);
        const data = await response.json();
        
        document.getElementById('loading').style.display = 'none';
        
        if (data.messages && data.messages.length > 0) {
            displayMessages(data.messages);
        }
    } catch (error) {
        console.error('Error loading messages:', error);
    }
}

function displayMessages(messages) {
    const container = document.getElementById('messagesContainer');
    
    // Hapus loading message
    const loading = document.getElementById('loading');
    if (loading) loading.style.display = 'none';
    
    // Tampilkan pesan-pesan baru
    messages.forEach(msg => {
        if (msg.id > lastMessageId) {
            addMessageToDOM(msg.sender_type, msg.sender_name, msg.message_text, new Date(msg.timestamp));
            lastMessageId = msg.id;
        }
    });
}

function addMessageToDOM(type, sender, text, timestamp) {
    const container = document.getElementById('messagesContainer');
    
    // Cek apakah pesan sudah ada (hindari duplikat)
    const existingMessages = container.querySelectorAll('.message');
    for (let msg of existingMessages) {
        if (msg.querySelector('.message-text')?.textContent === text) {
            return; // Pesan sudah ada
        }
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    
    const time = timestamp.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="message-sender">${sender}</div>
            <div class="message-text">${escapeHtml(text)}</div>
            <div class="message-time">${time}</div>
        </div>
    `;
    
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
}

// Kirim pesan ke server
async function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    
    if (!message || sessionEnded) return;
    
    try {
        const response = await fetch(`/api/send_message/${SESSION_ID}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ message: message })
        });
        
        const data = await response.json();
        
        if (data.success) {
            input.value = '';
            
            // Tampilkan pesan user
            if (data.message) {
                addMessageToDOM(
                    data.message.sender_type,
                    data.message.sender_name,
                    data.message.message_text,
                    new Date(data.message.timestamp)
                );
            }
            
            // Tampilkan balasan specialist
            if (data.specialist_reply) {
                setTimeout(() => {
                    addMessageToDOM(
                        data.specialist_reply.sender_type,
                        data.specialist_reply.sender_name,
                        data.specialist_reply.message_text,
                        new Date(data.specialist_reply.timestamp)
                    );
                }, 1000);
            }
        }
    } catch (error) {
        console.error('Error sending message:', error);
        alert('Gagal mengirim pesan. Silakan coba lagi.');
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

async function endSession() {
    if (sessionEnded) return;
    
    if (confirm('Apakah Anda yakin ingin mengakhiri sesi ini?')) {
        try {
            const response = await fetch(`/api/end_session/${SESSION_ID}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                sessionEnded = true;
                clearInterval(timerInterval);
                
                document.getElementById('messageInput').disabled = true;
                document.getElementById('sendBtn').disabled = true;
                
                const container = document.getElementById('messagesContainer');
                const systemMsg = document.createElement('div');
                systemMsg.className = 'system-message';
                systemMsg.innerHTML = 'Sesi telah berakhir. Terima kasih telah menggunakan layanan WeCare.';
                container.appendChild(systemMsg);
                
                document.getElementById('statusBadge').className = 'status-badge';
                document.getElementById('statusBadge').style.background = '#6c757d';
                document.getElementById('statusBadge').style.color = 'white';
                document.getElementById('statusBadge').textContent = '● Sesi Berakhir';
                
                setTimeout(() => {
                    window.location.href = '/sesi';
                }, 3000);
            }
        } catch (error) {
            console.error('Error ending session:', error);
        }
    }
}

function autoEndSession() {
    if (sessionEnded) return;
    
    sessionEnded = true;
    
    document.getElementById('messageInput').disabled = true;
    document.getElementById('sendBtn').disabled = true;
    
    const container = document.getElementById('messagesContainer');
    const systemMsg = document.createElement('div');
    systemMsg.className = 'system-message';
    systemMsg.innerHTML = 'Waktu sesi telah habis. Sesi otomatis berakhir.';
    container.appendChild(systemMsg);
    
    document.getElementById('statusBadge').className = 'status-badge';
    document.getElementById('statusBadge').style.background = '#6c757d';
    document.getElementById('statusBadge').style.color = 'white';
    document.getElementById('statusBadge').textContent = '● Sesi Berakhir';
    
    alert('Waktu sesi konseling telah habis. Terima kasih!');
    
    setTimeout(() => {
        window.location.href = '/sesi';
    }, 2000);
}

// Utility function untuk escape HTML (prevent XSS)
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}