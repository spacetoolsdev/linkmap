import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const domain = 'https://linkmap.spacetools.dev';

// Caminhos
const localesDir = path.resolve(__dirname, '../locales');
const pagesDir = path.resolve(__dirname, '../pages');
const componentsDir = path.resolve(__dirname, '../components');
const rootDir = path.resolve(__dirname, '../../');

// Componentes
let headerTemplate = '';
let footerTemplate = '';
try { headerTemplate = fs.readFileSync(path.join(componentsDir, 'header.html'), 'utf-8'); } catch(e){}
try { footerTemplate = fs.readFileSync(path.join(componentsDir, 'footer.html'), 'utf-8'); } catch(e){}

function getNestedValue(obj, path) {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
}

function translateHTML(htmlText, locale) {
    return htmlText.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (match, p1) => {
        if (p1 === 'lang') return locale.lang;
        const value = getNestedValue(locale, p1);
        return value !== undefined ? value : match;
    });
}

function generateHreflangTags(pageName, localesMap) {
    let tags = [];
    for (const [langKey, locale] of Object.entries(localesMap)) {
        const routeName = locale.routes[pageName] ?? pageName;
        const urlPath = langKey === 'en' 
            ? (routeName ? `${routeName}/` : '') 
            : (routeName ? `${langKey}/${routeName}/` : `${langKey}/`);
            
        tags.push(`<link rel="alternate" hreflang="${langKey}" href="${domain}/${urlPath}" />`);
    }
    const defaultRoute = localesMap['en']?.routes[pageName] ?? pageName;
    const defaultUrlPath = defaultRoute ? `${defaultRoute}/` : '';
    tags.push(`<link rel="alternate" hreflang="x-default" href="${domain}/${defaultUrlPath}" />`);
    
    return tags.join('\n    ');
}

// Transformámos a função principal em assíncrona (async) para suportar importações dinâmicas
// Transformámos a função principal em assíncrona (async) para suportar importações dinâmicas
async function buildPages() {
    console.log('🚀 A ler idiomas e a iniciar o SSG...');
    
    // 1. CARREGAR IDIOMAS DINAMICAMENTE!
    const locales = {};
    if (fs.existsSync(localesDir)) {
        const files = fs.readdirSync(localesDir).filter(f => f.endsWith('.js') && f !== 'index.js');
        for (const file of files) {
            const langKey = file.replace('.js', '');
            // O Node Windows/Mac precisa de pathToFileURL para imports dinâmicos absolutos
            const module = await import(pathToFileURL(path.join(localesDir, file)).href);
            locales[langKey] = module.default;
        }
    } else {
        console.error(`❌ Pasta locales não encontrada em: ${localesDir}`);
        return;
    }

    if (!fs.existsSync(pagesDir)) {
        console.error(`❌ Pasta pages não encontrada em: ${pagesDir}`);
        return;
    }
    
    const pages = fs.readdirSync(pagesDir);

    // 2. PROCESSAR CADA PÁGINA
    for (const page of pages) {
        const pagePath = path.join(pagesDir, page, 'index.html');
        if (!fs.existsSync(pagePath)) continue;

        const template = fs.readFileSync(pagePath, 'utf-8');
        const hreflangs = generateHreflangTags(page, locales);

        for (const [langKey, locale] of Object.entries(locales)) {
            const routeName = locale.routes[page] ?? page;
            const isDefault = langKey === 'en'; 
            
            // Define o caminho de saída no sistema de ficheiros
            const outDirPath = isDefault 
                ? path.join(rootDir, (routeName === 'home' ? '' : routeName)) 
                : path.join(rootDir, langKey, (routeName === 'home' ? '' : routeName));
            
            const outFilePath = path.join(outDirPath, 'index.html');

            // Calcula a URL canónica
            const canonicalPath = isDefault 
                ? (routeName === 'home' ? '' : `${routeName}/`) 
                : (routeName === 'home' ? `${langKey}/` : `${langKey}/${routeName}/`);
            const canonicalUrl = `${domain}/${canonicalPath}`;

            // --- NOVO: CÁLCULO DINÂMICO DOS LINKS DO SELETOR DE IDIOMAS ---
            // Isto permite que o header em /pt/privacidade saiba que o link EN é /privacy/
            let headerWithUrls = headerTemplate;
            for (const [lKey, lLocale] of Object.entries(locales)) {
                const rName = lLocale.routes[page] ?? page;
                const isHome = rName === '' || rName === 'home';
                
                const targetUrl = lKey === 'en' 
                    ? (isHome ? '/' : `/${rName}/`) 
                    : (isHome ? `/${lKey}/` : `/${lKey}/${rName}/`);
                
                const regex = new RegExp(`{{\\s*lang_url\\.${lKey}\\s*}}`, 'g');
                headerWithUrls = headerWithUrls.replace(regex, targetUrl);
            }

            // Traduzir componentes
            let translatedHeader = translateHTML(headerWithUrls, locale);
            let translatedFooter = translateHTML(footerTemplate, locale);

            // Traduzir conteúdo da página
            let html = translateHTML(template, locale);
            
            // Injeção de Meta Tags e Componentes
            html = html.replace(/\{\{\s*canonical_url\s*\}\}/g, canonicalUrl);
            html = html.replace(/\{\{\s*hreflang_tags\s*\}\}/g, hreflangs);
            html = html.replace(/<div\s+id="global-header-placeholder"\s*>\s*<\/div>/i, translatedHeader);
            html = html.replace(/<div\s+id="global-footer-placeholder"\s*>\s*<\/div>/i, translatedFooter);

            // Garantir que a pasta de destino existe e gravar o ficheiro
            if (!fs.existsSync(outDirPath)) {
                fs.mkdirSync(outDirPath, { recursive: true });
            }

            fs.writeFileSync(outFilePath, html, 'utf-8');
            console.log(`✅ Página gerada (${langKey}): ${outFilePath.replace(rootDir, '')}`);
        }
    }
}

// Executa a função assíncrona
buildPages();