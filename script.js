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

document.addEventListener("DOMContentLoaded", () => {
    // 1. Pengaturan Tema (Terang / Redup Gelap)
    const toggleThemeBtn = document.getElementById("toggleTheme");
    const themeIcon = document.getElementById("themeIcon");
    const savedTheme = localStorage.getItem("portfolio-theme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-dim");
        if (themeIcon) themeIcon.textContent = "☀️";
    }

    if (toggleThemeBtn) {
        toggleThemeBtn.addEventListener("click", () => {
            document.body.classList.toggle("dark-dim");
            const isDark = document.body.classList.contains("dark-dim");
            localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
            if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";
        });
    }

    // 2. Tandai Menu Aktif Otomatis (Underline Menyala)
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".top-nav-link, .dropdown-item").forEach(link => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
            // Jika halaman yang aktif ada di dalam dropdown Kemampuan Mahasiswa, nyalakan juga underline induknya
            const parentDropdown = link.closest(".nav-dropdown");
            if (parentDropdown) {
                parentDropdown.querySelector(".top-nav-link").classList.add("active");
            }
        }
    });
});

// 3. Fungsi Laci Bukti Modul (Capaian RPS)
function toggleBukti(idPanel, btnElement) {
    const panel = document.getElementById(idPanel);
    const arrow = btnElement.querySelector(".arrow");
    if (panel.style.display === "none" || panel.style.display === "") {
        panel.style.display = "block";
        if (arrow) arrow.textContent = "▲";
    } else {
        panel.style.display = "none";
        if (arrow) arrow.textContent = "▼";
    }
}