// Cek login
const currentUser = JSON.parse(localStorage.getItem('user'));
if (!currentUser) window.location.href = 'login.html';

document.getElementById('user-name').innerText = currentUser.full_name;
document.getElementById('user-role').innerText = currentUser.role;
lucide.createIcons();

document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault(); logout();
});

let allProducts = [];
let allCategories = [];

// Ambil Data Kategori untuk Dropdown
async function loadCategories() {
    try {
        const data = await fetchAPI('/categories');
        allCategories = data;
        const select = document.getElementById('product-category');
        select.innerHTML = '<option value="">Pilih Kategori</option>' + 
            data.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    } catch (error) { console.error(error); }
}

// Ambil Data Produk
async function loadProducts() {
    try {
        const res = await fetchAPI('/products');
        allProducts = res.data;
        renderTable(allProducts);
    } catch (error) {
        document.getElementById('productTableBody').innerHTML = `<tr><td colspan="6">Gagal memuat: ${error.message}</td></tr>`;
    }
}

// Render Tabel HTML
function renderTable(products) {
    const tbody = document.getElementById('productTableBody');
    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Tidak ada produk.</td></tr>';
        return;
    }

    tbody.innerHTML = products.map(p => {
        let badgeClass = 'badge-success';
        if (p.stock === 0) badgeClass = 'badge-danger';
        else if (p.stock <= p.min_stock) badgeClass = 'badge-warning';

        return `
            <tr>
                <td><strong>${p.code}</strong></td>
                <td>${p.name}</td>
                <td>${p.category_name || '-'}</td>
                <td><span class="badge ${badgeClass}">${p.stock} ${p.unit}</span></td>
                <td>Rp ${Number(p.selling_price).toLocaleString('id-ID')}</td>
                <td>
                    <button class="btn-action" onclick="editProduct('${p.id}')"><i data-lucide="edit" style="width:16px"></i></button>
                    <button class="btn-action" onclick="deleteProduct('${p.id}')" style="color: #ef4444;"><i data-lucide="trash" style="width:16px"></i></button>
                </td>
            </tr>
        `;
    }).join('');
    lucide.createIcons(); 
}

// Fitur Pencarian
document.getElementById('searchInput').addEventListener('input', (e) => {
    const keyword = e.target.value.toLowerCase();
    const filtered = allProducts.filter(p => 
        p.name.toLowerCase().includes(keyword) || p.code.toLowerCase().includes(keyword)
    );
    renderTable(filtered);
});

function openModal() {
    document.getElementById('productForm').reset();
    document.getElementById('product-id').value = '';
    document.getElementById('modalTitle').innerText = 'Tambah Produk';
    document.getElementById('productModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('productModal').style.display = 'none';
}

document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('product-id').value;
    
    const payload = {
        code: document.getElementById('product-code').value,
        name: document.getElementById('product-name').value,
        category_id: document.getElementById('product-category').value,
        selling_price: parseFloat(document.getElementById('product-price').value),
        stock: parseInt(document.getElementById('product-stock').value),
        purchase_price: 0, 
        min_stock: 5, 
        unit: 'pcs'
    };

    try {
        if (id) {
            await fetchAPI(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
            await fetchAPI('/products', { method: 'POST', body: JSON.stringify(payload) });
        }
        closeModal();
        loadProducts(); 
    } catch (error) {
        alert('Gagal menyimpan: ' + error.message);
    }
});

function editProduct(id) {
    const p = allProducts.find(x => x.id === id);
    if (!p) return;

    document.getElementById('product-id').value = p.id;
    document.getElementById('product-code').value = p.code;
    document.getElementById('product-name').value = p.name;
    document.getElementById('product-category').value = p.category_id || '';
    document.getElementById('product-price').value = p.selling_price;
    document.getElementById('product-stock').value = p.stock;
    
    document.getElementById('modalTitle').innerText = 'Edit Produk';
    document.getElementById('productModal').style.display = 'flex';
}

async function deleteProduct(id) {
    if (!confirm('Yakin ingin menghapus produk ini?')) return;
    try {
        await fetchAPI(`/products/${id}`, { method: 'DELETE' });
        loadProducts(); 
    } catch (error) {
        alert('Gagal menghapus: ' + error.message);
    }
}

loadCategories();
loadProducts();