import * as jsyaml from 'js-yaml';

export const importExportMethods = {
  importConfigFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = jsyaml.load(e.target.result);

        if (!data || typeof data !== 'object') {
          throw new Error('Le fichier ne contient pas un format valide.');
        }

        if (data.soldeInitial !== undefined && !isNaN(data.soldeInitial)) {
          this.soldeInitial = Number(data.soldeInitial);
        }
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          this.categories = data.categories;
        }
        if (Array.isArray(data.mensualites)) {
          this.mensualites = data.mensualites;
        }
        if (Array.isArray(data.transactions)) {
          this.transactions = data.transactions;
        }

        this.checkPassedMensualites();
        this.saveData();

        this.importNotification = {
          message: 'Configuration importée et sauvegardée avec succès !',
          success: true
        };
      } catch (err) {
        this.importNotification = {
          message: "Erreur lors de l'import : " + err.message,
          success: false
        };
      } finally {
        event.target.value = '';
        setTimeout(() => { this.importNotification.message = ''; }, 4500);
      }
    };
    reader.readAsText(file);
  },

  exportJSON() {
    const backup = {
      soldeInitial: this.soldeInitial,
      categories: this.categories,
      mensualites: this.mensualites,
      transactions: this.transactions
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `finances_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  },

  exportCSV() {
    let csv = 'Type;Libelle;Montant;Date/Jour;Categorie\n';
    this.transactions.forEach(t => {
      csv += `Transaction;"${t.label}";${t.amount};${t.date};"${this.getCategory(t.categoryId).name}"\n`;
    });
    this.mensualites.forEach(m => {
      csv += `Mensualite;"${m.label}";${m.amount};Jour ${m.day};"${this.getCategory(m.categoryId).name}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `finances_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  }
};