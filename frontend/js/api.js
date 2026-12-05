const API_BASE_URL = 'https://worthy-ambition-production-66cff156.up.railway.app/api';

// Fungsi untuk mengambil token dari localStorage
const getToken = () => localStorage.getItem('token');

// Fungsi untuk menghapus sesi dan kembali ke login
const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
};

// Fungsi utama untuk request API (otomatis menyisipkan token)
async function fetchAPI(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...(getToken() && { 'Authorization': `Bearer ${getToken()}` }),
        ...options.headers
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    // Jika token kadaluarsa / tidak valid (401), tendang ke halaman login
    if (response.status === 401) {
        logout();
        throw new Error('Sesi berakhir, silakan login kembali.');
    }

    return response.json();
}