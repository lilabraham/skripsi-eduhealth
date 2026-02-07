/* =====================================================
   FILE: script.js (FIXED: ANIMATION RE-TRIGGER LOGIC)
   ===================================================== */

document.addEventListener("DOMContentLoaded", () => {
    
    // =====================================================
    // 1. AUTO-INJECT VIRUS COMPOSITION (MAINTAIN VISUAL)
    // =====================================================
    const virusWrapper = document.querySelector('.hero-virus-absolute-wrapper');
    if (virusWrapper) {
        virusWrapper.innerHTML = `
            <div class="virus-3d-object v-main-scene">
                <div class="v-layer-abs v-back-abs"></div>
                <div class="v-layer-abs v-mid-abs"></div>
                <div class="v-layer-abs v-main-abs"></div>
                <div class="v-light-abs"></div>
                <div class="v-shadow-abs"></div>
            </div>
            <div class="virus-3d-object v-secondary-scene"><div class="v-layer-abs v-mid-abs"></div></div>
            <div class="virus-3d-object v-tertiary-scene"><div class="v-layer-abs v-back-abs"></div></div>
        `;
    }

    // =====================================================
    // 2. PARALLAX EFFECT (MAINTAIN MOTION)
    // =====================================================
    const mainVirus = document.querySelector('.v-main-scene');
    if (mainVirus && window.innerWidth > 1024) {
        let mouseX = 0, mouseY = 0;
        let targetX = 0, targetY = 0;
        const sensitivity = 0.15;
        const speed = 0.08;

        document.addEventListener('mousemove', (e) => {
            const w = window.innerWidth;
            const h = window.innerHeight;
            targetX = (e.clientX - w / 2) * sensitivity; 
            targetY = (e.clientY - h / 2) * sensitivity;
        }, { passive: true });

        const animateVirus = () => {
            mouseX += (targetX - mouseX) * speed;
            mouseY += (targetY - mouseY) * speed;
            mainVirus.style.transform = `translate(-50%, -50%) translate3d(${mouseX * 3}px, ${mouseY * 3}px, 0) rotateY(${mouseX}deg) rotateX(${-mouseY}deg)`;
            requestAnimationFrame(animateVirus);
        };
        animateVirus();
    }

    // =====================================================
    // 3. SCROLL PROGRESS BAR
    // =====================================================
    let progressBar = document.querySelector('.scroll-progress-bar');
    if (!progressBar) {
        progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress-bar'; 
        Object.assign(progressBar.style, {
            position: 'fixed', top: '0', left: '0', height: '3px',
            backgroundColor: '#E11D48', zIndex: '9999', width: '0%',
            transition: 'width 0.1s linear'
        });
        document.body.prepend(progressBar);
    }

    // =====================================================
    // 4. ANIMATION ENGINE (FIXED: ALWAYS ACTIVE TRIGGER)
    // =====================================================
    const revealElements = document.querySelectorAll(
        '.reveal-up, .reveal-zoom, .hero-text-area, .hero-visual-area, ' +
        '.info-card, .phase-card, .video-container-premium, ' +
        '.layout-text, .layout-card-stack, .prevention-panel'
    );

    // 1. Set Initial State (Hidden)
    revealElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)';
        el.classList.remove('reveal-visible');
    });

    // 2. Configure Observer
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const target = entry.target;
            
            if (entry.isIntersecting) {
                // --- ENTER VIEWPORT (TRIGGER ANIMATION) ---
                
                // Calculate Stagger Delay based on sibling index
                let delay = 0;
                const parent = target.parentElement;
                if (parent) {
                    const children = Array.from(parent.children).filter(child => 
                        // Filter only animating siblings to keep index clean
                        revealElementsArray.includes(child)
                    );
                    const index = children.indexOf(target);
                    if (index > -1) {
                        // Max delay 600ms to prevent waiting too long
                        delay = Math.min(index * 150, 600); 
                    }
                }

                // Apply Logic
                // Gunakan style transitionDelay, bukan setTimeout, agar lebih stabil
                target.style.transitionDelay = `${delay}ms`;
                
                // Trigger CSS State
                target.style.opacity = '1';
                target.style.transform = 'translateY(0)';
                target.classList.add('reveal-visible');

                // NOTE: Kita HAPUS 'observer.unobserve(target)' agar observer tetap hidup
                
            } else {
                // --- EXIT VIEWPORT (RESET ANIMATION) ---
                // Reset state agar bisa animasi lagi saat di-scroll kembali
                
                // Hapus delay saat reset agar hilangnya instan/natural
                target.style.transitionDelay = '0s'; 
                
                // Kembalikan ke posisi awal
                target.style.opacity = '0';
                target.style.transform = 'translateY(30px)';
                target.classList.remove('reveal-visible');
            }
        });
    }, { 
        threshold: 0.15, // Trigger saat 15% elemen terlihat
        rootMargin: "0px 0px -50px 0px" // Offset bawah sedikit
    });

    // Helper array untuk filter sibling
    const revealElementsArray = Array.from(revealElements);
    
    // Start Observing
    revealElements.forEach(el => revealObserver.observe(el));


    // =====================================================
    // 5. NAVBAR & ACTIVE SCROLL DETECTION
    // =====================================================
    const navbar = document.querySelector('.navbar');
    const sections = document.querySelectorAll("section, header");
    const navLinks = document.querySelectorAll(".nav-link, .nav-item");
    let ticking = false;

    function highlightActiveSection() {
        const scrollPosition = window.scrollY;
        
        // Priority Check: Bottom of Page
        if ((window.innerHeight + scrollPosition) >= document.body.offsetHeight - 10) {
            navLinks.forEach(link => link.classList.remove('active'));
            if (navLinks.length > 0) {
                navLinks[navLinks.length - 1].classList.add('active');
            }
            return;
        }

        // Standard Check
        let current = "";
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            // Offset 200px agar active state pindah lebih awal (smooth UX)
            if (scrollPosition >= (sectionTop - 250)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }

    // Optimized Scroll Listener
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrollTop = window.scrollY;
                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                
                // Update Progress
                if (docHeight > 0) {
                    const scrollPercent = (scrollTop / docHeight) * 100;
                    if(progressBar) progressBar.style.width = `${scrollPercent}%`;
                }

                // Update Navbar Shadow
                if (navbar) {
                    if (scrollTop > 20) navbar.classList.add('scrolled');
                    else navbar.classList.remove('scrolled');
                }
                
                // Update Active Menu
                highlightActiveSection();

                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
    
    // Navbar Click Logic (Instant Feedback)
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.forEach(nav => nav.classList.remove('active'));
            link.classList.add('active');
            // Scroll akan terjadi otomatis via CSS scroll-behavior: smooth
            // Observer akan menangkap scroll event dan memicu animasi
        });
    });
});

/* =====================================================
   6. GLOBAL FUNCTIONS (VIDEO)
   ===================================================== */
function loadVideo(element) {
    const videoId = element.getAttribute('data-id');
    const iframe = document.createElement('iframe');
    
    Object.assign(iframe.style, {
        position: 'absolute', top: '0', left: '0',
        width: '100%', height: '100%', border: 'none'
    });
    
    iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    
    element.innerHTML = '';
    element.appendChild(iframe);
}