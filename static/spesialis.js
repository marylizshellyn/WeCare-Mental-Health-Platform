// ============================================
// SPECIALIST DATA
// ============================================
const specialists = {
    'lisa-angellyn': {
        name: 'Dr. Lisa Angellyn, M.Psi.',
        title: 'Psikolog Konseling Kesehatan Mental',
        avatar: 'LA',
        experience: '8+ Tahun',
        patients: '500+ Pasien',
        rating: '4.9',
        description: 'Dr. Lisa Angellyn adalah seorang Psikolog yang berfokus pada layanan konseling kesehatan mental. Beliau menyelesaikan pendidikan Dokter Spesialis Mental Health di Universitas Katseye, Canada, serta aktif di organisasi profesi (PERSANDI). Dengan pengalaman lebih dari 8 tahun, Dr. Lisa telah membantu ratusan klien mengatasi berbagai masalah kesehatan mental.',
        specializations: ['Konseling Kesehatan Mental', 'Terapi Kognitif Perilaku', 'Manajemen Stres', 'Terapi Depresi'],
        credentials: ['M.Psi. - Master Psikologi', 'Sertifikat CBT', 'Anggota PERSANDI', 'Lisensi Praktik Aktif'],
        availableDays: ['Senin', 'Rabu', 'Jumat'],
        sessionTypes: {
            individual: {
                call: { price: 120000, duration: 45 },
                video: { price: 150000, duration: 60 },
                chat: { price: 100000, duration: 60 },
                meetup: { price: 180000, duration: 60 }
            },
            couple: {
                call: { price: 200000, duration: 60 },
                video: { price: 250000, duration: 90 },
                meetup: { price: 300000, duration: 90 }
            },
            group: {
                video: { price: 80000, duration: 90, note: 'per orang (min. 4 orang)' },
                meetup: { price: 120000, duration: 120, note: 'per orang (min. 4 orang)' }
            }
        }
    },
    'rina-saraswati': {
        name: 'Dr. Rina Saraswati, M.Psi.',
        title: 'Psikolog Klinis',
        avatar: 'RS',
        experience: '12+ Tahun',
        patients: '750+ Pasien',
        rating: '4.8',
        description: 'Dr. Rina Saraswati adalah psikolog klinis berpengalaman dengan spesialisasi dalam menangani trauma dan gangguan psikologis kompleks. Dengan pendekatan holistik dan evidence-based practice, beliau telah membantu banyak klien dalam proses pemulihan.',
        specializations: ['Psikologi Klinis', 'Terapi Trauma', 'PTSD', 'Gangguan Kecemasan'],
        credentials: ['M.Psi. - Master Psikologi Klinis', 'Sertifikat Trauma Therapy', 'EMDR Certified', 'Lisensi Praktik Aktif'],
        availableDays: ['Selasa', 'Kamis', 'Sabtu'],
        sessionTypes: {
            individual: {
                call: { price: 150000, duration: 50 },
                video: { price: 180000, duration: 60 },
                chat: { price: 130000, duration: 60 },
                meetup: { price: 220000, duration: 60 }
            },
            couple: {
                video: { price: 300000, duration: 90 },
                meetup: { price: 400000, duration: 90 }
            }
        }
    },
    'anton-wijaya': {
        name: 'Bapak Anton Wijaya, S.Psi., CH.',
        title: 'Konseling Therapist',
        avatar: 'AW',
        experience: '6+ Tahun',
        patients: '400+ Pasien',
        rating: '4.7',
        description: 'Bapak Anton Wijaya adalah seorang konselor berpengalaman dengan spesialisasi dalam terapi pernikahan dan hypnotherapy. Pendekatan terapinya menggabungkan teknik konvensional dengan metode inovatif untuk hasil yang optimal.',
        specializations: ['Konseling Pernikahan', 'Hypnotherapy', 'Terapi Pasangan', 'Manajemen Konflik'],
        credentials: ['S.Psi. - Sarjana Psikologi', 'Certified Hypnotherapist', 'Marriage Counselor', 'Lisensi Praktik Aktif'],
        availableDays: ['Senin', 'Kamis', 'Sabtu'],
        sessionTypes: {
            individual: {
                call: { price: 140000, duration: 60 },
                video: { price: 200000, duration: 90 },
                chat: { price: 120000, duration: 60 },
                meetup: { price: 250000, duration: 90 }
            },
            couple: {
                video: { price: 350000, duration: 120 },
                meetup: { price: 450000, duration: 120 }
            },
            family: {
                video: { price: 400000, duration: 120 },
                meetup: { price: 500000, duration: 120 }
            }
        }
    },
    'aria-permana': {
        name: 'Dr. Aria Permana, Sp.KJ',
        title: 'Psikiater',
        avatar: 'AP',
        experience: '15+ Tahun',
        patients: '1000+ Pasien',
        rating: '4.9',
        description: 'Dr. Aria Permana adalah psikiater senior dengan pengalaman luas dalam menangani berbagai gangguan mental. Beliau mengombinasikan terapi psikofarmakologi dengan pendekatan psikoterapi untuk memberikan hasil terbaik bagi pasien.',
        specializations: ['Psikiatri', 'Farmasi Terapi', 'Gangguan Bipolar', 'Skizofrenia'],
        credentials: ['Sp.KJ - Spesialis Kedokteran Jiwa', 'Fellow Psikofarmakologi', 'Anggota PDSKJI', 'Lisensi Praktik Aktif'],
        availableDays: ['Senin', 'Rabu', 'Jumat'],
        sessionTypes: {
            individual: {
                call: { price: 250000, duration: 45 },
                video: { price: 300000, duration: 60 },
                chat: { price: 200000, duration: 60 },
                meetup: { price: 350000, duration: 60 }
            },
            family: {
                video: { price: 500000, duration: 90 },
                meetup: { price: 600000, duration: 90 }
            }
        }
    }
};

// ============================================
// GLOBAL VARIABLES
// ============================================
let selectedSpecialist = null;
let selectedSessionType = null;
let selectedConsultationType = null;
let currentBookingData = null;

// ============================================
// HELPER FUNCTIONS
// ============================================
function getSessionIcon(sessionType) {
    const icons = {
        individual: 'fa-user',
        couple: 'fa-heart',
        group: 'fa-users',
        family: 'fa-home'
    };
    return icons[sessionType] || 'fa-user';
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

function getSessionDescription(sessionType) {
    const descriptions = {
        individual: 'Sesi konseling pribadi',
        couple: 'Sesi untuk pasangan',
        group: 'Sesi kelompok (min. 4 orang)',
        family: 'Sesi terapi keluarga'
    };
    return descriptions[sessionType] || '';
}

function getMinPrice(sessionOptions) {
    const prices = Object.values(sessionOptions).map(option => option.price);
    return Math.min(...prices);
}

function formatPrice(price) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(price);
}

function getConsultationIcon(type) {
    const icons = {
        call: 'fa-phone',
        video: 'fa-video',
        chat: 'fa-comments',
        meetup: 'fa-handshake'
    };
    return icons[type] || 'fa-question';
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

// ============================================
// SHOW SPECIALIST MODAL
// ============================================
function showSpecialist(specialistId) {
    selectedSpecialist = specialistId;
    const specialist = specialists[specialistId];
    
    if (!specialist) return;

    const modal = document.getElementById('profileModal');
    const modalBody = document.getElementById('modalBody');
    
    modalBody.innerHTML = `
        <div class="profile-section">
            <div class="profile-avatar-large">${specialist.avatar}</div>
            <div class="profile-details">
                <h2>${specialist.name}</h2>
                <div class="specialist-title">${specialist.title}</div>
                <div class="profile-description">${specialist.description}</div>
                <div class="credentials">
                    ${specialist.credentials.map(cred => `<span class="credential-item">${cred}</span>`).join('')}
                </div>
            </div>
        </div>
        
        <div class="booking-section">
            <h3>Pilih Jenis Sesi</h3>
            
            <div class="session-types" id="sessionTypes">
                ${Object.keys(specialist.sessionTypes).map(sessionType => `
                    <div class="session-option" data-session="${sessionType}" onclick="selectSessionType('${sessionType}')">
                        <i class="fas ${getSessionIcon(sessionType)}"></i>
                        <h4>${getSessionLabel(sessionType)}</h4>
                        <div class="session-price">Mulai ${formatPrice(getMinPrice(specialist.sessionTypes[sessionType]))}</div>
                        <div class="session-duration">${getSessionDescription(sessionType)}</div>
                    </div>
                `).join('')}
            </div>
            
            <div id="consultationTypes" style="display: none;">
                <h4 style="margin: 20px 0 15px 0;">Pilih Jenis Konsultasi</h4>
                <div class="consultation-options" id="consultationOptions"></div>
            </div>
            
            <div id="bookingForm" style="display: none;">
                <div class="form-grid">
                    <div class="form-group">
                        <label class="form-label">Nama Lengkap *</label>
                        <input type="text" class="form-control" id="fullName" placeholder="Masukkan nama lengkap" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Email *</label>
                        <input type="email" class="form-control" id="emailAddress" placeholder="nama@email.com" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Nomor Telepon *</label>
                    <input type="tel" class="form-control" id="phoneNumber" placeholder="+62 812-3456-7890" required>
                </div>
                
                <div class="date-time-grid">
                    <div class="form-group">
                        <label class="form-label">Pilih Tanggal *</label>
                        <input type="date" class="form-control" id="consultationDate" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Pilih Waktu *</label>
                        <select class="form-control" id="consultationTime" required>
                            <option value="">Pilih waktu</option>
                            <option value="09:00">09:00 WIB</option>
                            <option value="10:00">10:00 WIB</option>
                            <option value="11:00">11:00 WIB</option>
                            <option value="14:00">14:00 WIB</option>
                            <option value="15:00">15:00 WIB</option>
                            <option value="16:00">16:00 WIB</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Catatan Khusus (Opsional)</label>
                    <textarea class="form-control" id="specialNotes" rows="3" placeholder="Jelaskan kondisi atau hal khusus yang ingin dibahas..."></textarea>
                </div>
                
                <div class="pricing-summary" id="pricingSummary" style="display: none;"></div>
                
                <button class="btn-send" onclick="proceedToPayment()" id="proceedBtn" disabled>
                    <i class="fas fa-arrow-right"></i>
                    Lanjut ke Pembayaran
                </button>
            </div>
        </div>
    `;

    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('consultationDate');
    if (dateInput) {
        dateInput.min = today;
    }
    
    addFormValidationListeners();
    modal.style.display = 'block';
}

// ============================================
// SELECT SESSION TYPE
// ============================================
function selectSessionType(sessionType) {
    selectedSessionType = sessionType;
    
    document.querySelectorAll('.session-option').forEach(option => {
        option.classList.toggle('selected', option.getAttribute('data-session') === sessionType);
    });
    
    const consultationTypesDiv = document.getElementById('consultationTypes');
    const consultationOptionsDiv = document.getElementById('consultationOptions');
    const bookingFormDiv = document.getElementById('bookingForm');
    const pricingSummaryDiv = document.getElementById('pricingSummary');
    const proceedBtn = document.getElementById('proceedBtn');
    
    if (pricingSummaryDiv) pricingSummaryDiv.style.display = 'none';
    if (proceedBtn) proceedBtn.disabled = true;
    if (bookingFormDiv) bookingFormDiv.style.display = 'none';

    if (selectedSpecialist && selectedSessionType) {
        const specialist = specialists[selectedSpecialist];
        const sessionOptions = specialist.sessionTypes[sessionType];
        
        if (sessionOptions) {
            consultationOptionsDiv.innerHTML = Object.keys(sessionOptions).map(type => `
                <div class="consultation-option" data-type="${type}" onclick="selectConsultationType('${type}')">
                    <i class="fas ${getConsultationIcon(type)}"></i>
                    <h4>${getConsultationLabel(type)}</h4>
                    <div class="consultation-price">${formatPrice(sessionOptions[type].price)}</div>
                    <div class="consultation-duration">${sessionOptions[type].duration} menit ${sessionOptions[type].note ? '- ' + sessionOptions[type].note : ''}</div>
                </div>
            `).join('');
            consultationTypesDiv.style.display = 'block';
        }
    }
}

// ============================================
// SELECT CONSULTATION TYPE
// ============================================
function selectConsultationType(consultationType) {
    selectedConsultationType = consultationType;
    
    document.querySelectorAll('.consultation-option').forEach(option => {
        option.classList.toggle('selected', option.getAttribute('data-type') === consultationType);
    });
    
    const bookingFormDiv = document.getElementById('bookingForm');
    
    if (selectedSpecialist && selectedSessionType && selectedConsultationType) {
        bookingFormDiv.style.display = 'block';
        addFormValidationListeners();
    }
}

// ============================================
// FORM VALIDATION
// ============================================
function addFormValidationListeners() {
    const fullName = document.getElementById('fullName');
    const emailAddress = document.getElementById('emailAddress');
    const phoneNumber = document.getElementById('phoneNumber');
    const consultationDate = document.getElementById('consultationDate');
    const consultationTime = document.getElementById('consultationTime');
    
    if (!fullName || !emailAddress || !phoneNumber || !consultationDate || !consultationTime) return;
    
    const validateForm = () => {
        const isValid = fullName.value.trim() && 
                       emailAddress.value.trim() && 
                       phoneNumber.value.trim() &&
                       consultationDate.value && 
                       consultationTime.value;
        
        const proceedBtn = document.getElementById('proceedBtn');
        if (proceedBtn && isValid && selectedSpecialist && selectedSessionType && selectedConsultationType) {
            proceedBtn.disabled = false;
        }
    };
    
    [fullName, emailAddress, phoneNumber, consultationDate, consultationTime].forEach(element => {
        element.removeEventListener('input', validateForm);
        element.removeEventListener('change', validateForm);
        element.addEventListener('input', validateForm);
        element.addEventListener('change', validateForm);
    });
}

// ============================================
// PROCEED TO PAYMENT
// ============================================
function proceedToPayment() {
    const fullName = document.getElementById('fullName').value.trim();
    const emailAddress = document.getElementById('emailAddress').value.trim();
    const phoneNumber = document.getElementById('phoneNumber').value.trim();
    const consultationDate = document.getElementById('consultationDate').value;
    const consultationTime = document.getElementById('consultationTime').value;
    const specialNotes = document.getElementById('specialNotes').value.trim();
    
    if (!fullName || !emailAddress || !phoneNumber || !consultationDate || !consultationTime) {
        alert('Mohon lengkapi semua field yang wajib diisi.');
        return;
    }
    
    const specialist = specialists[selectedSpecialist];
    const sessionDetails = specialist.sessionTypes[selectedSessionType][selectedConsultationType];
    
    if (!sessionDetails) {
        alert('Terjadi kesalahan pada pilihan sesi. Silakan coba lagi.');
        return;
    }
    
    currentBookingData = {
        specialistId: selectedSpecialist,
        specialistName: specialist.name,
        sessionType: selectedSessionType,
        consultationType: selectedConsultationType,
        price: sessionDetails.price,
        duration: sessionDetails.duration,
        fullName,
        emailAddress,
        phoneNumber,
        consultationDate,
        consultationTime,
        specialNotes
    };
    
    const pricingSummaryDiv = document.getElementById('pricingSummary');
    pricingSummaryDiv.innerHTML = `
        <h4>Ringkasan Pembayaran</h4>
        <p><strong>Spesialis:</strong> ${currentBookingData.specialistName}</p>
        <p><strong>Jenis Sesi:</strong> ${getSessionLabel(currentBookingData.sessionType)} - ${getConsultationLabel(currentBookingData.consultationType)}</p>
        <p><strong>Tanggal & Waktu:</strong> ${currentBookingData.consultationDate} pukul ${currentBookingData.consultationTime} WIB</p>
        <p><strong>Durasi:</strong> ${currentBookingData.duration} menit</p>
        <p><strong>Total Harga:</strong> ${formatPrice(currentBookingData.price)}</p>
        ${currentBookingData.specialNotes ? `<p><strong>Catatan:</strong> ${currentBookingData.specialNotes}</p>` : ''}
    `;
    pricingSummaryDiv.style.display = 'block';  
    
    const proceedBtn = document.getElementById('proceedBtn');
    proceedBtn.innerHTML = `<i class="fas fa-check"></i> Konfirmasi & Bayar ${formatPrice(currentBookingData.price)}`;
    proceedBtn.onclick = confirmBooking;
    
    pricingSummaryDiv.scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// CONFIRM BOOKING
// ============================================
function confirmBooking() {
    if (!currentBookingData) return;
    showPaymentMethodModal();
}

// ============================================
// PAYMENT METHOD MODAL
// ============================================
function showPaymentMethodModal() {
    const paymentModal = document.createElement('div');
    paymentModal.id = 'paymentMethodModal';
    paymentModal.className = 'modal';
    paymentModal.style.display = 'block';
    
    paymentModal.innerHTML = `
        <div class="modal-content payment-modal-content">
            <div class="modal-header">
                <h2 class="modal-title">Pilih Metode Pembayaran</h2>
                <span class="close" onclick="closePaymentMethodModal()">&times;</span>
            </div>
            
            <div class="modal-body">
                <div class="total-payment-summary">
                    <p style="margin: 0; color: #666;">Total Pembayaran</p>
                    <h3 class="total-payment-amount" style="color: #4CAF50;">${formatPrice(currentBookingData.price)}</h3>
                </div>
                
                <div class="payment-methods">
                    <h4 class="payment-category">E-Wallet</h4>
                    <div class="payment-option" onclick="processPayment('GoPay')">
                        <div class="payment-details">
                            <div class="payment-icon gopay"><i class="fas fa-wallet"></i></div>
                            <span>GoPay</span>
                        </div>
                        <i class="fas fa-chevron-right payment-arrow"></i>
                    </div>
                    <div class="payment-option" onclick="processPayment('DANA')">
                        <div class="payment-details">
                            <div class="payment-icon dana"><i class="fas fa-wallet"></i></div>
                            <span>DANA</span>
                        </div>
                        <i class="fas fa-chevron-right payment-arrow"></i>
                    </div>
                    <div class="payment-option" onclick="processPayment('OVO')">
                        <div class="payment-details">
                            <div class="payment-icon ovo"><i class="fas fa-wallet"></i></div>
                            <span>OVO</span>
                        </div>
                        <i class="fas fa-chevron-right payment-arrow"></i>
                    </div>
                    
                    <h4 class="payment-category">Transfer Bank</h4>
                    <div class="payment-option" onclick="processPayment('BCA')">
                        <div class="payment-details">
                            <div class="payment-icon bank"><i class="fas fa-university"></i></div>
                            <span>BCA Virtual Account</span>
                        </div>
                        <i class="fas fa-chevron-right payment-arrow"></i>
                    </div>
                    <div class="payment-option" onclick="processPayment('Mandiri')">
                        <div class="payment-details">
                            <div class="payment-icon bank"><i class="fas fa-university"></i></div>
                            <span>Mandiri Virtual Account</span>
                        </div>
                        <i class="fas fa-chevron-right payment-arrow"></i>
                    </div>
                    
                    <h4 class="payment-category">QRIS</h4>
                    <div class="payment-option" onclick="processPayment('QRIS')">
                        <div class="payment-details">
                            <div class="payment-icon qris"><i class="fas fa-qrcode"></i></div>
                            <span>Scan QRIS</span>
                        </div>
                        <i class="fas fa-chevron-right payment-arrow"></i>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(paymentModal);
}

function closePaymentMethodModal() {
    const modal = document.getElementById('paymentMethodModal');
    if (modal) modal.remove();
}

// ============================================
// PROCESS PAYMENT - FIXED
// ============================================
function processPayment(paymentMethod) {
    if (!currentBookingData) return;
    
    // ✅ SIMPAN PAYMENT METHOD & CODE
    currentBookingData.paymentMethod = paymentMethod;
    currentBookingData.paymentCode = generatePaymentCode(paymentMethod);
    
    console.log('💳 Payment method selected:', paymentMethod);
    console.log('🔢 Payment code:', currentBookingData.paymentCode);
    
    closePaymentMethodModal();
    showPaymentConfirmation(paymentMethod);
}

// ============================================
// PAYMENT CONFIRMATION
// ============================================
function showPaymentConfirmation(paymentMethod) {
    const confirmationModal = document.createElement('div');
    confirmationModal.id = 'paymentConfirmationModal';
    confirmationModal.className = 'modal';
    confirmationModal.style.display = 'block';
    
    const paymentCode = currentBookingData.paymentCode;
    
    confirmationModal.innerHTML = `
        <div class="modal-content confirmation-modal-content">
            <span class="close-modal" onclick="closePaymentConfirmation()">&times;</span>
            
            <div class="success-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            
            <h2 class="confirmation-title">Pembayaran Berhasil Dibuat!</h2>
            <p class="confirmation-subtitle">Silakan selesaikan pembayaran dalam 24 jam</p>
            
            <div class="payment-details-card">
                <h3>Detail Pembayaran</h3>
                
                <div class="detail-row">
                    <p class="detail-label">Metode Pembayaran</p>
                    <p class="detail-value">${paymentMethod}</p>
                </div>
                
                ${getPaymentInstructions(paymentMethod, paymentCode)}
                
                <div class="detail-row">
                    <p class="detail-label">Total Pembayaran</p>
                    <h3 class="detail-price">${formatPrice(currentBookingData.price)}</h3>
                </div>
            </div>
            
            <div class="booking-info-alert">
                <h4><i class="fas fa-info-circle"></i> Informasi Booking</h4>
                <p><strong>Spesialis:</strong> ${currentBookingData.specialistName}</p>
                <p><strong>Sesi:</strong> ${getSessionLabel(currentBookingData.sessionType)} - ${getConsultationLabel(currentBookingData.consultationType)}</p>
                <p><strong>Tanggal:</strong> ${currentBookingData.consultationDate} pukul ${currentBookingData.consultationTime} WIB</p>
            </div>
            
            <button class="btn-send finish-button" onclick="finishBooking()">
                <i class="fas fa-check"></i> Selesai
            </button>
        </div>
    `;
    
    document.body.appendChild(confirmationModal);
}

function generatePaymentCode(paymentMethod) {
    if (paymentMethod === 'QRIS') {
        return 'QRIS-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    } else if (['BCA', 'Mandiri', 'BNI'].includes(paymentMethod)) {
        return '8808' + Math.floor(Math.random() * 10000000000);
    } else {
        return 'PAY-' + Math.random().toString(36).substr(2, 12).toUpperCase();
    }
}

function getPaymentInstructions(paymentMethod, paymentCode) {
    if (paymentMethod === 'QRIS') {
        return `
            <div style="margin: 20px 0; text-align: center;">
                <div style="background: white; padding: 20px; border-radius: 8px; display: inline-block;">
                    <div style="width: 200px; height: 200px; background: #f0f0f0; display: flex; align-items: center; justify-content: center; border-radius: 8px;">
                        <i class="fas fa-qrcode" style="font-size: 100px; color: #666;"></i>
                    </div>
                </div>
                <p style="color: #666; margin-top: 10px; font-size: 14px;">Scan QR code dengan aplikasi e-wallet Anda</p>
            </div>
        `;
    } else if (['BCA', 'Mandiri', 'BNI'].includes(paymentMethod)) {
        return `
            <div style="margin: 15px 0;">
                <p style="color: #666; margin-bottom: 5px;">Nomor Virtual Account</p>
                <div style="background: white; padding: 15px; border-radius: 8px; border: 2px dashed #4CAF50;">
                    <p style="font-size: 24px; font-weight: bold; font-family: monospace; letter-spacing: 2px; margin: 0;">${paymentCode}</p>
                </div>
                <button onclick="copyToClipboard('${paymentCode}')" style="margin-top: 10px; padding: 8px 20px; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    <i class="fas fa-copy"></i> Salin Nomor VA
                </button>
            </div>
        `;
    } else {
        return `
            <div style="margin: 15px 0;">
                <p style="color: #666; margin-bottom: 5px;">Kode Pembayaran</p>
                <div style="background: white; padding: 15px; border-radius: 8px; border: 2px dashed #4CAF50;">
                    <p style="font-size: 20px; font-weight: bold; font-family: monospace; margin: 0;">${paymentCode}</p>
                </div>
                <p style="color: #666; font-size: 14px; margin-top: 10px;">Gunakan kode ini untuk pembayaran di aplikasi ${paymentMethod}</p>
            </div>
        `;
    }
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        alert('Nomor Virtual Account berhasil disalin!');
    }).catch(() => {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        alert('Nomor Virtual Account berhasil disalin!');
    });
}

function closePaymentConfirmation() {
    const modal = document.getElementById('paymentConfirmationModal');
    if (modal) modal.remove();
    closeModal();
}

// ============================================
// FINISH BOOKING - WITH API CALL
// ============================================
function finishBooking() {
    if (!currentBookingData) {
        alert('Terjadi kesalahan. Silakan coba lagi.');
        return;
    }
    
    console.log('📤 Sending booking data:', currentBookingData);
    
    // Show loading overlay
    const loadingOverlay = document.createElement('div');
    loadingOverlay.id = 'bookingLoadingOverlay';
    loadingOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `;
    
    loadingOverlay.innerHTML = `
        <div style="
            background: white;
            padding: 40px;
            border-radius: 15px;
            text-align: center;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            max-width: 400px;
        ">
            <div style="
                width: 60px;
                height: 60px;
                border: 4px solid #f3f3f3;
                border-top: 4px solid #4CAF50;
                border-radius: 50%;
                animation: spin 1s linear infinite;
                margin: 0 auto 20px;
            "></div>
            <h3 style="margin: 0 0 10px 0; color: #333;">Memproses Booking...</h3>
            <p style="margin: 0; color: #666;">Mohon tunggu sebentar</p>
        </div>
        <style>
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        </style>
    `;
    
    document.body.appendChild(loadingOverlay);
    
    // Prepare data untuk API
    const bookingPayload = {
        full_name: currentBookingData.fullName,
        email: currentBookingData.emailAddress,
        phone: currentBookingData.phoneNumber,
        specialist_id: currentBookingData.specialistId,
        specialist_name: currentBookingData.specialistName,
        session_type: currentBookingData.sessionType,
        consultation_type: currentBookingData.consultationType,
        date: currentBookingData.consultationDate,
        time: currentBookingData.consultationTime,
        duration: currentBookingData.duration.toString(),
        price: currentBookingData.price.toString(),
        payment_method: currentBookingData.paymentMethod,
        payment_code: currentBookingData.paymentCode,
        notes: currentBookingData.specialNotes || ''
    };
    
    console.log('📦 Payload:', bookingPayload);
    
    // Kirim ke backend
    fetch('/api/bookings/add', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookingPayload)
    })
    .then(response => {
        console.log('📥 Response status:', response.status);
        
        if (!response.ok) {
            return response.json().then(err => {
                throw new Error(err.message || 'Server error');
            });
        }
        
        return response.json();
    })
    .then(data => {
        console.log('✅ Response data:', data);
        
        // Remove loading
        loadingOverlay.remove();
        
        if (data.success) {
            // Close all modals
            closePaymentConfirmation();
            
            // Show success animation
            showSuccessAnimation();
            
            // Redirect setelah 2 detik
            setTimeout(() => {
                window.location.href = '/my-bookings';
            }, 2000);
        } else {
            throw new Error(data.message || 'Gagal menyimpan booking');
        }
    })
    .catch(error => {
        console.error('❌ Error:', error);
        
        // Remove loading
        loadingOverlay.remove();
        
        // Show error with better UI
        showErrorMessage(error.message);
    });
}

// ============================================
// SUCCESS ANIMATION
// ============================================
function showSuccessAnimation() {
    const successOverlay = document.createElement('div');
    successOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        animation: fadeIn 0.3s;
    `;
    
    successOverlay.innerHTML = `
        <div style="
            background: white;
            padding: 50px;
            border-radius: 20px;
            text-align: center;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            max-width: 500px;
            animation: scaleIn 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        ">
            <div style="
                width: 80px;
                height: 80px;
                background: #4CAF50;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 25px;
                animation: checkmark 0.6s;
            ">
                <i class="fas fa-check" style="
                    font-size: 40px;
                    color: white;
                "></i>
            </div>
            <h2 style="
                margin: 0 0 15px 0;
                color: #333;
                font-size: 28px;
            ">Booking Berhasil!</h2>
            <p style="
                margin: 0 0 10px 0;
                color: #666;
                font-size: 16px;
            ">Instruksi pembayaran telah dikirim ke email Anda.</p>
            <p style="
                margin: 0;
                color: #999;
                font-size: 14px;
            ">Redirecting ke halaman Konseling...</p>
        </div>
        <style>
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes scaleIn {
                from { 
                    transform: scale(0.5);
                    opacity: 0;
                }
                to { 
                    transform: scale(1);
                    opacity: 1;
                }
            }
            @keyframes checkmark {
                0% {
                    transform: scale(0) rotate(0deg);
                }
                50% {
                    transform: scale(1.2) rotate(180deg);
                }
                100% {
                    transform: scale(1) rotate(360deg);
                }
            }
        </style>
    `;
    
    document.body.appendChild(successOverlay);
}

// ============================================
// ERROR MESSAGE
// ============================================
function showErrorMessage(message) {
    const errorOverlay = document.createElement('div');
    errorOverlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        animation: fadeIn 0.3s;
    `;
    
    errorOverlay.innerHTML = `
        <div style="
            background: white;
            padding: 40px;
            border-radius: 20px;
            text-align: center;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            max-width: 450px;
            animation: scaleIn 0.4s;
        ">
            <div style="
                width: 70px;
                height: 70px;
                background: #f44336;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 20px;
            ">
                <i class="fas fa-times" style="
                    font-size: 35px;
                    color: white;
                "></i>
            </div>
            <h2 style="
                margin: 0 0 15px 0;
                color: #333;
                font-size: 24px;
            ">Oops! Terjadi Kesalahan</h2>
            <p style="
                margin: 0 0 25px 0;
                color: #666;
                font-size: 16px;
                line-height: 1.5;
            ">${message}</p>
            <button onclick="this.parentElement.parentElement.remove()" style="
                background: #4CAF50;
                color: white;
                border: none;
                padding: 12px 40px;
                border-radius: 8px;
                font-size: 16px;
                cursor: pointer;
                transition: all 0.3s;
            " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
                <i class="fas fa-redo"></i> Coba Lagi
            </button>
        </div>
        <style>
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes scaleIn {
                from { 
                    transform: scale(0.8);
                    opacity: 0;
                }
                to { 
                    transform: scale(1);
                    opacity: 1;
                }
            }
        </style>
    `;
    
    document.body.appendChild(errorOverlay);
}

// ============================================
// CLOSE MODAL
// ============================================
function closeModal() {
    const modal = document.getElementById('profileModal');
    if (modal) {
        modal.style.display = 'none';
    }
    
    const modalBody = document.getElementById('modalBody');
    if (modalBody) {
        modalBody.innerHTML = '';
    }
    
    // Reset selections
    selectedSpecialist = null;
    selectedSessionType = null;
    selectedConsultationType = null;
    currentBookingData = null;
}

// ============================================
// CLOSE MODAL ON OUTSIDE CLICK
// ============================================
window.onclick = function(event) {
    const modal = document.getElementById('profileModal');
    if (event.target === modal) {
        closeModal();
    }
}

// ============================================
// DOM CONTENT LOADED
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Mobile Navigation
    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-menu");
    
    if (hamburger && navMenu) {
        hamburger.addEventListener("click", () => {
            hamburger.classList.toggle("active");
            navMenu.classList.toggle("active");
        });
        
        document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }));
    }
});