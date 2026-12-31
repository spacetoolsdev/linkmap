/**
 * Custom hover tooltip system using `[data-tooltip]` attributes.
 * Delays display slightly to prevent flickering and keeps tooltips inside the viewport.
 */

const customTooltip = document.createElement('div');
customTooltip.id = 'custom-tooltip';
let tooltipTimer;
const tooltipDelay = 70;

export let currentHoveredElement = null;

export function initTooltips() {
    document.body.appendChild(customTooltip);
    document.body.addEventListener('mouseover', (e) => {
        const target = e.target.closest('[data-tooltip]');
        if (!target) return;

        currentHoveredElement = target;

        const tooltipText = target.getAttribute('data-tooltip');
        if (!tooltipText || tooltipText.trim() === "") return;

        // Render hidden first so getBoundingClientRect() gets accurate dimensions before fading in.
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

// Updates and repositions an active tooltip if its attribute changes while hovered (e.g. dynamic state or language).
export function refreshTooltipText() {
    if (currentHoveredElement && customTooltip.style.opacity === '1') {
        const tooltipText = currentHoveredElement.getAttribute('data-tooltip');
        if (tooltipText) {
            customTooltip.textContent = tooltipText;
            positionTooltip(currentHoveredElement, customTooltip);
        }
    }
}

// Places tooltip above the target when space allows (otherwise below) and clamps it within horizontal bounds.
function positionTooltip(target, tooltip) {
    const targetRect = target.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const tooltipGap = 8;

    let top, left;

    if ((targetRect.top - tooltipRect.height - tooltipGap) > 0) {
        top = targetRect.top - tooltipRect.height - tooltipGap;
    } else {
        top = targetRect.bottom + tooltipGap;
    }

    left = targetRect.left + (targetRect.width / 2) - (tooltipRect.width / 2);

    if (left < tooltipGap) {
        left = tooltipGap;
    }
    if ((left + tooltipRect.width + tooltipGap) > window.innerWidth) {
        left = window.innerWidth - tooltipRect.width - tooltipGap;
    }

    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
}