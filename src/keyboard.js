import { state, saveToHistory, saveMindMap } from './state.js';
import { deleteElement, createNode, requestDeleteNode } from './nodes.js'; 
import { deselectAll, isRelating, cancelRelatingMode } from './canvas.js';
import { drawLines } from './lines.js';
import { undo, redo } from './history.js';


export function initKeyboard() {
    document.addEventListener('keydown', (e) => {
        
        // 1. APAGAR NÓS E CURVAS SELECIONADOS (Tecla: Delete)
        if (e.key === 'Delete' && state.selectedElements.length > 0) {
            e.preventDefault();
            
            const nodesToDelete = state.selectedElements.filter(el => el.type === 'node');
            const cpsToDelete = state.selectedElements.filter(el => el.type === 'control-point');
            const relsToDelete = state.selectedElements.filter(el => el.type === 'relationship'); 

            let changed = false;

            // Apaga as curvas (Pontos de Controlo) na hora
            if (cpsToDelete.length > 0) {
                cpsToDelete.sort((a, b) => b.id - a.id).forEach(cp => {
                    const node = state.nodes.find(n => n.id === cp.nodeId);
                    if (node && node.controlPoints) {
                        node.controlPoints.splice(cp.id, 1);
                    }
                });
                changed = true;
            }

            // Apaga as relações (linhas pontilhadas) na hora
            if (relsToDelete.length > 0) {
                relsToDelete.forEach(rel => {
                    state.relationships = state.relationships.filter(r => r.id !== rel.id);
                });
                changed = true;
            }

            // SE houver nós para apagar, abre o Modal de Segurança!
            if (nodesToDelete.length > 0) {
                requestDeleteNode(null); 
            } 

            else if (changed) {
                deselectAll();
                drawLines();
                saveMindMap();
                saveToHistory();
            }
        }
        
        // 2. DESFAZER E REFAZER (Teclas: Ctrl+Z / Ctrl+Y)
        if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            undo();
        } 
        
        else if (e.key === 'y' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            redo();
        }

        // 3. CRIAR NÓ FILHO (Tecla: Tab)
        if (e.key === 'Tab' && state.selectedElements.length === 1) {
            e.preventDefault(); // Evita que o Tab mude de foco no navegador
            
            const parentNodeInfo = state.selectedElements[0];
            if (parentNodeInfo.type === 'node') {
                const parentNode = state.nodes.find(n => n.id === parentNodeInfo.id);
                
                // Cria o filho ligeiramente mais à direita e abaixo do pai
                const novoX = parentNode.x + 200;
                const novoY = parentNode.y + 50;
                
                const novoFilho = createNode(novoX, novoY, parentNode.id, "Novo Filho", '#333333');
                
                // Desmarca o pai e seleciona o novo filho automaticamente
                deselectAll();
                novoFilho.element.classList.add('selected');
                state.selectedElements.push({ id: novoFilho.id, element: novoFilho.element, type: 'node' });
            }
        }

        if (e.key === 'Escape') {
            if (isRelating) {
                cancelRelatingMode();
            } else {
                deselectAll(); // Se não estiver a relacionar, o ESC apenas desmarca tudo!
            }
        }
    });
}