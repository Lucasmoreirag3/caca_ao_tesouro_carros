/**
 * Gerenciador de PWA e Monitoramento de Conexão Online/Offline
 * Atende ao Conteúdo Formativo do SENAI: "PWA" e "Estados da Interface: Aplicação Online/Offline"
 */

class PWAManager {
  constructor() {
    this.isOnline = navigator.onLine;
    this.deferredPrompt = null;
    this.listeners = [];

    this.init();
  }

  init() {
    // Monitor de rede
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.notify();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.notify();
    });

    // PWA Install Prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.notify();
    });

    // Registrar Service Worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch((err) => {
          console.log('Registro do Service Worker falhou (esperado em modo dev):', err);
        });
      });
    }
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
