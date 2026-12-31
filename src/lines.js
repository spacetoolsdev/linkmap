/**
 * Renders SVG connection lines (parent-child paths and cross-node relationships),
 * interactive control points, and geometry helpers for inserting new points along a path.
 */

import { state } from './state.js';
import { getNodeDimensions } from './nodes.js';

const svg = document.getElementById('lines-svg');

export function drawLines() {
    svg.innerHTML = '';

    state.nodes.forEach(node => {
        if (node.element.style.display === 'none') {
            return;
        }

        if (node.type === 'node' && node.parentId !== null) {
            const parentNode = state.nodes.find(n => n.id === node.parentId);

            if (parentNode) {
                const parentDims = getNodeDimensions(parentNode);
                const nodeDims = getNodeDimensions(node);

                const pX = parentNode.x + (parentDims.width / 2) + state.viewOffsetX;
                const pY = parentNode.y + (parentDims.height / 2) + state.viewOffsetY;

                const cX = node.x + (nodeDims.width / 2) + state.viewOffsetX;
                const cY = node.y + (nodeDims.height / 2) + state.viewOffsetY;

                let d = `M${pX},${pY}`;

                if (node.controlPoints && node.controlPoints.length > 0) {
                    node.controlPoints.forEach(cp => {
                        d += ` L${cp.x + state.viewOffsetX},${cp.y + state.viewOffsetY}`;
                    });
                }

                d += ` L${cX},${cY}`;

                const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                path.setAttribute('d', d);
                path.style.pointerEvents = 'none';

                if (node.lineColor) {
                    path.setAttribute('stroke', node.lineColor);
                    path.setAttribute('stroke-width', '2');
                    path.setAttribute('fill', 'none');
                } else {
                    path.classList.add('line-path');
                }
                svg.appendChild(path);

                // Transparent wider stroke makes thin lines easier to click and tap.
                const clickablePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                clickablePath.setAttribute('d', d);
                clickablePath.setAttribute('data-node-id', node.id);
                clickablePath.classList.add('line-clickable-area');
                clickablePath.style.stroke = 'transparent';
                clickablePath.style.strokeWidth = '15';
                clickablePath.style.fill = 'none';
                clickablePath.style.cursor = 'pointer';
                clickablePath.style.pointerEvents = 'all';

                svg.appendChild(clickablePath);

                node.controlPoints.forEach((cp, index) => {
                    const controlPoint = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                    controlPoint.setAttribute('cx', cp.x + state.viewOffsetX);
                    controlPoint.setAttribute('cy', cp.y + state.viewOffsetY);
                    controlPoint.setAttribute('r', 8);
                    controlPoint.classList.add('line-control-point');
                    controlPoint.setAttribute('line-node-id', node.id);
                    controlPoint.setAttribute('cp-index', index);

                    const isSelected = state.selectedElements.some(el =>
                        el.type === 'control-point' && el.nodeId === node.id && el.id === index
                    );
                    if (isSelected) {
                        controlPoint.classList.add('selected');
                    }

                    svg.appendChild(controlPoint);
                });
            }
        }
    });

    state.relationships.forEach(rel => {
        const sourceNode = state.nodes.find(n => n.id === rel.sourceId);
        const targetNode = state.nodes.find(n => n.id === rel.targetId);

        if (sourceNode && targetNode) {
            if (sourceNode.element.style.display === 'none' || targetNode.element.style.display === 'none') return;

            const sourceDims = getNodeDimensions(sourceNode);
            const targetDims = getNodeDimensions(targetNode);

            const sX = sourceNode.x + (sourceDims.width / 2) + state.viewOffsetX;
            const sY = sourceNode.y + (sourceDims.height / 2) + state.viewOffsetY;
            const tX = targetNode.x + (targetDims.width / 2) + state.viewOffsetX;
            const tY = targetNode.y + (targetDims.height / 2) + state.viewOffsetY;

            const d = `M${sX},${sY} L${tX},${tY}`;

            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', d);
            path.classList.add('line-relationship-path');
            svg.appendChild(path);

            const clickablePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            clickablePath.setAttribute('d', d);
            clickablePath.classList.add('line-relationship-clickable-area');
            clickablePath.setAttribute('data-rel-id', rel.id);

            clickablePath.style.stroke = 'transparent';
            clickablePath.style.strokeWidth = '15';
            clickablePath.style.fill = 'none';
            clickablePath.style.cursor = 'pointer';
            clickablePath.style.pointerEvents = 'all';

            svg.appendChild(clickablePath);
        }
    });
}

// Finds which line segment is closest to the click position so new control points are inserted in the right order.
export function getClosestSegmentIndex(node, mouseMapX, mouseMapY) {
    const parentNode = state.nodes.find(n => n.id === node.parentId);
    if (!parentNode) return 0;

    const pDims = getNodeDimensions(parentNode);
    const nDims = getNodeDimensions(node);

    const points = [];

    points.push({
        x: parentNode.x + pDims.width / 2,
        y: parentNode.y + pDims.height / 2
    });

    if (node.controlPoints) {
        node.controlPoints.forEach(cp => points.push({ x: cp.x, y: cp.y }));
    }

    points.push({
        x: node.x + nDims.width / 2,
        y: node.y + nDims.height / 2
    });

    let minDistance = Infinity;
    let bestIndex = 0;

    for (let i = 0; i < points.length - 1; i++) {
        const dist = pointToSegmentDistance(mouseMapX, mouseMapY, points[i].x, points[i].y, points[i + 1].x, points[i + 1].y);
        if (dist < minDistance) {
            minDistance = dist;
            bestIndex = i;
        }
    }
    return bestIndex;
}

// Projects point (px, py) onto segment [(x1, y1), (x2, y2)], clamping t to [0, 1] to stay within endpoints.
function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
    const l2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
    if (l2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
    t = Math.max(0, Math.min(1, t));
    const projX = x1 + t * (x2 - x1);
    const projY = y1 + t * (y2 - y1);
    return Math.hypot(px - projX, py - projY);
}