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
                const trigger = parentDropdown.querySelector(".top-nav-link");
                if (trigger) trigger.classList.add("active");
            }
        }
    });

    // 3. Siapkan Wrapper Animasi & Stagger Delay Santai di Setiap .bukti-panel
    document.querySelectorAll(".bukti-panel").forEach(panel => {
        if (!panel.querySelector(".bukti-panel-inner")) {
            const inner = document.createElement("div");
            inner.className = "bukti-panel-inner";
            while (panel.firstChild) {
                inner.appendChild(panel.firstChild);
            }
            panel.appendChild(inner);
        }

        const inner = panel.querySelector(".bukti-panel-inner");
        const staggerTargets = inner.querySelectorAll(
            ".bukti-desc, .bukti-preview-grid > div, .bukti-preview-stack > div, .bukti-preview-single, .bukti-actions"
        );
        staggerTargets.forEach((el, idx) => {
            el.style.setProperty("--stagger-delay", `${Math.min(idx * 105, 420)}ms`);
        });
    });
});

// Helper FLIP: animasikan perpindahan posisi & lebar kartu dengan tempo lebih lembut
function animateGridLayout(grid, mutateCallback, onSettled) {
    if (!grid) {
        mutateCallback();
        if (onSettled) onSettled();
        return;
    }

    const cards = Array.from(grid.querySelectorAll(".soft-card"));
    const firstRects = new Map();

    // FIRST
    cards.forEach(card => {
        firstRects.set(card, card.getBoundingClientRect());
    });

    // LAST
    mutateCallback();

    const lastRects = new Map();
    cards.forEach(card => {
        lastRects.set(card, card.getBoundingClientRect());
    });

    // INVERT
    cards.forEach(card => {
        const first = firstRects.get(card);
        const last = lastRects.get(card);
        if (!first || !last) return;

        const dx = first.left - last.left;
        const dy = first.top - last.top;
        const sx = last.width > 0 ? first.width / last.width : 1;

        card.style.transition = "none";
        card.style.transformOrigin = "top left";
        card.style.transform = `translate3d(${dx}px, ${dy}px, 0) scaleX(${sx})`;
    });

    void grid.offsetHeight;

    // PLAY
    requestAnimationFrame(() => {
        cards.forEach(card => {
            card.style.transition = "transform 0.72s cubic-bezier(0.16, 1, 0.3, 1)";
            card.style.transform = "translate3d(0, 0, 0) scaleX(1)";
        });

        let finished = false;
        const done = () => {
            if (finished) return;
            finished = true;
            cards.forEach(card => {
                card.style.transition = "";
                card.style.transform = "";
                card.style.transformOrigin = "";
            });
            if (onSettled) onSettled();
        };

        const targetCard = cards[0];
        if (targetCard) {
            const onEnd = (e) => {
                if (e.propertyName === "transform") {
                    targetCard.removeEventListener("transitionend", onEnd);
                    done();
                }
            };
            targetCard.addEventListener("transitionend", onEnd);
        }

        setTimeout(done, 780);
    });
}

// 4. Fungsi Laci Bukti Modul (Urutan Halus: Geser ke Titik -> Buka Laci -> Munculkan Isi)
function toggleBukti(id, btn) {
    const panel = document.getElementById(id);
    if (!panel) return;

    const card = btn.closest(".soft-card");
    const grid = card ? card.closest(".cards-grid-2") : null;
    const willOpen = !panel.classList.contains("is-open");

    if (panel.dataset.animating === "true") return;
    panel.dataset.animating = "true";

    btn.setAttribute("aria-expanded", String(willOpen));

    if (willOpen) {
        // Tahap 1: kartu meluncur halus ke titik barunya
        animateGridLayout(
            grid,
            () => {
                if (card) card.classList.add("is-expanded");
            },
            () => {
                // Jeda napas singkat sebelum laci mulai terbuka
                setTimeout(() => {
                    // Tahap 2 & 3: laci membuka pelan lalu isi/gambar muncul berurutan
                    panel.classList.add("is-open");
                    setTimeout(() => {
                        panel.dataset.animating = "false";
                    }, 950);
                }, 90);
            }
        );
    } else {
        // Saat menutup: tutup laci & sembunyikan isi dengan halus dulu, lalu kartu kembali ke titik semula
        panel.classList.remove("is-open");

        setTimeout(() => {
            animateGridLayout(
                grid,
                () => {
                    if (card) card.classList.remove("is-expanded");
                },
                () => {
                    panel.dataset.animating = "false";
                }
            );
        }, 420);
    }
}

// 5. Lightbox Zoom Layar Penuh untuk Semua Gambar (.bukti-img)
document.addEventListener("DOMContentLoaded", () => {
    const lightbox = document.createElement("div");
    lightbox.className = "img-lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.innerHTML = `
        <button type="button" class="img-lightbox-close" aria-label="Tutup">&times;</button>
        <img src="" alt="" class="img-lightbox-content">
        <div class="img-lightbox-caption"></div>
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector(".img-lightbox-content");
    const lightboxCaption = lightbox.querySelector(".img-lightbox-caption");
    const closeBtn = lightbox.querySelector(".img-lightbox-close");

    function openLightbox(img) {
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt || "";
        lightboxCaption.textContent = img.alt || "";
        lightbox.classList.add("is-open");
        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        lightbox.classList.remove("is-open");
        document.body.style.overflow = "";
    }

    // Pasang klik kiri pada semua gambar .bukti-img
    document.querySelectorAll(".bukti-img").forEach(img => {
        img.addEventListener("click", (e) => {
            e.stopPropagation();
            if (img.style.display === "none") return;
            openLightbox(img);
        });
    });

    // Tutup saat klik latar belakang gelap atau tombol silang
    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox || e.target === closeBtn) {
            closeLightbox();
        }
    });

    // Tutup dengan tombol Esc
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox.classList.contains("is-open")) {
            closeLightbox();
        }
    });
});