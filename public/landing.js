// ============================================================
//   url2Shot - Modern SaaS Landing Interactions (landing.js)
// ============================================================

// Modals Elements
const openLoginBtn = document.getElementById('openLoginBtn');
const openAboutBtn = document.getElementById('openAboutBtn');
const openContactBtn = document.getElementById('openContactBtn');
const footerAboutBtn = document.getElementById('footerAboutBtn');
const loginModal = document.getElementById('loginModal');
const aboutModal = document.getElementById('aboutModal');
const contactModal = document.getElementById('contactModal');
const loginForm = document.getElementById('loginForm');
const toastContainer = document.getElementById('toastContainer');

// Inline Mockup Elements
const inlineForm = document.getElementById('inlineShortenForm');
const inlineInput = document.getElementById('inlineUrlInput');
const inlineBtn = document.getElementById('inlineShortenBtn');
const inlineAlert = document.getElementById('inlineAlert');
const inlineResult = document.getElementById('inlineResult');
const inlineShortUrlLink = document.getElementById('inlineShortUrlLink');
const inlineCopyBtn = document.getElementById('inlineCopyBtn');
const inlineOpenBtn = document.getElementById('inlineOpenBtn');

// 1. Modals Control
function openModal(modal) {
    if (modal) {
        modal.classList.remove('hidden');
        modal.style.display = 'flex';
    }
}

function closeModal(modal) {
    if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
    }
}

if (openLoginBtn) openLoginBtn.addEventListener('click', () => openModal(loginModal));
if (openAboutBtn) openAboutBtn.addEventListener('click', () => openModal(aboutModal));
if (openContactBtn) openContactBtn.addEventListener('click', () => openModal(contactModal));
if (footerAboutBtn) footerAboutBtn.addEventListener('click', () => openModal(aboutModal));

document.querySelectorAll('.close-modal-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const modalId = btn.getAttribute('data-close');
        closeModal(document.getElementById(modalId));
    });
});

document.querySelectorAll('.modal').forEach((modal) => {
    const backdrop = modal.querySelector('.modal-backdrop');
    if (backdrop) {
        backdrop.addEventListener('click', () => closeModal(modal));
    }
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
    }
});

// Demo Login
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        closeModal(loginModal);
        loginForm.reset();
        showToast(`Welcome back, ${email.split('@')[0]}! (Demo Session Active)`);
    });
}

// 2. Interactive Browser Mockup Shortener
if (inlineForm) {
    inlineForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const longUrl = inlineInput.value.trim();

        if (!longUrl) {
            showInlineAlert('Please enter a valid URL.', 'error');
            return;
        }

        try {
            setInlineLoading(true);
            hideInlineAlert();

            const response = await fetch('/api/shorten', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ longUrl })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to shorten URL');
            }

            // Display in Mockup
            inlineShortUrlLink.href = data.shortUrl;
            inlineShortUrlLink.textContent = data.shortUrl;
            inlineOpenBtn.href = data.shortUrl;
            inlineResult.classList.remove('hidden');
            showInlineAlert('Short URL generated successfully! ⚡', 'success');
            showToast('Short link ready in preview!');
        } catch (err) {
            showInlineAlert(err.message, 'error');
        } finally {
            setInlineLoading(false);
        }
    });
}

// Inline Copy Button
if (inlineCopyBtn) {
    inlineCopyBtn.addEventListener('click', () => {
        if (!inlineShortUrlLink.href) return;
        navigator.clipboard.writeText(inlineShortUrlLink.href).then(() => {
            inlineCopyBtn.textContent = '✅ Copied!';
            showToast('Short URL copied to clipboard!');
            setTimeout(() => {
                inlineCopyBtn.textContent = '📋 Copy';
            }, 2000);
        }).catch(() => {
            showInlineAlert('Could not copy link automatically.', 'error');
        });
    });
}

function showInlineAlert(msg, type) {
    if (!inlineAlert) return;
    inlineAlert.textContent = msg;
    inlineAlert.className = `inline-alert ${type}`;
    inlineAlert.classList.remove('hidden');

    if (type === 'success') {
        setTimeout(hideInlineAlert, 4000);
    }
}

function hideInlineAlert() {
    if (inlineAlert) inlineAlert.classList.add('hidden');
}

function setInlineLoading(isLoading) {
    if (!inlineBtn) return;
    if (isLoading) {
        inlineBtn.disabled = true;
        inlineBtn.textContent = 'Creating...';
    } else {
        inlineBtn.disabled = false;
        inlineBtn.textContent = 'Shorten URL';
    }
}

// 3. Toast Notifications
function showToast(text) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = text;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}
