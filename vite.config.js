import { defineConfig } from 'vite';
import { resolve } from 'path';
import fs from 'fs';
import { execSync } from 'child_process';

/**
 * Vite plugin that keeps the site's static pages up to date.
 * When starting the dev server or running a build, it executes `build-pages.js` to generate the HTML files.
 * During development, it watches `src/pages`, `src/components`, and `src/locales`;
 * whenever a file in those folders is changed, the pages are automatically rebuilt.
 */
function watchAndBuildPages() {
    const runBuild = () => {
        try {
            console.log('🔄 A gerar páginas estáticas (SSG)...');
            execSync('node src/scripts/build-pages.js', { stdio: 'inherit' });
        } catch (error) {
            console.error('❌ Erro ao gerar as páginas:', error.message);
        }
    };

    return {
        name: 'watch-and-build-pages',

        buildStart() {
            runBuild();
        },

        configureServer(server) {
            server.watcher.add([
                resolve(__dirname, 'src/pages'),
                resolve(__dirname, 'src/components'),
                resolve(__dirname, 'src/locales')
            ]);

            server.watcher.on('change', (file) => {
                if (
                    file.includes('src/pages') ||
                    file.includes('src/components') ||
                    file.includes('src/locales')
                ) {
                    runBuild();
                }
            });
        }
    };
}

/**
 * Automatically builds the list of HTML entry pages that Vite will include in the final build.
 * It starts with the main landing page (`index.html`) and the app (`app/index.html`).
 * Then, it scans the `src/locales` folder to find all available languages (skipping `index.js`
 * and English `en`, which serves as the root) and adds each language's home page to the list.
 * If reading the folder fails, it logs a warning and continues with just the base pages.
 */
function getRollupInputs() {
    const inputs = {
        main: resolve(__dirname, 'index.html'),
        app: resolve(__dirname, 'app/index.html')
    };

    try {
        const localesDir = resolve(__dirname, 'src/locales');
        if (fs.existsSync(localesDir)) {
            const locales = fs.readdirSync(localesDir)
                .filter(f => f.endsWith('.js') && f !== 'index.js')
                .map(f => f.replace('.js', ''));

            locales.forEach(lang => {
                if (lang !== 'en') {
                    inputs[lang] = resolve(__dirname, `${lang}/index.html`);
                }
            });
        }
    } catch (error) {
        console.warn("Aviso: Não foi possível ler a pasta locales para rotas dinâmicas.");
    }

    return inputs;
}

/**
 * Main Vite configuration. Sets the base path, enables the page builder plugin,
 * outputs a clean production build with all mapped pages to `dist`, and starts
 * the local dev server on port 3000, opening the browser automatically.
 */
export default defineConfig({
    base: '/',

    plugins: [watchAndBuildPages()],
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        rollupOptions: {
            input: getRollupInputs()
        }
    },

    server: {
        port: 3000,
        open: true
    }
});