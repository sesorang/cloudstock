const currentUser = JSON.parse(localStorage.getItem('user'));
if (!currentUser) window.location.href = 'login.html';

document.getElementById('user-name').innerText = currentUser.full_name;
document.getElementById('user-role').innerText = currentUser.role;
lucide.createIcons();

document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault(); logout();
});

let allProducts = [];

async function loadData() {
    try {
        // Ambil semua produk tanpa batasan pagination untuk laporan
        const res = await fetchAPI('/products?limit=1000');
        allProducts = res.data;
        renderTable(allProducts);
    } catch (error) {
        document.getElementById('tableBody').innerHTML = `<tr><td colspan="6">Gagal memuat: ${error.message}</td></tr>`;
    }
}

function renderTable(data) {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = data.map(p => {
        let status = '<span class="badge badge-success">Aman</span>';
        if (p.stock === 0) status = '<span class="badge badge-danger">Habis</span>';
        else if (p.stock <= p.min_stock) status = '<span class="badge badge-danger">Menipis</span>';

        return `
            <tr>
                <td><strong>${p.code}</strong></td>
                <td>${p.name}</td>
                <td>${p.category_name || '-'}</td>
                <td>${p.stock} ${p.unit}</td>
                <td>Rp ${Number(p.selling_price).toLocaleString('id-ID')}</td>
                <td>${status}</td>
            </tr>
        `;
    }).join('');
}

// Fitur Export ke Excel/CSV
function exportToExcel() {
    if (allProducts.length === 0) return alert('Tidak ada data untuk di-export');

    let csvContent = "Kode Produk,Nama Produk,Kategori,Stok,Satuan,Harga Jual\n";
    
    allProducts.forEach(p => {
        csvContent += `"${p.code}","${p.name}","${p.category_name || '-'}",${p.stock},"${p.unit}",${p.selling_price}\n`;
    });

    // Buat file dan trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_Inventaris_CLOUDSTOCK_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

loadData();