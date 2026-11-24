import Alpine from 'alpinejs';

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