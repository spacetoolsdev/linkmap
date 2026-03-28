/**
 * src/comments.js
 * Módulo responsável pelo sistema de comentários nos nós.
 */
import { state, saveMindMap, saveToHistory } from './state.js';
import { translatePage } from './i18n/index.js';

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
    makeDraggable(commentBubble);

    newCommentBtn?.addEventListener('click', () => {
        addCommentForm.style.display = 'block';
        newCommentBtn.style.display = 'none';
        commentTextInput.value = '';
        editingCommentId = null;
    });

    saveCommentBtn?.addEventListener('click', () => {
        if (!activeNodeForComments) return;

        const author = commentAuthorInput.value.trim() || 'User';
        const text = commentTextInput.value.trim();
        
        if (text === '') return;

        if (editingCommentId) {
            const commentToEdit = activeNodeForComments.comments.find(c => c.id === editingCommentId);
            if (commentToEdit) {
                commentToEdit.author = author;
                commentToEdit.text = text;
            }
            editingCommentId = null;
        } else {
            const newComment = {
                id: Date.now(),
                author: author,
                text: text
            };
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

    commentsList?.addEventListener('click', (e) => {
        if (!activeNodeForComments) return;

        const target = e.target;
        const commentId = parseInt(target.getAttribute('data-id'));

        if (target.classList.contains('delete-comment')) {
            e.preventDefault();
            activeNodeForComments.comments = activeNodeForComments.comments.filter(c => c.id !== commentId);
            renderComments();
            updateCommentIcon(activeNodeForComments);
            saveMindMap();
            saveToHistory();
        }
        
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

    // FECHAR AO TOCAR FORA (DESKTOP E MOBILE)
    const handleOutsideCommentClick = (e) => {
        if (commentBubble.style.display === 'flex' && !commentBubble.contains(e.target) && !e.target.closest('.comment-icon') && !e.target.closest('#add-comment-btn')) {
            commentBubble.style.display = 'none';
            activeNodeForComments = null;
        }
    };

    document.addEventListener('mousedown', handleOutsideCommentClick);
    document.addEventListener('touchstart', handleOutsideCommentClick, { passive: true });

    // ESCUDO DO BALÃO DE COMENTÁRIOS
    if (commentBubble) {
        commentBubble.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
        commentBubble.addEventListener('mousedown', (e) => e.stopPropagation());
    }
}

export function showCommentBubble(nodeData, x, y, showForm = true) {
    activeNodeForComments = nodeData;
    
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
    
    commentAuthorInput.value = projectAuthorInput?.value || ''; 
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
                    <a href="#" class="edit-comment" data-id="${comment.id}">{{ comment_edit }}</a>
                    <a href="#" class="reply-comment" data-id="${comment.id}">{{ comment_reply }}</a>
                    <a href="#" class="delete-comment" data-id="${comment.id}">{{ comment_delete }}</a>
                </div>
            `;
            commentsList.appendChild(commentDiv);
        });
        
        translatePage();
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

function makeDraggable(menu) {
    const handle = menu.querySelector('.context-menu-header') || menu;
    if (!handle) return;

    let isDragging = false;
    let offsetX, offsetY;

    const startDragMenu = (e) => {
        // Não arrasta se o utilizador estiver a tentar clicar num input ou botão
        const tagName = e.target.tagName.toLowerCase();
        if (tagName === 'input' || tagName === 'textarea' || tagName === 'button') return;
        
        // Ignora se não for o botão esquerdo do rato
        if (e.type === 'mousedown' && e.button !== 0) return;

        isDragging = true;
        
        // Pega as coordenadas (rato ou dedo)
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        
        offsetX = clientX - menu.offsetLeft;
        offsetY = clientY - menu.offsetTop;

        // Ativa os ouvintes de movimento
        document.addEventListener('mousemove', onMoveMenu);
        document.addEventListener('touchmove', onMoveMenu, { passive: false });
        
        document.addEventListener('mouseup', stopDragMenu);
        document.addEventListener('touchend', stopDragMenu);
        
        // Previne o comportamento padrão (scroll/arrasto do ecrã) exceto em inputs
        if (e.cancelable && !tagName.match(/input|textarea|button/i)) e.preventDefault();
        e.stopPropagation();
    };

    const onMoveMenu = (e) => {
        if (!isDragging) return;
        
        const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
        
        menu.style.left = `${clientX - offsetX}px`;
        menu.style.top = `${clientY - offsetY}px`;
        
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
    };

    const stopDragMenu = () => {
        isDragging = false;
        document.removeEventListener('mousemove', onMoveMenu);
        document.removeEventListener('touchmove', onMoveMenu);
        document.removeEventListener('mouseup', stopDragMenu);
        document.removeEventListener('touchend', stopDragMenu);
    };

    handle.addEventListener('mousedown', startDragMenu);
    handle.addEventListener('touchstart', startDragMenu, { passive: false });
}