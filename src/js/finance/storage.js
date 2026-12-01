export const storageMethods = {
  initApp() {
    const savedData = localStorage.getItem('finances_data_v2');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        this.soldeInitial = parsed.soldeInitial ?? 1500.00;
        this.categories = parsed.categories ?? this.categories;
        this.mensualites = parsed.mensualites ?? this.mensualites;
        this.transactions = parsed.transactions ?? this.transactions;
        this.processedMensualites = parsed.processedMensualites ?? [];

        if (!parsed.isVersion3) {
          const txNet = this.transactions.reduce((acc, t) => t.type === 'credit' ? acc + t.amount : acc - t.amount, 0);
          this.soldeInitial = Math.round((this.soldeInitial + txNet) * 100) / 100;
        }
      } catch (e) {
        console.error('Erreur chargement données', e);
      }
    }
    this.checkPassedMensualites();
    this.saveData();
  },

  saveData() {
    localStorage.setItem('finances_data_v2', JSON.stringify({
      soldeInitial: this.soldeInitial,
      categories: this.categories,
      mensualites: this.mensualites,
      transactions: this.transactions,
      processedMensualites: this.processedMensualites,
      isVersion3: true
    }));
  },

  checkPassedMensualites() {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    const curDay = now.getDate();

    let hasChanged = false;
    this.mensualites.forEach(m => {
      const key = `${curYear}-${curMonth + 1}_${m.id}`;
      if (m.day <= curDay && !this.processedMensualites.includes(key)) {
        const impact = m.type === 'credit' ? m.amount : -m.amount;
        this.soldeInitial = Math.round((this.soldeInitial + impact) * 100) / 100;
        this.processedMensualites.push(key);
        hasChanged = true;
      }
    });

    if (hasChanged) this.saveData();
  },

  saveInitialBalance() {
    if (this.soldeInitial === '' || isNaN(this.soldeInitial)) this.soldeInitial = 0;
    this.soldeInitial = Math.round(Number(this.soldeInitial) * 100) / 100;

    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    const curDay = now.getDate();

    this.mensualites.forEach(m => {
      if (m.day <= curDay) {
        const key = `${curYear}-${curMonth + 1}_${m.id}`;
        if (!this.processedMensualites.includes(key)) {
          this.processedMensualites.push(key);
        }
      }
    });

    this.saveData();
  },

  openBalanceModal() {
    this.tempBalance = this.soldeInitial;
    this.showBalanceModal = true;
  },

  saveBalanceModal() {
    if (this.tempBalance === '' || isNaN(this.tempBalance)) return;
    this.soldeInitial = Math.round(Number(this.tempBalance) * 100) / 100;
    this.saveInitialBalance();
    this.showBalanceModal = false;
  },

  toggleDarkMode() {
    this.darkMode = !this.darkMode;
    document.documentElement.classList.toggle('dark', this.darkMode);
    localStorage.setItem('theme', this.darkMode ? 'dark' : 'light');
  }
};