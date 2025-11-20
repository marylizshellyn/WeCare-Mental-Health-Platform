// My Bookings Page JavaScript

let allBookings = [];
let filteredBookings = [];
let currentFilter = 'all';
let bookingToCancel = null;

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    loadBookings();
});

// Load bookings from API
async function loadBookings() {
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');
    const bookingsGrid = document.getElementById('bookingsGrid');
    
    try {
        const response = await fetch('/api/bookings/list');
        const data = await response.json();
        
        if (data.success) {
            allBookings = data.data;
            filteredBookings = allBookings;
            
            loadingState.style.display = 'none';
            
            if (allBookings.length === 0) {
                emptyState.style.display = 'block';
                bookingsGrid.style.display = 'none';
            } else {
                emptyState.style.display = 'none';
                bookingsGrid.style.display = 'grid';
                renderBookings();
            }
        } else {
            throw new Error(data.message || 'Failed to load bookings');
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
        loadingState.innerHTML = `
            <i class="fas fa-exclamation-circle" style="color: #F44336;"></i>
            <p style="color: #F44336;">Gagal memuat jadwal. Silakan refresh halaman.</p>
        `;
    }
}

// Filter bookings by status
function filterBookings(status) {
    currentFilter = status;
    
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-status') === status);
    });
    
    // Filter data
    if (status === 'all') {
        filteredBookings = allBookings;
    } else {
        filteredBookings = allBookings.filter(b => b.status === status);
    }
    
    // Render
    const emptyState = document.getElementById('emptyState');
    const bookingsGrid = document.getElementById('bookingsGrid');
    
    if (filteredBookings.length === 0) {
        emptyState.style.display = 'block';
        bookingsGrid.style.display = 'none';
        emptyState.innerHTML = `
            <i class="fas fa-calendar-times"></i>
            <h3>Tidak Ada Jadwal</h3>
            <p>Tidak ada jadwal dengan status "${getStatusLabel(status)}"</p>
            <a href="/konsultasi" class="btn-primary">
                <i class="fas fa-plus"></i>
                Buat Jadwal Baru
            </a>
        `;
    } else {
        emptyState.style.display = 'none';
        bookingsGrid.style.display = 'grid';
        renderBookings();
    }
}

// Render bookings to grid
function renderBookings() {
    const bookingsGrid = document.getElementById('bookingsGrid');
    
    bookingsGrid.innerHTML = filteredBookings.map(booking => `
        <div class="booking-card">
            <div class="status-badge ${booking.status}">
                <i class="fas ${getStatusIcon(booking.status)}"></i>
                ${getStatusLabel(booking.status)}
            </div>
            
            <div class="specialist-info">
                <div class="specialist-avatar">${getInitials(booking.specialist_name)}</div>
                <div class="specialist-details">
                    <h3>${booking.specialist_name}</h3>
                    <p>${getSessionLabel(booking.session_type)} - ${getConsultationLabel(booking.consultation_type)}</p>
                </div>
            </div>
            
            <div class="booking-info">
                <div class="info-row">
                    <i class="fas fa-calendar"></i>
                    <strong>Tanggal:</strong>
                    <span>${formatDate(booking.date)}</span>
                </div>
                <div class="info-row">
                    <i class="fas fa-clock"></i>
                    <strong>Waktu:</strong>
                    <span>${booking.time} WIB (${booking.duration} menit)</span>
                </div>
                <div class="info-row">
                    <i class="fas fa-credit-card"></i>
                    <strong>Pembayaran:</strong>
                    <span>${booking.payment_method}</span>
                </div>
            </div>
            
            <div class="price-display">
                <div class="price-label">Total Pembayaran</div>
                <div class="price-amount">${formatPrice(booking.price)}</div>
            </div>
            
            <div class="card-actions">
                <button class="btn-detail" onclick="showBookingDetail(${booking.id})">
                    <i class="fas fa-info-circle"></i>
                    Detail
                </button>
                ${booking.status === 'pending' || booking.status === 'confirmed' ? `
                    <button class="btn-cancel" onclick="showCancelModal(${booking.id})">
                        <i class="fas fa-times"></i>
                        Batalkan
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

// Show booking detail modal
async function showBookingDetail(bookingId) {
    try {
        const response = await fetch(`/api/bookings/detail/${bookingId}`);
        const data = await response.json();
        
        if (data.success) {
            const booking = data.data;
            const modal = document.getElementById('detailModal');
            const modalBody = document.getElementById('detailModalBody');
            
            modalBody.innerHTML = `
                <div class="detail-section">
                    <h3><i class="fas fa-user-md"></i> Informasi Spesialis</h3>
                    <div class="detail-grid">
                        <div class="detail-item full-width">
                            <div class="detail-label">Nama Spesialis</div>
                            <div class="detail-value">${booking.specialist_name}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Jenis Sesi</div>
                            <div class="detail-value">${getSessionLabel(booking.session_type)}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Metode Konsultasi</div>
                            <div class="detail-value">${getConsultationLabel(booking.consultation_type)}</div>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-calendar-alt"></i> Jadwal Konsultasi</h3>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <div class="detail-label">Tanggal</div>
                            <div class="detail-value">${formatDate(booking.date)}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Waktu</div>
                            <div class="detail-value">${booking.time} WIB</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Durasi</div>
                            <div class="detail-value">${booking.duration} menit</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Status</div>
                            <div class="detail-value">
                                <span class="status-badge ${booking.status}">
                                    <i class="fas ${getStatusIcon(booking.status)}"></i>
                                    ${getStatusLabel(booking.status)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-user"></i> Data Pasien</h3>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <div class="detail-label">Nama Lengkap</div>
                            <div class="detail-value">${booking.full_name}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Email</div>
                            <div class="detail-value">${booking.email}</div>
                        </div>
                        ${booking.phone ? `
                            <div class="detail-item">
                                <div class="detail-label">No. Telepon</div>
                                <div class="detail-value">${booking.phone}</div>
                            </div>
                        ` : ''}
                        ${booking.notes ? `
                            <div class="detail-item full-width">
                                <div class="detail-label">Catatan Khusus</div>
                                <div class="detail-value">${booking.notes}</div>
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <div class="payment-info">
                    <h3 style="margin-bottom: 15px;">
                        <i class="fas fa-credit-card"></i>
                        Informasi Pembayaran
                    </h3>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <div class="detail-label">Metode Pembayaran</div>
                            <div class="detail-value">${booking.payment_method}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-label">Total Biaya</div>
                            <div class="detail-value" style="color: #4CAF50; font-size: 1.2rem;">${formatPrice(booking.price)}</div>
                        </div>
                    </div>
                    
                    ${booking.status === 'pending' ? `
                        <div class="payment-code-display">
                            <p style="margin-bottom: 10px; color: #666;">Kode Pembayaran / Virtual Account</p>
                            <code>${booking.payment_code}</code>
                            <button onclick="copyPaymentCode('${booking.payment_code}')" 
                                    style="margin-top: 10px; padding: 8px 20px; background: #4CAF50; color: white; border: none; border-radius: 20px; cursor: pointer;">
                                <i class="fas fa-copy"></i> Salin Kode
                            </button>
                        </div>
                        <p style="color: #ff9800; margin-top: 15px; text-align: center;">
                            <i class="fas fa-exclamation-triangle"></i>
                            Harap selesaikan pembayaran dalam 24 jam
                        </p>
                    ` : ''}
                </div>
                
                <div style="margin-top: 25px; padding-top: 20px; border-top: 2px solid #f0f0f0;">
                    <p style="color: #999; font-size: 0.85rem; text-align: center;">
                        Booking ID: #${booking.id} | Dibuat: ${formatDateTime(booking.created_at)}
                    </p>
                </div>
            `;
            
            modal.style.display = 'block';
        }
    } catch (error) {
        console.error('Error loading booking detail:', error);
        alert('Gagal memuat detail booking');
    }
}

// Show cancel confirmation modal
function showCancelModal(bookingId) {
    bookingToCancel = bookingId;
    const modal = document.getElementById('cancelModal');
    modal.style.display = 'block';
}

// Confirm cancel booking
async function confirmCancelBooking() {
    if (!bookingToCancel) return;
    
    try {
        const response = await fetch(`/api/bookings/cancel/${bookingToCancel}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const data = await response.json();
        
        if (data.success) {
            alert('Jadwal berhasil dibatalkan');
            closeCancelModal();
            loadBookings(); // Reload bookings
        } else {
            alert(data.message || 'Gagal membatalkan jadwal');
        }
    } catch (error) {
        console.error('Error cancelling booking:', error);
        alert('Terjadi kesalahan saat membatalkan jadwal');
    }
}

// Close modals
function closeDetailModal() {
    document.getElementById('detailModal').style.display = 'none';
}

function closeCancelModal() {
    document.getElementById('cancelModal').style.display = 'none';
    bookingToCancel = null;
}

// Copy payment code
function copyPaymentCode(code) {
    navigator.clipboard.writeText(code).then(() => {
        alert('Kode pembayaran berhasil disalin!');
    }).catch(() => {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert('Kode pembayaran berhasil disalin!');
    });
}

// Helper functions
function getInitials(name) {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .substring(0, 2)
        .toUpperCase();
}

function getStatusIcon(status) {
    const icons = {
        pending: 'fa-clock',
        confirmed: 'fa-check-circle',
        completed: 'fa-check-double',
        cancelled: 'fa-times-circle'
    };
    return icons[status] || 'fa-question-circle';
}

function getStatusLabel(status) {
    const labels = {
        all: 'Semua',
        pending: 'Menunggu Pembayaran',
        confirmed: 'Terkonfirmasi',
        completed: 'Selesai',
        cancelled: 'Dibatalkan'
    };
    return labels[status] || status;
}

function getSessionLabel(sessionType) {
    const labels = {
        individual: 'Individual',
        couple: 'Couple',
        group: 'Group',
        family: 'Family'
    };
    return labels[sessionType] || sessionType;
}

function getConsultationLabel(type) {
    const labels = {
        call: 'Telepon',
        video: 'Video Call',
        chat: 'Chat',
        meetup: 'Tatap Muka'
    };
    return labels[type] || type;
}

function formatPrice(price) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(price);
}

function formatDate(dateString) {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

function formatDateTime(isoString) {
    const options = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return new Date(isoString).toLocaleString('id-ID', options) + ' WIB';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const detailModal = document.getElementById('detailModal');
    const cancelModal = document.getElementById('cancelModal');
    
    if (event.target === detailModal) {
        closeDetailModal();
    }
    if (event.target === cancelModal) {
        closeCancelModal();
    }
}