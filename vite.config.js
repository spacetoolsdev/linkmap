import { defineConfig } from 'vite';
import { resolve } from 'path';
import fs from 'fs';

// Função mágica que descobre todas as páginas geradas automaticamente
function getRollupInputs() {
  const inputs = {
    // 1. A Landing Page raiz (Inglês)
    main: resolve(__dirname, 'index.html'),
    
    // 2. A sua Ferramenta LinkMap
    app: resolve(__dirname, 'app/index.html') 
  };

  // 3. Lê os idiomas disponíveis para empacotar as rotas geradas (/pt/, /es/, etc.)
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

export default defineConfig({
  base: '/', 
  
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