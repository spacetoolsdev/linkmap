/**
 * src/main.js
 */
import './style.css'; 
import { initI18n, changeLanguage } from './i18n/index.js';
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
import { initComments } from './comments.js';

function loadMindMap() {
    const savedData = localStorage.getItem('mindmapData');
    
    if (savedData) {
        console.log("A carregar mapa guardado...");
        const parsedData = JSON.parse(savedData);
        
        // Recria cada nó usando a nossa função oficial
        parsedData.nodes.forEach(n => {
            // Traz também os comentários guardados na memória!
            const newNode = createNode(n.x, n.y, n.parentId, n.text, n.color, n.id, n.controlPoints, n.type, n.lineColor, n.filhosOcultos, n.conteudoOculto, n.textAlign);
            if (n.comments) newNode.comments = n.comments;
        });
        
        // Restaura as linhas pontilhadas extras e dados do projeto
        state.relationships = parsedData.relationships || [];
        state.projectData = parsedData.projectData || {};
        
    } else {
        console.log("Novo projeto limpo iniciado.");
        // O ecrã fica totalmente vazio aguardando o clique direito do utilizador!
    }
}

async function startApp() {
    console.log("A iniciar Link Map Pro...");

    const savedLang = localStorage.getItem('mindmapLang') || 'en';
    await initI18n(savedLang);

    // Inicialização de todos os Módulos (Garante que só rodam uma vez!)
    initUI();
    initCanvas();
    initKeyboard();
    initContextMenus();
    initRichText();
    initComments();
    
    // 1. Inicia os ouvintes (Listeners) do menu de projeto
    initProjectFeatures();
    initExportFeatures();
    initDeleteModal();
    
    // 2. Carrega os dados da memória
    loadMindMap();
    
    // 3. Preenche visualmente os campos do menu superior com os dados carregados!
    populateProjectUI();

    setTimeout(() => {
        drawLines();
    }, 50);

    // 4. Controla o tempo de vida do Spinner
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0'; 
            
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 400); 
        }
    }, 1500); 

    document.getElementById('lang-pt-btn')?.addEventListener('click', () => changeLanguage('pt'));
    document.getElementById('lang-en-btn')?.addEventListener('click', () => changeLanguage('en'));
}

window.addEventListener('DOMContentLoaded', startApp);