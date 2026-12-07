document.addEventListener("DOMContentLoaded", () => {
    // 1. Pengaturan Tema (Terang / Redup Gelap)
    const toggleThemeBtn = document.getElementById("toggleTheme");
    const themeIcon = document.getElementById("themeIcon");
    const savedTheme = localStorage.getItem("portfolio-theme") || localStorage.getItem("theme");

    if (savedTheme === "dark" || savedTheme === "dark-dim") {
        document.body.classList.add("dark-dim");
        if (themeIcon) themeIcon.textContent = "☀️";
    }

    if (toggleThemeBtn) {
        toggleThemeBtn.addEventListener("click", () => {
            document.body.classList.toggle("dark-dim");
            const isDark = document.body.classList.contains("dark-dim");
            localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
            localStorage.setItem("theme", isDark ? "dark-dim" : "light");
            if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";
        });
    }

    // 2. Tandai Menu Aktif Otomatis (Underline Menyala)
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".top-nav-link, .dropdown-item").forEach(link => {
        if (link.getAttribute("href") === currentPage) {
            link.classList.add("active");
            const parentDropdown = link.closest(".nav-dropdown");
            if (parentDropdown) {
                parentDropdown.querySelector(".top-nav-link").classList.add("active");
            }
        }
    });
});

// 3. Fungsi Laci Bukti Modul (Capaian RPS)
function toggleBukti(panelId, btnElement) {
    const panel = document.getElementById(panelId);
    if (!panel) return;

    const isHidden = panel.style.display === "none" || panel.style.display === "";
    panel.style.display = isHidden ? "block" : "none";

    const arrow = btnElement.querySelector(".arrow");
    if (arrow) {
        arrow.textContent = isHidden ? "▲" : "▼";
    }
}