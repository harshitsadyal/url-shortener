// ==========================================
//           DOM ELEMENT REFERENCES
// ==========================================
const urlForm = document.getElementById('urlForm');
const urlInput = document.getElementById('urlInput');
const shortenBtn = document.getElementById('shortenBtn');
const alertMessage = document.getElementById('alertMessage');

const resultCard = document.getElementById('resultCard');
const shortUrlLink = document.getElementById('shortUrlLink');
const visitBtn = document.getElementById('visitBtn');
const originalUrlDisplay = document.getElementById('originalUrlDisplay');
const copyBtn = document.getElementById('copyBtn');

const urlList = document.getElementById('urlList');
const emptyState = document.getElementById('emptyState');
const refreshBtn = document.getElementById('refreshBtn');
const linkCountBadge = document.getElementById('linkCountBadge');

// Hero CTA Button
const heroGetStartedBtn = document.getElementById('heroGetStartedBtn');

// Modals
const openLoginBtn = document.getElementById('openLoginBtn');
const openAboutBtn = document.getElementById('openAboutBtn');
const openContactBtn = document.getElementById('openContactBtn');
const loginModal = document.getElementById('loginModal');
const aboutModal = document.getElementById('aboutModal');
const contactModal = document.getElementById('contactModal');
const loginForm = document.getElementById('loginForm');
const toastContainer = document.getElementById('toastContainer');

// ==========================================
//               EVENT LISTENERS
// ==========================================

// 1. Hero CTA Click -> Smooth scroll to shortener form & focus
if (heroGetStartedBtn) {
    heroGetStartedBtn.addEventListener('click', () => {
        const target = document.getElementById('shortener-section');
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => {
                urlInput.focus();
            }, 600);
        }
    });
}

// 2. Modals Control
function openModal(modal) {
    if (modal) modal.classList.remove('hidden');
}

function closeModal(modal) {
    if (modal) modal.classList.add('hidden');
}

if (openLoginBtn) openLoginBtn.addEventListener('click', () => openModal(loginModal));
if (openAboutBtn) openAboutBtn.addEventListener('click', () => openModal(aboutModal));
if (openContactBtn) openContactBtn.addEventListener('click', () => openModal(contactModal));

// Close modals when clicking close button or backdrop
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

// ESC key to close open modals
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal').forEach((m) => m.classList.add('hidden'));
    }
});

// Demo Login Submit
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        closeModal(loginModal);
        loginForm.reset();
        showToast(`Welcome back, ${email.split('@')[0]}! (Demo Session Active)`);
    });
}

// 3. Shorten URL Submit
urlForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const longUrl = urlInput.value.trim();

    if (!longUrl) {
        showAlert('Please enter a valid URL to shorten.', 'error');
        return;
    }

    try {
        setLoading(true);
        hideAlert();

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

        displayResult(data);
        showAlert('Short URL generated successfully!', 'success');
        showToast('Link shortened successfully! ⚡');
        urlInput.value = '';

        fetchUrls();
    } catch (err) {
        showAlert(err.message, 'error');
    } finally {
        setLoading(false);
    }
});

// 4. Copy Button Click
copyBtn.addEventListener('click', () => {
    const textToCopy = shortUrlLink.href;

    navigator.clipboard.writeText(textToCopy).then(() => {
        copyBtn.textContent = '✅ Copied!';
        showToast('Copied link to clipboard!');
        setTimeout(() => {
            copyBtn.textContent = '📋 Copy';
        }, 2200);
    }).catch(() => {
        showAlert('Could not copy to clipboard. Please copy manually.', 'error');
    });
});

// 5. Refresh Button Click
refreshBtn.addEventListener('click', () => {
    fetchUrls();
    showToast('Link list refreshed');
});

// ==========================================
//            API CALLS & DOM RENDERING
// ==========================================

/**
 * Fetch all URLs using HTTP GET
 */
async function fetchUrls() {
    try {
        const response = await fetch('/api/urls');
        if (!response.ok) throw new Error('Could not fetch URLs');

        const urls = await response.json();
        renderTable(urls);
    } catch (err) {
        console.error('Fetch error:', err);
    }
}

/**
 * Delete a URL by short ID using HTTP DELETE
 */
async function deleteUrl(id) {
    if (!confirm('Are you sure you want to delete this shortened URL?')) {
        return;
    }

    try {
        const response = await fetch(`/api/urls/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || 'Failed to delete');
        }

        showAlert('Shortened URL deleted successfully', 'success');
        showToast('Shortened link removed 🗑️');
        fetchUrls();
    } catch (err) {
        showAlert(err.message, 'error');
    }
}

/**
 * Render the URL history array into the table body
 */
function renderTable(urls) {
    urlList.innerHTML = '';

    const count = Array.isArray(urls) ? urls.length : 0;
    if (linkCountBadge) {
        linkCountBadge.textContent = `${count} ${count === 1 ? 'Link' : 'Links'}`;
    }

    if (!urls || urls.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    urls.forEach((item) => {
        const row = document.createElement('tr');

        const dateStr = item.createdAt 
            ? new Date(item.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              }) 
            : 'Just now';

        row.innerHTML = `
            <td class="short-link-cell">
                <a href="${item.shortUrl}" target="_blank" rel="noopener noreferrer">
                    ${item.shortUrl}
                </a>
            </td>
            <td class="long-url-cell" title="${item.longUrl}">
                ${item.longUrl}
            </td>
            <td>
                <span class="clicks-badge">📈 ${item.clicks || 0}</span>
            </td>
            <td>
                <span class="date-text">${dateStr}</span>
            </td>
            <td class="text-right">
                <button class="btn delete-btn" data-id="${item.id}">🗑️ Delete</button>
            </td>
        `;

        const delBtn = row.querySelector('.delete-btn');
        delBtn.addEventListener('click', () => deleteUrl(item.id));

        urlList.appendChild(row);
    });
}

/**
 * Display the newly created short link in the result card
 */
function displayResult(data) {
    shortUrlLink.href = data.shortUrl;
    shortUrlLink.textContent = data.shortUrl;
    if (visitBtn) {
        visitBtn.href = data.shortUrl;
    }
    originalUrlDisplay.textContent = data.longUrl;
    resultCard.classList.remove('hidden');
}

/**
 * Display inline alert messages
 */
function showAlert(message, type) {
    alertMessage.textContent = message;
    alertMessage.className = `alert ${type}`;
    alertMessage.classList.remove('hidden');

    if (type === 'success') {
        setTimeout(() => {
            hideAlert();
        }, 4000);
    }
}

function hideAlert() {
    alertMessage.className = 'alert hidden';
}

function setLoading(isLoading) {
    if (isLoading) {
        shortenBtn.disabled = true;
        shortenBtn.innerHTML = '<span>Creating...</span>';
    } else {
        shortenBtn.disabled = false;
        shortenBtn.innerHTML = '<span>Shorten Link</span>';
    }
}

/**
 * Toast notifications
 */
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

// Initial fetch on page load
document.addEventListener('DOMContentLoaded', () => {
    fetchUrls();
});
