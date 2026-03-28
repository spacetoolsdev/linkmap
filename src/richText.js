/**
 * src/richText.js
 * Módulo responsável pela edição avançada de texto.
 * ARQUITETURA: Montador de Blocos (Block Builder - Notion/Gutenberg Style)
 */

import { state, saveMindMap, saveToHistory } from './state.js';
import { drawLines } from './lines.js';
import { translations } from './i18n/index.js';

const floatingToolbar = document.getElementById('floating-toolbar');
const linkModal = document.getElementById('link-modal');
const linkUrlInput = document.getElementById('link-url-input');
const linkToggleBtn = document.getElementById('toolbar-link-toggle-btn');

export let activeNodeForEditing = null;
let activeSelectionRange = null;
let isOpeningModal = false;

export function initRichText() {
    // ==========================================
    // 1. BOTÕES UNIVERSAIS
    // ==========================================
    document.getElementById('toolbar-bold-btn')?.addEventListener('click', () => document.execCommand('bold', false, null));
    document.getElementById('toolbar-italic-btn')?.addEventListener('click', () => document.execCommand('italic', false, null));
    document.getElementById('toolbar-underline-btn')?.addEventListener('click', () => document.execCommand('underline', false, null));
    document.getElementById('toolbar-color-picker')?.addEventListener('input', (e) => document.execCommand('foreColor', false, e.target.value));
    // ==========================================
    // 2. INSTANCIADORES DE OBJETOS
    // ==========================================
    document.getElementById('toolbar-title-btn')?.addEventListener('click', () => instantiateBlock('title'));
    document.getElementById('toolbar-checkbox-btn')?.addEventListener('click', () => instantiateBlock('checkbox'));
    document.getElementById('toolbar-paragraph-btn')?.addEventListener('click', () => instantiateBlock('paragraph'));
    document.getElementById('toolbar-divider-btn')?.addEventListener('click', () => instantiateBlock('divider'));
    // ==========================================
    // 3. INTELIGÊNCIA GERAL E EVENTOS
    // ==========================================
    const container = document.getElementById('mindmap-container');

    container.addEventListener('mousedown', (e) => {
        const wrapper = e.target.closest('.block-wrapper');
        // Limpa a classe ativa de todos os blocos
        document.querySelectorAll('.block-wrapper.is-active-block').forEach(el => {
            if (el !== wrapper) el.classList.remove('is-active-block');
        });
        // Adiciona ao bloco clicado
        if (wrapper) {
            wrapper.classList.add('is-active-block');
        }
    });

    // 2. Deteta foco pelo teclado (ex: tecla Tab ou navegação)
    container.addEventListener('focusin', (e) => {
        const wrapper = e.target.closest('.block-wrapper');
        if (wrapper && !wrapper.classList.contains('is-active-block')) {
            document.querySelectorAll('.block-wrapper.is-active-block').forEach(el => el.classList.remove('is-active-block'));
            wrapper.classList.add('is-active-block');
        }
    });

    container.addEventListener('input', (e) => {
        if (e.target.classList.contains('block-content')) {
            drawLines();
        }
    });

    container.addEventListener('keydown', (e) => {
        if (!e.target.classList.contains('block-content')) return;

        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const wrapper = e.target.closest('.block-wrapper');
            let nextType = wrapper.classList.contains('block-type-checkbox') ? 'checkbox' : 'paragraph';
            const newBlockHTML = createBlockHTML(nextType);
            wrapper.insertAdjacentHTML('afterend', newBlockHTML);
            wrapper.nextElementSibling.querySelector('.block-content').focus();
            
            saveMindMap();
            saveToHistory(); 
            drawLines();     
        }

        if (e.key === 'Backspace' && e.target.textContent === '') {
            e.preventDefault();
            const wrapper = e.target.closest('.block-wrapper');
            const prevWrapper = wrapper.previousElementSibling;
            const nextWrapper = wrapper.nextElementSibling;
            
            if (prevWrapper || nextWrapper) {
                const targetContent = prevWrapper ? prevWrapper.querySelector('.block-content') : nextWrapper.querySelector('.block-content');
                if (targetContent) {
                    targetContent.focus();
                    const range = document.createRange();
                    const sel = window.getSelection();
                    range.selectNodeContents(targetContent);
                    range.collapse(!prevWrapper);
                    sel.removeAllRanges();
                    sel.addRange(range);
                }
                wrapper.remove();
                
                saveMindMap();
                saveToHistory(); 
                drawLines();     
            }
        }
    });

    container.addEventListener('paste', (e) => {
        if (!e.target.classList.contains('block-content')) return;
        e.preventDefault();
        const text = (e.originalEvent || e).clipboardData.getData('text/plain');
        document.execCommand('insertText', false, text);
        
        saveMindMap();
        saveToHistory(); 
        setTimeout(drawLines, 10); 
    });

    container.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('.block-remove-btn');
        if (removeBtn) {
            const editor = removeBtn.closest('.node-text');
            removeBtn.closest('.block-wrapper').remove();
            
            if (editor && editor.children.length === 0) {
                editor.innerHTML = createBlockHTML('paragraph', '');
                editor.querySelector('.block-content').focus();
            }
            saveMindMap();
            saveToHistory();
            drawLines();
            return;
        }

        const moveUpBtn = e.target.closest('.block-move-up-btn');
        if (moveUpBtn) {
            const wrapper = moveUpBtn.closest('.block-wrapper');
            const prev = wrapper.previousElementSibling;
            if (prev) {
                wrapper.parentNode.insertBefore(wrapper, prev);
                saveMindMap();
                saveToHistory();
                drawLines(); 
            }
            return;
        }

        const moveDownBtn = e.target.closest('.block-move-down-btn');
        if (moveDownBtn) {
            const wrapper = moveDownBtn.closest('.block-wrapper');
            const next = wrapper.nextElementSibling;
            if (next) {
                wrapper.parentNode.insertBefore(next, wrapper); 
                saveMindMap();
                saveToHistory();
                drawLines(); 
            }
            return;
        }

        if (e.target.classList.contains('block-checkbox-ui')) {
            e.target.toggleAttribute('checked');
            
            const nodeElement = e.target.closest('.node');
            const nodeTextElement = nodeElement.querySelector('.node-text');
            
            const elementData = state.nodes.find(n => n.element === nodeElement);
            
            if (elementData && nodeTextElement) {
                elementData.text = nodeTextElement.innerHTML; 
            }
            
            saveMindMap();
            saveToHistory();
        }
    });

    floatingToolbar?.addEventListener('mousedown', (e) => {
        if (e.target.closest('button') || e.target.closest('input')) e.preventDefault(); 
    });

    document.getElementById('toolbar-finish-editing-btn')?.addEventListener('click', () => {
        if (activeNodeForEditing) exitEditMode(activeNodeForEditing.element.querySelector('.node-text'));
    });

    // ==========================================
    // SAÍDA DO MODO DE EDIÇÃO (DESKTOP E MOBILE)
    // ==========================================
    const handleOutsideEditClick = (e) => {
        if (e.target.closest('.modal-overlay') || e.target.closest('.context-menu')) return;
        if (activeNodeForEditing) {
            const activeNodeElement = activeNodeForEditing.element;
            if (!activeNodeElement.contains(e.target) && !floatingToolbar.contains(e.target)) {
                exitEditMode(activeNodeElement.querySelector('.node-text'));
            }
        }
    };
    
    // Agora o nó fecha a edição tanto com o rato (mousedown) quanto com o toque (touchstart) no fundo
    document.addEventListener('mousedown', handleOutsideEditClick);
    document.addEventListener('touchstart', handleOutsideEditClick, { passive: true });

    // ==========================================
    // ESCUDO MOBILE PARA BOTÕES DE EDIÇÃO
    // ==========================================
    document.addEventListener('touchstart', (e) => {
        const toolbarBtn = e.target.closest('#floating-toolbar button');
        const blockCtrlBtn = e.target.closest('.block-controls button');
        const colorPicker = e.target.closest('#toolbar-color-picker');
        const isFloatingToolbar = e.target.closest('#floating-toolbar');
        
        if (toolbarBtn || blockCtrlBtn) {
            e.stopPropagation(); // Impede o mapa de tentar arrastar o ecrã
            e.preventDefault();  // Impede o teclado do telemóvel de fechar (mantém o foco no texto!)
            
            // Como bloqueámos o evento natural para salvar o teclado, 
            // forçamos o clique manualmente no botão exato que foi tocado:
            (toolbarBtn || blockCtrlBtn).click();
            
        } else if (colorPicker || isFloatingToolbar) {
            e.stopPropagation(); // Protege o resto da barra preta para não arrastar o ecrã
        }
    }, { capture: true, passive: false }); // capture: true garante que este escudo age antes de tudo o resto

    document.addEventListener('selectionchange', () => {
        if (!activeNodeForEditing) return;
        const selection = window.getSelection();
        if (selection.rangeCount === 0) return;
        
        const parentLink = selection.anchorNode?.parentElement?.closest('a');
        const icon = linkToggleBtn?.querySelector('i');
        
        if (icon) {
            if (parentLink) {
                linkToggleBtn.setAttribute('data-tooltip', translations['tooltip_link_remove']);
                icon.className = 'fa-solid fa-unlink';
            } else {
                linkToggleBtn.setAttribute('data-tooltip', translations['tooltip_link_add']);
                icon.className = 'fa-solid fa-link';
            }
        }
    });

    linkToggleBtn?.addEventListener('click', () => {
        const selection = window.getSelection();
        const parentLink = selection.anchorNode?.parentElement.closest('a');

        if (parentLink) {
            document.execCommand('unlink', false, null);
        } else {
            if (selection.rangeCount > 0 && !selection.isCollapsed) {
                isOpeningModal = true;
                activeSelectionRange = selection.getRangeAt(0).cloneRange(); 
                linkUrlInput.value = 'https://';
                linkModal.style.display = 'flex';
                linkUrlInput.focus();
                linkUrlInput.select();
            }
        }
    });

    document.getElementById('confirm-link-btn')?.addEventListener('click', () => {
        const url = linkUrlInput.value;
        if (activeSelectionRange && url && url !== 'https://') {
            const linkElement = document.createElement('a');
            linkElement.href = url;
            linkElement.target = '_blank';
            linkElement.rel = 'noopener noreferrer';
            linkElement.appendChild(activeSelectionRange.extractContents());
            activeSelectionRange.insertNode(linkElement);
        }
        closeLinkModal();
    });
    document.getElementById('cancel-link-btn')?.addEventListener('click', closeLinkModal);
}

// ==========================================
// FUNÇÕES DE CRIAÇÃO E INSTANCIAÇÃO
// ==========================================
function createBlockHTML(type, content = '') {
    const controls = `
        <div class="block-controls" contenteditable="false">
            <button class="block-move-up-btn" data-tooltip="${translations['tooltip_block_up']}"><i class="fa-solid fa-chevron-up"></i></button>
            <button class="block-move-down-btn" data-tooltip="${translations['tooltip_block_down']}"><i class="fa-solid fa-chevron-down"></i></button>
            <button class="block-remove-btn" data-tooltip="${translations['tooltip_block_remove']}"><i class="fa-solid fa-xmark"></i></button>
        </div>
    `;

    if (type === 'divider') {
        return `<div class="block-wrapper block-type-divider" contenteditable="false"><div class="divider-line"></div>${controls}</div>`;
    }

    let prefix = '';
    let placeholder = type === 'title' ? translations['placeholder_title'] : (type === 'checkbox' ? translations['placeholder_checkbox'] : translations['placeholder_paragraph']);
    
    if (type === 'checkbox') {
        prefix = `<input type="checkbox" class="block-checkbox-ui">`;
    }

    return `<div class="block-wrapper block-type-${type}">${prefix}<div class="block-content" contenteditable="true" data-placeholder="${placeholder}">${content}</div>${controls}</div>`;
}

function instantiateBlock(type) {
    if (!activeNodeForEditing) return;
    const editor = activeNodeForEditing.element.querySelector('.node-text');
    
    const selection = window.getSelection();
    let targetWrapper = null;
    
    if (selection.rangeCount > 0) {
        const node = selection.anchorNode;
        if (editor.contains(node)) {
            targetWrapper = (node.nodeType === 3 ? node.parentNode : node).closest('.block-wrapper');
        }
    }

    if (type === 'divider') {
        const dividerHTML = createBlockHTML('divider');
        const pHTML = createBlockHTML('paragraph');
        const combinedHTML = dividerHTML + pHTML;

        if (targetWrapper) {
            targetWrapper.insertAdjacentHTML('afterend', combinedHTML);
            targetWrapper.nextElementSibling.nextElementSibling.querySelector('.block-content').focus();
        } else {
            editor.insertAdjacentHTML('beforeend', combinedHTML);
            editor.lastElementChild.querySelector('.block-content').focus();
        }
        return; 
    }

    const newBlockHTML = createBlockHTML(type);

    if (targetWrapper) {
        targetWrapper.insertAdjacentHTML('afterend', newBlockHTML);
        targetWrapper.nextElementSibling.querySelector('.block-content').focus();
    } else {
        editor.insertAdjacentHTML('beforeend', newBlockHTML);
        editor.lastElementChild.querySelector('.block-content').focus();
    }
}

// ==========================================
// ENTRADA E SAÍDA DO MODO DE EDIÇÃO
// ==========================================
export function enterEditMode(nodeData) {
    if (!nodeData) return;
    const editor = nodeData.element.querySelector('.node-text');
    if (!editor) return;

    activeNodeForEditing = nodeData;
    editor.classList.add('is-editing');

    if (!editor.querySelector('.block-wrapper')) {
        const content = editor.innerHTML === translations['node_new_default'] ? '' : editor.innerHTML;
        editor.innerHTML = createBlockHTML('paragraph', content);
    }

    if (editor.children.length === 1) {
        const content = editor.querySelector('.block-content');
        if (content && content.textContent.trim() === translations['node_new_default']) {
            content.textContent = '';
        }
    }

    editor.querySelectorAll('.block-content').forEach(el => el.contentEditable = true);
    
    const lastContent = editor.lastElementChild?.querySelector('.block-content');
    if (lastContent) lastContent.focus();

    nodeData.element.appendChild(floatingToolbar);
    floatingToolbar.style.position = 'absolute';
    floatingToolbar.style.bottom = 'calc(100% + 12px)';
    floatingToolbar.style.left = '50%';
    floatingToolbar.style.transform = 'translateX(-50%)';
    floatingToolbar.style.top = 'auto'; 
    floatingToolbar.style.display = 'flex';
}

export function exitEditMode(nodeTextElement) {
    if (!nodeTextElement) return;

    window.getSelection().removeAllRanges();

    nodeTextElement.classList.remove('is-editing');

    nodeTextElement.querySelectorAll('.block-content').forEach(el => el.contentEditable = false);

    nodeTextElement.querySelectorAll('.block-wrapper').forEach(wrapper => {
        if (wrapper.classList.contains('block-type-divider')) return;

        const content = wrapper.querySelector('.block-content');
        if (content && content.textContent.trim() === '' && nodeTextElement.children.length > 1) {
            wrapper.remove();
        }
    });

    const remainingWrappers = nodeTextElement.querySelectorAll('.block-wrapper');
    if (remainingWrappers.length === 1) {
        const content = remainingWrappers[0].querySelector('.block-content');
        if (content && content.textContent.trim() === '') {
            content.textContent = translations['node_new_default'];
        }
    } else if (remainingWrappers.length === 0) {
        nodeTextElement.innerHTML = createBlockHTML('paragraph', translations['node_new_default']);
        nodeTextElement.querySelector('.block-content').contentEditable = false;
    }

    const links = nodeTextElement.querySelectorAll('a');
    links.forEach(link => { link.target = '_blank'; link.rel = 'noopener noreferrer'; });

    const elementData = state.nodes.find(n => n.element === nodeTextElement.closest('.node'));
    if (elementData) {
        elementData.text = nodeTextElement.innerHTML;
        saveMindMap();
        saveToHistory();
    }

    document.body.appendChild(floatingToolbar);
    floatingToolbar.style.display = 'none';
    activeNodeForEditing = null;
}

function closeLinkModal() {
    linkModal.style.display = 'none';
    linkUrlInput.value = '';
    activeSelectionRange = null;
    isOpeningModal = false;
}