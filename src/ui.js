/**
 * Manages the LinkMap app's general user interface.
 * Handles dropdown menus, mobile navigation, light/dark theme switching and
 * persistence, modals (guide, updates, and notifications), and connects the
 * undo/redo history buttons.
 */

import { undo, redo } from './history.js';

// Initializes all UI components and connects the undo/redo buttons.
export function initUI() {
    setupDropdowns();
    setupTheme();
    setupMobileMenu();
    setupModals();

    document.getElementById('undo-btn')?.addEventListener('click', undo);
    document.getElementById('redo-btn')?.addEventListener('click', redo);
}

// Controls opening and closing dropdown menus when clicking inside or outside them.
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

// Loads the saved browser theme (dark by default) and binds the theme toggle buttons.
function setupTheme() {
    const savedTheme = localStorage.getItem('mindmapTheme') || 'dark';
    setTheme(savedTheme);

    document.getElementById('theme-light-btn')?.addEventListener('click', () => setTheme('light'));
    document.getElementById('theme-dark-btn')?.addEventListener('click', () => setTheme('dark'));
}

// Applies the selected theme to the page, saves the preference, and highlights the active button.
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

// Handles toggling the hamburger menu and nested dropdowns on smaller screens.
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

// Sets up open/close triggers for modals and allows closing them by clicking the overlay.
function setupModals() {
    const infoBtn = document.getElementById('guide-btn');
    const infoModal = document.getElementById('info-modal');
    const closeInfoBtn = document.getElementById('close-info-modal-btn');

    if (infoBtn) infoBtn.addEventListener('click', () => infoModal.style.display = 'flex');
    if (closeInfoBtn) closeInfoBtn.addEventListener('click', () => infoModal.style.display = 'none');

    const updatesBtn = document.getElementById('updates-btn');
    const updatesModal = document.getElementById('updates-modal');
    const closeUpdatesBtn = document.getElementById('close-updates-modal-btn');

    if (updatesBtn) updatesBtn.addEventListener('click', () => updatesModal.style.display = 'flex');
    if (closeUpdatesBtn) closeUpdatesBtn.addEventListener('click', () => updatesModal.style.display = 'none');

    document.getElementById('notification-ok-btn')?.addEventListener('click', () => {
        document.getElementById('notification-modal').style.display = 'none';
    });

    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    });
}

// Populates and displays the notification modal with the given title and message.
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