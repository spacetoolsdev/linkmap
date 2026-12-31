/**
 * Undo/redo history navigation and full canvas state restoration from JSON snapshots.
 */

import { state, setIsRestoring, saveMindMap } from './state.js';
import { createNode } from './nodes.js';
import { drawLines } from './lines.js';
import { deselectAll } from './canvas.js';

export function undo() {
    // Requires more than 1 entry so the initial baseline snapshot always remains on the stack.
    if (state.undoStack.length > 1) {
        const currentState = state.undoStack.pop();
        state.redoStack.push(currentState);
        const previousStateStr = state.undoStack[state.undoStack.length - 1];
        restoreState(JSON.parse(previousStateStr));
    }
}

export function redo() {
    if (state.redoStack.length > 0) {
        const nextStateStr = state.redoStack.pop();
        state.undoStack.push(nextStateStr);
        restoreState(JSON.parse(nextStateStr));
    }
}

// Rebuilds the DOM and state from a snapshot while suppressing history recording to avoid circular entries.
export function restoreState(parsedData) {
    setIsRestoring(true);

    deselectAll();

    state.nodes.forEach(n => {
        if (n.element) n.element.remove();
    });

    state.nodes = [];
    state.relationships = parsedData.relationships || [];
    state.projectData = parsedData.projectData || {};

    parsedData.nodes.forEach(n => {
        createNode(n.x, n.y, n.parentId, n.text, n.color, n.id, n.controlPoints, n.type, n.lineColor, n.filhosOcultos, n.conteudoOculto, n.textAlign);
    });

    drawLines();
    saveMindMap();

    setIsRestoring(false);
}