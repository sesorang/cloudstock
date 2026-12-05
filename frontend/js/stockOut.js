const currentUser = JSON.parse(localStorage.getItem('user'));
if (!currentUser) window.location.href = 'login.html';

document.getElementById('user-name').innerText = currentUser.full_name;
document.getElementById('user-role').innerText = currentUser.role;
lucide.createIcons();

document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault(); logout();
});

document.getElementById('data-date').valueAsDate = new Date();

async function loadOptions() {
    try {
        const products = await fetchAPI('/products?limit=100');
        const prodSelect = document.getElementById('data-product');
        prodSelect.innerHTML = '<option value="">Pilih Produk</option>' + 
            products.data.map(p => `<option value="${p.id}">${p.name} (Stok: ${p.stock})</option>`).join('');
    } catch (error) { console.error(error); }
}

async function loadData() {
    try {
        const data = await fetchAPI('/stock-out');
        const tbody = document.getElementById('tableBody');
        
        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Belum ada transaksi.</td></tr>';
            return;
        }

        tbody.innerHTML = data.map(item => `
            <tr>
                <td>${new Date(item.transaction_date).toLocaleDateString('id-ID')}</td>
                <td><strong>${item.product_name}</strong></td>
                <td><span class="badge badge-out">-${item.quantity}</span></td>
                <td>${item.note || '-'}</td>
                <td>${item.user_name}</td>
            </tr>
        `).join('');
    } catch (error) {
        document.getElementById('tableBody').innerHTML = `<tr><td colspan="5">Gagal memuat: ${error.message}</td></tr>`;
    }
}

function openModal() { document.getElementById('dataModal').style.display = 'flex'; }
function closeModal() { document.getElementById('dataModal').style.display = 'none'; }

document.getElementById('dataForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
        product_id: document.getElementById('data-product').value,
        quantity: parseInt(document.getElementById('data-qty').value),
        transaction_date: document.getElementById('data-date').value,
        note: document.getElementById('data-note').value
    };

    try {
        await fetchAPI('/stock-out', { method: 'POST', body: JSON.stringify(payload) });
        closeModal();
        document.getElementById('dataForm').reset();
        document.getElementById('data-date').valueAsDate = new Date();
        loadData(); 
        loadOptions(); // Refresh stok di dropdown
    } catch (error) {
        // Backend akan mengirim pesan error jika stok tidak cukup
        alert('Gagal menyimpan transaksi: ' + error.message);
    }
});

loadOptions();
loadData();