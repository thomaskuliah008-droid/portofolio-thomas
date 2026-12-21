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

// 5. Lightbox Zoom Layar Penuh + Wheel Zoom & Drag Pan
document.addEventListener("DOMContentLoaded", () => {
    const lightbox = document.createElement("div");
    lightbox.className = "img-lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.innerHTML = `
        <button type="button" class="img-lightbox-close" aria-label="Tutup">&times;</button>
        <img src="" alt="" class="img-lightbox-content" draggable="false">
        <div class="img-lightbox-caption"></div>
        <div class="img-lightbox-hint">Scroll mouse untuk zoom • Drag untuk geser • Double-click untuk reset • Esc untuk tutup</div>
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector(".img-lightbox-content");
    const lightboxCaption = lightbox.querySelector(".img-lightbox-caption");
    const closeBtn = lightbox.querySelector(".img-lightbox-close");

    let scale = 1;
    let translateX = 0;
    let translateY = 0;
    let isDragging = false;
    let startX = 0;
    let startY = 0;

    const MIN_SCALE = 1;
    const MAX_SCALE = 4;

    function applyTransform() {
        if (scale <= 1) {
            translateX = 0;
            translateY = 0;
        }
        lightboxImg.classList.toggle("is-zoomed", scale > 1);
        lightboxImg.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scale})`;
    }

    function resetTransform() {
        scale = 1;
        translateX = 0;
        translateY = 0;
        isDragging = false;
        lightboxImg.classList.remove("is-zoomed", "is-panning");
        lightboxImg.style.transform = "";
    }

    function openLightbox(img) {
        resetTransform();
        const figureCaption = img.closest("figure")?.querySelector("figcaption")?.textContent?.trim();
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt || "";
        lightboxCaption.textContent = figureCaption || img.alt || "";
        lightbox.classList.add("is-open");
        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        lightbox.classList.remove("is-open");
        document.body.style.overflow = "";
        setTimeout(resetTransform, 320);
    }

    // Klik kiri pada gambar yang mendukung lightbox
    const zoomableSelector = ".bukti-img, .pengalaman-portrait-img, .biodata-stacked-photo, .header-char-peek";
    document.querySelectorAll(zoomableSelector).forEach(img => {
        img.addEventListener("click", (e) => {
            e.stopPropagation();
            if (img.style.display === "none") return;
            openLightbox(img);
        });
    });

    // Zoom in / out menggunakan wheel mouse
    lightbox.addEventListener("wheel", (e) => {
        if (!lightbox.classList.contains("is-open")) return;
        e.preventDefault();

        const step = e.deltaY < 0 ? 0.25 : -0.25;
        const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number((scale + step).toFixed(2))));

        if (nextScale === scale) return;
        scale = nextScale;
        applyTransform();
    }, { passive: false });

    // Drag untuk menggeser gambar saat di-zoom
    lightboxImg.addEventListener("mousedown", (e) => {
        if (e.button !== 0 || scale <= 1) return;
        e.preventDefault();
        isDragging = true;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        lightboxImg.classList.add("is-panning");
    });

    window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        translateX = e.clientX - startX;
        translateY = e.clientY - startY;
        applyTransform();
    });

    window.addEventListener("mouseup", () => {
        if (!isDragging) return;
        isDragging = false;
        lightboxImg.classList.remove("is-panning");
    });

    // Double click pada gambar untuk toggle 2x / reset 1x
    lightboxImg.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        if (scale > 1) {
            scale = 1;
            translateX = 0;
            translateY = 0;
        } else {
            scale = 2;
        }
        applyTransform();
    });

    // Cegah klik pada gambar menutup lightbox secara tidak sengaja
    lightboxImg.addEventListener("click", (e) => {
        e.stopPropagation();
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

document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        const img = e.target.closest('.header-char-peek');
        if (img) {
            e.preventDefault();
            img.click();
        }
    }
});

function lompatKeCapaian(cardId, panelId) {
    const card = document.getElementById(cardId);
    if (!card) return;

    const panel = document.getElementById(panelId);
    const btn = card.querySelector('.bukti-toggle-btn');
    const sudahTerbuka = panel && panel.classList.contains('is-open');

    if (panel && btn && !sudahTerbuka) {
        toggleBukti(panelId, btn);
    }

    setTimeout(() => {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.remove('highlight-target');
        void card.offsetWidth;
        card.classList.add('highlight-target');
    }, sudahTerbuka ? 0 : 140);
}