/**
 * src/keyboard.js
 * Módulo responsável por gerir os atalhos de teclado globais.
 */
import { state, saveToHistory, saveMindMap } from './state.js';
import { deleteElement, createNode, requestDeleteNode } from './nodes.js'; 
import { deselectAll, isRelating, cancelRelatingMode } from './canvas.js';
import { drawLines } from './lines.js';
import { undo, redo } from './history.js';

export function initKeyboard() {
    console.log("✅ Atalhos de teclado inicializados!");

    document.addEventListener('keydown', (e) => {
        
        // 1. BARREIRA DE SEGURANÇA: Não interfere se estivermos a escrever texto
        const isTyping = e.target.tagName === 'INPUT' || 
                         e.target.tagName === 'TEXTAREA' || 
                         e.target.isContentEditable;

        if (isTyping) return;

        // ==========================================
        // SELECIONAR TUDO (Ctrl + A)
        // ==========================================
        if (e.key.toLowerCase() === 'a' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            deselectAll(); // Limpa seleções atuais para evitar duplicados

            // Seleciona todos os Nós visíveis
            state.nodes.forEach(node => {
                if (node.element.style.display !== 'none') {
                    node.element.classList.add('selected');
                    state.selectedElements.push({ id: node.id, element: node.element, type: 'node' });
                    
                    // Seleciona também os Pontos de Controlo (Curvas) deste nó
                    if (node.controlPoints) {
                        node.controlPoints.forEach((cp, index) => {
                            const cpEl = document.querySelector(`.line-control-point[line-node-id="${node.id}"][cp-index="${index}"]`);
                            if (cpEl) {
                                cpEl.classList.add('selected');
                                state.selectedElements.push({ id: index, element: cpEl, type: 'control-point', nodeId: node.id });
                            }
                        });
                    }
                }
            });

            // Seleciona todas as Relações (Linhas Pontilhadas)
            document.querySelectorAll('.line-relationship-clickable-area').forEach(relEl => {
                const relId = parseInt(relEl.getAttribute('data-rel-id'));
                relEl.classList.add('selected');
                state.selectedElements.push({ id: relId, element: relEl, type: 'relationship' });
            });
            
            console.log(`🎯 Selecionados ${state.selectedElements.length} elementos.`);
        }

        // ==========================================
        // APAGAR SELECIONADOS (Delete / Backspace)
        // ==========================================
        if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedElements.length > 0) {
            e.preventDefault();
            
            const nodesToDelete = state.selectedElements.filter(el => el.type === 'node');
            const cpsToDelete = state.selectedElements.filter(el => el.type === 'control-point');
            const relsToDelete = state.selectedElements.filter(el => el.type === 'relationship'); 

            let changed = false;

            // Apaga curvas e relações imediatamente
            if (cpsToDelete.length > 0) {
                cpsToDelete.sort((a, b) => b.id - a.id).forEach(cp => {
                    const node = state.nodes.find(n => n.id === cp.nodeId);
                    if (node && node.controlPoints) node.controlPoints.splice(cp.id, 1);
                });
                changed = true;
            }

            if (relsToDelete.length > 0) {
                relsToDelete.forEach(rel => {
                    state.relationships = state.relationships.filter(r => r.id !== rel.id);
                });
                changed = true;
            }

            // Se houver nós, pede confirmação
            if (nodesToDelete.length > 0) {
                requestDeleteNode(null); 
            } else if (changed) {
                deselectAll();
                drawLines();
                saveMindMap();
                saveToHistory();
            }
        }
        
        // ==========================================
        // HISTÓRICO (Ctrl+Z / Ctrl+Y)
        // ==========================================
        if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
            e.preventDefault();
            undo();
        } else if ((e.key === 'y' && (e.ctrlKey || e.metaKey)) || (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey)) {
            e.preventDefault();
            redo();
        }

        // ==========================================
        // CRIAR NÓ FILHO (Tab)
        // ==========================================
        if (e.key === 'Tab' && state.selectedElements.length === 1) {
            e.preventDefault();
            const parentNodeInfo = state.selectedElements[0];
            if (parentNodeInfo.type === 'node') {
                const parentNode = state.nodes.find(n => n.id === parentNodeInfo.id);
                const novoFilho = createNode(parentNode.x + 200, parentNode.y + 50, parentNode.id, "Novo Filho");
                deselectAll();
                novoFilho.element.classList.add('selected');
                state.selectedElements.push({ id: novoFilho.id, element: novoFilho.element, type: 'node' });
            }
        }

        if (e.key === 'Escape') {
            if (isRelating) cancelRelatingMode();
            else deselectAll();
        }
    });
}