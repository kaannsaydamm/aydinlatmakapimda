export function showLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.style.display = 'flex';
    }
}

export function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
}

export function showToast(message, type = 'info') {
    const toastEl = document.getElementById('toast');
    if (!toastEl) return;

    toastEl.classList.remove('toast-success', 'toast-error');

    if (type === 'success') {
        toastEl.classList.add('toast-success');
    } else if (type === 'error') {
        toastEl.classList.add('toast-error');
    }

    const toastBody = toastEl.querySelector('.toast-body');
    if (toastBody) {
        toastBody.textContent = message;
    }

    if (typeof window !== 'undefined' && window.bootstrap?.Toast) {
        const bsToast = new window.bootstrap.Toast(toastEl, { delay: 3000 });
        bsToast.show();
    }
}

export function updateCartCount(count) {
    const cartCountEl = document.getElementById('cartCount');
    if (!cartCountEl) return;

    if (count > 0) {
        cartCountEl.textContent = count;
        cartCountEl.style.display = 'inline-block';
    } else {
        cartCountEl.style.display = 'none';
    }
}

export function showError(title, message) {
    showToast(`${title}: ${message}`, 'error');
}

export function setButtonLoading(button, isLoading, originalText = '') {
    if (isLoading) {
        button.disabled = true;
        button.dataset.originalText = button.innerHTML;
        button.innerHTML = `
            ${originalText || 'Yükleniyor...'}
            <span class="spinner-border spinner-border-sm ms-2" role="status"></span>
        `;
    } else {
        button.disabled = false;
        if (button.dataset.originalText) {
            button.innerHTML = button.dataset.originalText;
            delete button.dataset.originalText;
        }
    }
}
