// Blockchain JavaScript
document.addEventListener('DOMContentLoaded', function() {
    let allTransactions = [];
    let filteredTransactions = [];

    // Initialize blockchain explorer
    initializeBlockchain();

    async function initializeBlockchain() {
        try {
            await loadBlockchainStats();
            await loadTransactions();
            setupEventListeners();
            createBlockchainVisualization();
        } catch (error) {
            console.error('Failed to initialize blockchain explorer:', error);
            showError('Failed to load blockchain data');
        }
    }

    async function loadBlockchainStats() {
        try {
            const response = await fetch('/api/blockchain/stats');
            const stats = await response.json();

            document.getElementById('totalTransactions').textContent = stats.totalTransactions || 0;
            document.getElementById('currentBlock').textContent = stats.currentBlock || 0;
            document.getElementById('activeUsers').textContent = stats.activeUsers || 0;
        } catch (error) {
            console.error('Failed to load blockchain stats:', error);
        }
    }

    async function loadTransactions() {
        try {
            const response = await fetch('/api/blockchain/transactions');
            const transactions = await response.json();

            allTransactions = transactions;
            filteredTransactions = [...transactions];
            updateTransactionsList(transactions);
        } catch (error) {
            console.error('Failed to load transactions:', error);
            showError('Failed to load transactions');
        }
    }

    function updateTransactionsList(transactions) {
        const transactionsListEl = document.getElementById('transactionsList');

        if (transactions.length === 0) {
            transactionsListEl.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-cube"></i>
                    <h3>No Transactions</h3>
                    <p>No blockchain transactions found matching the current filter.</p>
                </div>
            `;
            return;
        }

        transactionsListEl.innerHTML = transactions.map(tx => `
            <div class="transaction-item">
                <div class="transaction-header">
                    <div class="transaction-type">${tx.type || 'UNKNOWN'}</div>
                    <div class="transaction-hash">${tx.hash || 'N/A'}</div>
                </div>
                <div class="transaction-timestamp">${formatDateTime(tx.timestamp)}</div>
                <div class="transaction-description">${tx.description || 'No description available'}</div>
                <div class="transaction-details">
                    ${tx.patientId ? `<span class="detail-item"><i class="fas fa-user"></i> Patient: ${tx.patientId}</span>` : ''}
                    ${tx.doctorId ? `<span class="detail-item"><i class="fas fa-user-md"></i> Doctor: ${tx.doctorId}</span>` : ''}
                    ${tx.recordId ? `<span class="detail-item"><i class="fas fa-file-medical"></i> Record: ${tx.recordId}</span>` : ''}
                    ${tx.requestId ? `<span class="detail-item"><i class="fas fa-key"></i> Request: ${tx.requestId}</span>` : ''}
                </div>
            </div>
        `).join('');
    }

    function createBlockchainVisualization() {
        const chainEl = document.getElementById('blockchainChain');

        // Create sample blocks for visualization
        const blocks = [
            { number: 1, hash: 'a1b2c3...', transactions: 5 },
            { number: 2, hash: 'b2c3d4...', transactions: 3 },
            { number: 3, hash: 'c3d4e5...', transactions: 7 },
            { number: 4, hash: 'd4e5f6...', transactions: 2 },
            { number: 5, hash: 'e5f6g7...', transactions: 4 }
        ];

        chainEl.innerHTML = blocks.map(block => `
            <div class="block">
                <div class="block-number">Block ${block.number}</div>
                <div class="block-hash">${block.hash}</div>
                <div class="block-transactions">${block.transactions} txns</div>
            </div>
        `).join('');
    }

    function setupEventListeners() {
        // Transaction type filter
        const typeFilter = document.getElementById('transactionTypeFilter');
        if (typeFilter) {
            typeFilter.addEventListener('change', filterTransactions);
        }

        // Refresh button
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', refreshData);
        }
    }

    function filterTransactions() {
        const selectedType = document.getElementById('transactionTypeFilter').value;

        if (selectedType === '') {
            filteredTransactions = [...allTransactions];
        } else {
            filteredTransactions = allTransactions.filter(tx => tx.type === selectedType);
        }

        updateTransactionsList(filteredTransactions);
    }

    async function refreshData() {
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
            refreshBtn.disabled = true;
        }

        try {
            await loadBlockchainStats();
            await loadTransactions();
            createBlockchainVisualization();

            showSuccess('Blockchain data refreshed successfully!');
        } catch (error) {
            console.error('Failed to refresh data:', error);
            showError('Failed to refresh blockchain data');
        } finally {
            if (refreshBtn) {
                refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh';
                refreshBtn.disabled = false;
            }
        }
    }

    function formatDateTime(dateString) {
        if (!dateString) return 'N/A';

        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    }

    function showError(message) {
        createNotification(message, 'error');
    }

    function showSuccess(message) {
        createNotification(message, 'success');
    }

    function createNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'error' ? 'exclamation-circle' : 'check-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);

        // Auto remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    // Real-time updates (simulated)
    function startRealTimeUpdates() {
        setInterval(async () => {
            await loadBlockchainStats();
            await loadTransactions();
        }, 30000); // Update every 30 seconds
    }

    // Start real-time updates
    setTimeout(startRealTimeUpdates, 5000);
});