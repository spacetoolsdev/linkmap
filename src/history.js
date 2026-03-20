/**
 * src/history.js
 * Módulo responsável por Desfazer (Undo) e Refazer (Redo) ações.
 */

import { state, setIsRestoring, saveMindMap } from './state.js';
import { createNode } from './nodes.js';
import { drawLines } from './lines.js';
import { deselectAll } from './canvas.js';

/**
 * Volta um passo atrás no tempo
 */
export function undo() {
    // Precisamos de pelo menos o estado atual (1) e um estado anterior (2)
    if (state.undoStack.length > 1) {
        // Tira o estado atual da pilha de Undo e coloca-o na pilha de Redo
        const currentState = state.undoStack.pop();
        state.redoStack.push(currentState);
        
        // Pega na fotografia do passo anterior
        const previousStateStr = state.undoStack[state.undoStack.length - 1];
        
        // Restaura a fotografia
        restoreState(JSON.parse(previousStateStr));
    }
}

/**
 * Avança um passo no tempo (se tivermos voltado atrás)
 */
export function redo() {
    if (state.redoStack.length > 0) {
        // Pega no futuro que tínhamos desfeito
        const nextStateStr = state.redoStack.pop();
        
        // Volta a colocá-lo no passado
        state.undoStack.push(nextStateStr);
        
        // Restaura a fotografia
        restoreState(JSON.parse(nextStateStr));
    }
}

/**
 * Função mágica que apaga o presente e reconstrói o mapa baseado numa "fotografia" do passado
 */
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