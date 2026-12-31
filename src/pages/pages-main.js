/**
 * Shared script for static marketing/info pages.
 * Handles root language redirection, mobile navigation drawer, language dropdown
 * persistence, and dynamic footer year updates.
 */

const STORAGE_KEY = 'mindmapLang';

// Redirects visitors at the root path to their saved or browser-preferred locale when not English.
function handleLanguageRouting() {
    const rawSavedLang = localStorage.getItem(STORAGE_KEY);
    const savedLang = rawSavedLang === 'pt' ? 'br' : rawSavedLang;
    const rawBrowserLang = navigator.language.split('-')[0];
    const browserLang = rawBrowserLang === 'pt' ? 'br' : rawBrowserLang;
    const targetLang = savedLang || browserLang || 'en';
    const currentPath = window.location.pathname;

    const isAtRoot = currentPath === '/' || currentPath === '/index.html';

    if (isAtRoot) {
        if (targetLang !== 'en') {
            window.location.replace(`/${targetLang}/`);
        }
    }
}

function initPages() {
    handleLanguageRouting();

    const toggleBtn = document.querySelector('.mobile-menu-toggle');
    const navWrapper = document.querySelector('.header-nav-wrapper');
    const body = document.body;

    if (toggleBtn && navWrapper) {
        toggleBtn.addEventListener('click', () => {
            navWrapper.classList.toggle('is-active');
            toggleBtn.classList.toggle('is-active');

            if (navWrapper.classList.contains('is-active')) {

                // Locks background page scrolling while the mobile navigation overlay is open.
                body.style.overflow = 'hidden';
            } else {
                body.style.overflow = '';
            }
        });

        navWrapper.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navWrapper.classList.remove('is-active');
                toggleBtn.classList.remove('is-active');
                body.style.overflow = '';
            });
        });

        document.addEventListener('click', (e) => {
            if (navWrapper.classList.contains('is-active')) {
                if (!navWrapper.contains(e.target) && !toggleBtn.contains(e.target)) {
                    navWrapper.classList.remove('is-active');
                    toggleBtn.classList.remove('is-active');
                    body.style.overflow = '';
                }
            }
        });
    }

    const dropdownBtn = document.querySelector('.lang-dropdown .dropbtn');
    const dropdownContainer = document.querySelector('.lang-dropdown');

    if (dropdownBtn && dropdownContainer) {
        dropdownBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownContainer.classList.toggle('is-active');
        });

        document.addEventListener('click', (e) => {
            if (!dropdownContainer.contains(e.target)) {
                dropdownContainer.classList.remove('is-active');
            }
        });
    }

    // Persists manual language choice so future visits to the root URL redirect accordingly.
    document.querySelectorAll('.lang-dropdown .dropdown-content a').forEach(link => {
        link.addEventListener('click', () => {
            const lang = link.getAttribute('data-lang');
            if (lang) {
                localStorage.setItem(STORAGE_KEY, lang);
            }
        });
    });

    const yearElement = document.getElementById('current-year');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

initPages();