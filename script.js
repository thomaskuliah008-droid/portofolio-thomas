document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.getElementById('sidebar');
    const toggleSidebarBtn = document.getElementById('toggleSidebar');
    const toggleThemeBtn = document.getElementById('toggleTheme');
    const themeIcon = document.getElementById('themeIcon');
    const themeText = document.getElementById('themeText');

    // 1. Cek apakah pengguna sebelumnya mengaktifkan Mode Redup Gelap
    if (localStorage.getItem('theme') === 'dark-dim') {
        document.body.classList.add('dark-dim');
        if (themeIcon) themeIcon.textContent = '☀️';
        if (themeText) themeText.textContent = 'Mode Redup Terang';
    }

    // 2. Fungsi Ciutkan / Bentangkan Sidebar
    if (toggleSidebarBtn && sidebar) {
        toggleSidebarBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }

    // 3. Fungsi Ganti Tema & Simpan Pilihan
    if (toggleThemeBtn) {
        toggleThemeBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-dim');
            const isDark = document.body.classList.contains('dark-dim');
            
            localStorage.setItem('theme', isDark ? 'dark-dim' : 'light');
            themeIcon.textContent = isDark ? '☀️' : '🌙';
            themeText.textContent = isDark ? 'Mode Redup Terang' : 'Mode Redup Gelap';
        });
    }
});

//
// Fungsi interaktif untuk membuka/menutup panel bukti & unduhan
function toggleBukti(panelId, btnElement) {
    const panel = document.getElementById(panelId);
    if (!panel) return;

    const isHidden = panel.style.display === 'none' || panel.style.display === '';
    panel.style.display = isHidden ? 'block' : 'none';

    // Mengubah ikon panah (▼ / ▲) pada tombol
    const arrow = btnElement.querySelector('.arrow');
    if (arrow) {
        arrow.textContent = isHidden ? '▲' : '▼';
    }
}