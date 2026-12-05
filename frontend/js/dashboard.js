// Cek apakah user sudah login
const currentUser = JSON.parse(localStorage.getItem('user'));
if (!currentUser) {
    window.location.href = 'login.html';
}

// Tampilkan nama user
document.getElementById('user-name').innerText = currentUser.full_name;
document.getElementById('user-role').innerText = currentUser.role;

// Logout button
document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    logout();
});

// Muat ikon Lucide
lucide.createIcons();

// Fungsi mengambil data Dashboard
async function loadDashboard() {
    try {
        const res = await fetchAPI('/dashboard');
        const data = res;

        // 1. Update Kartu Statistik
        document.getElementById('stat-products').innerText = data.stats.total_products;
        document.getElementById('stat-stock').innerText = Number(data.stats.total_stock).toLocaleString('id-ID');
        document.getElementById('stat-lowstock').innerText = data.stats.low_stock;
        document.getElementById('stat-suppliers').innerText = data.stats.total_suppliers;

        // 2. Render Tabel Barang Hampir Habis
        const tbody = document.getElementById('low-stock-body');
        if (data.lowStockProducts.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;">Semua stok aman</td></tr>';
        } else {
            tbody.innerHTML = data.lowStockProducts.map(item => `
                <tr>
                    <td>${item.name}</td>
                    <td><span style="color: #ef4444; font-weight: bold;">${item.stock}</span></td>
                    <td>${item.min_stock}</td>
                </tr>
            `).join('');
        }

        // 3. Render Grafik Chart.js
        const labels = data.charts.map(c => c.label);
        const dataIn = data.charts.map(c => c.total_in);
        const dataOut = data.charts.map(c => c.total_out);

        const ctx = document.getElementById('stockChart').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Barang Masuk',
                        data: dataIn,
                        backgroundColor: '#3b82f6',
                        borderRadius: 4
                    },
                    {
                        label: 'Barang Keluar',
                        data: dataOut,
                        backgroundColor: '#ef4444',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'top' }
                },
                scales: {
                    y: { beginAtZero: true, grid: { borderDash: [5, 5] } },
                    x: { grid: { display: false } }
                }
            }
        });

    } catch (error) {
        alert('Gagal memuat dashboard: ' + error.message);
    }
}

// Jalankan fungsi
loadDashboard();