/**
 * src/pages/pages-main.js
 */
const STORAGE_KEY = 'mindmapLang';

// 1. DETEÇÃO E ROTEAMENTO DINÂMICO
function handleLanguageRouting() {
    const savedLang = localStorage.getItem(STORAGE_KEY);
    const browserLang = navigator.language.split('-')[0];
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

    // 2. LÓGICA DO MENU MOBILE
    const toggleBtn = document.querySelector('.mobile-menu-toggle');
    const navWrapper = document.querySelector('.header-nav-wrapper');
    const body = document.body;

    if (toggleBtn && navWrapper) {
        toggleBtn.addEventListener('click', () => {
            navWrapper.classList.toggle('is-active');
            toggleBtn.classList.toggle('is-active'); 
            
            if (navWrapper.classList.contains('is-active')) {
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

    // 3. LÓGICA DO DROPDOWN DE IDIOMAS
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

    // 4. SINCRONIZAÇÃO DA ESCOLHA DE IDIOMA
    document.querySelectorAll('.lang-dropdown .dropdown-content a').forEach(link => {
        link.addEventListener('click', (e) => {
            let lang = e.target.getAttribute('href').replace(/\//g, '') || 'en';
            localStorage.setItem(STORAGE_KEY, lang);
            if (dropdownContainer) dropdownContainer.classList.remove('is-active');
        });
    });

    // 5. ANO ATUAL DINÂMICO
    const yearElement = document.getElementById('current-year');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

// Inicia tudo quando o ficheiro carrega
initPages();