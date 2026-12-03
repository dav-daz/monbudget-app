export const monthNames = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

export const utilsMethods = {
  getCategory(id) {
    return this.categories.find(c => c.id === id) || { name: 'Divers', color: '#64748b' };
  },

  getCurrentMonthKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  },

  getCurrentRealMonthLabel() {
    const now = new Date();
    return `${monthNames[now.getMonth()]} ${now.getFullYear()}`;
  },

  getCurrentDay() {
    return new Date().getDate();
  },

  formatMoney(amount) {
    return (Math.round((amount || 0) * 100) / 100).toLocaleString('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  },

  formatDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  },

  // Génère la clé unique d'une mensualité pour le mois réel en cours (ex: "2026-12_m-1")
  getMensualiteMonthKey(id) {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}_${id}`;
  },
};