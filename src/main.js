/**
 * src/main.js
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
    // Inicializa o sistema de idiomas (já deteta o idioma do utilizador automaticamente!)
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

    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0'; 
            
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 400); 
        }
    }, 500); 
}

window.addEventListener('DOMContentLoaded', startApp);