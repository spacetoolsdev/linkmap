/**
 * Node lifecycle and DOM management: creation, positioning, content masking,
 * branch collapsing/expanding, and deletion with automatic child reparenting.
 */

import { state, saveToHistory, saveMindMap } from './state.js';
import { startDrag, deselectAll } from './canvas.js';
import { drawLines } from './lines.js';
import { enterEditMode } from './richText.js';
import { showCommentBubble, updateCommentIcon } from './comments.js';
import { translations } from './i18n/index.js';
import { refreshTooltipText } from './tooltip.js';

function getDefaultNodeColor() {
    return getComputedStyle(document.documentElement).getPropertyValue('--node-bg-color').trim();
}

const container = document.getElementById('mindmap-container');

export function createNode(x, y, parentId = null, text = null, color = null, id = Date.now(), controlPoints = [], type = 'node', lineColor = null, filhosOcultos = false, conteudoOculto = false, textAlign = 'center') {

    const finalNodeText = text || translations['node_new_default'];
    const finalNodeColor = color || getDefaultNodeColor();

    const newNode = document.createElement('div');
    newNode.classList.add('node');

    const commentIcon = document.createElement('span');
    commentIcon.classList.add('comment-icon');
    commentIcon.innerHTML = '<i class="fa-solid fa-comment"></i>';

    commentIcon.setAttribute('data-tooltip', translations['tooltip_comments']);
    commentIcon.setAttribute('data-tpl-tooltip', '{{tooltip_comments}}');
    newNode.appendChild(commentIcon);

    const collapseToggle = document.createElement('div');
    collapseToggle.classList.add('collapse-toggle');
    collapseToggle.innerHTML = filhosOcultos ? '+' : '−';
    collapseToggle.setAttribute('data-tooltip', filhosOcultos ? translations['tooltip_expand'] : translations['tooltip_collapse']);
    newNode.appendChild(collapseToggle);

    const nodeText = document.createElement('div');
    nodeText.contentEditable = false;
    nodeText.classList.add('node-text');
    nodeText.style.textAlign = textAlign;
    newNode.appendChild(nodeText);

    container.appendChild(newNode);

    const nodeData = {
        id, x, y, text: finalNodeText, parentId, color: finalNodeColor, controlPoints, type,
        element: newNode,
        comments: [],
        lineColor, filhosOcultos, conteudoOculto, textAlign
    };

    state.nodes.push(nodeData);

    newNode.style.left = `${x + state.viewOffsetX}px`;
    newNode.style.top = `${y + state.viewOffsetY}px`;

    // Only override the CSS variable when using a custom color so theme changes still apply to default nodes.
    if (finalNodeColor && finalNodeColor.toLowerCase() !== getDefaultNodeColor().toLowerCase()) {
        newNode.style.setProperty('--this-node-bg-color', finalNodeColor);
    } else {
        newNode.style.removeProperty('--this-node-bg-color');
    }

    const handleNodeDragStart = (e) => {
        if (e.target.closest('.comment-icon') || e.target.closest('.collapse-toggle')) {
            return;
        }

        const isEditing = nodeText.classList.contains('is-editing');
        const isInsideText = e.target.closest('.node-text');

        if (isEditing && isInsideText) {
            e.stopPropagation();
            return;
        }

        startDrag(e, nodeData);
    };

    newNode.addEventListener('mousedown', handleNodeDragStart);
    newNode.addEventListener('touchstart', handleNodeDragStart, { passive: false });

    const handleCommentAction = (e) => {
        e.stopPropagation();

        if (e.type === 'touchstart') e.preventDefault();

        const bubble = document.getElementById('comment-bubble');

        if (bubble && bubble.style.display === 'flex' && bubble.getAttribute('data-active-node') === String(nodeData.id)) {
            bubble.style.display = 'none';
            bubble.removeAttribute('data-active-node');
        } else {
            const nodeRect = newNode.getBoundingClientRect();
            showCommentBubble(nodeData, nodeRect.right + 10, nodeRect.top, false);
            if (bubble) bubble.setAttribute('data-active-node', nodeData.id);
        }
    };

    commentIcon.addEventListener('click', handleCommentAction);
    commentIcon.addEventListener('touchstart', handleCommentAction, { passive: false });

    const handleCollapseAction = (e) => {
        e.stopPropagation();
        if (e.type === 'touchstart') e.preventDefault();

        toggleChildrenVisibility(nodeData);
    };

    collapseToggle.addEventListener('click', handleCollapseAction);
    collapseToggle.addEventListener('touchstart', handleCollapseAction, { passive: false });

    nodeText.addEventListener('dblclick', () => {
        enterEditMode(nodeData);
    });

    renderNodeContent(nodeData);
    updateAllCollapseToggles();
    updateCommentIcon(nodeData);
    drawLines();
    saveMindMap();

    return nodeData;
}

export function updateNodePositions() {
    state.nodes.forEach(node => {
        node.element.style.left = `${node.x + state.viewOffsetX}px`;
        node.element.style.top = `${node.y + state.viewOffsetY}px`;
    });
}

export function getNodeDimensions(node) {
    if (node && node.element) {
        const rect = node.element.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
    }
    return { width: 0, height: 0 };
}

export function renderNodeContent(nodeData) {
    const nodeTextElement = nodeData.element.querySelector('.node-text');
    if (!nodeTextElement) return;

    if (nodeData.conteudoOculto) {
        nodeTextElement.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
        nodeTextElement.contentEditable = false;
        nodeData.element.classList.add('is-content-hidden');

        if (nodeData.lastVisibleWidth && nodeData.lastVisibleHeight) {
            nodeData.element.style.width = `${nodeData.lastVisibleWidth}px`;
            nodeData.element.style.height = `${nodeData.lastVisibleHeight}px`;
        }
    } else {
        nodeTextElement.innerHTML = nodeData.text;
        nodeData.element.classList.remove('is-content-hidden');
        nodeData.element.style.width = '';
        nodeData.element.style.height = '';
    }
}

// Caches the current dimensions before hiding content so the node keeps its visual footprint when collapsed.
export function toggleNodeContent(nodeData) {
    if (!nodeData.conteudoOculto) {
        const rect = nodeData.element.getBoundingClientRect();
        nodeData.lastVisibleWidth = rect.width;
        nodeData.lastVisibleHeight = rect.height;
    }
    nodeData.conteudoOculto = !nodeData.conteudoOculto;
    renderNodeContent(nodeData);
    saveMindMap();
    saveToHistory();
}

// Recursively toggles descendants, stopping at branches that are already explicitly collapsed by the user.
export function setChildrenVisibility(parentNodeId, hide) {
    const children = state.nodes.filter(n => n.parentId === parentNodeId);
    for (const child of children) {
        child.element.style.display = hide ? 'none' : 'flex';
        if (!child.filhosOcultos) {
            setChildrenVisibility(child.id, hide);
        }
    }
}

export function toggleChildrenVisibility(nodeData) {
    nodeData.filhosOcultos = !nodeData.filhosOcultos;
    setChildrenVisibility(nodeData.id, nodeData.filhosOcultos);
    updateAllCollapseToggles();
    drawLines();
    saveMindMap();
    saveToHistory();
}

export function updateAllCollapseToggles() {
    state.nodes.forEach(node => {
        const children = state.nodes.filter(n => n.parentId === node.id);
        const toggleIcon = node.element.querySelector('.collapse-toggle');
        if (toggleIcon) {
            if (children.length > 0) {
                toggleIcon.style.display = 'flex';
                toggleIcon.innerHTML = node.filhosOcultos ? '+' : '−';
                toggleIcon.setAttribute('data-tooltip', node.filhosOcultos ? translations['tooltip_expand'] : translations['tooltip_collapse']);
                refreshTooltipText();
            } else {
                toggleIcon.style.display = 'none';
            }
        }
    });
}

export function deleteElement(elementIdToDelete) {
    const elementToDelete = state.nodes.find(n => n.id === elementIdToDelete);

    if (elementToDelete) {
        if (elementToDelete.type === 'node') {
            const parentId = elementToDelete.parentId;
            const childrenToReparent = state.nodes.filter(n => n.parentId === elementIdToDelete);

            // Reparents children to the grandparent and turns the deleted node's center into a control point to preserve line routing.
            childrenToReparent.forEach(child => {
                child.parentId = parentId;
                const rect = elementToDelete.element.getBoundingClientRect();
                const centerX = elementToDelete.x + rect.width / 2;
                const centerY = elementToDelete.y + rect.height / 2;

                child.controlPoints = [
                    ...(elementToDelete.controlPoints || []),
                    { x: centerX, y: centerY },
                    ...(child.controlPoints || [])
                ];
            });

            state.relationships = state.relationships.filter(rel =>
                rel.sourceId !== elementIdToDelete && rel.targetId !== elementIdToDelete
            );
        }

        elementToDelete.element.remove();
        state.nodes = state.nodes.filter(n => n.id !== elementIdToDelete);
    }

    updateAllCollapseToggles();
}

let nodeToDeleteFromContext = null;

// Stores the target node ID when triggered from a context menu; leaves it null to delete the current selection instead.
export function requestDeleteNode(nodeId = null) {
    const modal = document.getElementById('delete-node-modal');
    if (modal) {
        nodeToDeleteFromContext = nodeId;
        modal.style.display = 'flex';
    }
}

export function initDeleteModal() {
    const confirmBtn = document.getElementById('confirm-delete-node-btn');
    const cancelBtn = document.getElementById('cancel-delete-node-btn');
    const modal = document.getElementById('delete-node-modal');

    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            if (nodeToDeleteFromContext) {
                deleteElement(nodeToDeleteFromContext);
            }
            else {
                const nodesToDelete = state.selectedElements.filter(el => el.type === 'node');
                nodesToDelete.forEach(node => deleteElement(node.id));
            }

            modal.style.display = 'none';
            nodeToDeleteFromContext = null;

            deselectAll();
            drawLines();
            saveMindMap();
            saveToHistory();
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            modal.style.display = 'none';
            nodeToDeleteFromContext = null;
        });
    }
}