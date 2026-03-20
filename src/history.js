/**
 * src/history.js
 * Módulo responsável por Desfazer (Undo) e Refazer (Redo) ações.
 */

import { state, setIsRestoring, saveMindMap } from './state.js';
import { createNode } from './nodes.js';
import { drawLines } from './lines.js';
import { deselectAll } from './canvas.js';

export function undo() {
    if (state.undoStack.length > 1) {
        const currentState = state.undoStack.pop();
        state.redoStack.push(currentState);
        const previousStateStr = state.undoStack[state.undoStack.length - 1];
        restoreState(JSON.parse(previousStateStr));
    }
}

/**
 * Avança um passo no tempo (se tivermos voltado atrás)
 */
export function redo() {
    if (state.redoStack.length > 0) {
        const nextStateStr = state.redoStack.pop();
        state.undoStack.push(nextStateStr);
        restoreState(JSON.parse(nextStateStr));
    }
}

export function restoreState(parsedData) {
    // 1. Avisa o sistema que estamos a restaurar (para não poluir o histórico)
    setIsRestoring(true);
    
    // 2. Limpa as seleções
    deselectAll();
    
    // 3. Apaga TODOS os elementos visuais atuais (Destrói o presente)
    state.nodes.forEach(n => {
        if(n.element) n.element.remove();
    });
    
    // 4. Limpa a memória atual
    state.nodes = [];
    state.relationships = parsedData.relationships || [];
    state.projectData = parsedData.projectData || {};
    
    // 5. Reconstrói tudo com base nos dados do passado (Cria o passado)
    parsedData.nodes.forEach(n => {
        createNode(n.x, n.y, n.parentId, n.text, n.color, n.id, n.controlPoints, n.type, n.lineColor, n.filhosOcultos, n.conteudoOculto, n.textAlign);
    });
    
    // 6. Redesenha as linhas e atualiza a memória do navegador
    drawLines();
    saveMindMap();
    
    // 7. Fim da restauração
    setIsRestoring(false);
}