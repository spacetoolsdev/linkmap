// src/state.js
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

export let isRestoring = false;

export function setIsRestoring(value) {
    isRestoring = value;
}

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

export function saveMindMap() {
    // 1. Criamos uma cópia LIMPA dos nós, contendo apenas texto e números.
    // Ignoramos o "element: newNode" para que o LocalStorage não dê erro.
    const cleanNodes = state.nodes.map(n => ({
        id: n.id,
        x: n.x,
        y: n.y,
        text: n.text, // Aqui vai estar o nosso HTML com a checkbox guardada!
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

    // 2. Preparamos o pacote final
    const dataToSave = {
        nodes: cleanNodes,
        relationships: state.relationships,
        projectData: state.projectData
    };
    
    // 3. Guardamos em formato texto no navegador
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