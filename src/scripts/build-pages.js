/**
 * Static Site Generator (SSG) script.
 * Reads HTML page templates, shared header/footer components, and locale files
 * to build localized static pages with canonical and hreflang SEO tags.
 *
 * Usage: node src/scripts/build-pages.js
 * Also runs automatically via `predev` and `prebuild` scripts in package.json.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const domain = 'https://linkmap.spacetools.dev';

const localesDir = path.resolve(__dirname, '../locales');
const pagesDir = path.resolve(__dirname, '../pages');
const componentsDir = path.resolve(__dirname, '../components');
const rootDir = path.resolve(__dirname, '../../');

let headerTemplate = '';
let footerTemplate = '';
try { headerTemplate = fs.readFileSync(path.join(componentsDir, 'header.html'), 'utf-8'); } catch (e) { }
try { footerTemplate = fs.readFileSync(path.join(componentsDir, 'footer.html'), 'utf-8'); } catch (e) { }

// Resolves dot-notation keys (e.g. "home.hero_title") inside a locale object.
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

// Generates alternate hreflang tags for every locale plus x-default pointing to English.
function generateHreflangTags(pageName, localesMap) {
    let tags = [];
    for (const [langKey, locale] of Object.entries(localesMap)) {
        const routeName = locale.routes[pageName] ?? pageName;
        const urlPath = langKey === 'en'
            ? (routeName ? `${routeName}/` : '')
            : (routeName ? `${langKey}/${routeName}/` : `${langKey}/`);

        tags.push(`<link rel="alternate" hreflang="${locale.lang || langKey}" href="${domain}/${urlPath}" />`);
    }
    const defaultRoute = localesMap['en']?.routes[pageName] ?? pageName;
    const defaultUrlPath = defaultRoute ? `${defaultRoute}/` : '';
    tags.push(`<link rel="alternate" hreflang="x-default" href="${domain}/${defaultUrlPath}" />`);

    return tags.join('\n    ');
}

async function buildPages() {
    console.log('🚀 A ler idiomas e a iniciar o SSG...');

    const locales = {};
    if (fs.existsSync(localesDir)) {
        const files = fs.readdirSync(localesDir).filter(f => f.endsWith('.js') && f !== 'index.js');
        for (const file of files) {
            const langKey = file.replace('.js', '');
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

    for (const page of pages) {
        const pagePath = path.join(pagesDir, page, 'index.html');
        if (!fs.existsSync(pagePath)) continue;

        const template = fs.readFileSync(pagePath, 'utf-8');
        const hreflangs = generateHreflangTags(page, locales);

        for (const [langKey, locale] of Object.entries(locales)) {
            const routeName = locale.routes[page] ?? page;
            const isDefault = langKey === 'en';

            // Places English at the root and nests other locales under /<lang>/; maps "home" to the directory root.
            const outDirPath = isDefault
                ? path.join(rootDir, (routeName === 'home' ? '' : routeName))
                : path.join(rootDir, langKey, (routeName === 'home' ? '' : routeName));

            const outFilePath = path.join(outDirPath, 'index.html');

            const canonicalPath = isDefault
                ? (routeName === 'home' ? '' : `${routeName}/`)
                : (routeName === 'home' ? `${langKey}/` : `${langKey}/${routeName}/`);
            const canonicalUrl = `${domain}/${canonicalPath}`;

            // Rewrites language-switcher links in the header so each option points to the equivalent localized route.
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

            let translatedHeader = translateHTML(headerWithUrls, locale);
            let translatedFooter = translateHTML(footerTemplate, locale);

            let html = translateHTML(template, locale);

            html = html.replace(/\{\{\s*canonical_url\s*\}\}/g, canonicalUrl);
            html = html.replace(/\{\{\s*hreflang_tags\s*\}\}/g, hreflangs);
            html = html.replace(/<div\s+id="global-header-placeholder"\s*>\s*<\/div>/i, translatedHeader);
            html = html.replace(/<div\s+id="global-footer-placeholder"\s*>\s*<\/div>/i, translatedFooter);

            if (!fs.existsSync(outDirPath)) {
                fs.mkdirSync(outDirPath, { recursive: true });
            }

            fs.writeFileSync(outFilePath, html, 'utf-8');
            console.log(`✅ Página gerada (${langKey}): ${outFilePath.replace(rootDir, '')}`);
        }
    }
}

buildPages();