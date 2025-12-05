/**
 * Form handling and validation
 */

document.addEventListener('DOMContentLoaded', function() {
  initializeFormTabs();
  initializeFormValidation();
});

function initializeFormTabs() {
  const tabContact = document.getElementById('tab-contact');
  const tabComplaint = document.getElementById('tab-complaint');
  const contactForm = document.getElementById('contact-form-container');
  const complaintForm = document.getElementById('complaint-form-container');

  if (!tabContact || !tabComplaint) return;

  tabContact.addEventListener('click', function() {
    contactForm.style.display = 'block';
    complaintForm.style.display = 'none';
    tabContact.style.borderBottomColor = 'var(--gz-navy)';
    tabContact.style.color = 'var(--gz-navy)';
    tabComplaint.style.borderBottomColor = 'transparent';
    tabComplaint.style.color = 'var(--gz-gray-600)';
  });

  tabComplaint.addEventListener('click', function() {
    contactForm.style.display = 'none';
    complaintForm.style.display = 'block';
    tabContact.style.borderBottomColor = 'transparent';
    tabContact.style.color = 'var(--gz-gray-600)';
    tabComplaint.style.borderBottomColor = 'var(--gz-navy)';
    tabComplaint.style.color = 'var(--gz-navy)';
  });
}

function initializeFormValidation() {
  const contactForm = document.getElementById('contactForm');
  const complaintForm = document.getElementById('complaintForm');

  if (contactForm) {
    contactForm.addEventListener('submit', handleFormSubmit);
  }

  if (complaintForm) {
    complaintForm.addEventListener('submit', handleFormSubmit);
  }
}

function handleFormSubmit(e) {
  e.preventDefault();
  
  const form = e.target;
  const formType = form.name;
  const statusDiv = document.getElementById(formType + '-status');
  
  if (!validateForm(form)) {
    showStatus(statusDiv, 'Lütfen tüm zorunlu alanları doldurunuz.', 'error');
    return;
  }

  submitForm(form, statusDiv, formType);
}

function validateForm(form) {
  const requiredFields = form.querySelectorAll('[required]');
  
  for (let field of requiredFields) {
    if (field.type === 'email') {
      if (!isValidEmail(field.value)) {
        field.style.borderColor = '#dc3545';
        return false;
      }
    } else if (field.type === 'tel') {
      if (field.value && !isValidPhone(field.value)) {
        field.style.borderColor = '#dc3545';
        return false;
      }
    } else if (!field.value.trim()) {
      field.style.borderColor = '#dc3545';
      return false;
    }
    field.style.borderColor = '';
  }
  
  return true;
}

function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function isValidPhone(phone) {
  const re = /^[\d\s\-\+\(\)]{10,}$/;
  return re.test(phone);
}

function submitForm(form, statusDiv, formType) {
  const formData = new FormData(form);
  const action = form.getAttribute('action');
  
  if (!action || action.includes('YOUR_')) {
    showStatus(statusDiv, 'Form gönderimi ayarlanmamıştır. Lütfen daha sonra tekrar deneyiniz.', 'error');
    return;
  }

  showStatus(statusDiv, 'Form gönderiliyor...', 'loading');

  fetch(action, {
    method: 'POST',
    body: formData,
    headers: {
      'Accept': 'application/json'
    }
  })
  .then(response => {
    if (response.ok) {
      showStatus(statusDiv, 'Mesajınız başarıyla gönderildi. En kısa sürede sizinle iletişime geçeceğiz.', 'success');
      form.reset();
      setTimeout(() => {
        statusDiv.style.display = 'none';
      }, 5000);
    } else {
      showStatus(statusDiv, 'Bir hata oluştu. Lütfen daha sonra tekrar deneyiniz.', 'error');
    }
  })
  .catch(error => {
    console.error('Form submission error:', error);
    showStatus(statusDiv, 'Bağlantı hatası. Lütfen daha sonra tekrar deneyiniz.', 'error');
  });
}

function showStatus(statusDiv, message, type) {
  statusDiv.textContent = message;
  statusDiv.style.display = 'block';
  
  if (type === 'success') {
    statusDiv.style.backgroundColor = '#d4edda';
    statusDiv.style.color = '#155724';
    statusDiv.style.border = '1px solid #c3e6cb';
  } else if (type === 'error') {
    statusDiv.style.backgroundColor = '#f8d7da';
    statusDiv.style.color = '#721c24';
    statusDiv.style.border = '1px solid #f5c6cb';
  } else if (type === 'loading') {
    statusDiv.style.backgroundColor = '#d1ecf1';
    statusDiv.style.color = '#0c5460';
    statusDiv.style.border = '1px solid #bee5eb';
  }
}
