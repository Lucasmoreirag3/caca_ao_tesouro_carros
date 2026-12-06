/**
 * Aplicação Principal - Caça ao Tesouro: Os Carros de Radiator Springs
 * Integra os 5 Minijogos Exclusivos + Quiz dos Guardiões (OBR) + Recompensas (DES).
 */

import { CHARACTERS, getCharacterById } from './personagens.js';
import { LOCATIONS } from './locais.js';
import { gameState } from './estado.js';
import { sounds } from './som.js';
import { geoManager } from './geolocalizacao.js';
import { pwaManager } from './aplicativo-progressivo.js';
import { renderInventory } from './inventario.js';
import { renderEnigma } from './enigmas.js';
import confetti from 'canvas-confetti';

class TreasureHuntApp {
  constructor() {
    this.appContainer = document.getElementById('app');
    this.currentQuizLocation = null;
    this.selectedQuizOption = null;
    this.quizSubmitted = false;
    this.lastAnswerResult = null;
    this.challengeState = null;
    this.boundChallengeKeyHandler = null;
    this.challengeTimer = null;
    this.challengeTimerLocation = null;
    this.racerAnimFrame = null;
    this.racerLastTick = 0;

    this.init();
  }

  init() {
    this.setupGlobalEvents();
    this.updateHud();
    this.updateNetworkStatus();
    this.renderCurrentScreen();

    gameState.subscribe(() => {
      this.updateHud();
      this.renderCurrentScreen();
    });

    pwaManager.subscribe(({ isOnline, canInstall }) => {
      this.updateNetworkStatus(isOnline, canInstall);
    });
  }

  updateHud() {
    const char = getCharacterById(gameState.data.characterId) || CHARACTERS[0];
    const hudCharName = document.querySelector('.hud-char-name');
    const hudTimer = document.getElementById('hud-timer-display');
    const hudClueCount = document.getElementById('hud-clue-count');

    if (hudCharName) hudCharName.textContent = char ? char.name : 'Piloto';
    if (hudTimer) hudTimer.textContent = gameState.getFormattedTime();
    if (hudClueCount) {
      const clues = gameState.getCollectedCluesCount();
      hudClueCount.textContent = `${clues}/5`;
    }
  }

  updateNetworkStatus(isOnline = navigator.onLine, canInstall = false) {
    const badge = document.getElementById('network-status-badge');
    if (!badge) return;

    const dot = badge.querySelector('.dot');
    const label = badge.querySelector('.network-label');

    badge.classList.toggle('is-online', isOnline);
    badge.classList.toggle('is-offline', !isOnline);

    if (dot) {
      dot.textContent = '●';
      dot.setAttribute('aria-hidden', 'true');
    }
    if (label) {
      label.textContent = isOnline ? 'Online' : 'Offline';
    }
    if (canInstall) {
      badge.title = 'Instalação do app disponível';
    }
  }

  // ==========================================
  // CONFIGURAÇÃO DOS 5 MINIJOGOS EXCLUSIVOS
  // ==========================================
  getChallengeVisualTheme(locationId) {
    const themes = {
      1: { boardClass: 'challenge-board--cafe', wall: '🧱', traffic: '🚚', goal: '☕', player: '🏎️' },
      2: { boardClass: 'challenge-board--tires', wall: '🧱', traffic: '🚜', goal: '🏆', player: '🏎️' },
      3: { boardClass: 'challenge-board--junkyard', wall: '🪵', traffic: '🚜', goal: '🪝', player: '🚙' },
      4: { boardClass: 'challenge-board--motel', wall: '🎪', traffic: '🚐', goal: '✨', player: '🏎️' },
      5: { boardClass: 'challenge-board--garage', wall: '🧰', traffic: '🏁', goal: '💎', player: '🏎️' }
    };
    return themes[locationId] || themes[1];
  }

  generateGuaranteedMaze(rows = 15, cols = 15) {
    const grid = Array.from({ length: rows }, () => Array(cols).fill('#'));

    const carve = (x, y) => {
      grid[y][x] = ' ';
      const dirs = [
        [0, -2], [2, 0], [0, 2], [-2, 0]
      ].sort(() => Math.random() - 0.5);

      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx > 0 && ny > 0 && nx < cols - 1 && ny < rows - 1 && grid[ny][nx] === '#') {
          grid[y + dy / 2][x + dx / 2] = ' ';
          carve(nx, ny);
        }
      }
    };

    carve(1, 1);

    const walls = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (grid[y][x] === '#') walls.push({ x, y });
      }
    }

    return {
      rows,
      cols,
      player: { x: 1, y: 1 },
      goal: { x: cols - 2, y: rows - 2 },
      walls
    };
  }

  getChallengeConfig(locationId) {
    const configs = {
      1: {
        type: 'racer',
        title: 'Etapa 1: Corrida na Rota 66 (Traffic Racer)',
        objective: 'Desvie do trânsito pelas 6 faixas durante 20 segundos!',
        scene: 'Rodovia 66 em frente ao Café V8 da Flo',
        rows: 12,
        cols: 6,
        timeLimit: 20,
        lives: 3,
        speed: 1,
        raceDuration: 20,
        player: { x: 2, y: 11 },
        traffic: [
          { x: 0, y: 1 },
          { x: 2, y: 4 },
          { x: 4, y: 2 },
          { x: 5, y: 7 },
          { x: 1, y: 8 }
        ]
      },
      2: {
        type: 'maze',
        dynamicMaze: true,
        title: 'Etapa 1: Grande Labirinto da Casa Della Tires',
        objective: 'Encontre o caminho correto pelos corredores até o troféu 🏆 antes do tempo acabar!',
        scene: 'Labirinto gigante 15x15 nos fundos da oficina de Luigi & Guido',
        rows: 15,
        cols: 15,
        timeLimit: 75,
        lives: 3,
        speed: 1,
        playerGlyph: '🏎️',
        goalGlyph: '🏆',
        wallGlyph: '🧱',
        trafficGlyph: '🚜',
        player: { x: 1, y: 1 },
        goal: { x: 13, y: 13 },
        walls: [],
        traffic: []
      },
      3: {
        type: 'memory',
        title: 'Etapa 1: Memória da Oficina do Mate',
        objective: 'Encontre todos os 8 pares dos amigos de Radiator Springs antes do tempo acabar.',
        scene: 'Mural de lembranças do Ferro-Velho do Mate',
        rows: 4,
        cols: 4,
        timeLimit: 50,
        lives: 5,
        speed: 1,
        cards: [
          '🏎️ McQueen', '🪝 Mate', '💙 Sally', '🏁 Doc',
          '🇮🇹 Luigi', '🔧 Guido', '🎨 Ramone', '☕ Flo',
          '🏎️ McQueen', '🪝 Mate', '💙 Sally', '🏁 Doc',
          '🇮🇹 Luigi', '🔧 Guido', '🎨 Ramone', '☕ Flo'
        ]
      },
      4: {
        type: 'wordsearch',
        title: 'Etapa 1: Caça-Palavras Luminoso de Neon',
        objective: 'Clique na primeira e na última letra de cada palavra escondida na placa da Sally.',
        scene: 'Letreiro de Neon do Cozy Cone Motel',
        rows: 10,
        cols: 10,
        timeLimit: 60,
        lives: 3,
        speed: 1,
        words: ['MCQUEEN', 'MATER', 'SALLY', 'HUDSON', 'LUIGI', 'GUIDO', 'RAMONE', 'ROTA'],
        grid: [
          'MCQUEENXYZ',
          'ZAMATERWQC',
          'WSALLYKLDO',
          'XHUDSONABC',
          'LUIGIFXQRP',
          'GUIDOANVEX',
          'RAMONEZCTX',
          'PISTONCUPA',
          'ROTA66NEON',
          'RADIATORSZ'
        ]
      },
      5: {
        type: 'maze',
        invertedControls: true,
        title: 'Etapa 1: Contra-Esterço de Willy’s Butte (Doc Hudson)',
        objective: '⚠️ DIREÇÃO INVERTIDA: Esquerda vai para a Direita e Cima vai para Baixo! Chegue ao cofre 💎!',
        scene: 'Pista de terra batida do Fabulous Hudson Hornet #51',
        rows: 7,
        cols: 8,
        timeLimit: 45,
        lives: 3,
        speed: 1,
        playerGlyph: '🏎️',
        goalGlyph: '💎',
        wallGlyph: '🪨',
        trafficGlyph: '🏁',
        player: { x: 0, y: 0 },
        goal: { x: 7, y: 6 },
        walls: [
          { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 },
          { x: 3, y: 2 }, { x: 3, y: 3 }, { x: 3, y: 4 }, { x: 3, y: 5 },
          { x: 5, y: 1 }, { x: 5, y: 2 }, { x: 5, y: 3 },
          { x: 6, y: 5 }, { x: 7, y: 5 }
        ],
        traffic: [
          { x: 2, y: 6, dir: { x: 0, y: -1 }, range: 3 },
          { x: 4, y: 0, dir: { x: 0, y: 1 }, range: 4 },
          { x: 6, y: 1, dir: { x: 0, y: 1 }, range: 3 }
        ]
      }
    };

    const base = configs[locationId] || configs[1];
    if (base.dynamicMaze && this.challengeState && this.challengeState.locationId === locationId && this.challengeState.customWalls) {
      return {
        ...base,
        player: this.challengeState.customPlayer,
        goal: this.challengeState.customGoal,
        walls: this.challengeState.customWalls
      };
    }
    return base;
  }

  getChallengeStateForLocation(locationId) {
    const config = this.getChallengeConfig(locationId);
    if (!this.challengeState || this.challengeState.locationId !== locationId) {
      const generated = config.dynamicMaze ? this.generateGuaranteedMaze(config.rows, config.cols) : null;
      const startPlayer = generated ? generated.player : (config.player ? { ...config.player } : { x: 0, y: 0 });
      const startGoal = generated ? generated.goal : config.goal;
      const startWalls = generated ? generated.walls : config.walls;

      this.challengeState = {
        locationId,
        type: config.type,
        customPlayer: startPlayer,
        customGoal: startGoal,
        customWalls: startWalls,
        player: { ...startPlayer },
        traffic: config.traffic
          ? config.traffic.map((item, idx) => ({
              ...item,
              originX: item.x,
              originY: item.y,
              lane: item.x,
              yPct: -15 - idx * 24,
              colorIdx: idx % 5
            }))
          : [],
        tilt: 0,
        shake: false,
        cards: config.cards ? [...config.cards].sort(() => Math.random() - 0.5) : [],
        revealed: config.cards ? Array(config.cards.length).fill(false) : [],
        picked: [],
        foundWords: [],
        wordSelection: null,
        foundCells: [],
        raceDistance: 0,
        completed: false,
        crashed: false,
        timeLeft: config.timeLimit,
        lives: config.lives,
        speed: config.speed,
        score: 0,
        message: config.objective
      };
    }
    return this.challengeState;
  }

  startChallengeTimer(locationId) {
    this.stopChallengeTimer();
    this.challengeTimerLocation = locationId;
    const config = this.getChallengeConfig(locationId);

    if (config.type === 'racer') {
      this.racerLastTick = performance.now();
      const loop = (now) => {
        const state = this.getChallengeStateForLocation(locationId);
        if (!state || state.completed || state.crashed || gameState.data.activeScreen !== 'quiz' || this.currentQuizLocation !== locationId) {
          this.stopChallengeTimer();
          return;
        }

        const dt = Math.min(0.05, (now - this.racerLastTick) / 1000);
        this.racerLastTick = now;

        state.raceDistance = (state.raceDistance || 0) + dt;
        state.timeLeft = Math.max(0, Math.ceil(config.raceDuration - state.raceDistance));
        state.speed = Number((1 + state.raceDistance / 10).toFixed(1));
        state.score = Math.floor(state.raceDistance * 25);

        const baseVel = 36 + state.raceDistance * 2.2;
        state.traffic.forEach(car => {
          car.yPct += baseVel * dt;
          if (car.yPct > 108) {
            car.yPct = -12 - Math.random() * 25;
            car.lane = Math.floor(Math.random() * config.cols);
            car.colorIdx = Math.floor(Math.random() * 5);
          }
        });

        const playerLane = state.player.x;
        const hitCar = state.traffic.find(car => car.lane === playerLane && car.yPct > 73 && car.yPct < 91);
        if (hitCar) {
          hitCar.yPct = -25 - Math.random() * 20;
          hitCar.lane = Math.floor(Math.random() * config.cols);
          state.lives = Math.max(0, state.lives - 1);
          state.shake = true;
          setTimeout(() => { state.shake = false; }, 350);
          sounds.playError();

          if (state.lives <= 0) {
            state.crashed = true;
            state.message = '💥 Motor superaquecido! Clique em "Reiniciar fase" para correr de novo.';
            this.stopChallengeTimer();
            this.renderQuizScreen();
            return;
          } else {
            state.message = `💥 Raspão no para-choque! Restam ${state.lives} vida(s)!`;
          }
        } else {
          state.message = `🔥 Velocidade ${Math.round(95 + state.raceDistance * 6)} km/h — segure firme!`;
        }

        if (state.raceDistance >= config.raceDuration) {
          this.completeMinigameStage(locationId, '🏆 Bandeirada final! Você dominou a Rota 66!');
          return;
        }

        this.updateRacerDom(state, config);
        this.racerAnimFrame = requestAnimationFrame(loop);
      };

      this.racerAnimFrame = requestAnimationFrame(loop);
      return;
    }

    this.challengeTimer = setInterval(() => {
      const state = this.getChallengeStateForLocation(locationId);
      if (!state || state.completed || state.crashed) {
        this.stopChallengeTimer();
        return;
      }

      state.timeLeft = Math.max(0, state.timeLeft - 1);
      if (state.timeLeft <= 0) {
        state.crashed = true;
        state.message = '⏰ O tempo esgotou! Clique em "Reiniciar fase" para tentar novamente.';
        sounds.playError();
        this.stopChallengeTimer();
      }

      if (gameState.data.activeScreen === 'quiz' && this.currentQuizLocation === locationId) {
        this.renderQuizScreen();
      }
    }, 1000);
  }

  stopChallengeTimer() {
    if (this.challengeTimer) {
      clearInterval(this.challengeTimer);
      this.challengeTimer = null;
    }
    if (this.racerAnimFrame) {
      cancelAnimationFrame(this.racerAnimFrame);
      this.racerAnimFrame = null;
    }
    this.challengeTimerLocation = null;
  }

  updateRacerDom(state, config) {
    const stage = document.getElementById('racer-live-stage');
    if (!stage) {
      this.renderQuizScreen();
      return;
    }

    const timeEl = document.getElementById('hud-racer-time');
    const scoreEl = document.getElementById('hud-racer-score');
    const speedEl = document.getElementById('hud-racer-speed');
    const livesEl = document.getElementById('hud-racer-lives');
    const progText = document.getElementById('racer-prog-text');
    const progBar = document.getElementById('racer-prog-bar');
    const msgEl = document.getElementById('racer-live-msg');

    if (timeEl) timeEl.textContent = `${state.timeLeft}s`;
    if (scoreEl) scoreEl.textContent = state.score;
    if (speedEl) speedEl.textContent = `${Math.round(95 + state.raceDistance * 6)} km/h`;
    if (livesEl) livesEl.textContent = '❤️'.repeat(state.lives) || '💀';
    if (progText) progText.textContent = `${Math.min(config.raceDuration, Math.ceil(state.raceDistance))} / ${config.raceDuration}s`;
    if (progBar) progBar.style.width = `${Math.min(100, (state.raceDistance / config.raceDuration) * 100)}%`;
    if (msgEl) msgEl.textContent = state.message;

    stage.classList.toggle('is-shaking', !!state.shake);

    const playerEl = document.getElementById('racer-player-entity');
    if (playerEl) {
      const lanePct = ((state.player.x + 0.5) / config.cols) * 100;
      playerEl.style.left = `${lanePct}%`;
      playerEl.style.transform = `translateX(-50%) rotate(${(state.tilt || 0) * 10}deg)`;
    }

    state.traffic.forEach((car, idx) => {
      const el = document.getElementById(`racer-enemy-${idx}`);
      if (!el) return;
      const progress = Math.max(0, Math.min(1, car.yPct / 100));
      const roadSpread = 0.44 + progress * 0.56;
      const rawLane = (car.lane + 0.5) / config.cols - 0.5;
      const xPct = 50 + rawLane * 100 * roadSpread;
      const scale = 0.38 + progress * 0.78;

      el.style.left = `${xPct}%`;
      el.style.top = `${car.yPct}%`;
      el.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      el.style.zIndex = Math.round(10 + progress * 30);
      el.style.opacity = car.yPct < -2 ? '0' : '1';
    });
  }

  completeMinigameStage(locationId, msg) {
    const state = this.getChallengeStateForLocation(locationId);
    state.completed = true;
    state.score += 100;
    state.message = msg;
    this.stopChallengeTimer();
    sounds.playSuccess();
    confetti({ particleCount: 45, spread: 60, origin: { y: 0.65 } });
    this.renderQuizScreen();
  }

  isWallAt(pos, walls) {
    return !!walls && walls.some(cell => cell.x === pos.x && cell.y === pos.y);
  }

  isTrafficAt(pos, traffic) {
    return !!traffic && traffic.some(cell => cell.x === pos.x && cell.y === pos.y);
  }

  advanceMazeGuards(locationId) {
    const state = this.getChallengeStateForLocation(locationId);
    const config = this.getChallengeConfig(locationId);
    if (!config.traffic || config.traffic.length === 0) return;

    state.traffic = state.traffic.map(guard => {
      const nextX = guard.x + guard.dir.x;
      const nextY = guard.y + guard.dir.y;
      const hitWall = this.isWallAt({ x: nextX, y: nextY }, config.walls);
      const out = nextX < 0 || nextY < 0 || nextX >= config.cols || nextY >= config.rows;
      const far = Math.abs(nextX - guard.originX) > guard.range || Math.abs(nextY - guard.originY) > guard.range;

      if (hitWall || out || far) {
        guard.dir = { x: -guard.dir.x, y: -guard.dir.y };
      } else {
        guard.x = nextX;
        guard.y = nextY;
      }
      return guard;
    });

    if (this.isTrafficAt(state.player, state.traffic)) {
      state.lives = Math.max(0, state.lives - 1);
      sounds.playError();
      state.player = { ...config.player };
      if (state.lives <= 0) {
        state.crashed = true;
        state.message = '💥 Sem vidas restantes! Reinicie o desafio.';
        this.stopChallengeTimer();
      } else {
        state.message = `💥 Um obstáculo bloqueou você! Restam ${state.lives} vida(s).`;
      }
    }
  }

  handleChallengeMove(locationId, dx, dy) {
    const state = this.getChallengeStateForLocation(locationId);
    const config = this.getChallengeConfig(locationId);
    if (state.completed || state.crashed) return;

    if (config.type === 'racer') {
      const nextX = Math.max(0, Math.min(config.cols - 1, state.player.x + dx));
      if (nextX !== state.player.x) {
        state.tilt = dx;
        state.player.x = nextX;
        sounds.playDrift();
        setTimeout(() => { state.tilt = 0; }, 180);
      }
      return;
    }

    if (config.type !== 'maze') return;

    const moveX = config.invertedControls ? -dx : dx;
    const moveY = config.invertedControls ? -dy : dy;
    const next = { x: state.player.x + moveX, y: state.player.y + moveY };

    if (next.x < 0 || next.y < 0 || next.x >= config.cols || next.y >= config.rows || this.isWallAt(next, config.walls)) {
      sounds.playError();
      state.message = '🧱 Parede do labirinto! Procure outra passagem.';
      this.renderQuizScreen();
      return;
    }

    sounds.playClick();
    state.player = next;
    state.score += 5;
    state.message = 'Continue seguindo pelos corredores até encontrar a saída!';
    this.advanceMazeGuards(locationId);

    if (state.player.x === config.goal.x && state.player.y === config.goal.y) {
      this.completeMinigameStage(locationId, '🏆 Labirinto vencido! Agora responda à pergunta do Guardião.');
      return;
    }
    this.renderQuizScreen();
  }

  handleMemoryCardTurn(locationId, cardIndex) {
    const state = this.getChallengeStateForLocation(locationId);
    if (state.completed || state.crashed || state.revealed[cardIndex] || state.picked.length >= 2) return;

    sounds.playClick();
    state.revealed[cardIndex] = true;
    state.picked.push(cardIndex);

    if (state.picked.length === 2) {
      const [i1, i2] = state.picked;
      if (state.cards[i1] === state.cards[i2]) {
        state.score += 25;
        state.message = `🎉 Par encontrado: ${state.cards[i1]}!`;
        state.picked = [];
        sounds.playSuccess();
      } else {
        state.message = '❌ Cartas diferentes! Memorize as posições.';
        setTimeout(() => {
          state.revealed[i1] = false;
          state.revealed[i2] = false;
          state.picked = [];
          this.renderQuizScreen();
        }, 550);
      }
    }

    if (state.revealed.every(Boolean)) {
      this.completeMinigameStage(locationId, '🧠 Memória completa! Agora responda ao desafio do Mate.');
      return;
    }
    this.renderQuizScreen();
  }

  handleWordSearchClick(locationId, row, col) {
    const state = this.getChallengeStateForLocation(locationId);
    const config = this.getChallengeConfig(locationId);
    if (state.completed || state.crashed) return;

    sounds.playClick();
    if (!state.wordSelection) {
      state.wordSelection = { row, col };
      state.message = 'Letra inicial marcada! Agora clique na última letra da palavra.';
    } else {
      const first = state.wordSelection;
      const dx = col - first.col;
      const dy = row - first.row;
      const isStraight = dx === 0 || dy === 0 || Math.abs(dx) === Math.abs(dy);

      if (!isStraight) {
        state.wordSelection = { row, col };
        state.message = 'Escolha letras em linha reta (horizontal, vertical ou diagonal).';
        this.renderQuizScreen();
        return;
      }

      const stepX = dx === 0 ? 0 : dx / Math.abs(dx);
      const stepY = dy === 0 ? 0 : dy / Math.abs(dy);
      const len = Math.max(Math.abs(dx), Math.abs(dy)) + 1;
      const letters = [];
      const cells = [];

      for (let i = 0; i < len; i++) {
        const y = first.row + stepY * i;
        const x = first.col + stepX * i;
        letters.push(config.grid[y]?.[x] || '');
        cells.push(`${x}-${y}`);
      }

      const wordFwd = letters.join('');
      const wordRev = [...letters].reverse().join('');
      const found = config.words.find(w => !state.foundWords.includes(w) && (w === wordFwd || w === wordRev));

      if (found) {
        state.foundWords.push(found);
        state.foundCells.push(...cells);
        state.score += 30;
        state.message = `✨ Palavra iluminada no neon: ${found}!`;
        sounds.playSuccess();
      } else {
        state.message = 'Essa sequência não está na lista. Tente outra!';
      }

      state.wordSelection = null;

      if (state.foundWords.length === config.words.length) {
        this.completeMinigameStage(locationId, '💡 Todas as palavras encontradas! Agora responda à Sally.');
        return;
      }
    }
    this.renderQuizScreen();
  }

  bindChallengeKeyboard(locationId) {
    if (this.boundChallengeKeyHandler) {
      document.removeEventListener('keydown', this.boundChallengeKeyHandler);
    }

    this.boundChallengeKeyHandler = (event) => {
      if (gameState.data.activeScreen !== 'quiz') return;
      const config = this.getChallengeConfig(locationId);
      if (config.type !== 'racer' && config.type !== 'maze') return;

      const keyMap = {
        ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
        w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
        W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0]
      };
      const action = keyMap[event.key];
      if (!action) return;
      event.preventDefault();
      this.handleChallengeMove(locationId, action[0], action[1]);
    };

    document.addEventListener('keydown', this.boundChallengeKeyHandler);
  }

  // ==========================================
  // TELA 4: MINIJOGO + QUIZ DOS GUARDIÕES (OBR)
  // ==========================================
  openQuizForLocation(locId) {
    this.currentQuizLocation = locId;
    this.selectedQuizOption = null;
    this.quizSubmitted = false;
    this.lastAnswerResult = null;
    this.challengeState = null;
    gameState.setScreen('quiz');
  }

  renderQuizScreen() {
    const mainContent = document.getElementById('main-content');
    const loc = LOCATIONS.find(l => l.id === this.currentQuizLocation) || LOCATIONS[0];
    const char = getCharacterById(gameState.data.characterId) || CHARACTERS[0];
    const config = this.getChallengeConfig(loc.id);
    const challenge = this.getChallengeStateForLocation(loc.id);
    const theme = this.getChallengeVisualTheme(loc.id);

    if (challenge.completed) {
      this.stopChallengeTimer();

      const optionsHtml = loc.quiz.alternativas.map(alt => {
        const isSelected = this.selectedQuizOption === alt.id;
        let stateClass = '';
        if (this.quizSubmitted) {
          if (alt.id === loc.quiz.correta) stateClass = 'is-correct';
          else if (isSelected) stateClass = 'is-wrong';
        } else if (isSelected) {
          stateClass = 'is-selected';
        }

        return `
          <button
            type="button"
            class="quiz-option-btn ${stateClass}"
            data-option-id="${alt.id}"
            ${this.quizSubmitted && this.lastAnswerResult ? 'disabled' : ''}
          >
            <span class="option-letter">${alt.id.toUpperCase()}</span>
            <span class="option-text">${alt.texto}</span>
          </button>
        `;
      }).join('');

      let feedbackHtml = '';
      if (this.quizSubmitted) {
        if (this.lastAnswerResult) {
          feedbackHtml = `
            <div id="quiz-feedback-box" class="quiz-feedback-box feedback-success show" role="alert" aria-live="polite">
              <div class="feedback-content">
                <span class="feedback-badge">🏁 DESAFIO & QUIZ CONCLUÍDOS!</span>
                <p class="feedback-speech">${loc.quiz.feedbackAcerto}</p>
                <div class="reward-spotlight animate-pop">
                  <div class="spotlight-visual">${loc.tesouro.iconeSvg}</div>
                  <div class="spotlight-info">
                    <span class="spotlight-tag">RELÍQUIA ADQUIRIDA (${loc.tesouro.raridade})</span>
                    <h4>${loc.tesouro.nome}</h4>
                    <p>${loc.tesouro.narrativa}</p>
                    <div class="clue-unlocked-banner">
                      <strong>🔑 Pista Desbloqueada:</strong> "${loc.pista.fragmento}"
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `;
        } else {
          feedbackHtml = `
            <div id="quiz-feedback-box" class="quiz-feedback-box feedback-error show" role="alert" aria-live="polite">
              <div class="feedback-content">
                <span class="feedback-badge">⚠️ RESPOSTA INCORRETA</span>
                <p class="feedback-speech">${loc.quiz.feedbackErro}</p>
              </div>
            </div>
          `;
        }
      }

      mainContent.innerHTML = `
        <section class="screen-quiz" aria-labelledby="quiz-question-heading">
          <div class="quiz-container">
            <header class="quiz-header">
              <div class="quiz-meta-bar">
                <span class="quiz-location-badge">${loc.icon} ${loc.name}</span>
                <span class="quiz-guardian-tag">Guardião: <strong>${loc.quiz.guardiao}</strong></span>
                <span class="quiz-pilot-tag">Etapa 2/2: <strong>Quiz Oficial</strong></span>
              </div>
              <h2 id="quiz-question-heading" class="quiz-question">${loc.quiz.pergunta}</h2>
            </header>

            <div class="quiz-options-grid">
              ${optionsHtml}
            </div>

            ${feedbackHtml}

            <div class="quiz-actions-bar">
              ${!this.quizSubmitted ? `
                <button type="button" class="btn btn-primary btn-glow" id="btn-submit-quiz" ${!this.selectedQuizOption ? 'disabled' : ''}>
                  ✅ Confirmar Resposta
                </button>
              ` : this.lastAnswerResult ? `
                <button type="button" class="btn btn-primary btn-glow btn-lg" id="btn-quiz-advance">
                  Continuar Jornada no Mapa 🗺️
                </button>
              ` : `
                <button type="button" class="btn btn-warning" id="btn-retry-quiz">
                  🔄 Tentar Responder Novamente
                </button>
              `}
              <button type="button" class="btn btn-outline" id="btn-quiz-back-map">← Voltar ao Mapa</button>
            </div>
          </div>
        </section>
      `;

      mainContent.querySelectorAll('.quiz-option-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (this.quizSubmitted && this.lastAnswerResult) return;
          sounds.playClick();
          this.selectedQuizOption = btn.dataset.optionId;
          this.quizSubmitted = false;
          this.renderQuizScreen();
        });
      });

      mainContent.querySelector('#btn-submit-quiz')?.addEventListener('click', () => {
        if (!this.selectedQuizOption) return;
        this.quizSubmitted = true;
        const isCorrect = this.selectedQuizOption === loc.quiz.correta;
        this.lastAnswerResult = isCorrect;
        gameState.answerQuiz(loc.id, isCorrect);

        if (isCorrect) {
          sounds.playSuccess();
          confetti({ particleCount: 70, spread: 75, origin: { y: 0.6 } });
        } else {
          sounds.playError();
        }
        this.renderQuizScreen();
      });

      mainContent.querySelector('#btn-retry-quiz')?.addEventListener('click', () => {
        sounds.playClick();
        this.selectedQuizOption = null;
        this.quizSubmitted = false;
        this.renderQuizScreen();
      });

      mainContent.querySelector('#btn-quiz-advance')?.addEventListener('click', () => {
        sounds.playEngineRev();
        gameState.setScreen('map');
      });

      mainContent.querySelector('#btn-quiz-back-map')?.addEventListener('click', () => {
        sounds.playClick();
        gameState.setScreen('map');
      });

      return;
    }

    let gameBodyHtml = '';

    if (config.type === 'racer') {
      const enemyColors = ['#ef4444', '#3b82f6', '#f59e0b', '#10b981', '#a855f7'];
      const enemyTags = ['95', '84', '43', '76', '28'];

      const enemiesHtml = challenge.traffic.map((car, idx) => {
        const color = enemyColors[car.colorIdx % enemyColors.length];
        const num = enemyTags[car.colorIdx % enemyTags.length];
        return `
          <div id="racer-enemy-${idx}" class="racer-enemy-3d" style="left:50%; top:-20%;">
            <svg viewBox="0 0 120 140" class="racer-car-svg" aria-hidden="true">
              <ellipse cx="60" cy="126" rx="48" ry="10" fill="rgba(0,0,0,0.65)"/>
              <path d="M24 58 L34 26 Q60 18 86 26 L96 58 L102 108 Q96 122 60 124 Q24 122 18 108 Z" fill="${color}" stroke="#ffffff" stroke-width="2.5"/>
              <path d="M36 54 L42 32 Q60 27 78 32 L84 54 Z" fill="#0f172a" stroke="#94a3b8" stroke-width="2"/>
              <rect x="34" y="76" width="52" height="24" rx="6" fill="#f8fafc"/>
              <text x="60" y="93" text-anchor="middle" font-size="15" font-weight="900" fill="#0f172a">${num}</text>
              <rect x="22" y="104" width="22" height="8" rx="3" fill="#ff1744"/>
              <rect x="76" y="104" width="22" height="8" rx="3" fill="#ff1744"/>
              <rect x="20" y="114" width="16" height="14" rx="4" fill="#111"/>
              <rect x="84" y="114" width="16" height="14" rx="4" fill="#111"/>
            </svg>
          </div>
        `;
      }).join('');

      gameBodyHtml = `
        <div class="traffic-racer-layout">
          <aside class="traffic-racer-info">
            <strong>🏜️ ROTA 66</strong>
            <span>Pista de 6 faixas</span>
            <span>⬅️ ➡️ ou A / D</span>
            <span>Desvie dos rivais!</span>
          </aside>

          <div id="racer-live-stage" class="racer-scenic-stage">
            <div class="racer-sky">
              <div class="racer-sun"></div>
              <svg class="racer-mountains" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">
                <polygon points="0,120 55,48 95,72 150,25 205,78 265,35 320,82 385,20 445,74 510,40 565,78 600,52 600,120" fill="#7c2d12"/>
                <polygon points="0,120 80,68 145,88 230,52 310,90 410,48 495,85 600,65 600,120" fill="#9a3412" opacity="0.85"/>
              </svg>
            </div>

            <div class="racer-ground">
              <div class="racer-asphalt">
                <div class="racer-lane-lines"></div>
              </div>

              <div class="racer-entities-layer">
                ${enemiesHtml}
                <div id="racer-player-entity" class="racer-player-3d" style="left: 41.6%;">
                  <div class="racer-exhaust-flame"></div>
                  ${char.svg}
                </div>
              </div>
            </div>
          </div>

          <aside class="traffic-racer-distance">
            <span>DISTÂNCIA</span>
            <strong id="racer-prog-text">0 / ${config.raceDuration}s</strong>
            <div class="traffic-racer-progress"><i id="racer-prog-bar" style="width:0%"></i></div>
            <small>Sobreviva até o fim!</small>
          </aside>
        </div>

        <div class="challenge-controls traffic-racer-controls">
          <div class="challenge-controls-row">
            <button type="button" class="btn btn-outline" data-move="left">⬅️ Esquerda (A)</button>
            <button type="button" class="btn btn-outline" data-move="right">Direita (D) ➡️</button>
          </div>
        </div>
      `;
    } else if (config.type === 'memory') {
      const memoryCards = challenge.cards.map((value, index) => {
        const isRevealed = challenge.revealed[index];
        return `
          <button type="button" class="memory-card ${isRevealed ? 'is-revealed' : ''}" data-memory-index="${index}">
            <span>${isRevealed ? value : '❔'}</span>
          </button>
        `;
      }).join('');

      gameBodyHtml = `
        <div class="memory-board" style="grid-template-columns: repeat(${config.cols}, minmax(60px, 1fr));">
          ${memoryCards}
        </div>
      `;
    } else if (config.type === 'wordsearch') {
      const wordGrid = config.grid.map((row, y) => row.split('').map((letter, x) => {
        const key = `${x}-${y}`;
        const isFound = challenge.foundCells.includes(key);
        const isSelected = challenge.wordSelection?.col === x && challenge.wordSelection?.row === y;
        return `<button type="button" class="word-search-cell ${isFound ? 'is-found' : ''} ${isSelected ? 'is-selected' : ''}" data-word-row="${y}" data-word-col="${x}">${letter}</button>`;
      }).join('')).join('');

      const wordsHtml = config.words.map(word =>
        `<span class="word-search-item ${challenge.foundWords.includes(word) ? 'is-found' : ''}">${challenge.foundWords.includes(word) ? '✓' : '•'} ${word}</span>`
      ).join('');

      gameBodyHtml = `
        <div class="word-search-layout">
          <div class="word-search-grid" style="grid-template-columns: repeat(${config.cols}, minmax(30px, 1fr));">${wordGrid}</div>
          <aside class="word-search-list">
            <h3>Palavras (${challenge.foundWords.length}/${config.words.length})</h3>
            ${wordsHtml}
          </aside>
        </div>
      `;
    } else {
      const boardCells = [];
      for (let y = 0; y < config.rows; y++) {
        for (let x = 0; x < config.cols; x++) {
          const isPlayer = challenge.player.x === x && challenge.player.y === y;
          const isGoal = config.goal.x === x && config.goal.y === y;
          const isWall = this.isWallAt({ x, y }, config.walls);
          const isTraffic = this.isTrafficAt({ x, y }, challenge.traffic);
          let markup = '';

          if (isWall) markup = `<span class="challenge-block">${config.wallGlyph}</span>`;
          else if (isGoal) markup = `<span class="challenge-goal">${config.goalGlyph}</span>`;
          else if (isTraffic) markup = `<span class="challenge-traffic">${config.trafficGlyph}</span>`;
          else if (isPlayer) markup = `<span class="challenge-player">${config.playerGlyph}</span>`;

          boardCells.push(`
            <div class="challenge-cell ${isWall ? 'cell-wall' : ''} ${isGoal ? 'cell-goal' : ''} ${isTraffic ? 'cell-traffic' : ''} ${isPlayer ? 'cell-player' : ''}">
              ${markup}
            </div>
          `);
        }
      }

      gameBodyHtml = `
        <div class="challenge-board-wrap">
          <div class="challenge-board ${theme.boardClass}" style="grid-template-columns: repeat(${config.cols}, minmax(24px, 1fr));">
            ${boardCells.join('')}
          </div>
        </div>
        <div class="challenge-controls">
          <button type="button" class="btn btn-outline" data-move="up">↑</button>
          <div class="challenge-controls-row">
            <button type="button" class="btn btn-outline" data-move="left">←</button>
            <button type="button" class="btn btn-outline" data-move="down">↓</button>
            <button type="button" class="btn btn-outline" data-move="right">→</button>
          </div>
        </div>
      `;
    }

    mainContent.innerHTML = `
      <section class="screen-quiz" aria-labelledby="quiz-question-heading">
        <div class="quiz-container ${config.type === 'racer' ? 'traffic-racer-container' : ''}">
          <header class="quiz-header">
            <div class="quiz-meta-bar">
              <span class="quiz-location-badge">${loc.icon} ${loc.name}</span>
              <span class="quiz-guardian-tag">Guardião: <strong>${loc.quiz.guardiao}</strong></span>
              <span class="quiz-pilot-tag">Etapa 1/2: <strong>Desafio Prático</strong></span>
            </div>
            <h2 id="quiz-question-heading" class="quiz-question">${config.title}</h2>
          </header>

          <div class="challenge-hud">
            <div class="challenge-score"><span>⏱️ Tempo</span> <strong id="hud-racer-time">${challenge.timeLeft}s</strong></div>
            <div class="challenge-score"><span>🏁 Pontos</span> <strong id="hud-racer-score">${challenge.score}</strong></div>
            <div class="challenge-score"><span>⚡ Modo</span> <strong id="hud-racer-speed">${config.type === 'racer' ? '100 km/h' : config.invertedControls ? 'Invertido' : `Fase ${loc.id}/5`}</strong></div>
            <div class="challenge-score"><span>❤️ Vidas</span> <strong id="hud-racer-lives">${'❤️'.repeat(challenge.lives) || '💀'}</strong></div>
          </div>

          ${gameBodyHtml}

          <div class="challenge-status">
            <strong>Objetivo:</strong> ${config.objective}<br>
            <span id="racer-live-msg" class="challenge-feedback">${challenge.message}</span>
          </div>

          <div class="quiz-actions-bar">
            <button type="button" class="btn btn-warning" id="btn-reset-challenge">🔄 Reiniciar fase</button>
            <button type="button" class="btn btn-outline" id="btn-quiz-back-map">← Voltar ao Mapa</button>
          </div>
        </div>
      </section>
    `;

    mainContent.querySelectorAll('[data-move]').forEach(btn => {
      const moveMap = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      const [dx, dy] = moveMap[btn.dataset.move] || [0, 0];
      btn.addEventListener('click', () => this.handleChallengeMove(loc.id, dx, dy));
    });

    mainContent.querySelectorAll('.memory-card').forEach(card => {
      card.addEventListener('click', () => this.handleMemoryCardTurn(loc.id, Number(card.dataset.memoryIndex)));
    });

    mainContent.querySelectorAll('.word-search-cell').forEach(cell => {
      cell.addEventListener('click', () => this.handleWordSearchClick(loc.id, Number(cell.dataset.wordRow), Number(cell.dataset.wordCol)));
    });

    if (!this.challengeTimerLocation || this.challengeTimerLocation !== loc.id) {
      this.startChallengeTimer(loc.id);
    }

    this.bindChallengeKeyboard(loc.id);

    mainContent.querySelector('#btn-reset-challenge')?.addEventListener('click', () => {
      sounds.playClick();
      this.challengeState = null;
      this.stopChallengeTimer();
      this.renderQuizScreen();
    });

    mainContent.querySelector('#btn-quiz-back-map')?.addEventListener('click', () => {
      sounds.playClick();
      this.stopChallengeTimer();
      gameState.setScreen('map');
    });
  }

  // ==========================================
  // TELA 5: INVENTÁRIO (DES & OBR)
  // ==========================================
  renderInventoryScreen() {
    this.stopChallengeTimer();
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `<section class="screen-inventory" id="screen-inventory" aria-labelledby="inv-title"></section>`;
    const container = document.getElementById('screen-inventory');
    if (container && typeof renderInventory === 'function') {
      renderInventory(container);
    }
  }

  // ==========================================
  // TELA 6: ENIGMA FINAL (OBR)
  // ==========================================
  renderEnigmaScreen() {
    this.stopChallengeTimer();
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `<section class="screen-enigma" id="screen-enigma" aria-labelledby="enigma-title"></section>`;
    const container = document.getElementById('screen-enigma');
    if (container && typeof renderEnigma === 'function') {
      renderEnigma(container);
    }
  }

  // ==========================================
  // TELA 7: CONCLUSÃO / PÓDIO (DES)
  // ==========================================
  renderVictoryScreen() {
    this.stopChallengeTimer();
    const mainContent = document.getElementById('main-content');
    const char = getCharacterById(gameState.data.characterId) || CHARACTERS[0];
    const timeFormatted = gameState.getFormattedTime();
    const score = gameState.data.score;
    const ranking = this.saveRankingEntry(score, gameState.data.elapsedSeconds, char.name);

    sounds.playVictoryFanfare();
    this.launchVictoryConfetti();

    mainContent.innerHTML = `
      <section class="screen-victory" aria-labelledby="victory-heading">
        <div class="victory-card">
          <div class="victory-confetti-badge">🏆 PÓDIO DOS CAMPEÕES 🏆</div>
          <h1 id="victory-heading" class="victory-title">Parabéns, Campeão da Taça Pistão!</h1>
          <p class="victory-subtitle">
            Piloto <strong>${char.name}</strong>, você honrou a sabedoria de Doc Hudson e o espírito leal de Radiator Springs!
          </p>

          <div class="podium-showcase">
            <div class="podium-trophy">
              <svg viewBox="0 0 160 180" class="grand-trophy-svg" aria-label="Troféu da Taça Pistão Dourado">
                <defs>
                  <linearGradient id="podium-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#fff9c4"/>
                    <stop offset="40%" stop-color="#ffd700"/>
                    <stop offset="80%" stop-color="#ff8f00"/>
                  </linearGradient>
                </defs>
                <path d="M 30 50 C 10 30, 0 80, 50 100 C 45 80, 48 70, 55 65 Z" fill="url(#podium-gold)"/>
                <path d="M 130 50 C 150 30, 160 80, 110 100 C 115 80, 112 70, 105 65 Z" fill="url(#podium-gold)"/>
                <ellipse cx="80" cy="30" rx="36" ry="12" fill="#fff9c4"/>
                <path d="M 44 30 L 44 90 Q 44 115 80 125 Q 116 115 116 90 L 116 30 Z" fill="url(#podium-gold)" stroke="#ffd700" stroke-width="2"/>
                <text x="80" y="98" font-family="'Impact', sans-serif" font-size="16" fill="#fff" text-anchor="middle">PISTON CUP</text>
                <path d="M 72 125 L 70 150 L 90 150 L 88 125 Z" fill="#ffd700"/>
                <rect x="50" y="150" width="60" height="20" rx="3" fill="#212121" stroke="#ffd700" stroke-width="2"/>
                <text x="80" y="164" font-family="'Impact', sans-serif" font-size="10" fill="#ffd700" text-anchor="middle">1951 - 2026</text>
              </svg>
            </div>
            <div class="podium-car-display">${char.svg}</div>
          </div>

          <div class="journey-summary-box">
            <h3 class="summary-title">📊 Resumo Oficial da Expedição</h3>
            <div class="summary-grid">
              <div class="summary-card">
                <span class="sum-icon">⏱️</span>
                <span class="sum-val">${timeFormatted}</span>
                <span class="sum-lbl">Tempo de Corrida</span>
              </div>
              <div class="summary-card">
                <span class="sum-icon">🏎️</span>
                <span class="sum-val">${char.name}</span>
                <span class="sum-lbl">Piloto Oficial</span>
              </div>
              <div class="summary-card">
                <span class="sum-icon">🏆</span>
                <span class="sum-val">5 / 5</span>
                <span class="sum-lbl">Relíquias Rota 66</span>
              </div>
              <div class="summary-card">
                <span class="sum-icon">⭐</span>
                <span class="sum-val">${score} pts</span>
                <span class="sum-lbl">Pontuação Total</span>
              </div>
            </div>
          </div>

          <div class="ranking-mini-box">
            <strong>🏁 Ranking Atual:</strong> ${ranking[0]?.name || char.name} em 1º lugar com ${ranking[0]?.score || score} pts
          </div>

          <div class="victory-actions">
            <button type="button" class="btn btn-primary btn-glow btn-xl" id="btn-play-again">
              🔄 Correr Novamente com Outro Piloto
            </button>
            <button type="button" class="btn btn-secondary btn-xl" id="btn-view-ranking">
              📊 Ver Ranking Final
            </button>
            <button type="button" class="btn btn-outline btn-xl" id="btn-print-certificate">
              🖨️ Imprimir Certificado de Campeão
            </button>
          </div>
        </div>
      </section>
    `;

    mainContent.querySelector('#btn-play-again')?.addEventListener('click', () => {
      sounds.playClick();
      gameState.resetGame();
      gameState.setScreen('home');
    });

    mainContent.querySelector('#btn-view-ranking')?.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('ranking');
    });

    mainContent.querySelector('#btn-print-certificate')?.addEventListener('click', () => {
      sounds.playClick();
      window.print();
    });
  }

  launchVictoryConfetti() {
    const end = Date.now() + 3000;
    const frame = () => {
      confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0 } });
      confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }

  setupGlobalEvents() {
    document.getElementById('brand-home-link')?.addEventListener('click', () => {
      sounds.playClick();
      this.stopChallengeTimer();
      gameState.setScreen('home');
    });

    document.getElementById('hud-character-btn')?.addEventListener('click', () => {
      sounds.playClick();
      this.openGarageModal();
    });

    const soundBtn = document.getElementById('hud-sound-btn');
    soundBtn?.addEventListener('click', () => {
      const isMuted = sounds.toggleMute();
      soundBtn.innerHTML = isMuted ? '🔇' : '🔊';
      soundBtn.setAttribute('aria-label', isMuted ? 'Ativar som' : 'Silenciar som');
    });

    document.getElementById('hud-gps-btn')?.addEventListener('click', () => {
      sounds.playClick();
      this.openGpsModal();
    });

    document.getElementById('hud-reset-btn')?.addEventListener('click', () => {
      sounds.playClick();
      this.openResetConfirmModal();
    });

    document.getElementById('hud-inventory-btn')?.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('inventory');
    });

    document.getElementById('hud-map-btn')?.addEventListener('click', () => {
      sounds.playClick();
      this.stopChallengeTimer();
      gameState.setScreen('map');
    });
  }

  openGarageModal() {
    const modalContainer = document.getElementById('modal-container');
    const currentCharId = gameState.data.characterId;

    const cardsHtml = CHARACTERS.map(char => {
      const isSelected = char.id === currentCharId;
      return `
        <div class="garage-char-card ${isSelected ? 'is-active' : ''}" data-char-id="${char.id}" tabindex="0" role="button">
          <div class="garage-visual">${char.svg}</div>
          <h4>${char.name}</h4>
          <span class="garage-number" style="background: ${char.themeColor}">#${char.number}</span>
          <p class="garage-quote">"${char.quote}"</p>
          <button type="button" class="btn btn-sm ${isSelected ? 'btn-secondary' : 'btn-primary'}">
            ${isSelected ? '✓ Em Uso' : 'Assumir Volante'}
          </button>
        </div>
      `;
    }).join('');

    modalContainer.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-dialog garage-dialog" role="dialog" aria-labelledby="garage-title" aria-modal="true">
          <header class="modal-header">
            <h3 id="garage-title">🏁 Pit Stop & Garagem: Trocar de Piloto</h3>
            <button type="button" class="modal-close-btn" id="modal-close" aria-label="Fechar janela">✕</button>
          </header>
          <div class="modal-body">
            <p class="garage-intro">Escolha qual lenda do universo "Os Carros" vai acelerar com você agora pela Rota 66:</p>
            <div class="garage-grid">${cardsHtml}</div>
          </div>
        </div>
      </div>
    `;

    const close = () => { modalContainer.innerHTML = ''; };
    modalContainer.querySelector('#modal-close')?.addEventListener('click', close);
    modalContainer.querySelector('#modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') close();
    });

    modalContainer.querySelectorAll('.garage-char-card').forEach(card => {
      card.addEventListener('click', () => {
        sounds.playEngineRev();
        gameState.setCharacter(card.dataset.charId);
        close();
      });
    });
  }

  async openGpsModal() {
    const modalContainer = document.getElementById('modal-container');
    const coords = geoManager.getActiveCoordinates();

    modalContainer.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-dialog gps-dialog" role="dialog" aria-labelledby="gps-title" aria-modal="true">
          <header class="modal-header">
            <h3 id="gps-title">🛰️ SeaWeb Radar GPS • Rota 66</h3>
            <button type="button" class="modal-close-btn" id="modal-close" aria-label="Fechar janela">✕</button>
          </header>
          <div class="modal-body">
            <p class="gps-desc">Integração oficial de Geolocalização exigida no Desafio SeaWeb SENAI.</p>
            <div class="gps-stats-grid">
              <div class="gps-stat"><span class="stat-label">Modo Ativo:</span><span class="stat-value" id="gps-mode-text">${coords.isReal ? 'GPS Real Conectado' : 'Simulação Rota 66 (Peach Springs, AZ)'}</span></div>
              <div class="gps-stat"><span class="stat-label">Latitude / Longitude:</span><span class="stat-value" id="gps-coords-text">${coords.lat}°, ${coords.lng}°</span></div>
              <div class="gps-stat"><span class="stat-label">Precisão:</span><span class="stat-value" id="gps-accuracy-text">${coords.accuracy}</span></div>
              <div class="gps-stat"><span class="stat-label">Distância até Radiator Springs:</span><span class="stat-value highlight" id="gps-distance-text">${coords.distanceTo66}</span></div>
            </div>
            <div class="gps-actions">
              <button type="button" class="btn btn-primary" id="btn-sync-real-gps">📡 Sincronizar GPS Real</button>
              <button type="button" class="btn btn-secondary" id="btn-close-gps">Fechar Radar</button>
            </div>
            <div id="gps-feedback-msg" class="gps-msg" aria-live="polite"></div>
          </div>
        </div>
      </div>
    `;

    const close = () => { modalContainer.innerHTML = ''; };
    modalContainer.querySelector('#modal-close')?.addEventListener('click', close);
    modalContainer.querySelector('#btn-close-gps')?.addEventListener('click', close);
    modalContainer.querySelector('#modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') close();
    });

    const syncBtn = modalContainer.querySelector('#btn-sync-real-gps');
    const msgBox = modalContainer.querySelector('#gps-feedback-msg');

    syncBtn?.addEventListener('click', async () => {
      syncBtn.disabled = true;
      syncBtn.textContent = 'Buscando satélites...';
      const result = await geoManager.requestUserLocation();
      syncBtn.disabled = false;
      syncBtn.textContent = '📡 Sincronizar GPS Real';

      if (result.success) {
        sounds.playSuccess();
        const updated = geoManager.getActiveCoordinates();
        modalContainer.querySelector('#gps-mode-text').textContent = 'GPS Real Conectado';
        modalContainer.querySelector('#gps-coords-text').textContent = `${updated.lat}°, ${updated.lng}°`;
        modalContainer.querySelector('#gps-accuracy-text').textContent = updated.accuracy;
        modalContainer.querySelector('#gps-distance-text').textContent = updated.distanceTo66;
        msgBox.className = 'gps-msg success';
        msgBox.textContent = '✓ Coordenadas obtidas via navigator.geolocation!';
      } else {
        sounds.playError();
        msgBox.className = 'gps-msg error';
        msgBox.textContent = `Aviso: ${result.message}`;
      }
    });
  }

  openResetConfirmModal() {
    const modalContainer = document.getElementById('modal-container');
    modalContainer.innerHTML = `
      <div class="modal-backdrop" id="modal-backdrop">
        <div class="modal-dialog reset-dialog" role="dialog" aria-labelledby="reset-title" aria-modal="true">
          <header class="modal-header">
            <h3 id="reset-title">⚠️ Reiniciar Aventura da Rota 66?</h3>
            <button type="button" class="modal-close-btn" id="modal-close" aria-label="Fechar janela">✕</button>
          </header>
          <div class="modal-body">
            <p>Todo o progresso atual será apagado do armazenamento local.</p>
            <div class="reset-actions">
              <button type="button" class="btn btn-danger" id="btn-confirm-reset">Sim, Reiniciar do Zero!</button>
              <button type="button" class="btn btn-secondary" id="btn-cancel-reset">Cancelar</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const close = () => { modalContainer.innerHTML = ''; };
    modalContainer.querySelector('#modal-close')?.addEventListener('click', close);
    modalContainer.querySelector('#btn-cancel-reset')?.addEventListener('click', close);
    modalContainer.querySelector('#btn-confirm-reset')?.addEventListener('click', () => {
      sounds.playClick();
      this.stopChallengeTimer();
      gameState.resetGame();
      gameState.setScreen('home');
      close();
    });
  }

  renderCurrentScreen() {
    const { activeScreen } = gameState.data;
    const screens = {
      home: () => this.renderHomeScreen(),
      tutorial: () => this.renderTutorialScreen(),
      map: () => this.renderMapScreen(),
      quiz: () => this.renderQuizScreen(),
      inventory: () => this.renderInventoryScreen(),
      enigma: () => this.renderEnigmaScreen(),
      ranking: () => this.renderRankingScreen(),
      victory: () => this.renderVictoryScreen()
    };

    const renderFn = screens[activeScreen] || screens.home;
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      try {
        mainContent.innerHTML = '';
        renderFn();
      } catch (err) {
        console.error('Erro ao renderizar tela:', err);
        this.renderMapScreen();
      }
    }
  }

  getRankingEntries() {
    try {
      const raw = localStorage.getItem('caca_ao_tesouro_ranking_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  saveRankingEntry(score, elapsedSeconds, characterName) {
    const entries = this.getRankingEntries();
    const entry = {
      name: characterName,
      score,
      time: elapsedSeconds,
      date: new Date().toLocaleDateString('pt-BR')
    };
    const nextEntries = [...entries, entry]
      .sort((a, b) => b.score - a.score || a.time - b.time)
      .slice(0, 10);
    localStorage.setItem('caca_ao_tesouro_ranking_v1', JSON.stringify(nextEntries));
    return nextEntries;
  }

  renderRankingScreen() {
    const mainContent = document.getElementById('main-content');
    const entries = this.getRankingEntries();
    const char = getCharacterById(gameState.data.characterId) || CHARACTERS[0];

    const itemsHtml = entries.length
      ? entries.map((entry, index) => `
          <div class="ranking-row ${entry.name === char.name ? 'is-current' : ''}">
            <span class="ranking-position">#${index + 1}</span>
            <span class="ranking-name">${entry.name}</span>
            <span class="ranking-score">${entry.score} pts</span>
            <span class="ranking-time">${Math.floor(entry.time / 60)}:${String(entry.time % 60).padStart(2, '0')}</span>
          </div>
        `).join('')
      : `<div class="ranking-empty">Ainda não há corridas salvas. Volte e conquiste a Taça Pistão!</div>`;

    mainContent.innerHTML = `
      <section class="screen-ranking" aria-labelledby="ranking-title">
        <div class="ranking-card">
          <div class="ranking-badge">🏁 RANKING FINAL</div>
          <h1 id="ranking-title" class="ranking-title">Classificação da Rota 66</h1>
          <div class="ranking-list">${itemsHtml}</div>
          <div class="ranking-actions">
            <button type="button" class="btn btn-primary btn-glow btn-xl" id="btn-ranking-home">🏠 Voltar ao Início</button>
            <button type="button" class="btn btn-outline btn-xl" id="btn-ranking-repeat">🔄 Correr Novamente</button>
          </div>
        </div>
      </section>
    `;

    mainContent.querySelector('#btn-ranking-home')?.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('home');
    });

    mainContent.querySelector('#btn-ranking-repeat')?.addEventListener('click', () => {
      sounds.playClick();
      gameState.resetGame();
      gameState.setScreen('home');
    });
  }

  renderHomeScreen() {
    const mainContent = document.getElementById('main-content');
    const hasSave = gameState.hasSavedGame();
    const selectedCharacter = getCharacterById(gameState.data.characterId) || CHARACTERS[0];

    mainContent.innerHTML = `
      <section class="screen-home" aria-labelledby="home-title">
        <div class="home-hero-overlay"></div>
        <div class="home-content">
          <header class="home-header">
            <div class="route66-badge-large" aria-hidden="true">
              <span class="shield-top">ROUTE</span>
              <span class="shield-number">66</span>
              <span class="shield-bottom">RADIATOR</span>
            </div>
            <span class="home-kicker">Aventura épica em Radiator Springs</span>
            <h1 id="home-title" class="home-main-title">
              <span class="highlight-title">Caça ao Tesouro</span><br />
              da Rota 66
            </h1>
            <p class="home-lead">
              Explore a cidade, vença os 5 desafios exclusivos, responda aos guardiões e desvende o cofre da Taça Pistão!
            </p>
          </header>

          <section class="character-selection-section" aria-labelledby="character-select-heading">
            <h2 id="character-select-heading" class="sub-heading">Escolha seu Piloto</h2>
            <div class="characters-grid">
              ${CHARACTERS.map(char => {
                const isSelected = char.id === selectedCharacter.id;
                return `
                  <article class="character-card ${isSelected ? 'is-selected' : ''}" data-char-id="${char.id}" tabindex="0" role="button">
                    <div class="card-glow-bg" style="background: ${char.bgGradient};"></div>
                    <span class="card-badge" style="background: ${char.themeColor}; color: #fff;">#${char.number}</span>
                    <div class="character-card__visual">${char.svg}</div>
                    <div class="character-card__info">
                      <h3 class="character-card__name">${char.name}</h3>
                      <div class="character-card__title">${char.title}</div>
                      <p class="character-card__quote">"${char.quote}"</p>
                      <div class="character-card__trait"><span>⚡</span> ${char.specialTrait}</div>
                    </div>
                    <div class="select-indicator">${isSelected ? '✓ Piloto em uso' : 'Clique para assumir o volante'}</div>
                  </article>
                `;
              }).join('')}
            </div>
          </section>

          <div class="home-actions-bar">
            <button type="button" class="btn btn-primary btn-glow" id="btn-home-start">🚀 Iniciar Aventura</button>
            <button type="button" class="btn btn-secondary" id="btn-home-tutorial">📘 Como Jogar</button>
            ${hasSave ? `<button type="button" class="btn btn-outline" id="btn-home-continue">▶ Continuar partida</button>` : ''}
          </div>
        </div>
      </section>
    `;

    mainContent.querySelectorAll('.character-card').forEach(card => {
      card.addEventListener('click', () => {
        sounds.playClick();
        gameState.setCharacter(card.dataset.charId);
        this.renderHomeScreen();
      });
    });

    mainContent.querySelector('#btn-home-start')?.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('map');
    });

    mainContent.querySelector('#btn-home-tutorial')?.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('tutorial');
    });

    mainContent.querySelector('#btn-home-continue')?.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('map');
    });
  }

  renderTutorialScreen() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `
      <section class="screen-tutorial" aria-labelledby="tutorial-title">
        <div class="tutorial-card">
          <header class="tutorial-header">
            <div class="tutorial-badge">Guia Rápido</div>
            <h2 id="tutorial-title">Como jogar</h2>
          </header>
          <div class="tutorial-grid">
            <article class="tutorial-step-card">
              <span class="step-num">01</span>
              <div class="step-icon">🗺️</div>
              <h3>Explore o mapa</h3>
              <p>Visite os 5 marcos históricos da Rota 66 em sequência.</p>
            </article>
            <article class="tutorial-step-card">
              <span class="step-num">02</span>
              <div class="step-icon">🎮</div>
              <h3>Vença os 5 Minijogos + Quiz</h3>
              <p>Cada local tem um desafio exclusivo seguido da pergunta do guardião.</p>
            </article>
            <article class="tutorial-step-card">
              <span class="step-num">03</span>
              <div class="step-icon">🎒</div>
              <h3>Organize as pistas</h3>
              <p>Arraste as 5 pistas na caixa de ferramentas e abra o cofre final.</p>
            </article>
          </div>
          <div class="tutorial-actions">
            <button type="button" class="btn btn-primary btn-glow" id="btn-tutorial-start">🎮 Começar</button>
            <button type="button" class="btn btn-outline" id="btn-tutorial-back">⬅ Voltar</button>
          </div>
        </div>
      </section>
    `;

    mainContent.querySelector('#btn-tutorial-start')?.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('map');
    });
    mainContent.querySelector('#btn-tutorial-back')?.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('home');
    });
  }

  renderMapScreen() {
    const mainContent = document.getElementById('main-content');
    const { locations, currentLocationId } = gameState.data;
    const activeLoc = LOCATIONS.find(l => l.id === currentLocationId) || LOCATIONS[0];
    const activeLocState = gameState.getLocationState(activeLoc.id);
    const activeChar = getCharacterById(gameState.data.characterId) || CHARACTERS[0];

    const pinsHtml = LOCATIONS.map(loc => {
      const state = locations.find(l => l.id === loc.id);
      const isCurrent = loc.id === currentLocationId;
      const isBlocked = !state || state.status === 'bloqueado';
      const isAvailable = state && (state.status === 'disponivel' || state.status === 'em_andamento');
      const isComplete = state && state.status === 'concluido';
      const pinClass = isComplete ? 'map-pin--concluido' : isAvailable || isCurrent ? 'map-pin--disponivel' : 'map-pin--bloqueado';

      return `
        <button
          type="button"
          class="map-pin ${pinClass} ${isCurrent ? 'is-focused' : ''}"
          style="left:${loc.x}%; top:${loc.y}%"
          data-location-id="${loc.id}"
          aria-disabled="${isBlocked ? 'true' : 'false'}"
        >
          <span class="pin-body">
            <span class="pin-pulse"></span>
            <span class="pin-icon">${loc.icon}</span>
            <span class="pin-number">${loc.id}</span>
          </span>
          <span class="pin-label">${loc.name}</span>
        </button>
      `;
    }).join('');

    const statusLabel = activeLocState?.status === 'concluido' ? 'Concluído' : activeLocState?.status === 'disponivel' || activeLocState?.status === 'em_andamento' ? 'Disponível' : 'Bloqueado';
    const statusClass = activeLocState?.status === 'concluido' ? 'status-concluido' : activeLocState?.status === 'disponivel' || activeLocState?.status === 'em_andamento' ? 'status-disponivel' : 'status-bloqueado';

    mainContent.innerHTML = `
      <section class="screen-map" aria-labelledby="map-title">
        <div class="map-viewport">
          <img class="map-scenic-bg" src="/assets/fundo-radiator-springs.jpg" alt="Cena de Radiator Springs" />
          <div class="map-asphalt-overlay"></div>
          <svg class="map-trail-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 16 72 L 36 35 L 58 68 L 76 30 L 90 65" fill="none" stroke="rgba(255,215,0,0.45)" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="2 2"/>
          </svg>
          <div class="map-pins-layer">${pinsHtml}</div>
          <div class="map-character-token" style="left:${activeLoc.x}%; top:${activeLoc.y}%">
            <div class="car-token-inner">${activeChar.svg}</div>
            <span class="token-name-tag">${activeChar.name.split(' ')[0]}</span>
          </div>
        </div>

        <div class="map-location-dock">
          <div class="dock-header">
            <div class="dock-badge ${statusClass}">${activeLoc.icon} ${statusLabel}</div>
            <div class="dock-title-wrap">
              <div class="dock-title">${activeLoc.name}</div>
              <div class="dock-subtitle">${activeLoc.subtitle}</div>
            </div>
            <div class="dock-status-pill ${statusClass}">${statusLabel}</div>
          </div>
          <p class="dock-description">${activeLoc.description}</p>
          <div class="dock-meta-grid">
            <div class="meta-item"><span class="meta-label">Ponto:</span> <span class="meta-val">${activeLoc.id}/5</span></div>
            <div class="meta-item"><span class="meta-label">Guardião:</span> <span class="meta-val">${activeLoc.quiz.guardiao}</span></div>
            <div class="meta-item"><span class="meta-label">Tesouro:</span> <span class="meta-val">${activeLoc.tesouro.nome}</span></div>
          </div>
          <div class="dock-actions">
            <button type="button" class="btn btn-primary" id="btn-enter-location">
              ${activeLocState && activeLocState.status === 'concluido' ? '✅ Jogar Novamente' : '🚗 Iniciar Desafio'}
            </button>
            <button type="button" class="btn btn-secondary" id="btn-open-inventory-from-map">🎒 Inventário</button>
            <button type="button" class="btn btn-outline" id="btn-open-enigma-from-map">🔐 Enigma Final</button>
          </div>
        </div>
      </section>
    `;

    mainContent.querySelectorAll('.map-pin').forEach(pin => {
      pin.addEventListener('click', () => {
        const id = Number(pin.dataset.locationId);
        const locState = gameState.getLocationState(id);
        if (locState && locState.status !== 'bloqueado') {
          sounds.playDrift();
          gameState.selectLocation(id);
          this.renderMapScreen();
        } else {
          sounds.playError();
        }
      });
    });

    mainContent.querySelector('#btn-enter-location')?.addEventListener('click', () => {
      sounds.playEngineRev();
      this.openQuizForLocation(activeLoc.id);
    });

    mainContent.querySelector('#btn-open-inventory-from-map')?.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('inventory');
    });

    mainContent.querySelector('#btn-open-enigma-from-map')?.addEventListener('click', () => {
      sounds.playEngineRev();
      gameState.setScreen('enigma');
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.carsTreasureHunt = new TreasureHuntApp();
});