/**
 * src/contextMenu.js
 * Módulo para gerir os Menus de Contexto (Botão direito do rato)
 */
import { state, saveToHistory, saveMindMap } from './state.js';
import { createNode, deleteElement, toggleChildrenVisibility, toggleNodeContent, requestDeleteNode } from './nodes.js';
import { deselectAll, startRelatingMode } from './canvas.js';
import { drawLines, getClosestSegmentIndex } from './lines.js';
import { enterEditMode } from './richText.js';
import { showCommentBubble } from './comments.js';
import { translations } from './i18n/index.js';

function getDefaultNodeColor() {
    return getComputedStyle(document.documentElement)
            .getPropertyValue('--node-bg-color')
            .trim();
}

const containerMenu = document.getElementById('container-context-menu');
const nodeMenu = document.getElementById('context-menu');
const contextMenuRelationship = document.getElementById('context-menu-relationship');
const contextMenuLine = document.getElementById('context-menu-line');
const contextMenuControlPoint = document.getElementById('context-menu-control-point');
const editNodeBtn = document.getElementById('edit-node-btn');

const addNewNodeBtn = document.getElementById('add-new-node-btn');
const colorPicker = document.getElementById('color-picker');
const toggleChildrenBtn = document.getElementById('toggle-children-btn');
const toggleContentBtn = document.getElementById('toggle-content-btn');
const relateNodeBtn = document.getElementById('relate-node-btn');
const deleteNodeBtn = document.getElementById('delete-node-btn');
const deleteRelationshipBtn = document.getElementById('delete-relationship-btn');
const lineColorPicker = document.getElementById('line-color-picker');
const addControlPointBtn = document.getElementById('add-control-point-btn');
const deleteControlPointBtn = document.getElementById('delete-control-point-btn');
const createNodeFromCPBtn = document.getElementById('create-node-from-cp-btn');
const addCommentBtn = document.getElementById('add-comment-btn');

let lastRightClickPos = { x: 0, y: 0 };
let selectedElementForContext = null;
let selectedRelationshipId = null;
let selectedNodeForLineContext = null;
let selectedControlPointInfo = null;

export function initContextMenus() {

    // ==========================================
    // 1. FECHAR MENUS E DESMARCAR AO TOCAR FORA
    // ==========================================
    const handleOutsideClick = (e) => {
        // Verifica se o toque foi DENTRO de algum menu de contexto
        const isMenu = e.target.closest('.context-menu') || 
                       e.target.closest('#container-context-menu') || 
                       e.target.closest('#context-menu') || 
                       e.target.closest('#context-menu-relationship') || 
                       e.target.closest('#context-menu-line') || 
                       e.target.closest('#context-menu-control-point');
        
        if (!isMenu) {
            hideAllMenus(); // Fecha os menus imediatamente

            if (e.type === 'mousedown' && e.button === 0) {
                const isNode = e.target.closest('.node');
                const isLine = e.target.closest('.line-clickable-area') || 
                               e.target.closest('.line-relationship-clickable-area') || 
                               e.target.closest('.line-control-point');
                
                const isModal = e.target.closest('.modal-overlay');
                
                // Só desmarca se não tocou num nó, numa linha, nem num modal
                if (!isNode && !isLine && !isModal) {
                    deselectAll();
                }
            }
        }
    };

    // Escutamos o mousedown (para o rato) e o touchstart (para o dedo no ecrã)
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick, { passive: true });

    // ==========================================
    // 2. ESCUDO DOS BOTÕES (EVITAR BLOQUEIO DO CANVAS)
    // ==========================================
    const menus = [containerMenu, nodeMenu, contextMenuRelationship, contextMenuLine, contextMenuControlPoint];
    menus.forEach(menu => {
        if (menu) {
            // Impede que o toque nos botões "vaze" para o fundo e arraste o mapa
            menu.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
            menu.addEventListener('mousedown', (e) => e.stopPropagation());
        }
    });

    // ==========================================
    // 3. SUPORTE A TOQUE LONGO (MOBILE)
    // ==========================================
    let touchTimer;
    let touchStartX, touchStartY;
    let isTouchDragging = false; 
    const TOUCH_DURATION = 500; 

    document.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) return; 
        isTouchDragging = false; 
        
        if (e.target.closest('.node-text.is-editing')) {
            return; // Sai da função, permitindo a seleção nativa de texto do telemóvel
        }
        
        const touch = e.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;

        touchTimer = setTimeout(() => {
            touchTimer = null;
            
            const simulatedEvent = new MouseEvent('contextmenu', {
                bubbles: true,
                cancelable: true,
                clientX: touch.clientX,
                clientY: touch.clientY,
                button: 2
            });
            
            e.target.dispatchEvent(simulatedEvent);
            if (navigator.vibrate) navigator.vibrate(50);
        }, TOUCH_DURATION);
    }, { capture: true }); 

    document.addEventListener('touchmove', (e) => {
        if (!touchTimer) return;
        const touch = e.touches[0];
        const moveX = Math.abs(touch.clientX - touchStartX);
        const moveY = Math.abs(touch.clientY - touchStartY);
        
        if (moveX > 10 || moveY > 10) {
            isTouchDragging = true; // Marca que o utilizador arrastou o ecrã
            clearTimeout(touchTimer);
            touchTimer = null;
        }
    }, { capture: true });

    document.addEventListener('touchend', (e) => {
        if (touchTimer) {
            // Dedo levantou antes dos 500ms (Toque Rápido)
            clearTimeout(touchTimer);
            touchTimer = null;

            // Se foi só um toque rápido no vazio (sem arrastar), desmarcamos o nó
            if (!isTouchDragging) {
                const isMenu = e.target.closest('.context-menu') || e.target.closest('#container-context-menu');
                const isNode = e.target.closest('.node');
                const isLine = e.target.closest('.line-clickable-area') || e.target.closest('.line-control-point');
                
                if (!isMenu && !isNode && !isLine) {
                    deselectAll();
                }
            }
        }
    }, { capture: true });

    document.addEventListener('touchcancel', () => {
        if (touchTimer) {
            clearTimeout(touchTimer);
            touchTimer = null;
        }
    });
    // ==========================================
    // FIM DO SUPORTE MOBILE
    // ==========================================

    // ==========================================
    // 4. EVENTO ORIGINAL DO MENU DE CONTEXTO
    // ==========================================
    // ==========================================
    // 4. EVENTO ORIGINAL DO MENU DE CONTEXTO
    // ==========================================
    document.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.node-text.is-editing') || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }

        e.preventDefault(); 
        
        if (e.target.closest('.context-menu')) return;

        const isNode = e.target.closest('.node');
        const isRelLine = e.target.closest('.line-relationship-clickable-area');
        const isStandardLine = e.target.closest('.line-clickable-area');
        const isControlPoint = e.target.closest('.line-control-point');
        
        if (isControlPoint) {
            showControlPointMenu(e, isControlPoint);
        } else if (isStandardLine) {
            showLineMenu(e, isStandardLine);
        } else if (isRelLine) {
            showRelationshipMenu(e, isRelLine);
        } else if (isNode) {
            showNodeMenu(e, isNode);
        } else {
            showContainerMenu(e);
        }
    });

    makeDraggable(containerMenu);
    makeDraggable(nodeMenu);
    makeDraggable(contextMenuRelationship);
    makeDraggable(contextMenuLine);
    makeDraggable(contextMenuControlPoint);

    // ==========================================
    // 5. AÇÕES DOS BOTÕES DOS MENUS
    // ==========================================
    if (addCommentBtn) {
        addCommentBtn.addEventListener('click', () => {
            if (selectedElementForContext) {
                const nodeRect = selectedElementForContext.element.getBoundingClientRect();
                showCommentBubble(selectedElementForContext, nodeRect.right + 10, nodeRect.top, true);
            }
            hideAllMenus();
        });
    }

    if (addNewNodeBtn) {
        addNewNodeBtn.addEventListener('click', () => {
            const containerRect = document.getElementById('mindmap-container').getBoundingClientRect();
            const clickX = lastRightClickPos.x - containerRect.left - state.viewOffsetX;
            const clickY = lastRightClickPos.y - containerRect.top - state.viewOffsetY;
            
            // Pega o ID do nó pai se houver apenas UM nó selecionado (Funciona agora no mobile!)
            const parentId = state.selectedElements.length === 1 && state.selectedElements[0].type === 'node' 
                ? state.selectedElements[0].id 
                : null;
                
            createNode(clickX, clickY, parentId, translations['node_new_default'], getDefaultNodeColor());
            hideAllMenus();
        });
    }

    if (editNodeBtn) {
        editNodeBtn.addEventListener('click', () => {
            if (selectedElementForContext) {
                enterEditMode(selectedElementForContext);
            }
            hideAllMenus();
        });
    }

    if (colorPicker) {
        colorPicker.addEventListener('input', () => {
            if (selectedElementForContext) {
                const newColor = colorPicker.value;
                selectedElementForContext.color = newColor;
                
                if (newColor && newColor.toLowerCase() !== getDefaultNodeColor().toLowerCase()) {
                    selectedElementForContext.element.style.setProperty('--this-node-bg-color', newColor);
                } else {
                    selectedElementForContext.element.style.removeProperty('--this-node-bg-color');
                }
                saveMindMap();
                saveToHistory();
            }
        });
    }

    if (deleteNodeBtn) {
        deleteNodeBtn.addEventListener('click', () => {
            if (selectedElementForContext) {
                requestDeleteNode(selectedElementForContext.id);
            }
            hideAllMenus();
        });
    }

    if (toggleChildrenBtn) {
        toggleChildrenBtn.addEventListener('click', () => {
            if (selectedElementForContext) {
                toggleChildrenVisibility(selectedElementForContext);
            }
            hideAllMenus();
        });
    }

    if (toggleContentBtn) {
        toggleContentBtn.addEventListener('click', () => {
            if (selectedElementForContext) {
                toggleNodeContent(selectedElementForContext);
            }
            hideAllMenus();
        });
    }

    if (relateNodeBtn) {
        relateNodeBtn.addEventListener('click', () => {
            if (selectedElementForContext) {
                startRelatingMode(selectedElementForContext);
            }
            hideAllMenus();
        });
    }

    if (deleteRelationshipBtn) {
        deleteRelationshipBtn.addEventListener('click', () => {
            if (selectedRelationshipId !== null) {
                state.relationships = state.relationships.filter(rel => rel.id !== selectedRelationshipId);
                selectedRelationshipId = null;
                drawLines();
                saveMindMap();
                saveToHistory();
            }
            hideAllMenus();
        });
    }

    if (lineColorPicker) {
        lineColorPicker.addEventListener('input', () => {
            if (selectedNodeForLineContext) {
                selectedNodeForLineContext.lineColor = lineColorPicker.value;
                drawLines();
                saveMindMap();
                saveToHistory();
            }
        });
    }

    if (addControlPointBtn) {
        addControlPointBtn.addEventListener('click', () => {
            if (selectedNodeForLineContext) {
                const containerRect = document.getElementById('mindmap-container').getBoundingClientRect();
                const cpX = lastRightClickPos.x - containerRect.left - state.viewOffsetX;
                const cpY = lastRightClickPos.y - containerRect.top - state.viewOffsetY;
                
                if (!selectedNodeForLineContext.controlPoints) {
                    selectedNodeForLineContext.controlPoints = [];
                }
                
                const insertIndex = getClosestSegmentIndex(selectedNodeForLineContext, cpX, cpY);
                selectedNodeForLineContext.controlPoints.splice(insertIndex, 0, { x: cpX, y: cpY });
                
                drawLines();
                saveMindMap();
                saveToHistory();
            }
            hideAllMenus();
        });
    }

    if (deleteControlPointBtn) {
        deleteControlPointBtn.addEventListener('click', () => {
            if (selectedControlPointInfo && selectedControlPointInfo.node) {
                selectedControlPointInfo.node.controlPoints.splice(selectedControlPointInfo.index, 1);
                drawLines();
                saveMindMap();
                saveToHistory();
            }
            hideAllMenus();
        });
    }

    if (createNodeFromCPBtn) {
        createNodeFromCPBtn.addEventListener('click', () => {
            if (selectedControlPointInfo && selectedControlPointInfo.node) {
                const node = selectedControlPointInfo.node;
                const cpIndex = selectedControlPointInfo.index;
                const cp = node.controlPoints[cpIndex];
                
                const pontosAntes = node.controlPoints.slice(0, cpIndex);
                const pontosDepois = node.controlPoints.slice(cpIndex + 1);
                
                const newNode = createNode(cp.x, cp.y, node.parentId, translations['node_new_default'], getDefaultNodeColor());
                
                node.parentId = newNode.id;
                
                newNode.controlPoints = pontosAntes;
                node.controlPoints = pontosDepois;
                
                drawLines();
                saveMindMap();
                saveToHistory();
            }
            hideAllMenus();
        });
    }
}

// ==========================================
// FUNÇÕES AUXILIARES DE VISUALIZAÇÃO
// ==========================================
export function hideAllMenus() {
    if (containerMenu) containerMenu.style.display = 'none';
    if (nodeMenu) nodeMenu.style.display = 'none';
    if (contextMenuRelationship) contextMenuRelationship.style.display = 'none';
    if (contextMenuLine) contextMenuLine.style.display = 'none';
    if (contextMenuControlPoint) contextMenuControlPoint.style.display = 'none';
}

function showContainerMenu(e) {
    hideAllMenus();
    lastRightClickPos = { x: e.clientX, y: e.clientY };
    
    if (containerMenu) {
        containerMenu.style.position = 'fixed';
        containerMenu.style.zIndex = '99999'; 
        containerMenu.style.display = 'flex';
        containerMenu.style.left = `${e.clientX}px`;
        containerMenu.style.top = `${e.clientY}px`;
    }
}

function showNodeMenu(e, nodeElement) {
    hideAllMenus();
    deselectAll();
    
    selectedElementForContext = state.nodes.find(n => n.element === nodeElement);
    
    if (selectedElementForContext && nodeMenu) {
        nodeElement.classList.add('selected');
        state.selectedElements.push({ id: selectedElementForContext.id, element: nodeElement, type: 'node' });
        
        nodeMenu.style.position = 'fixed';
        nodeMenu.style.zIndex = '99999';
        nodeMenu.style.display = 'flex';
        nodeMenu.style.left = `${e.clientX}px`;
        nodeMenu.style.top = `${e.clientY}px`;
        
        colorPicker.value = selectedElementForContext.color === 'var(--node-bg-color)' ? getDefaultNodeColor() : selectedElementForContext.color;
        
        const hasChildren = state.nodes.some(n => n.parentId === selectedElementForContext.id);
        if (toggleChildrenBtn) {
            toggleChildrenBtn.style.display = hasChildren ? 'block' : 'none';
            toggleChildrenBtn.innerText = selectedElementForContext.filhosOcultos 
                ? translations['context_toggle_children_show'] 
                : translations['context_toggle_children_hide'];
        }
        if (toggleContentBtn) {
            toggleContentBtn.innerText = selectedElementForContext.conteudoOculto 
                ? translations['context_toggle_content_show'] 
                : translations['context_toggle_content_hide'];
        }
    }
}

function showRelationshipMenu(e, lineElement) {
    hideAllMenus();
    deselectAll();
    
    selectedRelationshipId = parseInt(lineElement.getAttribute('data-rel-id'));
    
    if (contextMenuRelationship) {
        contextMenuRelationship.style.position = 'fixed';
        contextMenuRelationship.style.zIndex = '99999';
        contextMenuRelationship.style.display = 'flex';
        contextMenuRelationship.style.left = `${e.clientX}px`;
        contextMenuRelationship.style.top = `${e.clientY}px`;
    }
}

function showLineMenu(e, lineElement) {
    hideAllMenus();
    deselectAll();
    lastRightClickPos = { x: e.clientX, y: e.clientY };
    
    const nodeId = parseInt(lineElement.getAttribute('data-node-id'));
    selectedNodeForLineContext = state.nodes.find(n => n.id === nodeId);
    
    if (selectedNodeForLineContext && contextMenuLine) {
        contextMenuLine.style.position = 'fixed';
        contextMenuLine.style.zIndex = '99999';
        contextMenuLine.style.display = 'flex';
        contextMenuLine.style.left = `${e.clientX}px`;
        contextMenuLine.style.top = `${e.clientY}px`;
        
        if (lineColorPicker) {
            lineColorPicker.value = selectedNodeForLineContext.lineColor || 
            getComputedStyle(document.documentElement).getPropertyValue('--text-color').trim();
}
    }
}

function showControlPointMenu(e, cpElement) {
    hideAllMenus();
    deselectAll();
    
    const nodeId = parseInt(cpElement.getAttribute('line-node-id'));
    const cpIndex = parseInt(cpElement.getAttribute('cp-index'));
    const node = state.nodes.find(n => n.id === nodeId);
    
    selectedControlPointInfo = { node, index: cpIndex };
    
    if (selectedControlPointInfo && contextMenuControlPoint) {
        contextMenuControlPoint.style.position = 'fixed';
        contextMenuControlPoint.style.zIndex = '99999';
        contextMenuControlPoint.style.display = 'flex';
        contextMenuControlPoint.style.left = `${e.clientX}px`;
        contextMenuControlPoint.style.top = `${e.clientY}px`;
    }
}

function makeDraggable(menu) {
    if (!menu) return;
    const handle = menu.querySelector('.context-menu-header');
    if (!handle) return;

    let isDragging = false;
    let offsetX, offsetY;

    const startDragMenu = (e) => {
        // Ignora cliques que não sejam o botão esquerdo do rato
        if (e.type === 'mousedown' && e.button !== 0) return; 
        
        isDragging = true;
        
        // Pega as coordenadas, seja do rato ou do dedo no ecrã
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        
        offsetX = clientX - menu.offsetLeft;
        offsetY = clientY - menu.offsetTop;

        // Ativa os "ouvidos" para o movimento
        document.addEventListener('mousemove', onMoveMenu);
        document.addEventListener('touchmove', onMoveMenu, { passive: false }); // passive: false permite cancelar o scroll
        
        document.addEventListener('mouseup', stopDragMenu);
        document.addEventListener('touchend', stopDragMenu);
        
        // Evita que tentar arrastar o menu acabe por fazer scroll na página ou arrastar o mapa
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
    };

    const onMoveMenu = (e) => {
        if (!isDragging) return;
        
        // Lê as coordenadas de movimento (rato ou dedo)
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;

        const newX = clientX - offsetX;
        const newY = clientY - offsetY;
        
        menu.style.left = `${newX}px`;
        menu.style.top = `${newY}px`;
        
        // Bloqueia o arrasto do fundo enquanto move o menu
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
    };

    const stopDragMenu = () => {
        isDragging = false;
        // Limpa os "ouvidos" para poupar memória do navegador
        document.removeEventListener('mousemove', onMoveMenu);
        document.removeEventListener('touchmove', onMoveMenu);
        document.removeEventListener('mouseup', stopDragMenu);
        document.removeEventListener('touchend', stopDragMenu);
    };

    // Agora o cabeçalho do menu escuta tanto o rato quanto o toque do dedo!
    handle.addEventListener('mousedown', startDragMenu);
    handle.addEventListener('touchstart', startDragMenu, { passive: false });
}