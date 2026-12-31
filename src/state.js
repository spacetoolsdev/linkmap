/**
 * Central application state, undo/redo history management, and localStorage persistence.
 */
export const state = {
    nodes: [],
    relationships: [],
    projectData: {
        name: '',
        author: '',
        date: '',
        description: ''
    },

    selectedElements: [],
    activeNodeForEditing: null,
    viewOffsetX: 0,
    viewOffsetY: 0,
    undoStack: [],
    redoStack: [],
    historyLimit: 50
};

// Prevents recording new history snapshots while an undo/redo restoration is in progress.
export let isRestoring = false;

export function setIsRestoring(value) {
    isRestoring = value;
}

// Stores a deduplicated JSON snapshot of the current map and clears the redo branch on new changes.
export function saveToHistory() {
    if (isRestoring) return;

    const currentState = JSON.stringify({
        nodes: state.nodes.map(n => ({
            id: n.id,
            x: n.x,
            y: n.y,
            text: n.text,
            parentId: n.parentId,
            color: n.color,
            controlPoints: n.controlPoints,
            type: n.type,
            comments: n.comments || [],
            lineColor: n.lineColor,
            filhosOcultos: n.filhosOcultos || false,
            conteudoOculto: n.conteudoOculto || false,
            textAlign: n.textAlign || 'center'
        })),
        relationships: state.relationships,
        projectData: state.projectData
    });

    if (state.undoStack.length > 0 && state.undoStack[state.undoStack.length - 1] === currentState) {
        return;
    }

    state.undoStack.push(currentState);

    if (state.undoStack.length > state.historyLimit) {
        state.undoStack.shift();
    }

    state.redoStack = [];
}

// Serializes clean node data (stripping runtime-only properties/DOM refs) and persists it to localStorage.
export function saveMindMap() {
    const cleanNodes = state.nodes.map(n => ({
        id: n.id,
        x: n.x,
        y: n.y,
        text: n.text,
        parentId: n.parentId,
        color: n.color,
        controlPoints: n.controlPoints,
        type: n.type,
        comments: n.comments || [],
        lineColor: n.lineColor,
        filhosOcultos: n.filhosOcultos || false,
        conteudoOculto: n.conteudoOculto || false,
        textAlign: n.textAlign || 'center'
    }));

    const dataToSave = {
        nodes: cleanNodes,
        relationships: state.relationships,
        projectData: state.projectData
    };

    localStorage.setItem('mindmapData', JSON.stringify(dataToSave));
    return dataToSave;
}

export function resetState() {
    state.nodes = [];
    state.relationships = [];
    state.projectData = {
        name: '',
        author: '',
        date: '',
        description: ''
    };
    state.selectedElements = [];
    state.undoStack = [];
    state.redoStack = [];
    state.viewOffsetX = 0;
    state.viewOffsetY = 0;
}