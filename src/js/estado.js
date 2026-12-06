import { LOCATIONS } from './locais.js';
import { CHARACTERS } from './personagens.js';

const STORAGE_KEY = 'caca_ao_tesouro_carros_save_v1';

export class GameState {
  constructor() {
    this.listeners = [];
    this.resetToDefaults();
    this.loadFromStorage();

    if (this.data.timerRunning && !this.data.gameCompleted) {
      this.startTimer();
    }
  }

  resetToDefaults() {
    this.data = {
      characterId: 'mcqueen',
      currentLocationId: 1, 
      activeScreen: 'home', 
      startTime: Date.now(),
      elapsedSeconds: 0,
      timerRunning: false,
      locations: LOCATIONS.map(loc => ({
        id: loc.id,
        status: loc.id === 1 ? 'disponivel' : 'bloqueado', 
        quizRespondido: false,
        tentativasQuiz: 0,
        tesouroColetado: false,
        pistaStatus: 'bloqueada' 
      })),
      
      inventoryClueOrder: [1, 2, 3, 4, 5],
      enigmaFinalResolvido: false,
      enigmaSlotArrangement: [null, null, null, null, null],
      gameCompleted: false,
      score: 0
    };
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.saveToStorage();
    this.listeners.forEach(fn => fn(this.data));
  }

  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn('Erro ao salvar no LocalStorage:', e);
    }
  }

  loadFromStorage() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;

      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== 'object') return;

      const defaultLocations = this.data.locations;
      const savedLocations = Array.isArray(parsed.locations) ? parsed.locations : [];
      const locations = defaultLocations.map(defaultLocation => {
        const savedLocation = savedLocations.find(item => item.id === defaultLocation.id);
        return savedLocation ? { ...defaultLocation, ...savedLocation } : { ...defaultLocation };
      });

      this.data = { ...this.data, ...parsed, locations };
      this.normalizeLocationProgress();

      if (!Array.isArray(this.data.inventoryClueOrder) || this.data.inventoryClueOrder.length !== 5) {
        this.data.inventoryClueOrder = [1, 2, 3, 4, 5];
      }
      if (!Array.isArray(this.data.enigmaSlotArrangement) || this.data.enigmaSlotArrangement.length !== 5) {
        this.data.enigmaSlotArrangement = [null, null, null, null, null];
      }
    } catch (e) {
      console.warn('Erro ao restaurar do LocalStorage:', e);
    }
  }

  hasSavedGame() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return false;
      const parsed = JSON.parse(saved);
      const locations = Array.isArray(parsed.locations) ? parsed.locations : [];
      return locations.some(l => l.status === 'concluido' || l.tesouroColetado) || parsed.elapsedSeconds > 10;
    } catch {
      return false;
    }
  }

  resetGame() {
    this.stopTimer();
    localStorage.removeItem(STORAGE_KEY);
    this.resetToDefaults();
    this.data.startTime = Date.now();
    this.notify();
  }

  setCharacter(characterId) {
    if (CHARACTERS.some(c => c.id === characterId)) {
      this.data.characterId = characterId;
      this.notify();
    }
  }

  setScreen(screenName) {
    this.data.activeScreen = screenName;
    if (screenName !== 'home' && !this.data.timerRunning && !this.data.gameCompleted) {
      this.startTimer();
    }
    this.notify();
  }

  startTimer() {
    this.data.timerRunning = true;
    if (this._timerInterval) clearInterval(this._timerInterval);
    this._timerInterval = setInterval(() => {
      if (this.data.timerRunning && !this.data.gameCompleted) {
        this.data.elapsedSeconds++;
        this.saveToStorage();
      }
    }, 1000);
  }

  stopTimer() {
    this.data.timerRunning = false;
    if (this._timerInterval) clearInterval(this._timerInterval);
  }

  getLocationState(id) {
    return this.data.locations.find(l => l.id === id);
  }

  selectLocation(id) {
    const locState = this.getLocationState(id);
    if (!locState || locState.status === 'bloqueado') return false;

    this.data.currentLocationId = id;
    if (locState.status === 'disponivel') {
      locState.status = 'em_andamento';
    }
    this.notify();
    return true;
  }

  answerQuiz(locationId, isCorrect) {
    const locState = this.getLocationState(locationId);
    if (!locState) return false;

    locState.tentativasQuiz++;

    if (isCorrect) {
      locState.quizRespondido = true;
      locState.tesouroColetado = true;
      locState.pistaStatus = 'completa';
      locState.status = 'concluido';

      const nextLocation = this.data.locations.find(l => l.id === locationId + 1);
      if (nextLocation && nextLocation.status === 'bloqueado') {
        nextLocation.status = 'disponivel';
      }

      this.normalizeLocationProgress();
      this.data.score += Math.max(100 - (locState.tentativasQuiz - 1) * 25, 25);
      this.notify();
      return true;
    } else {
      this.notify();
      return false;
    }
  }

  reorderInventory(newOrder) {
    this.data.inventoryClueOrder = [...newOrder];
    this.notify();
  }

  setEnigmaSlots(slots) {
    this.data.enigmaSlotArrangement = [...slots];
    this.notify();
  }

  completeEnigma() {
    this.data.enigmaFinalResolvido = true;
    this.data.gameCompleted = true;
    this.stopTimer();
    this.notify();
  }

  getCollectedTreasuresCount() {
    return this.data.locations.filter(l => l.tesouroColetado).length;
  }

  getCollectedCluesCount() {
    return this.data.locations.filter(l => l.pistaStatus === 'completa').length;
  }

  areAllLocationsCompleted() {
    return this.data.locations.every(l => l.status === 'concluido');
  }

  getFormattedTime() {
    const s = this.data.elapsedSeconds;
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  normalizeLocationProgress() {
    if (!Array.isArray(this.data.locations)) return;

    this.data.locations.forEach((location, index) => {
      if (location.status === 'concluido' || location.tesouroColetado || location.quizRespondido) {
        location.status = 'concluido';
        location.tesouroColetado = true;
        location.quizRespondido = true;
        location.pistaStatus = 'completa';
      }
    });

    for (let i = 0; i < this.data.locations.length; i++) {
      const location = this.data.locations[i];

      if (i === 0) {
        if (location.status !== 'concluido' && location.status !== 'em_andamento') {
          location.status = 'disponivel';
        }
        continue;
      }

      const previous = this.data.locations[i - 1];
      const previousCompleted = previous.status === 'concluido' || previous.tesouroColetado || previous.quizRespondido;

      if (previousCompleted) {
        if (location.status !== 'concluido') {
          location.status = location.status === 'em_andamento' ? 'em_andamento' : 'disponivel';
        }
      } else if (location.status !== 'concluido') {
        location.status = 'bloqueado';
        location.quizRespondido = false;
        location.tesouroColetado = false;
        location.pistaStatus = 'bloqueada';
      }
    }

    const selected = this.data.locations.find(location => location.id === this.data.currentLocationId);
    if (!selected || selected.status === 'bloqueado') {
      const firstAvailable = this.data.locations.find(location => location.status !== 'bloqueado') || this.data.locations[0];
      this.data.currentLocationId = firstAvailable.id;
    }

    this.saveToStorage();
  }
}

export const gameState = new GameState();
