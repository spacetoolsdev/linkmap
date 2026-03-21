/**
 * src/locales/en.js
 * Dicionário principal - Inglês Americano
 */

export default {
    // --- GENERAL ---
    lang_name: "English",
    footer_copyright: "© LinkMap. Space Tools Development. All rights reserved.",
    node_new_default: "New Node",
    search_no_results: "No results found.",
    project_author_default: "Jefferson",

    // --- TOP MENU ---
    menu_edit: "Edit",
    btn_new_project: "New Project",
    btn_undo: "Undo (Ctrl + Z)",
    btn_redo: "Redo (Ctrl + Y)",
    
    menu_project: "Project",
    label_project_name: "Project name:",
    placeholder_project_name: "Ex: Marketing Plan",
    label_project_author: "Author:",
    placeholder_project_author: "Name",
    label_project_date: "Date:",
    label_project_description: "Description:",
    placeholder_project_description: "A brief description of the project...",
    
    menu_save: "Save",
    btn_save_json: "Save JSON",
    btn_import_json: "Import JSON",
    btn_save_png: "Save as PNG",
    
    menu_search: "Search",
    placeholder_search_input: "Search text in map...",
    
    menu_info: "Information",
    btn_guide: "Features Guide",
    btn_updates: "Release Notes",
    
    menu_settings: "Settings",
    label_theme: "Theme:",
    theme_light_btn: "Light",
    theme_dark_btn: "Dark",
    label_language: "Language:",

    // --- CONTEXT MENUS (RIGHT CLICK) ---
    context_color_node: "Node color:",
    context_edit_node: "Edit node",
    context_comment: "Comment",
    context_relate: "Relate",
    context_toggle_children_hide: "Hide children",
    context_toggle_children_show: "Show children",
    context_toggle_content_hide: "Hide content",
    context_toggle_content_show: "Show content",
    context_delete_node: "Delete node",
    
    context_delete_relationship: "Delete relationship",
    
    context_line_color: "Line color:",
    context_line_add_point: "Add point",
    
    context_cp_create_node: "Create node",
    context_cp_delete_point: "Delete point",
    
    context_container_add_node: "Add new node",

    // --- FLOATING TOOLBAR & TOOLTIPS ---
    tooltip_add_title: "Add Title",
    tooltip_add_paragraph: "Add Paragraph",
    tooltip_add_checkbox: "Add Task",
    tooltip_add_divider: "Add Divider",
    tooltip_bold: "Bold",
    tooltip_italic: "Italic",
    tooltip_underline: "Underline",
    tooltip_link_add: "Add Link",
    tooltip_link_remove: "Remove Link",
    tooltip_color_text: "Text Color",
    tooltip_finish_editing: "Finish Editing",
    tooltip_move_up: "Move Up",
    tooltip_move_down: "Move Down",
    tooltip_remove_block: "Remove Block",

    // --- COMMENTS SYSTEM ---
    modal_comments_title: "Comments",
    modal_comment_author_label: "Author:",
    modal_comment_placeholder_author: "Your name",
    modal_comment_text_label: "Comment:",
    modal_comment_placeholder_text: "Write your comment here...",
    btn_new_comment: "New comment",
    comment_edit: "Edit",
    comment_reply: "Reply",
    comment_delete: "Delete",
    comment_reply_prefix: "Replying to",

    // --- MODALS & BUTTONS ---
    btn_save: "Save",
    btn_close: "Close",
    btn_ok: "OK",
    modal_confirm: "Confirm",
    modal_cancel: "Cancel",

    modal_confirm_action_title: "Confirm action",
    modal_confirm_action_message: "Are you sure you want to start a new project? All unsaved changes will be lost.",
    
    modal_confirm_delete_title: "Confirm deletion",
    modal_confirm_delete_message: "Are you sure you want to delete this node? Child nodes will be linked to the grandparent node.",

    modal_link_title: "Add/Edit link",
    modal_link_message: "Enter the full URL (e.g., https://www.spacetools.dev)",
    
    guide_title: "Features Guide",
    updates_title: "Release Notes",

    // --- SYSTEM NOTIFICATIONS ---
    modal_notification_title_default: "Notification Title",
    modal_notification_message_default: "Notification message here.",
    notification_export_success_title: "Export completed",
    notification_import_success_title: "Import completed",
    notification_import_success_message: "Mind map loaded successfully.",
    notification_import_error_title: "Import error",
    notification_import_error_message: "The selected file is not valid."
};