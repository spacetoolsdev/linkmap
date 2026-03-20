/**
 * src/canvas.js
 */
import { state, saveToHistory, saveMindMap } from './state.js';
import { updateNodePositions, getNodeDimensions } from './nodes.js'; // <-- Adicionámos getNodeDimensions
import { drawLines, getClosestSegmentIndex } from './lines.js'; // <-- ATUALIZADO 

const container = document.getElementById('mindmap-container');
const svg = document.getElementById('lines-svg');

export let isDraggingNode = false;
export let isRelating = false; // <-- NOVO: Modo de criar relação ativa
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

// Variáveis para a Linha Temporária de Relação
let relationSourceNode = null;
let tempLine = null;

export function deselectAll() {
    state.selectedElements.forEach(el => {
        if (el.element) {
            el.element.classList.remove('selected');
        }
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
            
            // 👇 A MÁGICA ACONTECE AQUI 👇
            const insertIndex = getClosestSegmentIndex(node, cpX, cpY);
            node.controlPoints.splice(insertIndex, 0, { x: cpX, y: cpY });
            
            drawLines();
            saveMindMap();
            saveToHistory();
        }
    }
}

// ==========================================
// NOVA LÓGICA: Iniciar o Modo Relacionar
// ==========================================
export function startRelatingMode(nodeData) {
    isRelating = true;
    relationSourceNode = nodeData;
    container.style.cursor = 'crosshair'; // O cursor muda para uma mira!
    
    // Cria uma linha SVG invisível inicialmente
    tempLine = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    tempLine.classList.add('line-relationship-path'); // Usa o teu CSS pontilhado
    tempLine.style.pointerEvents = 'none'; // Ignora cliques na própria linha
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
    if (e.type.startsWith('touch')) {
        e.preventDefault();
    }
}

export function startDrag(e, nodeData) {
    if (e.button !== 0 && !e.type.startsWith('touch')) return;
    
    // Se estivermos a relacionar, NÃO arrasta o nó. Deixa o clique passar para o handlePointerDown!
    if (isRelating) return; 

    e.stopPropagation();
    normalizeEvent(e);

    isDraggingNode = true;
    activeElement = nodeData;
    
    const isSelected = state.selectedElements.some(el => el.id === nodeData.id && el.type === 'node');
    
    if (!e.ctrlKey && !isSelected) {
        deselectAll();
        nodeData.element.classList.add('selected');
        state.selectedElements.push({ id: nodeData.id, element: nodeData.element, type: 'node' });
    } else if (e.ctrlKey && !isSelected) {
        nodeData.element.classList.add('selected');
        state.selectedElements.push({ id: nodeData.id, element: nodeData.element, type: 'node' });
    }
    
    const coords = getEventClientCoordinates(e);
    startDragX = coords.x;
    startDragY = coords.y;
    
    activeElement.startX = activeElement.x;
    activeElement.startY = activeElement.y;
    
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
        container.style.cursor = 'grabbing';
        
        // NOVO: Seleciona o ponto na memória para o podermos apagar depois!
        if (!e.ctrlKey) deselectAll();
        cpTarget.classList.add('selected');
        state.selectedElements.push({ id: cpIndex, element: cpTarget, type: 'control-point', nodeId: nodeId });
        
        return; 
    }

    // ==========================================
    // NOVA LÓGICA: Terminar ou Concluir Relação
    // ==========================================
    if (isRelating) {
        const targetNodeEl = e.target.closest('.node');
        
        // Se clicou num nó e não é o nó que começou a relação
        if (targetNodeEl) {
            const targetNode = state.nodes.find(n => n.element === targetNodeEl);
            if (targetNode && targetNode.id !== relationSourceNode.id) {
                
                // Cria a relação na memória!
                state.relationships.push({
                    id: Date.now(),
                    sourceId: relationSourceNode.id,
                    targetId: targetNode.id
                });
                
                drawLines();
                saveMindMap();
                saveToHistory();
            }
        }
        
        // Quer tenha clicado num nó ou no vazio, cancelamos o modo relacionar
        cancelRelatingMode();
        return; // Pára por aqui! Não faz panning nem seleciona.
    }

    if (e.target.closest('.node') || e.target.closest('.context-menu-header') || e.target.closest('.context-menu') || e.button === 2) {
        return;
    }

    if (!e.ctrlKey) {
        deselectAll();
    }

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
        lastPanX = coords.x;
        lastPanY = coords.y;
        container.style.cursor = 'grabbing';
    }
}

function handlePointerMove(e) {
    if (isDraggingNode && activeElement) {
        normalizeEvent(e);
        const coords = getEventClientCoordinates(e);
        const dx = coords.x - startDragX;
        const dy = coords.y - startDragY;

        activeElement.x = activeElement.startX + dx;
        activeElement.y = activeElement.startY + dy;

        updateNodePositions();
        drawLines(); 

    } else if (isPanning) {
        normalizeEvent(e);
        const coords = getEventClientCoordinates(e);
        const dx = coords.x - lastPanX;
        const dy = coords.y - lastPanY;

        state.viewOffsetX += dx;
        state.viewOffsetY += dy;
        lastPanX = coords.x;
        lastPanY = coords.y;

        updateNodePositions();
        drawLines(); 
        
    } else if (isSelecting && selectionBox) {
        // ... (código de seleção contínua mantido)
        normalizeEvent(e);
        const containerRect = container.getBoundingClientRect();
        const coords = getEventClientCoordinates(e);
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

        } else if (isDraggingControlPoint && activeControlPointInfo) {
        // ==========================================
        // NOVA LÓGICA: Movimento do Ponto de Controlo
        // ==========================================
        normalizeEvent(e);
        const coords = getEventClientCoordinates(e);
        const containerRect = container.getBoundingClientRect();
        
        // Calcula a posição real no mapa (descontando o zoom/pan)
        const mapX = coords.x - containerRect.left - state.viewOffsetX;
        const mapY = coords.y - containerRect.top - state.viewOffsetY;
        
        // Atualiza a memória e redesenha
        activeControlPointInfo.node.controlPoints[activeControlPointInfo.index].x = mapX;
        activeControlPointInfo.node.controlPoints[activeControlPointInfo.index].y = mapY;
        
        drawLines();
        
    } else if (isRelating && relationSourceNode && tempLine) {
        // ==========================================
        // NOVA LÓGICA: Desenhar Linha Temporária
        // ==========================================
        normalizeEvent(e);
        const coords = getEventClientCoordinates(e);
        const containerRect = container.getBoundingClientRect();
        
        // Posição do rato na tela
        const mouseX = coords.x - containerRect.left;
        const mouseY = coords.y - containerRect.top;
        
        // Posição central do nó de origem
        const sourceDims = getNodeDimensions(relationSourceNode);
        const sX = relationSourceNode.x + (sourceDims.width / 2) + state.viewOffsetX;
        const sY = relationSourceNode.y + (sourceDims.height / 2) + state.viewOffsetY;
        
        // Atualiza a linha do nó de origem até ao rato
        tempLine.setAttribute('d', `M${sX},${sY} L${mouseX},${mouseY}`);
    }
}

function handlePointerUp(e) {
    if (isDraggingNode) {
        isDraggingNode = false;
        if (activeElement) {
            activeElement.element.style.cursor = 'grab';
            activeElement = null;
            saveMindMap();
            saveToHistory();
        }
    }

    if (isDraggingControlPoint) {
        isDraggingControlPoint = false;
        activeControlPointInfo = null;
        container.style.cursor = 'grab';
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

        state.nodes.forEach(node => {
            if (node.element.style.display === 'none') return;
            const rect = node.element.getBoundingClientRect();
            if (selMapX1 < node.x + rect.width && selMapX2 > node.x &&
                selMapY1 < node.y + rect.height && selMapY2 > node.y) {
                node.element.classList.add('selected');
                state.selectedElements.push({ id: node.id, element: node.element, type: 'node' });
            }
        });

        isSelecting = false;
        selectionBox.remove();
        selectionBox = null;
        saveToHistory();
    }
}