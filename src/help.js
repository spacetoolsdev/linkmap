/**
 * src/help.js
 * Gerencia os modais de Guia de Funcionalidades e Notas da Versão.
 */
import { translatePage } from './i18n/index.js';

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
                <h3><i class="fa-solid fa-pen-to-square"></i> {{ help_guide_block_editor }}</h3>
                <ul>
                    <li><strong>{{ help_guide_creation }}</strong> {{ help_guide_creation_desc }}</li>
                    <li><strong>{{ help_guide_reorg }}</strong> {{ help_guide_reorg_desc }}</li>
                    <li><strong>{{ help_guide_links }}</strong> {{ help_guide_links_desc }}</li>
                </ul>

                <h3><i class="fa-solid fa-mouse-pointer"></i> {{ help_guide_selection }}</h3>
                <ul>
                    <li><strong>{{ help_guide_lasso }}</strong> {{ help_guide_lasso_desc_1 }} <code>Ctrl</code> {{ help_guide_lasso_desc_2 }}</li>
                    <li><strong>{{ help_guide_drag }}</strong> {{ help_guide_drag_desc }}</li>
                </ul>

                <h3><i class="fa-solid fa-keyboard"></i> {{ help_guide_shortcuts }}</h3>
                <ul>
                    <li><code>Tab</code>: {{ help_guide_tab_desc }}</li>
                    <li><code>Ctrl + A</code>: {{ help_guide_ctrl_a_desc }}</li>
                    <li><code>Ctrl + Z / Y</code>: {{ help_guide_undo_desc }}</li>
                </ul>
            </div>
        `;
    }

    if (updatesContainer) {
        updatesContainer.innerHTML = `
            <div class="info-content-text">
                <h3><i class="fa-solid fa-rocket"></i> {{ help_updates_version }}</h3>
                <ul>
                    <li><strong>{{ help_updates_editor }}</strong> {{ help_updates_editor_desc }}</li>
                    <li><strong>{{ help_updates_history }}</strong> {{ help_updates_history_desc }}</li>
                    <li><strong>{{ help_updates_ui }}</strong> {{ help_updates_ui_desc }}</li>
                    <li><strong>{{ help_updates_perf }}</strong> {{ help_updates_perf_desc }}</li>
                </ul>
            </div>
        `;
    }

    translatePage();
}