import { defineConfig } from 'vite';
import { resolve } from 'path';
import fs from 'fs';
import { execSync } from 'child_process';

// --- 1. O NOSSO PLUGIN MÁGICO ---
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

// --- 2. A TUA FUNÇÃO ORIGINAL DE ROTAS ---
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

// --- 3. CONFIGURAÇÃO FINAL ---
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