// Auth Pages JavaScript (Login & Register)

// ============================================
// GLOBAL VARIABLES
// ============================================
let isSubmitting = false;

// ============================================
// PAGE LOAD
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    setupFormValidation();
    setupPasswordStrength();
    autoCloseFlashMessages();
});

// ============================================
// FORM VALIDATION
// ============================================
function setupFormValidation() {
    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
        
        // Real-time validation
        const email = document.getElementById('email');
        const password = document.getElementById('password');
        
        if (email) {
            email.addEventListener('blur', () => validateEmail(email.value));
            email.addEventListener('input', () => clearError('emailError'));
        }
        
        if (password) {
            password.addEventListener('blur', () => validatePassword(password.value));
            password.addEventListener('input', () => clearError('passwordError'));
        }
    }
    
    // Register Form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegisterSubmit);
        
        // Real-time validation
        const fullName = document.getElementById('fullName');
        const username = document.getElementById('username');
        const email = document.getElementById('email');
        const password = document.getElementById('password');
        const confirmPassword = document.getElementById('confirmPassword');
        
        if (fullName) {
            fullName.addEventListener('blur', () => validateFullName(fullName.value));
            fullName.addEventListener('input', () => clearError('fullNameError'));
        }
        
        if (username) {
            username.addEventListener('blur', () => validateUsername(username.value));
            username.addEventListener('input', () => clearError('usernameError'));
        }
        
        if (email) {
            email.addEventListener('blur', () => validateEmail(email.value));
            email.addEventListener('input', () => clearError('emailError'));
        }
        
        if (password) {
            password.addEventListener('input', () => {
                clearError('passwordError');
                checkPasswordStrength(password.value);
            });
        }
        
        if (confirmPassword) {
            confirmPassword.addEventListener('blur', () => {
                validatePasswordMatch(password.value, confirmPassword.value);
            });
            confirmPassword.addEventListener('input', () => clearError('confirmPasswordError'));
        }
    }
}

// ============================================
// LOGIN FORM HANDLER
// ============================================
async function handleLoginSubmit(e) {
    e.preventDefault();
    
    if (isSubmitting) return;
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    
    // Validate
    let isValid = true;
    
    if (!validateEmail(email)) {
        isValid = false;
    }
    
    if (!validatePassword(password)) {
        isValid = false;
    }
    
    if (!isValid) return;
    
    // Submit
    isSubmitting = true;
    showLoader();
    
    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                password: password,
                remember: document.getElementById('remember')?.checked || false
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccessMessage('Login berhasil! Mengalihkan...');
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        } else {
            showError('emailError', data.message || 'Email atau password salah');
            hideLoader();
            isSubmitting = false;
        }
    } catch (error) {
        console.error('Login error:', error);
        showError('passwordError', 'Terjadi kesalahan. Silakan coba lagi.');
        hideLoader();
        isSubmitting = false;
    }
}

// ============================================
// REGISTER FORM HANDLER
// ============================================
async function handleRegisterSubmit(e) {
    e.preventDefault();
    
    if (isSubmitting) return;
    
    const fullName = document.getElementById('fullName').value.trim();
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone')?.value.trim() || '';
    const profession = document.getElementById('profession')?.value.trim() || '';
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const terms = document.getElementById('terms')?.checked;
    
    // Validate
    let isValid = true;
    
    if (!validateFullName(fullName)) {
        isValid = false;
    }
    
    if (!validateUsername(username)) {
        isValid = false;
    }
    
    if (!validateEmail(email)) {
        isValid = false;
    }
    
    if (!validatePassword(password, true)) {
        isValid = false;
    }
    
    if (!validatePasswordMatch(password, confirmPassword)) {
        isValid = false;
    }
    
    if (!terms) {
        alert('Anda harus menyetujui Syarat & Ketentuan');
        return;
    }
    
    if (!isValid) return;
    
    // Submit
    isSubmitting = true;
    showLoader();
    
    try {
        const response = await fetch('/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                full_name: fullName,
                username: username,
                email: email,
                phone: phone,
                profession: profession,
                password: password
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showSuccessMessage('Registrasi berhasil! Mengalihkan...');
            setTimeout(() => {
                window.location.href = '/';
            }, 1500);
        } else {
            showError('emailError', data.message || 'Registrasi gagal. Silakan coba lagi.');
            hideLoader();
            isSubmitting = false;
        }
    } catch (error) {
        console.error('Register error:', error);
        showError('confirmPasswordError', 'Terjadi kesalahan. Silakan coba lagi.');
        hideLoader();
        isSubmitting = false;
    }
}

// ============================================
// VALIDATION FUNCTIONS
// ============================================
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email) {
        showError('emailError', 'Email wajib diisi');
        return false;
    }
    
    if (!emailRegex.test(email)) {
        showError('emailError', 'Format email tidak valid');
        return false;
    }
    
    clearError('emailError');
    return true;
}

function validatePassword(password, isRegister = false) {
    if (!password) {
        showError('passwordError', 'Password wajib diisi');
        return false;
    }
    
    if (isRegister && password.length < 8) {
        showError('passwordError', 'Password minimal 8 karakter');
        return false;
    }
    
    clearError('passwordError');
    return true;
}

function validateFullName(fullName) {
    if (!fullName) {
        showError('fullNameError', 'Nama lengkap wajib diisi');
        return false;
    }
    
    if (fullName.length < 3) {
        showError('fullNameError', 'Nama minimal 3 karakter');
        return false;
    }
    
    clearError('fullNameError');
    return true;
}

function validateUsername(username) {
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    
    if (!username) {
        showError('usernameError', 'Username wajib diisi');
        return false;
    }
    
    if (!usernameRegex.test(username)) {
        showError('usernameError', 'Username hanya boleh huruf, angka, dan underscore (3-20 karakter)');
        return false;
    }
    
    clearError('usernameError');
    return true;
}

function validatePasswordMatch(password, confirmPassword) {
    if (!confirmPassword) {
        showError('confirmPasswordError', 'Konfirmasi password wajib diisi');
        return false;
    }
    
    if (password !== confirmPassword) {
        showError('confirmPasswordError', 'Password tidak cocok');
        return false;
    }
    
    clearError('confirmPasswordError');
    return true;
}

// ============================================
// PASSWORD STRENGTH
// ============================================
function setupPasswordStrength() {
    const password = document.getElementById('password');
    if (password && document.getElementById('passwordStrength')) {
        password.addEventListener('input', (e) => checkPasswordStrength(e.target.value));
    }
}

function checkPasswordStrength(password) {
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');
    
    if (!strengthFill || !strengthText) return;
    
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]+/)) strength++;
    if (password.match(/[A-Z]+/)) strength++;
    if (password.match(/[0-9]+/)) strength++;
    if (password.match(/[$@#&!]+/)) strength++;
    
    // Remove all classes
    strengthFill.classList.remove('weak', 'medium', 'strong');
    
    if (strength === 0) {
        strengthFill.style.width = '0';
        strengthText.textContent = 'Kekuatan password';
        strengthText.style.color = '#666';
    } else if (strength <= 2) {
        strengthFill.classList.add('weak');
        strengthText.textContent = 'Lemah';
        strengthText.style.color = '#F44336';
    } else if (strength <= 4) {
        strengthFill.classList.add('medium');
        strengthText.textContent = 'Sedang';
        strengthText.style.color = '#FF9800';
    } else {
        strengthFill.classList.add('strong');
        strengthText.textContent = 'Kuat';
        strengthText.style.color = '#4CAF50';
    }
}

// ============================================
// PASSWORD TOGGLE
// ============================================
function togglePassword(inputId = 'password') {
    const input = document.getElementById(inputId);
    const icon = document.getElementById(`toggleIcon${inputId.charAt(0).toUpperCase() + inputId.slice(1)}`);
    
    if (!input) return;
    
    if (input.type === 'password') {
        input.type = 'text';
        if (icon) icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
        input.type = 'password';
        if (icon) icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
}

// ============================================
// ERROR HANDLING
// ============================================
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        
        // Add error class to input
        const inputId = elementId.replace('Error', '');
        const input = document.getElementById(inputId);
        if (input) {
            input.classList.add('error');
        }
    }
}

function clearError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = '';
        
        // Remove error class from input
        const inputId = elementId.replace('Error', '');
        const input = document.getElementById(inputId);
        if (input) {
            input.classList.remove('error');
        }
    }
}

// ============================================
// UI HELPERS
// ============================================
function showLoader() {
    const btnText = document.querySelector('.btn-text');
    const btnLoader = document.querySelector('.btn-loader');
    const submitBtn = document.getElementById('submitBtn');
    
    if (btnText) btnText.style.display = 'none';
    if (btnLoader) btnLoader.style.display = 'flex';
    if (submitBtn) submitBtn.disabled = true;
}

function hideLoader() {
    const btnText = document.querySelector('.btn-text');
    const btnLoader = document.querySelector('.btn-loader');
    const submitBtn = document.getElementById('submitBtn');
    
    if (btnText) btnText.style.display = 'block';
    if (btnLoader) btnLoader.style.display = 'none';
    if (submitBtn) submitBtn.disabled = false;
}

function showSuccessMessage(message) {
    const flashMessage = document.getElementById('flashMessage');
    
    if (flashMessage) {
        flashMessage.textContent = message;
        flashMessage.classList.add('success');
        flashMessage.style.display = 'block';
    }
}