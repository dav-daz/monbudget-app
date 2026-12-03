// Regroupe l'ouverture des modales, l'ajout, la modification et la suppression (transactions, mensualités et catégories).

export const crudMethods = {
  // --- SUPPRESSIONS ---
  promptDeleteMensualite(mensualite) {
    this.deleteTargetType = 'mensualite';
    this.deleteTargetId = mensualite.id;
    this.deleteModalMessage = `Voulez-vous vraiment supprimer la mensualité "${mensualite.label}" (${this.formatMoney(mensualite.amount)} €) ?`;
    this.showDeleteModal = true;
  },

  promptDeleteTransaction(transaction) {
    this.deleteTargetType = 'transaction';
    this.deleteTargetId = transaction.id;
    this.deleteModalMessage = `Voulez-vous vraiment supprimer la transaction "${transaction.label}" (${this.formatMoney(transaction.amount)} €) ?`;
    this.showDeleteModal = true;
  },

  executeDelete() {
    if (this.deleteTargetType === 'mensualite') {
      const m = this.mensualites.find(item => item.id === this.deleteTargetId);
      if (m) {
        const now = new Date();
        const key = `${now.getFullYear()}-${now.getMonth() + 1}_${m.id}`;
        if (this.processedMensualites.includes(key)) {
          const impact = m.type === 'credit' ? m.amount : -m.amount;
          this.soldeInitial = Math.round((this.soldeInitial - impact) * 100) / 100;
          this.processedMensualites = this.processedMensualites.filter(k => k !== key);
        }
        this.mensualites = this.mensualites.filter(item => item.id !== this.deleteTargetId);
        this.pausedMensualites = this.pausedMensualites.filter(k => k !== key);
      }
    } else if (this.deleteTargetType === 'transaction') {
      const t = this.transactions.find(item => item.id === this.deleteTargetId);
      if (t) {
        const impact = t.type === 'credit' ? t.amount : -t.amount;
        this.soldeInitial = Math.round((this.soldeInitial - impact) * 100) / 100;
        this.transactions = this.transactions.filter(item => item.id !== this.deleteTargetId);
      }
    }
    this.saveData();
    this.showDeleteModal = false;
    this.deleteTargetType = null;
    this.deleteTargetId = null;
  },

  deleteCategory(id) {
    const cat = this.categories.find(c => c.id === id);
    if (!cat || cat.isDefault) return;
    this.mensualites.forEach(m => { if (m.categoryId === id) m.categoryId = 'cat-divers'; });
    this.transactions.forEach(t => { if (t.categoryId === id) t.categoryId = 'cat-divers'; });
    this.categories = this.categories.filter(c => c.id !== id);
    this.saveData();
  },

  // --- TRANSACTIONS ---
  openTransactionModal(t = null) {
    this.txForm = t
      ? { id: t.id, label: t.label, amount: t.amount, type: t.type, date: t.date, categoryId: t.categoryId }
      : { id: null, label: '', amount: '', type: 'debit', date: new Date().toISOString().split('T')[0], categoryId: this.categories[0]?.id || 'cat-divers' };
    this.showTransactionModal = true;
  },

  saveTransaction() {
    if (!this.txForm.label || !this.txForm.amount) return;
    const amount = parseFloat(this.txForm.amount);

    if (this.txForm.id) {
      const index = this.transactions.findIndex(t => t.id === this.txForm.id);
      if (index !== -1) {
        const oldTx = this.transactions[index];
        const oldImpact = oldTx.type === 'credit' ? oldTx.amount : -oldTx.amount;
        const newImpact = this.txForm.type === 'credit' ? amount : -amount;
        this.soldeInitial = Math.round((this.soldeInitial - oldImpact + newImpact) * 100) / 100;
        this.transactions[index] = { ...this.txForm, amount };
      }
    } else {
      const impact = this.txForm.type === 'credit' ? amount : -amount;
      this.soldeInitial = Math.round((this.soldeInitial + impact) * 100) / 100;
      this.transactions.push({ ...this.txForm, id: 't-' + Date.now(), amount });
    }

    this.saveData();
    this.showTransactionModal = false;
  },

  // --- MENSUALITÉS ---
  openMensualiteModal(m = null) {
    this.mForm = m
      ? { id: m.id, label: m.label, amount: m.amount, type: m.type, day: m.day, categoryId: m.categoryId }
      : { id: null, label: '', amount: '', type: 'debit', day: 1, categoryId: this.categories[0]?.id || 'cat-divers' };
    this.showMensualiteModal = true;
  },

  saveMensualite() {
    if (!this.mForm.label || !this.mForm.amount) return;
    const amount = parseFloat(this.mForm.amount);
    const day = parseInt(this.mForm.day);
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    const curDay = now.getDate();

    if (this.mForm.id) {
      const index = this.mensualites.findIndex(m => m.id === this.mForm.id);
      if (index !== -1) {
        const oldM = this.mensualites[index];
        const key = `${curYear}-${curMonth + 1}_${oldM.id}`;
        if (this.processedMensualites.includes(key)) {
          const oldImpact = oldM.type === 'credit' ? oldM.amount : -oldM.amount;
          this.soldeInitial = Math.round((this.soldeInitial - oldImpact) * 100) / 100;
          this.processedMensualites = this.processedMensualites.filter(k => k !== key);
        }

        this.mensualites[index] = { ...this.mForm, amount, day };

        if (day <= curDay) {
          const newImpact = this.mForm.type === 'credit' ? amount : -amount;
          this.soldeInitial = Math.round((this.soldeInitial + newImpact) * 100) / 100;
          this.processedMensualites.push(key);
        }
      }
    } else {
      const newId = 'm-' + Date.now();
      const newM = { ...this.mForm, id: newId, amount, day };
      this.mensualites.push(newM);

      if (day <= curDay) {
        const impact = newM.type === 'credit' ? amount : -amount;
        this.soldeInitial = Math.round((this.soldeInitial + impact) * 100) / 100;
        this.processedMensualites.push(`${curYear}-${curMonth + 1}_${newId}`);
      }
    }

    this.saveData();
    this.showMensualiteModal = false;
  },

  // --- CATÉGORIES ---
  openCategoryModal(cat = null) {
    this.catForm = cat
      ? { id: cat.id, name: cat.name, color: cat.color }
      : { id: null, name: '', color: '#10b981' };
    this.showCategoryModal = true;
  },

  saveCategory() {
    if (!this.catForm.name) return;
    if (this.catForm.id) {
      const index = this.categories.findIndex(c => c.id === this.catForm.id);
      if (index !== -1) {
        this.categories[index].name = this.catForm.name;
        this.categories[index].color = this.catForm.color;
      }
    } else {
      this.categories.push({ id: 'cat-' + Date.now(), name: this.catForm.name, color: this.catForm.color, isDefault: false });
    }
    this.saveData();
    this.showCategoryModal = false;
  },

  // Met en pause ou reprend une mensualité uniquement pour le mois en cours
  togglePauseMensualite(m) {
    const key = this.getMensualiteMonthKey(m.id);
    const isPaused = this.pausedMensualites.includes(key);
    const impact = m.type === 'credit' ? m.amount : -m.amount;

    if (isPaused) {
      // Reprise : on retire la pause
      this.pausedMensualites = this.pausedMensualites.filter(k => k !== key);
      // Si la date d'échéance est déjà atteinte ce mois-ci, on l'applique immédiatement
      if (m.day <= this.getCurrentDay() && !this.processedMensualites.includes(key)) {
        this.soldeInitial = Math.round((this.soldeInitial + impact) * 100) / 100;
        this.processedMensualites.push(key);
      }
    } else {
      // Mise en pause : on ajoute la clé
      this.pausedMensualites.push(key);
      // Si elle était déjà passée (ou forcée) ce mois-ci, on annule son impact sur le solde
      if (this.processedMensualites.includes(key)) {
        this.soldeInitial = Math.round((this.soldeInitial - impact) * 100) / 100;
        this.processedMensualites = this.processedMensualites.filter(k => k !== key);
      }
    }

    this.saveData();
  },

  // Force le passage d'une mensualité avant son jour prévu (sans modifier m.day)
  forcePassMensualite(m) {
    const key = this.getMensualiteMonthKey(m.id);
    if (this.processedMensualites.includes(key) || this.pausedMensualites.includes(key)) return;

    const impact = m.type === 'credit' ? m.amount : -m.amount;
    this.soldeInitial = Math.round((this.soldeInitial + impact) * 100) / 100;
    this.processedMensualites.push(key);
    this.saveData();
  },
};