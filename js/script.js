document.addEventListener('DOMContentLoaded', function() {
    // تحميل اللغة المحفوظة أو استخدام الإنجليزية كافتراضي
    const savedLanguage = localStorage.getItem('selectedLanguage') || 'en';
    loadTranslations(savedLanguage);
    setDocumentDirection(savedLanguage);
    setActiveLanguageButton(savedLanguage);

    // تغيير اللغة عند النقر على الأزرار
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const selectedLanguage = this.dataset.lang;
            localStorage.setItem('selectedLanguage', selectedLanguage);
            loadTranslations(selectedLanguage);
            setDocumentDirection(selectedLanguage);
            setActiveLanguageButton(selectedLanguage);
        });
    });

    // إعداد الفاليديشن لنموذج الاتصال
    setupFormValidation();

    // إرسال النموذج
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            if (!validateForm()) {
                return;
            }

            const submitBtn = document.getElementById('send-btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ' + (localStorage.getItem('selectedLanguage') === 'ar' ? 'جاري الإرسال...' : 'Sending...');
            submitBtn.disabled = true;

            try {
                const formData = {
                    name: document.getElementById('name').value,
                    email: document.getElementById('email').value,
                    message: document.getElementById('message').value
                };

                const response = await fetch('https://formspree.io/f/xvgqkaov', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData),
                });

                if (response.ok) {
                    showAlert('success', localStorage.getItem('selectedLanguage') === 'ar' ? 
                        'تم إرسال رسالتك بنجاح! سنتواصل معك قريباً.' : 
                        'Your message has been sent successfully! We will contact you soon.');
                    contactForm.reset();
                } else {
                    throw new Error('Failed to send message');
                }
            } catch (error) {
                console.error('Error:', error);
                showAlert('error', localStorage.getItem('selectedLanguage') === 'ar' ? 
                    'حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى لاحقاً.' : 
                    'An error occurred while sending the message. Please try again later.');
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});

function showAlert(type, message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    alertDiv.style.position = 'fixed';
    alertDiv.style.top = '20px';
    alertDiv.style.right = '20px';
    alertDiv.style.padding = '15px';
    alertDiv.style.borderRadius = '5px';
    alertDiv.style.color = type === 'success' ? '#155724' : '#721c24';
    alertDiv.style.backgroundColor = type === 'success' ? '#d4edda' : '#f8d7da';
    alertDiv.style.border = type === 'success' ? '1px solid #c3e6cb' : '1px solid #f5c6cb';
    alertDiv.style.zIndex = '9999';
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.style.opacity = '0';
        setTimeout(() => alertDiv.remove(), 500);
    }, 5000);
}

function setupFormValidation() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');

    nameInput.addEventListener('input', () => validateField(nameInput, 'name-error'));
    emailInput.addEventListener('input', () => validateField(emailInput, 'email-error'));
    messageInput.addEventListener('input', () => validateField(messageInput, 'message-error'));

    nameInput.addEventListener('blur', () => validateField(nameInput, 'name-error'));
    emailInput.addEventListener('blur', () => validateField(emailInput, 'email-error'));
    messageInput.addEventListener('blur', () => validateField(messageInput, 'message-error'));
}

function validateForm() {
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');

    const isNameValid = validateField(nameInput, 'name-error');
    const isEmailValid = validateField(emailInput, 'email-error');
    const isMessageValid = validateField(messageInput, 'message-error');

    return isNameValid && isEmailValid && isMessageValid;
}

function validateField(input, errorId) {
    const errorElement = document.getElementById(errorId);
    const value = input.value.trim();
    let isValid = true;
    let errorMessage = '';

    if (input.required && !value) {
        isValid = false;
        errorMessage = localStorage.getItem('selectedLanguage') === 'ar' ? 
            'هذا الحقل مطلوب' : 'This field is required';
    } else if (input.type === 'email' && value && !isValidEmail(value)) {
        isValid = false;
        errorMessage = localStorage.getItem('selectedLanguage') === 'ar' ? 
            'البريد الإلكتروني غير صحيح' : 'Please enter a valid email address';
    } else if (input.id === 'name' && value.length < 3) {
        isValid = false;
        errorMessage = localStorage.getItem('selectedLanguage') === 'ar' ? 
            'يجب أن يكون الاسم 3 أحرف على الأقل' : 'Name must be at least 3 characters';
    } else if (input.id === 'message' && value.length < 10) {
        isValid = false;
        errorMessage = localStorage.getItem('selectedLanguage') === 'ar' ? 
            'يجب أن تكون الرسالة 10 أحرف على الأقل' : 'Message must be at least 10 characters';
    }

    if (isValid) {
        input.classList.remove('invalid');
        input.classList.add('valid');
        errorElement.textContent = '';
    } else {
        input.classList.remove('valid');
        input.classList.add('invalid');
        errorElement.textContent = errorMessage;
    }

    return isValid;
}

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

async function loadTranslations(language) {
    try {
        // تحديد المسار الصحيح لملفات الترجمة على GitHub Pages
        const basePath = window.location.hostname.includes('github.io') ? 
            `/${window.location.pathname.split('/')[1]}` : '';
        
        const response = await fetch(`${basePath}/translations/${language}.json`);
        
        if (!response.ok) {
            throw new Error('Translation file not found');
        }
        
        const translations = await response.json();

        // تطبيق الترجمات
        for (const [key, value] of Object.entries(translations)) {
            const elements = document.querySelectorAll(`[id="${key}"], [id*="${key}"]`);
            elements.forEach(el => {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = value;
                } else if (el.tagName === 'IMG' && el.alt) {
                    el.alt = value;
                } else {
                    el.textContent = value;
                }
            });
        }
        
        // إعادة تحميل اتجاه الصفحة بعد الترجمة
        setDocumentDirection(language);
        
    } catch (error) {
        console.error('Error loading translations:', error);
        // إذا فشل تحميل الترجمة، استخدم الإنجليزية كبديل
        if (language !== 'en') {
            console.log('Loading English as fallback...');
            loadTranslations('en');
        }
    }
}

function setDocumentDirection(language) {
    const html = document.documentElement;
    if (language === 'ar') {
        html.lang = 'ar';
        html.dir = 'rtl';
        document.body.classList.add('rtl');
        document.body.classList.remove('ltr');
    } else {
        html.lang = 'en';
        html.dir = 'ltr';
        document.body.classList.add('ltr');
        document.body.classList.remove('rtl');
    }
}

function setActiveLanguageButton(language) {
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === language);
    });
}