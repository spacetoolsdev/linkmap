/**
 * Application entry point.
 * Loads translations first, bootstraps all feature modules, restores saved state
 * from localStorage, and hides the loading screen once the initial layout settles.
 */

import './css/global.css';
import './css/app.css';
import { initI18n } from './i18n/index.js';
import { initUI } from './ui.js';
import { initCanvas } from './canvas.js';
import { createNode, initDeleteModal } from './nodes.js';
import { drawLines } from './lines.js';
import { state } from './state.js';
import { initContextMenus } from './contextMenu.js';
import { initKeyboard } from './keyboard.js';
import { initProjectFeatures, populateProjectUI } from './project.js';
import { initExportFeatures } from './export.js';
import { initRichText } from './richText.js';
import { initComments, updateCommentIcon } from './comments.js';
import { initSearch } from './search.js';
import { initTooltips } from './tooltip.js';
import { initHelp } from './help.js';

function loadMindMap() {
    const savedData = localStorage.getItem('mindmapData');

    if (savedData) {
        const parsedData = JSON.parse(savedData);

        parsedData.nodes.forEach(n => {
            const newNode = createNode(n.x, n.y, n.parentId, n.text, n.color, n.id, n.controlPoints, n.type, n.lineColor, n.filhosOcultos, n.conteudoOculto, n.textAlign);

            if (n.comments && n.comments.length > 0) {
                newNode.comments = n.comments;
                updateCommentIcon(newNode);
            }
        });

        state.relationships = parsedData.relationships || [];
        state.projectData = parsedData.projectData || {};
    }
}

async function startApp() {
    // Must resolve before initializing UI modules so translated strings are available immediately.
    await initI18n();

    initUI();
    initCanvas();
    initKeyboard();
    initContextMenus();
    initRichText();
    initComments();
    initSearch();
    initTooltips();
    initHelp();
    initProjectFeatures();
    initExportFeatures();
    initDeleteModal();
    loadMindMap();
    populateProjectUI();

    setTimeout(() => {
        drawLines();
    }, 50);

    // Short delay ensures node DOM elements have finished laying out before calculating SVG line coordinates.
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';

            // Waits for initial render and lines to settle before fading out the loading overlay (400ms matches the CSS transition).
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 400);
        }
    }, 500);
}

window.addEventListener('DOMContentLoaded', startApp);