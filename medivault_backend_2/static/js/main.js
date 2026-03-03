// CareDock Main JavaScript
document.addEventListener('DOMContentLoaded', function() {
    console.log('CareDock application loaded');

    // Initialize any global functionality here
    initializeApp();
});

function initializeApp() {
    // Add any initialization code here
    console.log('App initialized');
}

// Utility functions
function showToast(message, type = 'success') {
    const toast = document.getElementById('successToast');
    const messageEl = document.getElementById('toastMessage');

    if (toast && messageEl) {
        messageEl.textContent = message;
        toast.className = `toast toast--${type}`;
        toast.classList.remove('hidden');

        setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}