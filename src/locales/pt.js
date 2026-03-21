/**
 * src/locales/pt.js
 * Dicionário principal - Português
 */

export default {
    // --- GERAL ---
    lang_name: "Português",
    footer_copyright: "© LinkMap. Space Tools Development. Todos os direitos reservados.",
    node_new_default: "Novo Nó",
    search_no_results: "Nenhum resultado encontrado.",
    project_author_default: "Jefferson",

    // --- MENU SUPERIOR ---
    menu_edit: "Editar",
    btn_new_project: "Novo projeto",
    btn_undo: "Desfazer (Ctrl + Z)",
    btn_redo: "Refazer (Ctrl + Y)",
    
    menu_project: "Projeto",
    label_project_name: "Nome do projeto:",
    placeholder_project_name: "Ex: Planejamento de Marketing",
    label_project_author: "Autor:",
    placeholder_project_author: "Nome",
    label_project_date: "Data:",
    label_project_description: "Descrição:",
    placeholder_project_description: "Uma breve descrição do projeto...",
    
    menu_save: "Salvar",
    btn_save_json: "Salvar JSON",
    btn_import_json: "Importar JSON",
    btn_save_png: "Salvar em PNG",
    
    menu_search: "Busca",
    placeholder_search_input: "Buscar texto no mapa...",
    
    menu_info: "Informações",
    btn_guide: "Funcionalidades",
    btn_updates: "Atualizações",
    
    menu_settings: "Opções",
    label_theme: "Tema:",
    theme_light_btn: "Claro",
    theme_dark_btn: "Escuro",
    label_language: "Idioma:",

    // --- MENUS DE CONTEXTO (CLIQUE DIREITO) ---
    context_color_node: "Cor do nó:",
    context_edit_node: "Editar nó",
    context_comment: "Comentar",
    context_relate: "Relacionar",
    context_toggle_children_hide: "Ocultar filhos",
    context_toggle_children_show: "Mostrar filhos",
    context_toggle_content_hide: "Ocultar conteúdo",
    context_toggle_content_show: "Mostrar conteúdo",
    context_delete_node: "Excluir nó",
    
    context_delete_relationship: "Excluir relação",
    
    context_line_color: "Cor da linha:",
    context_line_add_point: "Adicionar ponto",
    
    context_cp_create_node: "Criar nó",
    context_cp_delete_point: "Excluir ponto",
    
    context_container_add_node: "Adicionar novo nó",

    // --- BARRA FLUTUANTE & TOOLTIPS ---
    tooltip_add_title: "Adicionar Título",
    tooltip_add_paragraph: "Adicionar Parágrafo",
    tooltip_add_checkbox: "Adicionar Tarefa",
    tooltip_add_divider: "Adicionar Divisor",
    tooltip_bold: "Negrito",
    tooltip_italic: "Itálico",
    tooltip_underline: "Sublinhado",
    tooltip_link_add: "Adicionar Link",
    tooltip_link_remove: "Remover Link",
    tooltip_color_text: "Cor do Texto",
    tooltip_finish_editing: "Concluir Edição",
    tooltip_move_up: "Mover para Cima",
    tooltip_move_down: "Mover para Baixo",
    tooltip_remove_block: "Remover Bloco",

    // --- SISTEMA DE COMENTÁRIOS ---
    modal_comments_title: "Comentários",
    modal_comment_author_label: "Autor:",
    modal_comment_placeholder_author: "Seu nome",
    modal_comment_text_label: "Comentário:",
    modal_comment_placeholder_text: "Escreva seu comentário aqui...",
    btn_new_comment: "Novo comentário",
    comment_edit: "Editar",
    comment_reply: "Responder",
    comment_delete: "Excluir",
    comment_reply_prefix: "Em resposta a",

    // --- MODAIS E BOTÕES ---
    btn_save: "Salvar",
    btn_close: "Fechar",
    btn_ok: "OK",
    modal_confirm: "Confirmar",
    modal_cancel: "Cancelar",

    modal_confirm_action_title: "Confirmar ação",
    modal_confirm_action_message: "Tem a certeza de que deseja iniciar um novo projeto? Todas as alterações não salvas serão perdidas.",
    
    modal_confirm_delete_title: "Confirmar exclusão",
    modal_confirm_delete_message: "Tem a certeza de que deseja excluir este nó? Os nós filhos serão ligados ao 'nó avô'.",

    modal_link_title: "Adicionar/Editar link",
    modal_link_message: "Insira o URL completo (ex: https://www.spacetools.dev)",
    
    guide_title: "Guia de funcionalidades",
    updates_title: "Notas da versão",

    // --- NOTIFICAÇÕES DE SISTEMA ---
    modal_notification_title_default: "Título da notificação",
    modal_notification_message_default: "Mensagem da notificação aqui.",
    notification_export_success_title: "Exportação concluída",
    notification_import_success_title: "Importação concluída",
    notification_import_success_message: "Mapa mental carregado com sucesso.",
    notification_import_error_title: "Erro de importação",
    notification_import_error_message: "O arquivo selecionado não é válido."
};