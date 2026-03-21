/**
 * src/help.js
 * Gerencia os modais de Guia de Funcionalidades e Notas da Versão.
 */

export function initHelp() {
    const infoModal = document.getElementById('info-modal');
    const updatesModal = document.getElementById('updates-modal');
    const guideBtn = document.getElementById('guide-btn');
    const updatesBtn = document.getElementById('updates-btn');
    const closeInfoBtn = document.getElementById('close-info-modal-btn');
    const closeUpdatesBtn = document.getElementById('close-updates-modal-btn');

    // 1. Injeta o conteúdo HTML
    renderHelpContent();

    // 2. Eventos para Abrir
    guideBtn?.addEventListener('click', () => {
        if (infoModal) infoModal.style.display = 'flex';
    });

    updatesBtn?.addEventListener('click', () => {
        if (updatesModal) updatesModal.style.display = 'flex';
    });

    // 3. Eventos para Fechar
    closeInfoBtn?.addEventListener('click', () => {
        if (infoModal) infoModal.style.display = 'none';
    });

    closeUpdatesBtn?.addEventListener('click', () => {
        if (updatesModal) updatesModal.style.display = 'none';
    });

    // Fechar ao clicar fora do modal
    window.addEventListener('click', (e) => {
        if (e.target === infoModal) infoModal.style.display = 'none';
        if (e.target === updatesModal) updatesModal.style.display = 'none';
    });
}

function renderHelpContent() {
    const guideContainer = document.querySelector('[data-i18n-guide]');
    const updatesContainer = document.querySelector('[data-i18n-updates-guide]');

    if (guideContainer) {
        guideContainer.innerHTML = `
            <div class="info-content-text">
                <h3><i class="fa-solid fa-pen-to-square"></i> Editor de Blocos</h3>
                <ul>
                    <li><strong>Criação Flexível:</strong> Use o menu de formatação para adicionar Títulos, Tarefas, Parágrafos e Divisores.</li>
                    <li><strong>Reorganização:</strong> No modo edição, use as setas para mover blocos para cima ou para baixo.</li>
                    <li><strong>Links:</strong> Selecione um texto para transformar em hiperligação.</li>
                </ul>

                <h3><i class="fa-solid fa-mouse-pointer"></i> Seleção e Movimento</h3>
                <ul>
                    <li><strong>Seleção Lasso:</strong> Segure <code>Ctrl</code> e arraste para selecionar vários nós ao mesmo tempo.</li>
                    <li><strong>Arrasto em Grupo:</strong> Mova um nó selecionado para deslocar todo o grupo.</li>
                </ul>

                <h3><i class="fa-solid fa-keyboard"></i> Atalhos Úteis</h3>
                <ul>
                    <li><code>Tab</code>: Cria um nó filho a partir do selecionado.</li>
                    <li><code>Ctrl + A</code>: Seleciona todos os elementos do mapa.</li>
                    <li><code>Ctrl + Z / Y</code>: Desfazer e Refazer ações.</li>
                </ul>
            </div>
        `;
    }

    if (updatesContainer) {
        updatesContainer.innerHTML = `
            <div class="info-content-text">
                <h3><i class="fa-solid fa-rocket"></i> Versão 2.0</h3>
                <ul>
                    <li><strong>Novo Editor:</strong> Implementação do sistema de blocos estilo Notion.</li>
                    <li><strong>Histórico Avançado:</strong> Undo/Redo agora suporta todas as novas interações de blocos.</li>
                    <li><strong>UI Refinada:</strong> Tooltips inteligentes e menus de contexto arrastáveis.</li>
                    <li><strong>Performance:</strong> Refatoração completa para módulos ES6 (mais rápido e leve).</li>
                </ul>
            </div>
        `;
    }
}