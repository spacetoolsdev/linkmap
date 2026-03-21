/**
 * src/i18n/index.js
 */

// Faz o scan automático da pasta locales
const localeFiles = import.meta.glob('../locales/*.js');

let currentLang = 'en';
let translations = {};

function detectLanguage(availableLocales) {
    const saved = localStorage.getItem('mindmapLang');
    if (saved && availableLocales.includes(saved)) return saved;

    const systemLang = navigator.language.split('-')[0];
    if (availableLocales.includes(systemLang)) return systemLang;

    return 'en';
}

export async function initI18n() {
    const availableLocales = Object.keys(localeFiles).map(path => 
        path.replace('../locales/', '').replace('.js', '')
    );

    currentLang = detectLanguage(availableLocales);
    await loadTranslations(currentLang);
    await renderLanguageButtons(availableLocales);
}

async function loadTranslations(lang) {
    const path = `../locales/${lang}.js`;
    if (localeFiles[path]) {
        const module = await localeFiles[path]();
        translations = module.default;
        currentLang = lang;
        localStorage.setItem('mindmapLang', lang);
        document.documentElement.lang = lang;
        translatePage();
    }
}

export function translatePage() {
    // 1. TRADUÇÃO DE TEXTOS COMUNS (Text Nodes)
    const elements = document.querySelectorAll('*');
    elements.forEach(el => {
        if (el.childNodes.length > 0) {
            el.childNodes.forEach(node => {
                if (node.nodeType === Node.TEXT_NODE) {
                    // Guarda o template original com as chaves {{ }} na primeira vez
                    if (node.textContent.includes('{{') && !el.hasAttribute('data-tpl')) {
                        el.setAttribute('data-tpl', node.textContent);
                    }
                    // Usa o template guardado para injetar a tradução
                    if (el.hasAttribute('data-tpl')) {
                        let text = el.getAttribute('data-tpl');
                        text = text.replace(/\{\{\s*([\w_]+)\s*\}\}/g, (match, key) => {
                            return translations[key] || match;
                        });
                        node.textContent = text;
                    }
                }
            });
        }
    });

    // 2. TRADUÇÃO DE PLACEHOLDERS (Inputs e Textareas)
    document.querySelectorAll('[placeholder]').forEach(el => {
        if (el.getAttribute('placeholder').includes('{{') && !el.hasAttribute('data-tpl-placeholder')) {
            el.setAttribute('data-tpl-placeholder', el.getAttribute('placeholder'));
        }
        if (el.hasAttribute('data-tpl-placeholder')) {
            let text = el.getAttribute('data-tpl-placeholder');
            text = text.replace(/\{\{\s*([\w_]+)\s*\}\}/g, (match, key) => translations[key] || match);
            el.setAttribute('placeholder', text);
        }
    });

    // 3. TRADUÇÃO DE TOOLTIPS PERSONALIZADOS (data-tooltip)
    document.querySelectorAll('[data-tooltip]').forEach(el => {
        if (el.getAttribute('data-tooltip').includes('{{') && !el.hasAttribute('data-tpl-tooltip')) {
            el.setAttribute('data-tpl-tooltip', el.getAttribute('data-tooltip'));
        }
        if (el.hasAttribute('data-tpl-tooltip')) {
            let text = el.getAttribute('data-tpl-tooltip');
            text = text.replace(/\{\{\s*([\w_]+)\s*\}\}/g, (match, key) => translations[key] || match);
            el.setAttribute('data-tooltip', text);
        }
    });
}

async function renderLanguageButtons(locales) {
    const container = document.getElementById('language-buttons-container');
    if (!container) return;

    container.innerHTML = ''; 

    for (const langCode of locales) {
        const path = `../locales/${langCode}.js`;
        const module = await localeFiles[path]();
        const langData = module.default;

        const btn = document.createElement('button');
        btn.textContent = langData.lang_name || langCode.toUpperCase(); 
        btn.classList.toggle('is-active', langCode === currentLang);
        
        btn.onclick = async () => {
            await loadTranslations(langCode);
            renderLanguageButtons(locales); 
        };

        container.appendChild(btn);
    }
}

export async function changeLanguage(lang) {
    await loadTranslations(lang);
}