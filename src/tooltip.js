/**
 * src/tooltip.js
 * Módulo responsável pelos tooltips (balões de dicas) personalizados.
 */
const customTooltip = document.createElement('div');
customTooltip.id = 'custom-tooltip';
let tooltipTimer;
const tooltipDelay = 70;

export let currentHoveredElement = null;

export function initTooltips() {
    document.body.appendChild(customTooltip);

    // 2. Ouvinte Global para Mostrar o Tooltip
    document.body.addEventListener('mouseover', (e) => {
        const target = e.target.closest('[data-tooltip]');
        if (!target) return;
        
        currentHoveredElement = target;

        const tooltipText = target.getAttribute('data-tooltip');
        if (!tooltipText || tooltipText.trim() === "") return;

        tooltipTimer = setTimeout(() => {
            customTooltip.textContent = tooltipText;
            customTooltip.style.display = 'block';
            customTooltip.style.visibility = 'hidden';
            customTooltip.style.opacity = '0';
            
            positionTooltip(target, customTooltip);
            
            customTooltip.style.visibility = 'visible';
            customTooltip.style.opacity = '1';

        }, tooltipDelay);
    });

    // 3. Ouvinte Global para Esconder o Tooltip
    document.body.addEventListener('mouseout', (e) => {
        const target = e.target.closest('[data-tooltip]');
        if (!target) return;
        
        if (currentHoveredElement === target) {
            currentHoveredElement = null;
        }

        clearTimeout(tooltipTimer);
        customTooltip.style.opacity = '0';
        
        setTimeout(() => { 
             if (customTooltip.style.opacity === '0') {
                customTooltip.style.display = 'none'; 
             }
        }, 200);
    });
}

export function refreshTooltipText() {
    if (currentHoveredElement && customTooltip.style.opacity === '1') {
        const tooltipText = currentHoveredElement.getAttribute('data-tooltip');
        if (tooltipText) {
            customTooltip.textContent = tooltipText;
            positionTooltip(currentHoveredElement, customTooltip);
        }
    }
}

// 4. Lógica de Matemática e Posicionamento na Tela
function positionTooltip(target, tooltip) {
    const targetRect = target.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const tooltipGap = 8;
    
    let top, left;

    // Tenta colocar em cima. Se não couber na tela, põe em baixo.
    if ((targetRect.top - tooltipRect.height - tooltipGap) > 0) {
        top = targetRect.top - tooltipRect.height - tooltipGap;
    } else {
        top = targetRect.bottom + tooltipGap;
    }

    // Centraliza horizontalmente com o alvo
    left = targetRect.left + (targetRect.width / 2) - (tooltipRect.width / 2);

    // Proteções de Borda: Não deixa sair do ecrã nem pela esquerda, nem pela direita
    if (left < tooltipGap) {
        left = tooltipGap;
    }
    if ((left + tooltipRect.width + tooltipGap) > window.innerWidth) {
        left = window.innerWidth - tooltipRect.width - tooltipGap;
    }
    
    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
}