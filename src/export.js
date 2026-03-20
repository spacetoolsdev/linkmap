/**
 * src/export.js
 * Módulo responsável por exportar e importar mapas (JSON e PNG)
 */

import { state, saveMindMap } from './state.js';
import { updateNodePositions, getNodeDimensions } from './nodes.js';
import { drawLines } from './lines.js';
import { restoreState } from './history.js';
import { showNotification } from './ui.js';
import { populateProjectUI } from './project.js';

export function initExportFeatures() {
    const saveJsonBtn = document.getElementById('save-json-btn');
    const savePngBtn = document.getElementById('save-png-btn');
    const importJsonBtn = document.getElementById('import-json-btn');
    const importFileInput = document.getElementById('import-file-input');

    if (saveJsonBtn) saveJsonBtn.addEventListener('click', saveToJson);
    if (savePngBtn) savePngBtn.addEventListener('click', saveToPng);
    
    // O botão do menu apenas simula um clique no <input type="file"> escondido
    if (importJsonBtn && importFileInput) {
        importJsonBtn.addEventListener('click', () => importFileInput.click());
    }

    if (importFileInput) {
        importFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const importedData = event.target.result;
                    const parsedData = JSON.parse(importedData);
                    
                    // Restaura o mapa usando a nossa função oficial
                    restoreState(parsedData);
                    
                    // Atualiza os inputs do projeto com os novos nomes importados
                    populateProjectUI();
                    
                    showNotification('notification_import_success_title', 'Mapa importado com sucesso!');
                } catch (e) {
                    showNotification('notification_import_error_title', 'Erro ao carregar o ficheiro JSON.');
                    console.error("Erro ao importar JSON:", e);
                }
            };
            reader.readAsText(file);
            
            // Limpa o input para podermos importar o mesmo ficheiro duas vezes seguidas
            e.target.value = '';
        });
    }
}

// ==========================================
// 1. EXPORTAR JSON
// ==========================================
function saveToJson() {
    const dataToSave = saveMindMap();
    const jsonString = JSON.stringify(dataToSave, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    
    const projectName = state.projectData.name || 'mindmap';
    const projectDate = state.projectData.date || '';
    const filename = `${projectName.replace(/[^a-z0-9]/gi, '_')}${projectDate ? '_' + projectDate.replace(/[^a-z0-9]/gi, '_') : ''}.json`;
    
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showNotification('notification_export_success_title', `O seu mapa mental foi salvo como "${filename}"!`);
}

// ==========================================
// 2. EXPORTAR PNG (Cálculos de Geometria)
// ==========================================
function getBoundingBox() {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const container = document.getElementById('mindmap-container');

    // Analisa os nós
    state.nodes.forEach(node => {
        if (node.element.style.display === 'none') return;
        const dims = getNodeDimensions(node);
        minX = Math.min(minX, node.x);
        minY = Math.min(minY, node.y);
        maxX = Math.max(maxX, node.x + dims.width);
        maxY = Math.max(maxY, node.y + dims.height);
        
        // Analisa os pontos de controlo das linhas
        if (node.controlPoints && node.controlPoints.length > 0) {
            node.controlPoints.forEach(cp => {
                minX = Math.min(minX, cp.x);
                minY = Math.min(minY, cp.y);
                maxX = Math.max(maxX, cp.x);
                maxY = Math.max(maxY, cp.y);
            });
        }
    });

    if (minX === Infinity) {
        minX = 0; minY = 0;
        maxX = container.clientWidth;
        maxY = container.clientHeight;
    }
    return { minX, minY, maxX, maxY };
}

function saveToPng() {
    const container = document.getElementById('mindmap-container');
    const body = document.body;
    
    // Esconde a caixa de seleção azul se existir
    const selectionBox = document.querySelector('.selection-box');
    if (selectionBox) selectionBox.style.display = 'none';

    // Salva os estilos originais para os restaurar no final
    const originalContainerStyles = {
        width: container.style.width, height: container.style.height,
        position: container.style.position, left: container.style.left, top: container.style.top
    };
    const originalBodyStyles = {
        overflow: body.style.overflow, height: body.style.height, width: body.style.width
    };
    const originalViewOffsetX = state.viewOffsetX;
    const originalViewOffsetY = state.viewOffsetY;

    // Calcula a caixa delimitadora perfeita para não cortar os nós das pontas
    const boundingBox = getBoundingBox();
    const padding = 50;
    const contentWidth = (boundingBox.maxX - boundingBox.minX) + 2 * padding;
    const contentHeight = (boundingBox.maxY - boundingBox.minY) + 2 * padding;

    // Aplica o redimensionamento temporário
    body.style.width = `${contentWidth}px`;
    body.style.height = `${contentHeight}px`;
    body.style.overflow = 'visible';
    
    container.style.position = 'absolute';
    container.style.left = '0'; container.style.top = '0';
    container.style.width = `${contentWidth}px`;
    container.style.height = `${contentHeight}px`;

    state.viewOffsetX = -boundingBox.minX + padding;
    state.viewOffsetY = -boundingBox.minY + padding;

    updateNodePositions();
    drawLines();

    // Tira a fotografia 100ms depois para garantir que o navegador atualizou as posições
    // Tira a fotografia 100ms depois para garantir que o navegador atualizou as posições
    setTimeout(async () => {
        try {
            // Usa o window.html2canvas para garantir que encontra a biblioteca que adicionámos no HTML
            const canvas = await window.html2canvas(container, {
                scale: 2, // Retira a foto com o dobro da qualidade!
                logging: false,
                useCORS: true,
                backgroundColor: null,
                width: contentWidth,
                height: contentHeight
            });
            
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png');
            
            const projectName = state.projectData.name || 'mindmap';
            const projectDate = state.projectData.date || '';
            const filename = `${projectName.replace(/[^a-z0-9]/gi, '_')}${projectDate ? '_' + projectDate.replace(/[^a-z0-9]/gi, '_') : ''}.png`;
            
            link.download = filename;
            link.click();
            
            showNotification('Exportação Concluída', `O seu mapa mental foi salvo como "${filename}"!`);
            
        } catch (error) {
            console.error("Erro ao gerar PNG:", error);
            showNotification('Erro', 'Ocorreu um erro ao exportar a imagem. Verifique a consola.');
            
        } finally {
            // O BLOCO FINALLY GARANTE QUE A TELA NUNCA FICA TRAVADA!
            // Restaura o mapa ao normal invisivelmente!
            container.style.width = originalContainerStyles.width;
            container.style.height = originalContainerStyles.height;
            container.style.position = originalContainerStyles.position;
            container.style.left = originalContainerStyles.left;
            container.style.top = originalContainerStyles.top;

            body.style.width = originalBodyStyles.width;
            body.style.height = originalBodyStyles.height;
            body.style.overflow = originalBodyStyles.overflow;

            state.viewOffsetX = originalViewOffsetX;
            state.viewOffsetY = originalViewOffsetY;

            updateNodePositions();
            drawLines();
            if (selectionBox) selectionBox.style.display = 'block';
        }
    }, 100);
} // <-- Fim da função saveToPng