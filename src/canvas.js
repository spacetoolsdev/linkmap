/**
 * src/canvas.js
 * Gerencia o "chão" do mapa mental, seleções em grupo e arrastos.
 */
import { state, saveToHistory, saveMindMap } from './state.js';
import { updateNodePositions, getNodeDimensions } from './nodes.js';
import { drawLines, getClosestSegmentIndex } from './lines.js';

const container = document.getElementById('mindmap-container');
const svg = document.getElementById('lines-svg');

export let isDraggingNode = false;
export let isRelating = false;
export let isDraggingControlPoint = false;

let isPanning = false;
let isSelecting = false;
let activeElement = null;
let startDragX = 0;
let startDragY = 0;
let lastPanX = 0;
let lastPanY = 0;
let selectionBox = null;
let startSelectionX = 0;
let startSelectionY = 0;
let activeControlPointInfo = null;
let relationSourceNode = null;
let tempLine = null;

export function deselectAll() {
    state.selectedElements.forEach(el => {
        if (el.element) el.element.classList.remove('selected');
    });
    state.selectedElements = [];
}

export function initCanvas() {
    container.addEventListener('mousedown', handlePointerDown);
    container.addEventListener('mousemove', handlePointerMove);
    container.addEventListener('mouseup', handlePointerUp);
    container.addEventListener('mouseleave', handlePointerUp);
    container.addEventListener('dblclick', handleDoubleClick);
    container.addEventListener('touchstart', handlePointerDown, { passive: false });
    container.addEventListener('touchmove', handlePointerMove, { passive: false });
    container.addEventListener('touchend', handlePointerUp);

    const centerBtn = document.getElementById('center-map-btn');
    if (centerBtn) {
        centerBtn.addEventListener('click', centerOnFirstNode);
        
        centerBtn.addEventListener('touchstart', (e) => {
            e.preventDefault(); 
            e.stopPropagation();
            centerOnFirstNode();
        }, { passive: false });
    }
}

function handleDoubleClick(e) {
    const isStandardLine = e.target.closest('.line-clickable-area');
    if (isStandardLine) {
        const nodeId = parseInt(isStandardLine.getAttribute('data-node-id'));
        const node = state.nodes.find(n => n.id === nodeId);
        
        if (node) {
            const containerRect = container.getBoundingClientRect();
            const cpX = e.clientX - containerRect.left - state.viewOffsetX;
            const cpY = e.clientY - containerRect.top - state.viewOffsetY;
            
            if (!node.controlPoints) node.controlPoints = [];
            const insertIndex = getClosestSegmentIndex(node, cpX, cpY);
            node.controlPoints.splice(insertIndex, 0, { x: cpX, y: cpY });
            
            drawLines();
            saveMindMap();
            saveToHistory();
        }
    }
}

export function startRelatingMode(nodeData) {
    isRelating = true;
    relationSourceNode = nodeData;
    container.style.cursor = 'crosshair';
    tempLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    tempLine.classList.add('line-relationship-path');
    tempLine.style.pointerEvents = 'none';
    svg.appendChild(tempLine);
}

export function cancelRelatingMode() {
    isRelating = false;
    relationSourceNode = null;
    container.style.cursor = 'grab';
    if (tempLine) {
        tempLine.remove();
        tempLine = null;
    }
}

function getEventClientCoordinates(e) {
    if (e.touches && e.touches.length > 0) {
        return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    return { x: e.clientX, y: e.clientY };
}

function normalizeEvent(e) {
    if (e.type.startsWith('touch')) e.preventDefault();
}

/**
 * Inicia o arrasto de um Nó (Individual ou Grupo)
 */
export function startDrag(e, nodeData) {
    if (e.button !== 0 && !e.type.startsWith('touch')) return;
    if (isRelating) return; 

    e.stopPropagation();
    normalizeEvent(e);

    isDraggingNode = true;
    activeElement = nodeData;
    
    const isSelected = state.selectedElements.some(el => el.id === nodeData.id && el.type === 'node');
    
    // Se não estiver selecionado e não usou CTRL, limpa outros e seleciona este
    if (!e.ctrlKey && !isSelected) {
        deselectAll();
        nodeData.element.classList.add('selected');
        state.selectedElements.push({ id: nodeData.id, element: nodeData.element, type: 'node' });
    } 
    // Se usou CTRL e não estava selecionado, adiciona à seleção
    else if (e.ctrlKey && !isSelected) {
        nodeData.element.classList.add('selected');
        state.selectedElements.push({ id: nodeData.id, element: nodeData.element, type: 'node' });
    }
    
    const coords = getEventClientCoordinates(e);
    startDragX = coords.x;
    startDragY = coords.y;
    
    state.selectedElements.forEach(el => {
        if (el.type === 'node') {
            const node = state.nodes.find(n => n.id === el.id);
            if (node) {
                el.originX = node.x;
                el.originY = node.y;
            }
        } else if (el.type === 'control-point') {
            const node = state.nodes.find(n => n.id === el.nodeId);
            if (node && node.controlPoints[el.id]) {
                el.originX = node.controlPoints[el.id].x;
                el.originY = node.controlPoints[el.id].y;
            }
        }
    });
    
    activeElement.element.style.cursor = 'grabbing';
}

function handlePointerDown(e) {
    normalizeEvent(e);

    const cpTarget = e.target.closest('.line-control-point');
    if (cpTarget && e.button === 0) {
        e.stopPropagation();
        isDraggingControlPoint = true;
        
        const nodeId = parseInt(cpTarget.getAttribute('line-node-id'));
        const cpIndex = parseInt(cpTarget.getAttribute('cp-index'));
        const node = state.nodes.find(n => n.id === nodeId);
        
        activeControlPointInfo = { node, index: cpIndex };
        
        const isSelected = state.selectedElements.some(el => el.type === 'control-point' && el.id === cpIndex && el.nodeId === nodeId);
        if (!e.ctrlKey && !isSelected) deselectAll();
        
        if (!isSelected) {
            cpTarget.classList.add('selected');
            state.selectedElements.push({ id: cpIndex, element: cpTarget, type: 'control-point', nodeId: nodeId });
        }

        const coords = getEventClientCoordinates(e);
        startDragX = coords.x;
        startDragY = coords.y;

        state.selectedElements.forEach(el => {
            if (el.type === 'node') {
                const n = state.nodes.find(node => node.id === el.id);
                el.originX = n.x; el.originY = n.y;
            } else if (el.type === 'control-point') {
                const n = state.nodes.find(node => node.id === el.nodeId);
                el.originX = n.controlPoints[el.id].x; el.originY = n.controlPoints[el.id].y;
            }
        });
        
        return; 
    }

    if (isRelating) {
        const targetNodeEl = e.target.closest('.node');
        if (targetNodeEl) {
            const targetNode = state.nodes.find(n => n.element === targetNodeEl);
            if (targetNode && targetNode.id !== relationSourceNode.id) {
                state.relationships.push({ id: Date.now(), sourceId: relationSourceNode.id, targetId: targetNode.id });
                drawLines(); saveMindMap(); saveToHistory();
            }
        }
        cancelRelatingMode();
        return;
    }

    if (e.target.closest('.node') || e.target.closest('.context-menu-header') || e.target.closest('.context-menu') || e.button === 2) return;

    if (e.ctrlKey) {
        isSelecting = true;
        const containerRect = container.getBoundingClientRect();
        const coords = getEventClientCoordinates(e);
        startSelectionX = coords.x - containerRect.left;
        startSelectionY = coords.y - containerRect.top;
        selectionBox = document.createElement('div');
        selectionBox.classList.add('selection-box');
        selectionBox.style.left = `${startSelectionX}px`;
        selectionBox.style.top = `${startSelectionY}px`;
        container.appendChild(selectionBox);
    } else {
        isPanning = true;
        const coords = getEventClientCoordinates(e);
        lastPanX = coords.x; lastPanY = coords.y;
        container.style.cursor = 'grabbing';
    }
}

function handlePointerMove(e) {
    const coords = getEventClientCoordinates(e);
    const dx = coords.x - startDragX;
    const dy = coords.y - startDragY;

    if (isDraggingNode || isDraggingControlPoint) {
        normalizeEvent(e);
        
        state.selectedElements.forEach(el => {
            if (el.originX === undefined) return;
            if (el.type === 'node') {
                const node = state.nodes.find(n => n.id === el.id);
                if (node) {
                    node.x = el.originX + dx;
                    node.y = el.originY + dy;
                }
            } else if (el.type === 'control-point') {
                const node = state.nodes.find(n => n.id === el.nodeId);
                if (node && node.controlPoints[el.id]) {
                    node.controlPoints[el.id].x = el.originX + dx;
                    node.controlPoints[el.id].y = el.originY + dy;
                }
            }
        });
        updateNodePositions();
        drawLines(); 

    } else if (isPanning) {
        normalizeEvent(e);
        const panDx = coords.x - lastPanX;
        const panDy = coords.y - lastPanY;
        state.viewOffsetX += panDx;
        state.viewOffsetY += panDy;
        lastPanX = coords.x; lastPanY = coords.y;
        updateNodePositions();
        drawLines(); 
        
    } else if (isSelecting && selectionBox) {
        normalizeEvent(e);
        const containerRect = container.getBoundingClientRect();
        const currentX = coords.x - containerRect.left;
        const currentY = coords.y - containerRect.top;
        const x = Math.min(currentX, startSelectionX);
        const y = Math.min(currentY, startSelectionY);
        const width = Math.abs(currentX - startSelectionX);
        const height = Math.abs(currentY - startSelectionY);
        selectionBox.style.left = `${x}px`;
        selectionBox.style.top = `${y}px`;
        selectionBox.style.width = `${width}px`;
        selectionBox.style.height = `${height}px`;

    } else if (isRelating && relationSourceNode && tempLine) {
        normalizeEvent(e);
        const containerRect = container.getBoundingClientRect();
        const mouseX = coords.x - containerRect.left;
        const mouseY = coords.y - containerRect.top;
        const sourceDims = getNodeDimensions(relationSourceNode);
        const sX = relationSourceNode.x + (sourceDims.width / 2) + state.viewOffsetX;
        const sY = relationSourceNode.y + (sourceDims.height / 2) + state.viewOffsetY;
        tempLine.setAttribute('d', `M${sX},${sY} L${mouseX},${mouseY}`);
    }
}

function handlePointerUp(e) {
    if (isDraggingNode || isDraggingControlPoint) {
        isDraggingNode = false;
        isDraggingControlPoint = false;
        if (activeElement) activeElement.element.style.cursor = 'grab';
        activeElement = null;
        activeControlPointInfo = null;
        container.style.cursor = 'grab';
        
        state.selectedElements.forEach(el => { delete el.originX; delete el.originY; });
        
        saveMindMap();
        saveToHistory();
    }

    if (isPanning) {
        isPanning = false;
        container.style.cursor = 'grab';
    }

    if (isSelecting && selectionBox) {
        const selLeft = parseFloat(selectionBox.style.left);
        const selTop = parseFloat(selectionBox.style.top);
        const selWidth = parseFloat(selectionBox.style.width);
        const selHeight = parseFloat(selectionBox.style.height);
        
        const selMapX1 = selLeft - state.viewOffsetX;
        const selMapY1 = selTop - state.viewOffsetY;
        const selMapX2 = selLeft + selWidth - state.viewOffsetX;
        const selMapY2 = selTop + selHeight - state.viewOffsetY;

        deselectAll();

        // 1. Seleciona Nós
        state.nodes.forEach(node => {
            if (node.element.style.display === 'none') return;
            const rect = node.element.getBoundingClientRect();
            if (selMapX1 < node.x + rect.width && selMapX2 > node.x &&
                selMapY1 < node.y + rect.height && selMapY2 > node.y) {
                node.element.classList.add('selected');
                state.selectedElements.push({ id: node.id, element: node.element, type: 'node' });
            }
        });

        // 2. Seleciona Pontos de Controlo (Curvas)
        state.nodes.forEach(node => {
            if (node.controlPoints) {
                node.controlPoints.forEach((cp, index) => {
                    if (cp.x > selMapX1 && cp.x < selMapX2 && cp.y > selMapY1 && cp.y < selMapY2) {
                        const el = svg.querySelector(`.line-control-point[line-node-id="${node.id}"][cp-index="${index}"]`);
                        if (el) {
                            el.classList.add('selected');
                            state.selectedElements.push({ id: index, element: el, type: 'control-point', nodeId: node.id });
                        }
                    }
                });
            }
        });

        isSelecting = false;
        selectionBox.remove();
        selectionBox = null;
        saveToHistory();
    }
}

// CENTRALIZAR MAPA (VOLTAR À RAIZ)
export function centerOnFirstNode() {
    if (state.nodes.length === 0) return;

    const rootNode = state.nodes[0];
    const container = document.getElementById('mindmap-container');
    const centerX = container.clientWidth / 2;
    const centerY = container.clientHeight / 2;
    const rect = rootNode.element.getBoundingClientRect();
    
    state.viewOffsetX = centerX - rootNode.x - (rect.width / 2);
    state.viewOffsetY = centerY - rootNode.y - (rect.height / 2);
    
    updateNodePositions();
    drawLines();
}