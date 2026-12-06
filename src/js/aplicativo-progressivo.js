class PWAManager {
  constructor() {
    this.isOnline = navigator.onLine;
    this.deferredPrompt = null;
    this.listeners = [];

    this.init();
  }

  init() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.notify();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.notify();
    });

    window.addEventListener('load', async () => {
      if (!('serviceWorker' in navigator)) return;

      if (import.meta.env.DEV) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map(registration => registration.unregister()));
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map(key => caches.delete(key)));
        }
      } else {
        navigator.serviceWorker.register('/trabalhador-servico.js').catch((err) => {
          console.warn('Falha ao registrar Service Worker:', err);
        });
      }
    });
  }

  subscribe(listener) {
    this.listeners.push(listener);
    listener({ isOnline: this.isOnline, canInstall: !!this.deferredPrompt });
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(fn => fn({
      isOnline: this.isOnline,
      canInstall: !!this.deferredPrompt
    }));
  }

  async promptInstall() {
    if (!this.deferredPrompt) return false;
    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
    this.notify();
    return outcome === 'accepted';
  }
}

export const pwaManager = new PWAManager();
