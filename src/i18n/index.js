let currentLang = 'en'; // Padrão
let translations = {};

// Função para iniciar e carregar o idioma dinamicamente
export async function initI18n(lang = 'en') {
    currentLang = lang;
    try {
        const module = await import(`../locales/${lang}.js`);
        translations = module.default;
        translatePage();
        document.documentElement.lang = currentLang;
    } catch (error) {
        console.error(`Erro ao carregar o idioma: ${lang}`, error);
    }
}

// Procura por {{ chave }} na página e substitui
export function translatePage() {
    const elements = document.querySelectorAll('*');

    elements.forEach(el => {
        if (el.childNodes.length > 0) {
            el.childNodes.forEach(node => {
                if (node.nodeType === Node.TEXT_NODE) {
                    
                    if (node.textContent.includes('{{') && !el.hasAttribute('data-tpl')) {
                        el.setAttribute('data-tpl', node.textContent);
                    }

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

    // Traduz os placeholders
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
}

// Muda o idioma e guarda a preferência
export async function changeLanguage(newLang) {
    if (newLang !== currentLang) {
        await initI18n(newLang);
        localStorage.setItem('mindmapLang', newLang);
    }
}