// Smooth Scrolling for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        // If the mobile menu is open, close it when a link is clicked
        const navMenu = document.getElementById('nav-menu');
        const navToggle = document.querySelector('.nav-toggle');
        if (navMenu && navMenu.classList.contains('open')) {
            navMenu.classList.remove('open');
            if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
        }

        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            // update focus to the section for accessibility
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
            // remove the temporary tabindex after focus
            window.setTimeout(() => target.removeAttribute('tabindex'), 1000);
        }
    });
});

// Active Navigation Link Highlighting
window.addEventListener('scroll', () => {
    let current = '';
    const sections = document.querySelectorAll('section');

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// Progress Bar Animation on Scroll using IntersectionObserver
const observerOptions = { threshold: 0.2, rootMargin: '0px' };
const observer = new IntersectionObserver(function (entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeIn 0.6s ease-in-out forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe structural blocks for animated reveals
document.querySelectorAll('.activity-card, .education-item, .experience-item, .diagram-card, .product-spotlight-box').forEach(el => {
    observer.observe(el);
});

// Embed CSS keyframe bindings dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    .nav-link.active { border-bottom: 2px solid white; opacity: 1; }
`;
document.head.appendChild(style);

// Simple Responsive Lightbox Popup Engine (accessible)
// - focus is trapped inside the overlay while open
// - overlay content has role="dialog" and aria-modal="true"
// - close returns focus to trigger
function trapFocus(container) {
    const focusableSelectors = 'a[href], area[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';
    const focusable = Array.from(container.querySelectorAll(focusableSelectors)).filter(el => el.offsetParent !== null);
    if (focusable.length === 0) return () => {};
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    function handleTab(e) {
        if (e.key !== 'Tab') return;
        if (e.shiftKey) {
            if (document.activeElement === first) {
                e.preventDefault();
                last.focus();
            }
        } else {
            if (document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    }

    document.addEventListener('keydown', handleTab);
    return () => document.removeEventListener('keydown', handleTab);
}

function openLightbox(startIndex, imgs, triggerElement) {
    let currentIndex = startIndex;
    const lastFocused = triggerElement || document.activeElement;
    const mainContent = document.getElementById('main-content');

    const overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.setAttribute('role', 'presentation');

    const content = document.createElement('div');
    content.className = 'lightbox-content';
    content.setAttribute('role', 'dialog');
    content.setAttribute('aria-modal', 'true');
    content.setAttribute('aria-label', 'Image preview dialog');
    content.tabIndex = -1;

    const img = document.createElement('img');
    img.className = 'lightbox-img';
    img.src = imgs[currentIndex].src;
    img.alt = imgs[currentIndex].alt || '';

    // Close button (accessible)
    const close = document.createElement('button');
    close.className = 'lightbox-close';
    close.type = 'button';
    close.setAttribute('aria-label', 'Close image preview');
    close.innerHTML = '&times;';

    const prev = document.createElement('button');
    prev.className = 'lightbox-nav lightbox-prev';
    prev.type = 'button';
    prev.setAttribute('aria-label', 'Previous image');
    prev.innerHTML = '&#8249;';

    const next = document.createElement('button');
    next.className = 'lightbox-nav lightbox-next';
    next.type = 'button';
    next.setAttribute('aria-label', 'Next image');
    next.innerHTML = '&#8250;';

    function showIndex(idx) {
        currentIndex = (idx + imgs.length) % imgs.length;
        img.src = imgs[currentIndex].src;
        img.alt = imgs[currentIndex].alt || '';
    }

    function onPrev(e) { e.stopPropagation(); showIndex(currentIndex - 1); }
    function onNext(e) { e.stopPropagation(); showIndex(currentIndex + 1); }

    prev.addEventListener('click', onPrev);
    next.addEventListener('click', onNext);

    function removeOverlay() {
        document.removeEventListener('keydown', onKey);
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        // restore aria-hidden
        if (mainContent) mainContent.removeAttribute('aria-hidden');
        // release focus trapping
        if (releaseTrap) releaseTrap();
        // return focus
        if (lastFocused && typeof lastFocused.focus === 'function') {
            lastFocused.focus();
        }
    }

    close.addEventListener('click', removeOverlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) removeOverlay(); });

    function onKey(e) {
        if (e.key === 'ArrowLeft') onPrev(e);
        if (e.key === 'ArrowRight') onNext(e);
        if (e.key === 'Escape') removeOverlay();
        // Tab handling is done by trapFocus
    }

    content.appendChild(prev);
    content.appendChild(img);
    content.appendChild(next);
    overlay.appendChild(content);
    overlay.appendChild(close);
    document.body.appendChild(overlay);

    // mark main content as hidden to assistive tech
    if (mainContent) mainContent.setAttribute('aria-hidden', 'true');

    // focus management: focus close button first
    close.focus();

    // trap focus inside overlay
    const releaseTrap = trapFocus(overlay);

    document.addEventListener('keydown', onKey);
}

// Bind Lightbox triggers on document load
document.addEventListener('DOMContentLoaded', () => {
    const nodeList = Array.from(document.querySelectorAll('.gallery-item img'));
    const imgs = nodeList.map(i => ({ src: i.src, alt: i.alt }));
    nodeList.forEach((imgEl, idx) => {
        imgEl.style.cursor = 'pointer';
        imgEl.setAttribute('tabindex', '0');
        imgEl.addEventListener('click', (e) => {
            e.preventDefault();
            openLightbox(idx, imgs, imgEl);
        });
        // support keyboard activation (Enter/Space)
        imgEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(idx, imgs, imgEl);
            }
        });
    });

    // NAV Toggle (hamburger) behaviour
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        // Close menu if click outside
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !navToggle.contains(e.target) && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            }
        });

        // Ensure menu closes on resize to desktop widths
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768 && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }
});

console.log('CV Website Loaded Successfully!');