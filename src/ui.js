/**
 * src/ui.js
 * Módulo responsável pelas interações da interface de utilizador (Menus, Temas, Modais)
 */
import { undo, redo } from './history.js';

export function initUI() {
    setupDropdowns();
    setupTheme();
    setupMobileMenu();
    setupModals();

    document.getElementById('undo-btn')?.addEventListener('click', undo);
    document.getElementById('redo-btn')?.addEventListener('click', redo);
}

function setupDropdowns() {
    const dropBtns = document.querySelectorAll('.dropbtn');
    
    dropBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            
            const dropdownContent = btn.nextElementSibling;
            if (!dropdownContent) return;

            const isVisible = dropdownContent.style.display === 'block';
            
            document.querySelectorAll('.dropdown-content').forEach(content => {
                content.style.display = 'none';
            });

            if (!isVisible) {
                dropdownContent.style.display = 'block';
            }
        });
    });

    document.querySelectorAll('.dropdown-content').forEach(content => {
        content.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    });

    window.addEventListener('click', () => {
        document.querySelectorAll('.dropdown-content').forEach(content => {
            content.style.display = 'none';
        });
    });
}

function setupTheme() {
    const savedTheme = localStorage.getItem('mindmapTheme') || 'dark';
    setTheme(savedTheme);

    document.getElementById('theme-light-btn')?.addEventListener('click', () => setTheme('light'));
    document.getElementById('theme-dark-btn')?.addEventListener('click', () => setTheme('dark'));
}

export function setTheme(theme) {
    if (theme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }
    
    localStorage.setItem('mindmapTheme', theme);
    
    const lightBtn = document.getElementById('theme-light-btn');
    const darkBtn = document.getElementById('theme-dark-btn');
    
    if (lightBtn && darkBtn) {
        if (theme === 'light') {
            lightBtn.classList.add('is-active');
            darkBtn.classList.remove('is-active');
        } else {
            lightBtn.classList.remove('is-active');
            darkBtn.classList.add('is-active');
        }
    }
}

// ==========================================
// LÓGICA DO MENU MOBILE (HAMBURGER)
// ==========================================
function setupMobileMenu() {
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const menuSection = document.querySelector('#top-menu .menu-section');

    if (hamburgerBtn && menuSection) {
        hamburgerBtn.addEventListener('click', () => {
            hamburgerBtn.classList.toggle('is-active');
            menuSection.classList.toggle('is-open');
        });

        menuSection.addEventListener('click', (e) => {
            if (e.target.classList.contains('dropbtn') && window.innerWidth <= 768) {
                const parentDropdown = e.target.parentElement;
                parentDropdown.classList.toggle('is-active');
            }
        });

        document.addEventListener('click', (e) => {
            if (menuSection.classList.contains('is-open')) {
                if (!menuSection.contains(e.target) && !hamburgerBtn.contains(e.target)) {
                    menuSection.classList.remove('is-open');
                    hamburgerBtn.classList.remove('is-active');
                    
                    document.querySelectorAll('.dropdown').forEach(dropdown => {
                        dropdown.classList.remove('is-active');
                    });
                }
            }
        });
    }
}

// ==========================================
// LÓGICA GERAL DOS MODAIS
// ==========================================
function setupModals() {
    // Modal de Informações/Funcionalidades
    const infoBtn = document.getElementById('guide-btn');
    const infoModal = document.getElementById('info-modal');
    const closeInfoBtn = document.getElementById('close-info-modal-btn');

    if (infoBtn) infoBtn.addEventListener('click', () => infoModal.style.display = 'flex');
    if (closeInfoBtn) closeInfoBtn.addEventListener('click', () => infoModal.style.display = 'none');

    // Modal de Atualizações
    const updatesBtn = document.getElementById('updates-btn');
    const updatesModal = document.getElementById('updates-modal');
    const closeUpdatesBtn = document.getElementById('close-updates-modal-btn');

    if (updatesBtn) updatesBtn.addEventListener('click', () => updatesModal.style.display = 'flex');
    if (closeUpdatesBtn) closeUpdatesBtn.addEventListener('click', () => updatesModal.style.display = 'none');

    // Botão OK do Modal de Notificações
    document.getElementById('notification-ok-btn')?.addEventListener('click', () => {
        document.getElementById('notification-modal').style.display = 'none';
    });

    // Fechar modais ao clicar na área escura (Overlay)
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

/**
 * Função global para mostrar mensagens de sucesso/erro (usada no exportar, por exemplo)
 */
export function showNotification(title, message) {
    const modal = document.getElementById('notification-modal');
    const titleEl = document.getElementById('notification-title');
    const msgEl = document.getElementById('notification-message');
    
    if (modal && titleEl && msgEl) {
        titleEl.textContent = title;
        msgEl.textContent = message;
        modal.style.display = 'flex';
    }
}