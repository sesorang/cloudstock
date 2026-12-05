const currentUser = JSON.parse(localStorage.getItem('user'));
if (!currentUser) window.location.href = 'login.html';

// Proteksi Frontend: Hanya Admin yang boleh lihat halaman ini
if (currentUser.role !== 'admin') {
    alert('Akses Ditolak! Hanya Admin yang bisa mengakses halaman ini.');
    window.location.href = 'index.html';
}

document.getElementById('user-name').innerText = currentUser.full_name;
document.getElementById('user-role').innerText = currentUser.role;
lucide.createIcons();

document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault(); logout();
});

let allData = [];

async function loadData() {
    try {
        const data = await fetchAPI('/users');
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
            <td><strong>${item.full_name}</strong></td>
            <td>${item.username}</td>
            <td>${item.email}</td>
            <td><span class="badge ${item.role === 'admin' ? 'badge-admin' : 'badge-staff'}">${item.role.toUpperCase()}</span></td>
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
    document.getElementById('modalTitle').innerText = 'Tambah Pengguna';
    document.getElementById('data-password').required = true; // Wajib saat tambah baru
    document.getElementById('dataModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('dataModal').style.display = 'none';
}

document.getElementById('dataForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('data-id').value;
    const payload = {
        full_name: document.getElementById('data-fullname').value,
        username: document.getElementById('data-username').value,
        email: document.getElementById('data-email').value,
        password: document.getElementById('data-password').value,
        role: document.getElementById('data-role').value,
        is_active: document.getElementById('data-active').value === 'true'
    };

    try {
        if (id) {
            await fetchAPI(`/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
            await fetchAPI('/users', { method: 'POST', body: JSON.stringify(payload) });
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
    document.getElementById('data-fullname').value = item.full_name;
    document.getElementById('data-username').value = item.username;
    document.getElementById('data-email').value = item.email;
    document.getElementById('data-role').value = item.role;
    document.getElementById('data-active').value = item.is_active;
    
    document.getElementById('data-password').value = ''; 
    document.getElementById('data-password').required = false; // Tidak wajib saat edit
    
    document.getElementById('modalTitle').innerText = 'Edit Pengguna';
    document.getElementById('dataModal').style.display = 'flex';
}

async function deleteData(id) {
    if (id === currentUser.id) {
        return alert('Anda tidak bisa menghapus akun Anda sendiri!');
    }
    if (!confirm('Yakin ingin menghapus pengguna ini?')) return;
    
    try {
        await fetchAPI(`/users/${id}`, { method: 'DELETE' });
        loadData(); 
    } catch (error) {
        alert('Gagal menghapus: ' + error.message);
    }
}

loadData();