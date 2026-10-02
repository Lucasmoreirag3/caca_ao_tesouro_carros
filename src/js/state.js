/**
 * Gerenciador de Estado Global e Persistência Local (LocalStorage)
 * Atende ao Requisito 4.7 (Salvamento Automático) do documento SENAI.
 */

import { LOCATIONS } from './locations.js';
import { CHARACTERS } from './characters.js';

const STORAGE_KEY = 'caca_ao_tesouro_carros_save_v1';

export class GameState {
  constructor() {
    this.listeners = [];
    this.resetToDefaults();
    this.loadFromStorage();
  }

  resetToDefaults() {
    this.data = {
      characterId: 'mcqueen',
      currentLocationId: 1, // Local selecionado/focado
      activeScreen: 'home', // home, tutorial, map, quiz, inventory, enigma, victory
      startTime: Date.now(),
      elapsedSeconds: 0,
      timerRunning: false,
      locations: LOCATIONS.map(loc => ({
        id: loc.id,
        status: loc.id === 1 ? 'disponivel' : 'bloqueado', // disponivel, bloqueado, em_andamento, concluido
        quizRespondido: false,
        tentativasQuiz: 0,
        tesouroColetado: false,
        pistaStatus: 'bloqueada' // bloqueada, incompleta, completa
      })),
      // Pistas na ordem atual do inventário (para reordenação drag & drop)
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
      if (saved) {
        const parsed = JSON.parse(saved);
        this.data = { ...this.data, ...parsed };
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
      // Tem progresso se algum ponto foi concluído ou tempo decorrido > 0
      return parsed.locations.some(l => l.status === 'concluido' || l.tesouroColetado) || parsed.elapsedSeconds > 10;
    } catch {
      return false;
    }
  }

  resetGame() {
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

  // Obter status de um local
  getLocationState(id) {
    return this.data.locations.find(l => l.id === id);
  }

  // Abrir / focar em um local no mapa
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

  // Responder Quiz de um local
  answerQuiz(locationId, isCorrect) {
    const locState = this.getLocationState(locationId);
    if (!locState) return false;

    locState.tentativasQuiz++;

    if (isCorrect) {
      locState.quizRespondido = true;
      locState.tesouroColetado = true;
      locState.pistaStatus = 'completa';
      locState.status = 'concluido';

      // Desbloquear próximo ponto sequencial
      const nextLocation = this.data.locations.find(l => l.id === locationId + 1);
      if (nextLocation && nextLocation.status === 'bloqueado') {
        nextLocation.status = 'disponivel';
      }

      this.data.score += Math.max(100 - (locState.tentativasQuiz - 1) * 25, 25);
      this.notify();
      return true;
    } else {
      this.notify();
      return false;
    }
  }

  // Reordenar pistas no inventário
  reorderInventory(newOrder) {
    this.data.inventoryClueOrder = [...newOrder];
    this.notify();
  }

  // Atualizar slots de montagem do Enigma Final
  setEnigmaSlots(slots) {
    this.data.enigmaSlotArrangement = [...slots];
    this.notify();
  }

  // Concluir Enigma Final
  completeEnigma() {
    this.data.enigmaFinalResolvido = true;
    this.data.gameCompleted = true;
    this.stopTimer();
    this.notify();
  }

  // Total de tesouros coletados
  getCollectedTreasuresCount() {
    return this.data.locations.filter(l => l.tesouroColetado).length;
  }

  // Total de pistas coletadas completas
  getCollectedCluesCount() {
    return this.data.locations.filter(l => l.pistaStatus === 'completa').length;
  }

  // Verifica se todos os 5 locais foram concluídos
  areAllLocationsCompleted() {
    return this.data.locations.every(l => l.status === 'concluido');
  }

  // Formatador de tempo amigável (MM:SS)
  getFormattedTime() {
    const s = this.data.elapsedSeconds;
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
}

export const gameState = new GameState();
