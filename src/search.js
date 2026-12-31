/**
 * Handles node search filtering, match highlighting, and panning the canvas to center a selected result.
 */
import { state } from './state.js';
import { deselectAll } from './canvas.js';
import { updateNodePositions } from './nodes.js';
import { drawLines } from './lines.js';
import { translations } from './i18n/index.js';

const searchInput = document.getElementById('search-input');
const searchResultsList = document.getElementById('search-results');
const container = document.getElementById('mindmap-container');

export function initSearch() {
    if (!searchInput || !searchResultsList) return;

    searchInput.addEventListener('input', searchNodes);
}

// Strips HTML from node content to search plain text, ignoring untouched default nodes, and highlights matches.
function searchNodes() {
    const query = searchInput.value.toLowerCase().trim();
    searchResultsList.innerHTML = '';

    if (query.length === 0) return;

    const results = state.nodes.filter(node => {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = node.text;
        const plainText = tempDiv.textContent.toLowerCase();
        const defaultNodeText = translations['node_new_default'].toLowerCase();
        return plainText.includes(query) && plainText !== defaultNodeText;
    });

    if (results.length > 0) {
        results.forEach(node => {
            const li = document.createElement('li');

            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = node.text;
            let plainText = tempDiv.textContent;

            const regex = new RegExp(`(${query})`, 'gi');
            let highlightedText = plainText.replace(regex, '<b>$1</b>');

            if (highlightedText.length > 50) {
                highlightedText = highlightedText.substring(0, 50) + '...';
            }

            li.innerHTML = highlightedText;
            li.setAttribute('data-node-id', node.id);

            li.addEventListener('click', () => {
                centerAndSelectNode(node.id);
                document.querySelectorAll('.dropdown-content').forEach(content => {
                    content.style.display = 'none';
                });
                searchInput.value = '';
                searchResultsList.innerHTML = '';
            });

            searchResultsList.appendChild(li);
        });
    } else {
        const li = document.createElement('li');
        li.textContent = translations['search_no_results'];
        searchResultsList.appendChild(li);
    }
}

// Shifts the global canvas view offset by the delta between the node's center and the container's center, then selects it.
function centerAndSelectNode(nodeId) {
    const nodeToCenter = state.nodes.find(n => n.id === nodeId);
    if (!nodeToCenter) return;

    deselectAll();

    const containerRect = container.getBoundingClientRect();
    const nodeRect = nodeToCenter.element.getBoundingClientRect();
    const currentCenterX = nodeRect.left + (nodeRect.width / 2);
    const currentCenterY = nodeRect.top + (nodeRect.height / 2);
    const screenCenterX = containerRect.left + (containerRect.width / 2);
    const screenCenterY = containerRect.top + (containerRect.height / 2);

    state.viewOffsetX += screenCenterX - currentCenterX;
    state.viewOffsetY += screenCenterY - currentCenterY;

    updateNodePositions();
    drawLines();

    nodeToCenter.element.classList.add('selected');
    state.selectedElements.push({
        id: nodeToCenter.id,
        element: nodeToCenter.element,
        type: 'node'
    });
}