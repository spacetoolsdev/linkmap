import { state, saveMindMap, resetState } from './state.js';
import { drawLines } from './lines.js';

export function initProjectFeatures() {
    
    const newProjectBtn = document.getElementById('new-project-btn');
    const confirmModal = document.getElementById('confirmation-modal');
    const confirmBtn = document.getElementById('confirm-new-project-btn');
    const cancelBtn = document.getElementById('cancel-new-project-btn');

    if (newProjectBtn && confirmModal) {
        // Abre o modal quando clica em Novo Projeto
        newProjectBtn.addEventListener('click', () => {
            confirmModal.style.display = 'flex';
        });
    }

    if (confirmBtn) {
        // Se confirmar, limpa tudo INSTANTANEAMENTE sem dar refresh!
        confirmBtn.addEventListener('click', () => {
            
            // 1. Apaga os nós visualmente do ecrã
            state.nodes.forEach(n => {
                if (n.element) n.element.remove();
            });

            // 2. Limpa toda a memória RAM (estado global)
            resetState();

            // 3. Limpa o disco rígido (LocalStorage)
            localStorage.removeItem('mindmapData');

            // 4. Limpa as linhas do ecrã e esvazia os campos de texto do menu
            drawLines();
            populateProjectUI();

            // 5. Fecha o modal
            confirmModal.style.display = 'none';
        });
    }

    if (cancelBtn) {
        // Se cancelar, apenas fecha a janela
        cancelBtn.addEventListener('click', () => {
            confirmModal.style.display = 'none';
        });
    }

    // ==========================================
    // 2. DETALHES DO PROJETO (No Dropdown)
    // ==========================================
    const nameInput = document.getElementById('project-name');
    const authorInput = document.getElementById('project-author');
    const dateInput = document.getElementById('project-date');
    const descInput = document.getElementById('project-description');

    let saveTimeout; // Variável para o nosso temporizador inteligente

    function saveProjectData() {
        if (!state.projectData) state.projectData = {};
        
        state.projectData.name = nameInput ? nameInput.value : '';
        state.projectData.author = authorInput ? authorInput.value : '';
        state.projectData.date = dateInput ? dateInput.value : '';
        state.projectData.description = descInput ? descInput.value : '';
        
        // 👇 TÉCNICA DE DEBOUNCE 👇
        // Limpa o temporizador antigo se o utilizador continuar a digitar
        clearTimeout(saveTimeout);
        
        // Cria um novo temporizador: Grava no LocalStorage 500ms depois de parar de digitar!
        saveTimeout = setTimeout(() => {
            saveMindMap();
            console.log("💾 Detalhes do projeto guardados automaticamente!");
        }, 500);
    }

    // Escuta as alterações enquanto o utilizador escreve
    if (nameInput) nameInput.addEventListener('input', saveProjectData);
    if (authorInput) authorInput.addEventListener('input', saveProjectData);
    if (dateInput) dateInput.addEventListener('input', saveProjectData);
    if (descInput) descInput.addEventListener('input', saveProjectData);
}

/**
 * Função para preencher os inputs do menu quando a página carrega os dados guardados
 */
export function populateProjectUI() {
    const nameInput = document.getElementById('project-name');
    const authorInput = document.getElementById('project-author');
    const dateInput = document.getElementById('project-date');
    const descInput = document.getElementById('project-description');

    if (state.projectData) {
        if (nameInput) nameInput.value = state.projectData.name || '';
        if (authorInput) authorInput.value = state.projectData.author || '';
        if (dateInput) dateInput.value = state.projectData.date || '';
        if (descInput) descInput.value = state.projectData.description || '';
    }
}