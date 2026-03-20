/**
 * src/comments.js
 * Módulo responsável pelo sistema de comentários nos nós.
 */

import { state, saveMindMap, saveToHistory } from './state.js';

const commentBubble = document.getElementById('comment-bubble');
const commentAuthorInput = document.getElementById('comment-author');
const commentTextInput = document.getElementById('comment-text');
const saveCommentBtn = document.getElementById('save-comment-btn');
const commentsList = document.getElementById('comments-list');
const addCommentForm = document.getElementById('add-comment-form');
const newCommentBtn = document.getElementById('new-comment-btn');
const projectAuthorInput = document.getElementById('project-author');

export let activeNodeForComments = null;
let editingCommentId = null;

export function initComments() {
    console.log("✅ Sistema de Comentários Inicializado!");

    // Tornar o balão de comentários arrastável
    makeDraggable(commentBubble);

    // 1. Botão "Novo Comentário" (quando já existem comentários)
    newCommentBtn?.addEventListener('click', () => {
        addCommentForm.style.display = 'block';
        newCommentBtn.style.display = 'none';
        commentTextInput.value = '';
        editingCommentId = null;
    });

    // 2. Botão "Salvar Comentário"
    saveCommentBtn?.addEventListener('click', () => {
        if (!activeNodeForComments) return;

        const author = commentAuthorInput.value.trim() || 'Usuário';
        const text = commentTextInput.value.trim();
        
        if (text === '') return;

        if (editingCommentId) {
            // Editando existente
            const commentToEdit = activeNodeForComments.comments.find(c => c.id === editingCommentId);
            if (commentToEdit) {
                commentToEdit.author = author;
                commentToEdit.text = text;
            }
            editingCommentId = null;
        } else {
            // Criando novo
            const newComment = {
                id: Date.now(),
                author: author,
                text: text
            };
            // Garante que o array existe
            if (!activeNodeForComments.comments) activeNodeForComments.comments = [];
            activeNodeForComments.comments.push(newComment);
        }

        commentTextInput.value = '';
        renderComments();
        updateCommentIcon(activeNodeForComments);
        saveMindMap();
        saveToHistory();
        
        addCommentForm.style.display = 'none';
        newCommentBtn.style.display = 'block';
    });

    // 3. Ações nos Comentários (Editar, Responder, Excluir) via Delegação de Eventos
    commentsList?.addEventListener('click', (e) => {
        if (!activeNodeForComments) return;

        const target = e.target;
        const commentId = parseInt(target.getAttribute('data-id'));

        // EXCLUIR
        if (target.classList.contains('delete-comment')) {
            e.preventDefault();
            activeNodeForComments.comments = activeNodeForComments.comments.filter(c => c.id !== commentId);
            renderComments();
            updateCommentIcon(activeNodeForComments);
            saveMindMap();
            saveToHistory();
        }
        
        // EDITAR
        if (target.classList.contains('edit-comment')) {
            e.preventDefault();
            const commentToEdit = activeNodeForComments.comments.find(c => c.id === commentId);
            if (commentToEdit) {
                commentAuthorInput.value = commentToEdit.author;
                commentTextInput.value = commentToEdit.text;
                editingCommentId = commentId;
                addCommentForm.style.display = 'block';
                newCommentBtn.style.display = 'none';
            }
        }
        
        // RESPONDER
        if (target.classList.contains('reply-comment')) {
            e.preventDefault();
            const commentToReply = activeNodeForComments.comments.find(c => c.id === commentId);
            if (commentToReply) {
                addCommentForm.style.display = 'block';
                newCommentBtn.style.display = 'none';
                commentTextInput.value = `@${commentToReply.author} `; 
                commentTextInput.focus();
                editingCommentId = null;
            }
        }
    });

    // 4. Fechar o balão ao clicar fora
    document.addEventListener('mousedown', (e) => {
        if (commentBubble.style.display === 'flex' && !commentBubble.contains(e.target) && !e.target.closest('.comment-icon') && !e.target.closest('#add-comment-btn')) {
            commentBubble.style.display = 'none';
            activeNodeForComments = null;
        }
    });
}

// ==========================================
// FUNÇÕES DE INTERFACE (Exportadas para uso nos Nós)
// ==========================================

export function showCommentBubble(nodeData, x, y, showForm = true) {
    activeNodeForComments = nodeData;
    
    // Garante que o array de comentários existe
    if (!activeNodeForComments.comments) activeNodeForComments.comments = [];

    commentBubble.style.display = 'flex';
    commentBubble.style.left = `${x}px`;
    commentBubble.style.top = `${y}px`;
    
    if (showForm) {
        addCommentForm.style.display = 'block';
        newCommentBtn.style.display = 'none';
    } else {
        addCommentForm.style.display = 'none';
        newCommentBtn.style.display = 'block';
    }
    
    // Puxa o nome do autor do projeto, se existir
    commentAuthorInput.value = projectAuthorInput?.value || 'Jefferson';
    commentTextInput.value = '';
    editingCommentId = null;
    
    renderComments();
}

function renderComments() {
    commentsList.innerHTML = '';
    if (activeNodeForComments && activeNodeForComments.comments) {
        activeNodeForComments.comments.forEach(comment => {
            const commentDiv = document.createElement('div');
            commentDiv.classList.add('comment-item');
            commentDiv.innerHTML = `
                <div class="comment-author">${comment.author}</div>
                <div class="comment-text">${comment.text}</div>
                <div class="comment-actions">
                    <a href="#" class="edit-comment" data-id="${comment.id}">Editar</a>
                    <a href="#" class="reply-comment" data-id="${comment.id}">Responder</a>
                    <a href="#" class="delete-comment" data-id="${comment.id}">Excluir</a>
                </div>
            `;
            commentsList.appendChild(commentDiv);
        });
    }
}

export function updateCommentIcon(nodeData) {
    const commentIcon = nodeData.element.querySelector('.comment-icon');
    if (commentIcon) {
        if (nodeData.comments && nodeData.comments.length > 0) {
            commentIcon.style.display = 'flex';
        } else {
            commentIcon.style.display = 'none';
        }
    }
}

// Lógica de arrastar reaproveitada
function makeDraggable(menu) {
    const handle = menu.querySelector('.context-menu-header') || menu;
    if (!handle) return;

    let isDragging = false;
    let offsetX, offsetY;

    const startDragMenu = (e) => {
        if (e.target.tagName.toLowerCase() === 'input' || e.target.tagName.toLowerCase() === 'textarea' || e.target.tagName.toLowerCase() === 'button') return;
        if (e.button !== 0 && !e.type.startsWith('touch')) return;

        isDragging = true;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        
        offsetX = clientX - menu.offsetLeft;
        offsetY = clientY - menu.offsetTop;

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };

    const onMouseMove = (e) => {
        if (!isDragging) return;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        menu.style.left = `${clientX - offsetX}px`;
        menu.style.top = `${clientY - offsetY}px`;
    };

    const onMouseUp = () => {
        isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    };

    handle.addEventListener('mousedown', startDragMenu);
}