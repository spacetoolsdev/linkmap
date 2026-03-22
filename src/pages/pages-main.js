/**
 * src/pages/pages-main.js
 */

const STORAGE_KEY = 'mindmapLang';

function initPages() {
    // ... [A TUA LÓGICA DE REDIRECIONAMENTO CONTINUA IGUAL AQUI] ...

    // --- NOVA LÓGICA: Comportamento do Dropdown ao Clicar ---
    const dropdownBtn = document.querySelector('.lang-dropdown .dropbtn');
    const dropdownContainer = document.querySelector('.lang-dropdown');

    if (dropdownBtn && dropdownContainer) {
        // 1. Abre/Fecha o menu ao clicar no botão
        dropdownBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Impede que o clique feche imediatamente
            dropdownContainer.classList.toggle('is-active');
        });

        // 2. Fecha o menu se clicar em qualquer lugar fora dele
        document.addEventListener('click', (e) => {
            if (!dropdownContainer.contains(e.target)) {
                dropdownContainer.classList.remove('is-active');
            }
        });
    }

    // 3. Sincronização da Escolha de Idioma
    document.querySelectorAll('.lang-dropdown .dropdown-content a').forEach(link => {
        link.addEventListener('click', (e) => {
            let lang = e.target.getAttribute('href').replace(/\//g, '') || 'en';
            localStorage.setItem(STORAGE_KEY, lang);
            // Ao clicar num link, remove a classe para o menu fechar antes de recarregar
            dropdownContainer.classList.remove('is-active'); 
        });
    });
}

initPages();