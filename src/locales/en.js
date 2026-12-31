export default {
    // General
    lang: 'en',
    lang_name: "English",
    seo_title_app: "LinkMap - Workspace",
    footer_copyright: "© LinkMap. SpaceTools.",
    node_new_default: "New node",
    node_new_child: "New child node",
    search_no_results: "No results found.",
    project_author_default: "Jefferson",
    home_link: "/",

    // Top menu
    menu_edit: "Edit",
    btn_new_project: "New project",
    btn_undo: "Undo (Ctrl + Z)",
    btn_redo: "Redo (Ctrl + Y)",
    menu_project: "Project",
    label_project_name: "Project name:",
    placeholder_project_name: "Ex: marketing plan",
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
    btn_guide: "Features guide",
    btn_updates: "Release notes",
    menu_settings: "Settings",
    label_theme: "Theme:",
    theme_light_btn: "Light",
    theme_dark_btn: "Dark",
    label_language: "Language:",

    // Context menus (right-click)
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

    // Floating toolbar and tooltips
    tooltip_add_title: "Add title",
    tooltip_add_paragraph: "Add paragraph",
    tooltip_add_checkbox: "Add task",
    tooltip_add_divider: "Add divider",
    tooltip_bold: "Bold",
    tooltip_italic: "Italic",
    tooltip_underline: "Underline",
    tooltip_link_add: "Add link",
    tooltip_link_remove: "Remove link",
    tooltip_color_text: "Text color",
    tooltip_finish_editing: "Finish editing",
    tooltip_move_up: "Move up",
    tooltip_move_down: "Move down",
    tooltip_remove_block: "Remove block",
    tooltip_block_up: "Move up",
    tooltip_block_down: "Move down",
    tooltip_block_remove: "Remove block",
    tooltip_go_home: "Center on home",
    tooltip_comments: "Comments",
    tooltip_collapse: "Hide children",
    tooltip_expand: "Show children",

    // Block placeholders
    placeholder_title: "Title...",
    placeholder_checkbox: "Task...",
    placeholder_paragraph: "Type here...",

    // Comments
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

    // Modals and buttons
    btn_save: "Save",
    btn_close: "Close",
    btn_ok: "OK",
    modal_confirm: "Confirm",
    modal_cancel: "Cancel",
    modal_confirm_action_title: "Confirm action",
    modal_confirm_action_message: "Are you sure you want to start a new project? All unsaved changes will be lost.",
    modal_confirm_delete_title: "Confirm deletion",
    modal_confirm_delete_message: "Are you sure you want to delete this node? Child nodes will be linked to the grandparent node.",
    modal_link_title: "Add or edit link",
    modal_link_message: "Enter the full URL (e.g., https://www.spacetools.dev)",
    guide_title: "Features guide",
    updates_title: "Release notes",

    // System notifications
    modal_notification_title_default: "Notification title",
    modal_notification_message_default: "Notification message here.",
    notification_export_success_title: "Export completed",
    notification_export_success_message: "Your mind map was saved as",
    notification_export_error_title: "Export error",
    notification_export_error_message: "An error occurred while exporting the image. Check the console.",
    notification_import_success_title: "Import completed",
    notification_import_success_message: "Mind map loaded successfully.",
    notification_import_error_title: "Import error",
    notification_import_error_message: "The selected file is not valid.",
    console_error_import: "Error importing JSON:",
    console_error_export: "Error generating PNG:",

    // Feature guide
    help_guide_block_editor: "Block editor",
    help_guide_creation: "Flexible creation:",
    help_guide_creation_desc: "Use the formatting menu to add titles, tasks, paragraphs, and dividers.",
    help_guide_reorg: "Reorganization:",
    help_guide_reorg_desc: "In edit mode, use the arrows to move blocks up or down.",
    help_guide_links: "Links:",
    help_guide_links_desc: "Select text to turn it into a link.",
    help_guide_selection: "Selection and movement",
    help_guide_lasso: "Area selection:",
    help_guide_lasso_desc_1: "Hold",
    help_guide_lasso_desc_2: "and drag to select multiple nodes at once.",
    help_guide_drag: "Group dragging:",
    help_guide_drag_desc: "Move a selected node to shift the entire group.",
    help_guide_shortcuts: "Useful shortcuts",
    help_guide_tab_desc: "Creates a child node from the selected one.",
    help_guide_ctrl_a_desc: "Selects all elements on the map.",
    help_guide_undo_desc: "Undo and redo actions.",

    // Release notes
    help_updates_version: "Version 2.0",
    help_updates_editor: "New editor:",
    help_updates_editor_desc: "Block system inside each node, similar to Notion.",
    help_updates_history: "Full history:",
    help_updates_history_desc: "Undo and redo now cover all block interactions.",
    help_updates_ui: "Cleaner interface:",
    help_updates_ui_desc: "Updated tooltips and draggable context menus.",
    help_updates_perf: "Center map:",
    help_updates_perf_desc: "Button to center the screen and return to the starting node in one click.",

    // Routes and links
    routes: {
        home: '',
        privacy: "privacy",
        terms: "terms",
    },

    links: {
        home_url: "/",
        features_url: "/#features",
        about_url: "/#about",
        privacy_url: "/privacy/",
        terms_url: "/terms/",
    },

    // Components
    header: {
        home: "Home",
        features: "Features",
        about: "About",
        btn_app: "Open app"
    },

    footer: {
        spacetools_info: "LinkMap is part of SpaceTools, a collection of simple tools for anyone who wants to organize ideas and work right in the browser. See more at",
        legal_title: "Legal",
        privacy: "Privacy policy",
        terms: "Terms of use"
    },

    // Home page
    seo: {
        title: "LinkMap - Simple mind maps right in your browser",
        description: "Organize your ideas, notes, and tasks visually with LinkMap. Block editor, free, local, and no account required."
    },

    home: {
        hero_title: "Organize your ideas in simple visual maps",
        hero_subtitle: "LinkMap brings together a freeform visual canvas and a block editor. Draft projects, jot down tasks, and connect ideas without the clutter.",
        btn_start: "Open tool",
        btn_learn_more: "See how it works",
        badge_fast: "Light and fast",
        badge_privacy: "Saved in your browser",
        badge_offline: "Works offline"
    },

    features: {
        block_editor_title: "Block editor",
        block_editor_desc: "Inside each node, you can add headings, paragraphs, checklists, dividers, and links.",
        visual_title: "Freeform connections",
        visual_desc: "Link nodes together, change line colors, and add control points to organize the path.",
        privacy_title: "Data on your device",
        privacy_desc: "Your maps are saved locally in your browser. No account creation or server uploads required."
    },

    about: {
        subtitle: "The idea behind the project",
        title: "Made to help you think more clearly",
        text_p1: "LinkMap came from a simple need: a quick place to spread ideas across the screen while still being able to write real notes and lists inside each box.",
        text_p2: "Instead of requiring sign-ups or filling the screen with menus, everything opens right in the browser. Your files stay with you, whether through automatic local saving or by exporting to JSON and PNG.",
        item_1: "Clean look, no distractions",
        item_2: "Local storage on your own device",
        item_3: "PNG export for sharing or presenting",

        mock_title: "Project launch",
        mock_text: "Main ideas for the campaign. Don't forget to review the deadlines!",
        mock_task_1: "Define target audience",
        mock_task_2: "Create visual drafts",
    },

    editorial: {
        title: "Your ideas and notes in one place",
        topic_1_title: "Structure projects without getting stuck",
        topic_1_text: "Not every project fits neatly into a top-to-bottom list. With LinkMap, you start from a central point and branch out in any direction, whether you're planning a website, sketching a user flow, or mapping out decisions.",
        topic_2_title: "Learn by connecting concepts",
        topic_2_text: "When you're researching a new topic, it's much easier to see how the pieces fit together. Use the blocks inside each node to write short summaries and draw lines between related ideas.",
        topic_3_title: "Draft at your own pace",
        topic_3_text: "Put ideas on the screen as soon as they come up. Then take your time dragging, connecting, hiding parts you don't need right now, and rearranging everything until it makes sense."
    },

    // Privacy page
    privacy: {
        seo_title: "Privacy policy - LinkMap",
        seo_description: "Learn how LinkMap handles your data and files in the browser.",
        title: "Privacy policy",
        last_updated: "Last updated: December 2026",
        topic_1_title: "1. Your data stays with you",
        topic_1_text: "LinkMap does not require an account and does not send your mind maps to external servers. Everything you create is saved locally in your browser storage (localStorage) and in the files you choose to export.",
        topic_2_title: "2. How information is used",
        topic_2_text: "Since we don't collect the content of your maps, we don't sell, share, or have access to your notes, tasks, or projects.",
        topic_3_title: "3. Full control",
        topic_3_text: "You can export your maps as JSON, download them as PNG, or clear your browser data whenever you want. If you clear site data in your browser, your locally saved draft will also be removed.",
        topic_4_title: "4. External services and hosting",
        topic_4_text: "When loading the site, the hosting provider and external libraries (such as Font Awesome and html2canvas via cdnjs) may receive basic technical connection data, like your IP address and browser type, solely to deliver the page files."
    },

    // Terms page
    terms: {
        seo_title: "Terms of use - LinkMap",
        seo_description: "Read the terms of use for LinkMap.",
        title: "Terms of use",
        last_updated: "Last updated: December 2026",
        topic_1_title: "1. Acceptance of terms",
        topic_1_text: "By accessing and using LinkMap, you agree to these terms of use and applicable laws.",
        topic_2_title: "2. How you can use it",
        topic_2_text: "LinkMap is free for personal and commercial use. Since saving happens on your own device, we recommend exporting JSON backups of your most important projects.",
        topic_3_title: "3. Limitation of liability",
        topic_3_text: "The tool is provided free of charge as is, without warranties. We are not responsible for any loss of maps or data, since local storage depends on your browser and device."
    },
};