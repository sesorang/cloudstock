const currentUser = JSON.parse(localStorage.getItem('user'));
if (!currentUser) window.location.href = 'login.html';

document.getElementById('user-name').innerText = currentUser.full_name;
document.getElementById('user-role').innerText = currentUser.role;
lucide.createIcons();

document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault(); logout();
});

let allData = [];

async function loadData() {
    try {
        const data = await fetchAPI('/suppliers');
        allData = data;
        renderTable(allData);
    } catch (error) {
        document.getElementById('tableBody').innerHTML = `<tr><td colspan="5">Gagal memuat: ${error.message}</td></tr>`;
    }
}

function renderTable(data) {
    const tbody = document.getElementById('tableBody');
    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Tidak ada data.</td></tr>';
        return;
    }

    tbody.innerHTML = data.map(item => `
        <tr>
            <td><strong>${item.company_name}</strong></td>
            <td>${item.contact_name}</td>
            <td>${item.phone}</td>
            <td><span class="badge">${item.product_count} Produk</span></td>
            <td>
                <button class="btn-action" onclick="editData('${item.id}')"><i data-lucide="edit" style="width:16px"></i></button>
                <button class="btn-action" onclick="deleteData('${item.id}')" style="color: #ef4444;"><i data-lucide="trash" style="width:16px"></i></button>
            </td>
        </tr>
    `).join('');
    lucide.createIcons(); 
}

function openModal() {
    document.getElementById('dataForm').reset();
    document.getElementById('data-id').value = '';
    document.getElementById('modalTitle').innerText = 'Tambah Pemasok';
    document.getElementById('dataModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('dataModal').style.display = 'none';
}

document.getElementById('dataForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('data-id').value;
    const payload = {
        company_name: document.getElementById('data-company').value,
        contact_name: document.getElementById('data-contact').value,
        phone: document.getElementById('data-phone').value,
        email: document.getElementById('data-email').value,
        address: document.getElementById('data-address').value
    };

    try {
        if (id) {
            await fetchAPI(`/suppliers/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
            await fetchAPI('/suppliers', { method: 'POST', body: JSON.stringify(payload) });
        }
        closeModal();
        loadData(); 
    } catch (error) {
        alert('Gagal menyimpan: ' + error.message);
    }
});

function editData(id) {
    const item = allData.find(x => x.id === id);
    if (!item) return;

    document.getElementById('data-id').value = item.id;
    document.getElementById('data-company').value = item.company_name;
    document.getElementById('data-contact').value = item.contact_name;
    document.getElementById('data-phone').value = item.phone;
    document.getElementById('data-email').value = item.email || '';
    document.getElementById('data-address').value = item.address || '';
    
    document.getElementById('modalTitle').innerText = 'Edit Pemasok';
    document.getElementById('dataModal').style.display = 'flex';
}

async function deleteData(id) {
    if (!confirm('Yakin ingin menghapus pemasok ini?')) return;
    try {
        await fetchAPI(`/suppliers/${id}`, { method: 'DELETE' });
        loadData(); 
    } catch (error) {
        alert('Gagal menghapus: ' + error.message);
    }
}

loadData();