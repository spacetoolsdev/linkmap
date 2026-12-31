/**
 * Global keyboard shortcuts: select all (Ctrl/Cmd+A), delete selected items,
 * undo/redo (Ctrl/Cmd+Z, Y, Shift+Z), quick child creation (Tab), and Escape to cancel.
 */

import { state, saveToHistory, saveMindMap } from './state.js';
import { deleteElement, createNode, requestDeleteNode } from './nodes.js';
import { deselectAll, isRelating, cancelRelatingMode } from './canvas.js';
import { drawLines } from './lines.js';
import { undo, redo } from './history.js';
import { translations } from './i18n/index.js';

export function initKeyboard() {

    document.addEventListener('keydown', (e) => {

        const isTyping = e.target.tagName === 'INPUT' ||
            e.target.tagName === 'TEXTAREA' ||
            e.target.isContentEditable;

        if (isTyping) return;

        if (e.key.toLowerCase() === 'a' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            deselectAll();

            state.nodes.forEach(node => {
                if (node.element.style.display !== 'none') {
                    node.element.classList.add('selected');
                    state.selectedElements.push({ id: node.id, element: node.element, type: 'node' });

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

            document.querySelectorAll('.line-relationship-clickable-area').forEach(relEl => {
                const relId = parseInt(relEl.getAttribute('data-rel-id'));
                relEl.classList.add('selected');
                state.selectedElements.push({ id: relId, element: relEl, type: 'relationship' });
            });

        }

        if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedElements.length > 0) {
            e.preventDefault();

            const nodesToDelete = state.selectedElements.filter(el => el.type === 'node');
            const cpsToDelete = state.selectedElements.filter(el => el.type === 'control-point');
            const relsToDelete = state.selectedElements.filter(el => el.type === 'relationship');

            let changed = false;

            // Sort descending by index so splicing earlier items doesn't shift the remaining indices.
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

            // Only prompt for confirmation when deleting nodes; control points and relationships are removed immediately.
            if (nodesToDelete.length > 0) {
                requestDeleteNode(null);
            } else if (changed) {
                deselectAll();
                drawLines();
                saveMindMap();
                saveToHistory();
            }
        }

        if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
            e.preventDefault();
            undo();
        } else if ((e.key === 'y' && (e.ctrlKey || e.metaKey)) || (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey)) {
            e.preventDefault();
            redo();
        }

        if (e.key === 'Tab' && state.selectedElements.length === 1) {
            e.preventDefault();
            const parentNodeInfo = state.selectedElements[0];
            if (parentNodeInfo.type === 'node') {
                const parentNode = state.nodes.find(n => n.id === parentNodeInfo.id);
                const novoFilho = createNode(parentNode.x + 200, parentNode.y + 50, parentNode.id, translations['node_new_child']);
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