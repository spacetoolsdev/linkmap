/**
 * Manages project lifecycle actions (resetting the map via confirmation modal)
 * and binds project metadata inputs with debounced persistence to localStorage.
 */

import { state, saveMindMap, resetState } from './state.js';
import { drawLines } from './lines.js';

export function initProjectFeatures() {
    
    const newProjectBtn = document.getElementById('new-project-btn');
    const confirmModal = document.getElementById('confirmation-modal');
    const confirmBtn = document.getElementById('confirm-new-project-btn');
    const cancelBtn = document.getElementById('cancel-new-project-btn');

    if (newProjectBtn && confirmModal) {
        newProjectBtn.addEventListener('click', () => {
            confirmModal.style.display = 'flex';
        });
    }

    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            
            state.nodes.forEach(n => {
                if (n.element) n.element.remove();
            });

            resetState();

            localStorage.removeItem('mindmapData');

            drawLines();
            populateProjectUI();

            confirmModal.style.display = 'none';
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            confirmModal.style.display = 'none';
        });
    }

    const nameInput = document.getElementById('project-name');
    const authorInput = document.getElementById('project-author');
    const dateInput = document.getElementById('project-date');
    const descInput = document.getElementById('project-description');

    let saveTimeout;

    function saveProjectData() {
        if (!state.projectData) state.projectData = {};
        
        state.projectData.name = nameInput ? nameInput.value : '';
        state.projectData.author = authorInput ? authorInput.value : '';
        state.projectData.date = dateInput ? dateInput.value : '';
        state.projectData.description = descInput ? descInput.value : '';
        
        clearTimeout(saveTimeout);
        
        // Debounces writes to avoid hammering localStorage on every keystroke.
        saveTimeout = setTimeout(() => {
            saveMindMap();
        }, 500);
    }

    if (nameInput) nameInput.addEventListener('input', saveProjectData);
    if (authorInput) authorInput.addEventListener('input', saveProjectData);
    if (dateInput) dateInput.addEventListener('input', saveProjectData);
    if (descInput) descInput.addEventListener('input', saveProjectData);
}

// Syncs the metadata form fields with state after loading or resetting a project.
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