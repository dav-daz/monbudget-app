import Alpine from 'alpinejs';
import financeApp from './financeApp.js';

// Enregistrement du contrôleur principal de l'application
Alpine.data('financeApp', financeApp);

// Détecte et importe tous les fichiers .js situés dans src/components/
const components = import.meta.glob('../components/**/*.js', { eager: true });
for (const [path, module] of Object.entries(components)) {
  // Extrait le nom du fichier sans extension (ex: ".../dropdown.js" -> "dropdown")
  const name = path.split('/').pop().replace('.js', '');

  if (module.default) {
    Alpine.data(name, module.default);
  }
}

window.Alpine = Alpine;
Alpine.start();