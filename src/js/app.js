/**
 * Aplicação Principal - Caça ao Tesouro: Os Carros de Radiator Springs
 * Integra todos os requisitos obrigatórios (OBR) e desejáveis (DES) do SENAI Roberto Mange.
 */

import { CHARACTERS, getCharacterById } from './characters.js';
import { LOCATIONS } from './locations.js';
import { gameState } from './state.js';
import { sounds } from './audio.js';
import { geoManager } from './geolocation.js';
import { pwaManager } from './pwa.js';
import { renderInventory } from './inventory.js';
import { renderEnigma } from './enigma.js';
import confetti from 'canvas-confetti';

class TreasureHuntApp {
  constructor() {
    this.appContainer = document.getElementById('app');
    this.currentQuizLocation = null;
    this.selectedQuizOption = null;
    this.quizSubmitted = false;

    this.init();
  }

  init() {
    this.setupSubscriptions();
    this.renderCurrentScreen();
    this.setupGlobalEvents();
  }

  setupSubscriptions() {
    // Escutar mudanças no estado do jogo
    gameState.subscribe((state) => {
      this.updateHeaderHUD(state);
      this.renderCurrentScreen();
    });

    // Escutar mudanças no PWA (Online/Offline)
    pwaManager.subscribe(({ isOnline }) => {
      const badge = document.getElementById('network-status-badge');
      if (badge) {
        badge.className = `status-pill network-pill ${isOnline ? 'is-online' : 'is-offline'}`;
        badge.innerHTML = `<span class="dot"></span> ${isOnline ? 'Online' : 'Offline'}`;
        badge.setAttribute('aria-label', `Aplicação em modo ${isOnline ? 'Online' : 'Offline'}`);
      }
    });
  }

  updateHeaderHUD(state) {
    const char = getCharacterById(state.characterId);
    const hudCharBtn = document.getElementById('hud-character-btn');
    if (hudCharBtn) {
      hudCharBtn.innerHTML = `
        <div class="hud-char-avatar" style="border-color: ${char.themeColor}">
          ${char.svg}
        </div>
        <div class="hud-char-text">
          <span class="hud-char-label">Piloto Ativo</span>
          <span class="hud-char-name">${char.name}</span>
        </div>
        <span class="hud-char-swap-hint" aria-hidden="true">🔁 Trocar</span>
      `;
      hudCharBtn.setAttribute('aria-label', `Piloto atual: ${char.name}. Clique para trocar de personagem.`);
    }

    const clueCount = document.getElementById('hud-clue-count');
    if (clueCount) {
      clueCount.textContent = `${gameState.getCollectedCluesCount()}/5`;
    }

    const timerDisplay = document.getElementById('hud-timer-display');
    if (timerDisplay) {
      timerDisplay.textContent = gameState.getFormattedTime();
    }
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
      victory: () => this.renderVictoryScreen()
    };

    const renderFn = screens[activeScreen] || screens.home;
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.innerHTML = '';
      renderFn();
    }
  }

  // ==========================================
  // TELA 1: INICIAL (OBR)
  // ==========================================
  renderHomeScreen() {
    const mainContent = document.getElementById('main-content');
    const hasSave = gameState.hasSavedGame();
    const currentCharId = gameState.data.characterId;

    const charactersCards = CHARACTERS.map(char => {
      const isSelected = char.id === currentCharId;
      return `
        <div class="character-card ${isSelected ? 'is-selected' : ''}"
             data-char-id="${char.id}"
             role="button"
             tabindex="0"
             aria-pressed="${isSelected}"
             aria-label="Selecionar piloto: ${char.name}, ${char.title}">
          <div class="card-glow-bg" style="background: ${char.bgGradient}"></div>
          <div class="card-badge" style="background: ${char.themeColor}; color: #fff;">
            #${char.number}
          </div>
          <div class="character-card__visual">
            ${char.svg}
          </div>
          <div class="character-card__info">
            <h3 class="character-card__name">${char.name}</h3>
            <span class="character-card__title">${char.title}</span>
            <p class="character-card__quote">"${char.quote}"</p>
            <div class="character-card__trait">
              <span class="trait-icon">⚡</span>
              <span>${char.specialTrait}</span>
            </div>
          </div>
          <div class="select-indicator">
            ${isSelected ? '✓ PILOTO ESCOLHIDO' : 'SELECIONAR'}
          </div>
        </div>
      `;
    }).join('');

    mainContent.innerHTML = `
      <section class="screen-home" aria-labelledby="home-title">
        <div class="home-hero-overlay"></div>
        <div class="home-content">
          <header class="home-header">
            <div class="route66-badge-large">
              <span class="shield-top">HISTORIC</span>
              <span class="shield-number">66</span>
              <span class="shield-bottom">ROUTE</span>
            </div>
            <div class="home-titles">
              <span class="home-kicker">DESAFIO DE INOVAÇÃO SEAWEB • SENAI ROBERTO MANGE</span>
              <h1 id="home-title" class="home-main-title">Caça ao Tesouro:<br><span class="highlight-title">A Taça Pistão de Radiator Springs</span></h1>
              <p class="home-lead">
                O lendário troféu de Doc Hudson foi trancado com um enigma secular na Rota 66. Escolha seu piloto, explore os 5 marcos históricos, colete as relíquias perdidas e decifre o Enigma Final!
              </p>
            </div>
          </header>

          <div class="character-selection-section">
            <div class="section-title-wrap">
              <h2 class="sub-heading">🏎️ Escolha seu Piloto Oficial</h2>
              <p class="sub-heading-desc">Você poderá trocar de personagem a qualquer momento nos Pit Stops da aventura!</p>
            </div>
            <div class="characters-grid" id="characters-selector-grid">
              ${charactersCards}
            </div>
          </div>

          <div class="home-actions-bar">
            <button type="button" class="btn btn-primary btn-glow btn-xl" id="btn-start-game">
              🏁 Iniciar Nova Aventura
            </button>
            <button type="button" class="btn btn-secondary btn-xl" id="btn-continue-game" ${hasSave ? '' : 'disabled'} title="${hasSave ? 'Continuar jogo salvo' : 'Nenhum jogo salvo anteriormente'}">
              💾 Continuar Progresso ${hasSave ? `(${gameState.getCollectedCluesCount()}/5 pistas)` : ''}
            </button>
            <button type="button" class="btn btn-outline btn-xl" id="btn-open-tutorial">
              📖 Tutorial & Regras
            </button>
          </div>
        </div>
      </section>
    `;

    // Eventos da Tela Inicial
    const charCards = mainContent.querySelectorAll('.character-card');
    charCards.forEach(card => {
      const selectHandler = () => {
        const id = card.dataset.charId;
        sounds.playClick();
        sounds.playEngineRev();
        gameState.setCharacter(id);
      };
      card.addEventListener('click', selectHandler);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectHandler();
        }
      });
    });

    const btnStart = mainContent.querySelector('#btn-start-game');
    btnStart.addEventListener('click', () => {
      sounds.playEngineRev();
      if (!gameState.hasSavedGame()) {
        gameState.resetGame();
      }
      gameState.setScreen('map');
    });

    const btnContinue = mainContent.querySelector('#btn-continue-game');
    if (btnContinue && hasSave) {
      btnContinue.addEventListener('click', () => {
        sounds.playEngineRev();
        gameState.setScreen('map');
      });
    }

    const btnTutorial = mainContent.querySelector('#btn-open-tutorial');
    btnTutorial.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('tutorial');
    });
  }

  // ==========================================
  // TELA 2: TUTORIAL (DES)
  // ==========================================
  renderTutorialScreen() {
    const mainContent = document.getElementById('main-content');
    const char = getCharacterById(gameState.data.characterId);

    mainContent.innerHTML = `
      <section class="screen-tutorial" aria-labelledby="tutorial-title">
        <div class="tutorial-card">
          <header class="tutorial-header">
            <span class="tutorial-badge">MANUAL DO PILOTO • ROTA 66</span>
            <h2 id="tutorial-title">Instruções da Missão em Radiator Springs</h2>
            <p>Aprenda com Doc Hudson e Mate como desvendar o segredo da Taça Pistão.</p>
          </header>

          <div class="tutorial-grid">
            <div class="tutorial-step-card">
              <div class="step-num">1</div>
              <div class="step-icon">🗺️</div>
              <h3>1. Explore o Mapa</h3>
              <p>O primeiro ponto (Café V8 da Flo) já está liberado. Siga a trilha sequencial da Rota 66. Novos locais são destrancados conforme você resolve cada marco.</p>
            </div>

            <div class="tutorial-step-card">
              <div class="step-num">2</div>
              <div class="step-icon">🏆</div>
              <h3>2. Responda os Quizes</h3>
              <p>Cada guardião de Radiator Springs tem um desafio exclusivo. Acerte para desbloquear o <strong>Tesouro Narrativo</strong> e receber a <strong>Pista de Sabedoria</strong>.</p>
            </div>

            <div class="tutorial-step-card">
              <div class="step-num">3</div>
              <div class="step-icon">🎒</div>
              <h3>3. Caixa de Ferramentas</h3>
              <p>Acesse o inventário para reorganizar as pistas coletadas via <strong>Drag & Drop</strong> ou pelo teclado. Prepare a ordem correta para a bancada final.</p>
            </div>

            <div class="tutorial-step-card">
              <div class="step-num">4</div>
              <div class="step-icon">🔐</div>
              <h3>4. O Enigma Final</h3>
              <p>Após reunir as 5 pistas, destranque o cofre da garagem de Doc Hudson combinando os números sagrados das corridas (51 - 66 - 95)!</p>
            </div>
          </div>

          <div class="tutorial-controls-box">
            <h4>⌨️ Acessibilidade & Controles:</h4>
            <ul>
              <li><strong>Navegação:</strong> Totalmente acessível por teclado (tecla <kbd>Tab</kbd>, setas e <kbd>Enter</kbd>).</li>
              <li><strong>Drag & Drop:</strong> Arraste com o mouse ou use os botões de subir/descer pistas com anúncios para leitores de tela (ARIA).</li>
              <li><strong>Piloto Ativo:</strong> Clique no botão de piloto no topo a qualquer momento para trocar de personagem!</li>
              <li><strong>PWA & GPS:</strong> Funciona mesmo se sua internet cair (100% offline) e conta com radar GPS da Rota 66.</li>
            </ul>
          </div>

          <div class="tutorial-actions">
            <button type="button" class="btn btn-primary btn-glow btn-lg" id="btn-tutorial-start">
              Acelerar para o Mapa! 🏁
            </button>
            <button type="button" class="btn btn-secondary btn-lg" id="btn-tutorial-back">
              ← Voltar ao Início
            </button>
          </div>
        </div>
      </section>
    `;

    mainContent.querySelector('#btn-tutorial-start').addEventListener('click', () => {
      sounds.playEngineRev();
      gameState.setScreen('map');
    });

    mainContent.querySelector('#btn-tutorial-back').addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('home');
    });
  }

  // ==========================================
  // TELA 3: MAPA DA AVENTURA (OBR)
  // ==========================================
  renderMapScreen() {
    const mainContent = document.getElementById('main-content');
    const { locations, currentLocationId, characterId } = gameState.data;
    const char = getCharacterById(characterId);
    const activeLoc = LOCATIONS.find(l => l.id === currentLocationId) || LOCATIONS[0];
    const activeLocState = gameState.getLocationState(activeLoc.id);

    // Renderizar pontos no mapa SVG/CSS
    const pinsHtml = LOCATIONS.map(loc => {
      const state = locations.find(l => l.id === loc.id);
      const status = state ? state.status : 'bloqueado';
      const isCurrent = loc.id === currentLocationId;

      return `
        <button type="button"
                class="map-pin map-pin--${status} ${isCurrent ? 'is-focused' : ''}"
                style="left: ${loc.x}%; top: ${loc.y}%;"
                data-loc-id="${loc.id}"
                ${status === 'bloqueado' ? 'aria-disabled="true"' : ''}
                aria-label="Local ${loc.id}: ${loc.name}. Estado: ${status}."
                title="${loc.name} (${status})">
          <div class="pin-pulse"></div>
          <div class="pin-body">
            <span class="pin-icon" aria-hidden="true">
              ${status === 'concluido' ? '🏆' : status === 'bloqueado' ? '🔒' : loc.icon}
            </span>
            <span class="pin-number">${loc.id}</span>
          </div>
          <div class="pin-label">${loc.name}</div>
        </button>
      `;
    }).join('');

    mainContent.innerHTML = `
      <section class="screen-map" aria-labelledby="map-heading">
        <h2 id="map-heading" class="sr-only">Mapa de Aventura da Rota 66</h2>

        <!-- Background Panorâmico Temático de Radiator Springs -->
        <div class="map-viewport" id="map-viewport">
          <img src="/public/assets/radiator_springs_bg.jpg" class="map-scenic-bg" alt="Vista panorâmica do deserto de Radiator Springs ao pôr do sol" />
          <div class="map-asphalt-overlay"></div>

          <!-- SVG da Estrada Sinuosa da Rota 66 que Conecta os Pontos -->
          <svg class="map-trail-svg" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="roadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2c3437"/>
                <stop offset="50%" stop-color="#3e4a4e"/>
                <stop offset="100%" stop-color="#2c3437"/>
              </linearGradient>
            </defs>
            <!-- Estrada de Asfalto -->
            <path d="M 160 432 Q 260 300 360 210 T 580 408 T 760 180 T 900 390" fill="none" stroke="url(#roadGrad)" stroke-width="32" stroke-linecap="round"/>
            <!-- Linha Amarela Tracejada da Rota 66 -->
            <path d="M 160 432 Q 260 300 360 210 T 580 408 T 760 180 T 900 390" fill="none" stroke="#fbc02d" stroke-width="4" stroke-dasharray="14,14" stroke-linecap="round"/>
          </svg>

          <!-- Marcadores / Pinos de Locais na Estrada -->
          <div class="map-pins-layer">
            ${pinsHtml}
          </div>

          <!-- Carro do Personagem que se move até o local ativo -->
          <div class="map-character-token" id="map-car-token" style="left: ${activeLoc.x}%; top: ${activeLoc.y}%;" title="${char.name} em ${activeLoc.name}">
            <div class="car-token-inner" style="filter: drop-shadow(0 8px 12px rgba(0,0,0,0.6));">
              ${char.svg}
            </div>
            <span class="token-name-tag">${char.name}</span>
          </div>
        </div>

        <!-- Painel Inferior de Detalhes do Local Selecionado -->
        <aside class="map-location-dock" aria-label="Detalhes do Marco Selecionado">
          <div class="dock-header">
            <div class="dock-badge" style="background: ${activeLoc.themeColor}; color: #000;">
              Marco #${activeLoc.id}
            </div>
            <div class="dock-title-wrap">
              <h3 class="dock-title">${activeLoc.icon} ${activeLoc.name}</h3>
              <span class="dock-subtitle">${activeLoc.subtitle}</span>
            </div>
            <div class="dock-status-pill status-${activeLocState ? activeLocState.status : 'bloqueado'}">
              ${this.getStatusLabel(activeLocState ? activeLocState.status : 'bloqueado')}
            </div>
          </div>

          <p class="dock-description">${activeLoc.description}</p>

          <div class="dock-meta-grid">
            <div class="meta-item">
              <span class="meta-label">Guardirões:</span>
              <span class="meta-val">${activeLoc.quiz.guardiao}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Relíquia da Rota:</span>
              <span class="meta-val">${activeLoc.tesouro.nome}</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">Status da Pista:</span>
              <span class="meta-val">${activeLocState && activeLocState.pistaStatus === 'completa' ? '✓ Decifrada' : '🔒 Trancada'}</span>
            </div>
          </div>

          <div class="dock-actions">
            ${activeLocState && activeLocState.status !== 'bloqueado' ? `
              <button type="button" class="btn btn-primary btn-glow btn-lg" id="btn-enter-location">
                ${activeLocState.status === 'concluido' ? 'Rever Desafio & Tesouro' : 'Enfrentar Desafio do Guardião! 🏁'}
              </button>
            ` : `
              <div class="locked-hint">
                🔒 Conclua os pontos anteriores da Rota 66 para desbloquear este local.
              </div>
            `}

            <button type="button" class="btn btn-outline" id="btn-open-inventory-from-map">
              🎒 Ver Inventário (${gameState.getCollectedCluesCount()}/5)
            </button>
            
            ${gameState.areAllLocationsCompleted() ? `
              <button type="button" class="btn btn-warning btn-glow" id="btn-open-enigma-from-map">
                🏆 Abrir Enigma Final!
              </button>
            ` : ''}
          </div>
        </aside>
      </section>
    `;

    // Interações com os pinos do mapa
    const pins = mainContent.querySelectorAll('.map-pin');
    pins.forEach(pin => {
      pin.addEventListener('click', () => {
        const id = parseInt(pin.dataset.locId, 10);
        const locState = gameState.getLocationState(id);
        if (locState && locState.status !== 'bloqueado') {
          sounds.playDrift();
          gameState.selectLocation(id);
        } else {
          sounds.playError();
        }
      });
    });

    const btnEnter = mainContent.querySelector('#btn-enter-location');
    if (btnEnter) {
      btnEnter.addEventListener('click', () => {
        sounds.playEngineRev();
        this.openQuizForLocation(activeLoc.id);
      });
    }

    const btnInv = mainContent.querySelector('#btn-open-inventory-from-map');
    if (btnInv) {
      btnInv.addEventListener('click', () => {
        sounds.playClick();
        gameState.setScreen('inventory');
      });
    }

    const btnEnigma = mainContent.querySelector('#btn-open-enigma-from-map');
    if (btnEnigma) {
      btnEnigma.addEventListener('click', () => {
        sounds.playEngineRev();
        gameState.setScreen('enigma');
      });
    }
  }

  getStatusLabel(status) {
    switch (status) {
      case 'disponivel': return '⚡ Disponível';
      case 'em_andamento': return '⏱️ Em Andamento';
      case 'concluido': return '✓ Concluído';
      default: return '🔒 Bloqueado';
    }
  }

  // ==========================================
  // TELA 4: QUIZ DOS GUARDIÕES (OBR)
  // ==========================================
  openQuizForLocation(locId) {
    this.currentQuizLocation = locId;
    this.selectedQuizOption = null;
    this.quizSubmitted = false;
    gameState.setScreen('quiz');
  }

  renderQuizScreen() {
    const mainContent = document.getElementById('main-content');
    const loc = LOCATIONS.find(l => l.id === this.currentQuizLocation) || LOCATIONS[0];
    const locState = gameState.getLocationState(loc.id);
    const char = getCharacterById(gameState.data.characterId);

    const isAlreadyCompleted = locState && locState.quizRespondido;

    const optionsHtml = loc.quiz.alternativas.map((alt, idx) => {
      const letter = String.fromCharCode(65 + idx); // A, B, C, D
      const isSelected = this.selectedQuizOption === alt.id;
      return `
        <button type="button"
                class="quiz-option-card ${isSelected ? 'is-selected' : ''}"
                data-option-id="${alt.id}"
                role="radio"
                aria-checked="${isSelected}"
                tabindex="0"
                ${this.quizSubmitted ? 'disabled' : ''}>
          <span class="option-letter">${letter}</span>
          <span class="option-text">${alt.texto}</span>
        </button>
      `;
    }).join('');

    mainContent.innerHTML = `
      <section class="screen-quiz" aria-labelledby="quiz-question-heading">
        <div class="quiz-container">
          <header class="quiz-header">
            <div class="quiz-meta-bar">
              <span class="quiz-location-badge">${loc.icon} ${loc.name}</span>
              <span class="quiz-guardian-tag">Guardião: <strong>${loc.quiz.guardiao}</strong></span>
              <span class="quiz-pilot-tag">Piloto: <strong>${char.name}</strong></span>
            </div>
            <h2 id="quiz-question-heading" class="quiz-question">
              ${loc.quiz.pergunta}
            </h2>
          </header>

          <!-- Grade de Alternativas -->
          <div class="quiz-options-grid" role="radiogroup" aria-label="Alternativas do Desafio">
            ${optionsHtml}
          </div>

          <!-- Caixa de Feedback (Aparece após submissão ou se já concluído) -->
          <div id="quiz-feedback-box" class="quiz-feedback-box ${isAlreadyCompleted && !this.quizSubmitted ? 'feedback-success show' : ''}" role="alert" aria-live="polite">
            ${isAlreadyCompleted && !this.quizSubmitted ? `
              <div class="feedback-content">
                <span class="feedback-badge">✓ Ponto Concluído</span>
                <p>${loc.quiz.feedbackAcerto}</p>
                <!-- Apresentação do Tesouro Encontrado (Requisito 7) -->
                <div class="reward-spotlight">
                  <div class="spotlight-visual">
                    ${loc.tesouro.iconeSvg}
                  </div>
                  <div class="spotlight-info">
                    <span class="spotlight-tag">TESOURO OBTIDO</span>
                    <h4>${loc.tesouro.nome}</h4>
                    <p>${loc.tesouro.narrativa}</p>
                    <div class="clue-unlocked-banner">
                      <strong>🔑 Pista Desbloqueada:</strong> "${loc.pista.fragmento}"
                    </div>
                  </div>
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Barra de Ações do Quiz -->
          <div class="quiz-actions-bar">
            ${!this.quizSubmitted && !isAlreadyCompleted ? `
              <button type="button" class="btn btn-primary btn-glow btn-lg" id="btn-submit-quiz" ${this.selectedQuizOption ? '' : 'disabled'}>
                Confirmar Resposta 🚀
              </button>
            ` : ''}

            ${this.quizSubmitted && this.lastAnswerResult === false ? `
              <button type="button" class="btn btn-warning btn-lg" id="btn-retry-quiz">
                🔧 Ajustar Motor & Tentar Novamente
              </button>
            ` : ''}

            ${(this.quizSubmitted && this.lastAnswerResult === true) || isAlreadyCompleted ? `
              <button type="button" class="btn btn-primary btn-glow btn-lg" id="btn-quiz-advance">
                Guardar Relíquia e Continuar 🗺️
              </button>
            ` : ''}

            <button type="button" class="btn btn-outline" id="btn-quiz-back-map">
              ← Voltar ao Mapa
            </button>
          </div>
        </div>
      </section>
    `;

    // Eventos das alternativas
    const optionCards = mainContent.querySelectorAll('.quiz-option-card');
    optionCards.forEach(card => {
      card.addEventListener('click', () => {
        if (this.quizSubmitted) return;
        sounds.playClick();
        this.selectedQuizOption = card.dataset.optionId;
        optionCards.forEach(c => {
          c.classList.remove('is-selected');
          c.setAttribute('aria-checked', 'false');
        });
        card.classList.add('is-selected');
        card.setAttribute('aria-checked', 'true');

        const btnSubmit = mainContent.querySelector('#btn-submit-quiz');
        if (btnSubmit) btnSubmit.removeAttribute('disabled');
      });
    });

    const btnSubmit = mainContent.querySelector('#btn-submit-quiz');
    if (btnSubmit) {
      btnSubmit.addEventListener('click', () => {
        this.handleQuizSubmission(loc, mainContent);
      });
    }

    const btnRetry = mainContent.querySelector('#btn-retry-quiz');
    if (btnRetry) {
      btnRetry.addEventListener('click', () => {
        sounds.playClick();
        this.selectedQuizOption = null;
        this.quizSubmitted = false;
        this.renderQuizScreen();
      });
    }

    const btnAdvance = mainContent.querySelector('#btn-quiz-advance');
    if (btnAdvance) {
      btnAdvance.addEventListener('click', () => {
        sounds.playEngineRev();
        gameState.setScreen('map');
      });
    }

    const btnBack = mainContent.querySelector('#btn-quiz-back-map');
    if (btnBack) {
      btnBack.addEventListener('click', () => {
        sounds.playClick();
        gameState.setScreen('map');
      });
    }
  }

  handleQuizSubmission(loc, mainContent) {
    if (!this.selectedQuizOption) return;

    this.quizSubmitted = true;
    const isCorrect = this.selectedQuizOption === loc.quiz.correta;
    this.lastAnswerResult = isCorrect;

    // Atualizar no gameState
    gameState.answerQuiz(loc.id, isCorrect);

    const feedbackBox = mainContent.querySelector('#quiz-feedback-box');
    feedbackBox.className = `quiz-feedback-box show ${isCorrect ? 'feedback-success' : 'feedback-error'}`;

    if (isCorrect) {
      sounds.playSuccess();
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });

      feedbackBox.innerHTML = `
        <div class="feedback-content">
          <span class="feedback-badge">🎉 RESPOSTA EXATA!</span>
          <p class="feedback-speech">${loc.quiz.feedbackAcerto}</p>
          
          <!-- Apresentação do Tesouro Encontrado (Requisito 7) -->
          <div class="reward-spotlight animate-pop">
            <div class="spotlight-visual">
              ${loc.tesouro.iconeSvg}
            </div>
            <div class="spotlight-info">
              <span class="spotlight-tag">NOVA RELÍQUIA CONQUISTADA</span>
              <h4>${loc.tesouro.nome}</h4>
              <p>${loc.tesouro.narrativa}</p>
              <div class="clue-unlocked-banner">
                <strong>🔑 Pista Gravada:</strong> "${loc.pista.fragmento}"
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      sounds.playError();
      feedbackBox.innerHTML = `
        <div class="feedback-content">
          <span class="feedback-badge warning">⚠️ RESPOSTA INCORRETA</span>
          <p class="feedback-speech">${loc.quiz.feedbackErro}</p>
        </div>
      `;
    }

    // Re-renderizar barra de ações
    this.renderQuizScreen();
  }

  // ==========================================
  // TELA 5: INVENTÁRIO (DES & OBR)
  // ==========================================
  renderInventoryScreen() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `<section class="screen-inventory" id="screen-inventory" aria-labelledby="inv-title"></section>`;
    renderInventory(document.getElementById('screen-inventory'));
  }

  // ==========================================
  // TELA 6: ENIGMA FINAL (OBR)
  // ==========================================
  renderEnigmaScreen() {
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = `<section class="screen-enigma" id="screen-enigma" aria-labelledby="enigma-title"></section>`;
    renderEnigma(document.getElementById('screen-enigma'));
  }

  // ==========================================
  // TELA 7: CONCLUSÃO / PÓDIO (DES)
  // ==========================================
  renderVictoryScreen() {
    const mainContent = document.getElementById('main-content');
    const char = getCharacterById(gameState.data.characterId);
    const timeFormatted = gameState.getFormattedTime();
    const score = gameState.data.score;

    // Disparar confetes festivos contínuos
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
                <line x1="48" y1="46" x2="112" y2="46" stroke="#b26a00" stroke-width="3"/>
                <line x1="48" y1="58" x2="112" y2="58" stroke="#b26a00" stroke-width="3"/>
                <line x1="48" y1="70" x2="112" y2="70" stroke="#b26a00" stroke-width="3"/>
                <text x="80" y="98" font-family="'Impact', sans-serif" font-size="16" fill="#fff" text-anchor="middle">PISTON CUP</text>
                <path d="M 72 125 L 70 150 L 90 150 L 88 125 Z" fill="#ffd700"/>
                <rect x="50" y="150" width="60" height="20" rx="3" fill="#212121" stroke="#ffd700" stroke-width="2"/>
                <text x="80" y="164" font-family="'Impact', sans-serif" font-size="10" fill="#ffd700" text-anchor="middle">1951 - 2026</text>
              </svg>
            </div>
            
            <div class="podium-car-display">
              ${char.svg}
            </div>
          </div>

          <!-- Resumo da Jornada (Requisito 7 DES) -->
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

          <div class="victory-actions">
            <button type="button" class="btn btn-primary btn-glow btn-xl" id="btn-play-again">
              🔄 Correr Novamente com Outro Piloto
            </button>
            <button type="button" class="btn btn-secondary btn-xl" id="btn-print-certificate">
              🖨️ Imprimir Certificado de Campeão
            </button>
          </div>
        </div>
      </section>
    `;

    mainContent.querySelector('#btn-play-again').addEventListener('click', () => {
      sounds.playClick();
      gameState.resetGame();
      gameState.setScreen('home');
    });

    mainContent.querySelector('#btn-print-certificate').addEventListener('click', () => {
      sounds.playClick();
      window.print();
    });
  }

  launchVictoryConfetti() {
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 }
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 }
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }

  // ==========================================
  // CONFIGURAÇÃO DE EVENTOS GLOBAIS & MODAIS
  // ==========================================
  setupGlobalEvents() {
    // Botão de Trocar Personagem no Header
    const hudCharBtn = document.getElementById('hud-character-btn');
    if (hudCharBtn) {
      hudCharBtn.addEventListener('click', () => {
        sounds.playClick();
        this.openGarageModal();
      });
    }

    // Botão de Áudio Mute
    const soundBtn = document.getElementById('hud-sound-btn');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        const isMuted = sounds.toggleMute();
        soundBtn.innerHTML = isMuted ? '🔇 <span class="sr-only">Som Desativado</span>' : '🔊 <span class="sr-only">Som Ativado</span>';
        soundBtn.setAttribute('aria-label', isMuted ? 'Ativar som dos motores' : 'Silenciar som');
      });
    }

    // Botão de Geolocalização (GPS)
    const gpsBtn = document.getElementById('hud-gps-btn');
    if (gpsBtn) {
      gpsBtn.addEventListener('click', () => {
        sounds.playClick();
        this.openGpsModal();
      });
    }

    // Botão de Reiniciar
    const resetBtn = document.getElementById('hud-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        sounds.playClick();
        this.openResetConfirmModal();
      });
    }

    // Botão de Inventário no Header
    const invBtn = document.getElementById('hud-inventory-btn');
    if (invBtn) {
      invBtn.addEventListener('click', () => {
        sounds.playClick();
        gameState.setScreen('inventory');
      });
    }

    // Botão de Mapa no Header
    const mapBtn = document.getElementById('hud-map-btn');
    if (mapBtn) {
      mapBtn.addEventListener('click', () => {
        sounds.playClick();
        gameState.setScreen('map');
      });
    }
  }

  // Modal da Garagem para Troca Instantânea de Personagem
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
            <div class="garage-grid">
              ${cardsHtml}
            </div>
          </div>
        </div>
      </div>
    `;

    const close = () => {
      modalContainer.innerHTML = '';
    };

    modalContainer.querySelector('#modal-close').addEventListener('click', close);
    modalContainer.querySelector('#modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') close();
    });

    modalContainer.querySelectorAll('.garage-char-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.charId;
        sounds.playEngineRev();
        gameState.setCharacter(id);
        close();
      });
    });
  }

  // Modal de Geolocalização (SeaWeb Radar GPS)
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
            <p class="gps-desc">
              Integração oficial de Geolocalização exigida no Desafio SeaWeb SENAI. Rastreie sua distância até Radiator Springs ou conecte os satélites do seu dispositivo!
            </p>

            <div class="gps-stats-grid">
              <div class="gps-stat">
                <span class="stat-label">Modo Ativo:</span>
                <span class="stat-value" id="gps-mode-text">${coords.isReal ? 'GPS Real Conectado' : 'Simulação Rota 66 (Peach Springs, AZ)'}</span>
              </div>
              <div class="gps-stat">
                <span class="stat-label">Latitude / Longitude:</span>
                <span class="stat-value" id="gps-coords-text">${coords.lat}°, ${coords.lng}°</span>
              </div>
              <div class="gps-stat">
                <span class="stat-label">Precisão do Sinal:</span>
                <span class="stat-value" id="gps-accuracy-text">${coords.accuracy}</span>
              </div>
              <div class="gps-stat">
                <span class="stat-label">Distância até Radiator Springs:</span>
                <span class="stat-value highlight" id="gps-distance-text">${coords.distanceTo66}</span>
              </div>
            </div>

            <div class="gps-actions">
              <button type="button" class="btn btn-primary" id="btn-sync-real-gps">
                📡 Sincronizar GPS Real do Navegador
              </button>
              <button type="button" class="btn btn-secondary" id="btn-close-gps">
                Fechar Radar
              </button>
            </div>
            <div id="gps-feedback-msg" class="gps-msg" aria-live="polite"></div>
          </div>
        </div>
      </div>
    `;

    const close = () => { modalContainer.innerHTML = ''; };
    modalContainer.querySelector('#modal-close').addEventListener('click', close);
    modalContainer.querySelector('#btn-close-gps').addEventListener('click', close);
    modalContainer.querySelector('#modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') close();
    });

    const syncBtn = modalContainer.querySelector('#btn-sync-real-gps');
    const msgBox = modalContainer.querySelector('#gps-feedback-msg');

    syncBtn.addEventListener('click', async () => {
      syncBtn.disabled = true;
      syncBtn.textContent = 'Buscando satélites...';
      const result = await geoManager.requestUserLocation();
      syncBtn.disabled = false;
      syncBtn.textContent = '📡 Sincronizar GPS Real do Navegador';

      if (result.success) {
        sounds.playSuccess();
        const updated = geoManager.getActiveCoordinates();
        modalContainer.querySelector('#gps-mode-text').textContent = 'GPS Real Conectado';
        modalContainer.querySelector('#gps-coords-text').textContent = `${updated.lat}°, ${updated.lng}°`;
        modalContainer.querySelector('#gps-accuracy-text').textContent = updated.accuracy;
        modalContainer.querySelector('#gps-distance-text').textContent = updated.distanceTo66;
        msgBox.className = 'gps-msg success';
        msgBox.textContent = '✓ Coordenadas obtidas via navigator.geolocation com sucesso!';
      } else {
        sounds.playError();
        msgBox.className = 'gps-msg error';
        msgBox.textContent = `Aviso: ${result.message} Mantendo navegação simulada em Radiator Springs.`;
      }
    });
  }

  // Modal de Confirmação para Reiniciar o Jogo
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
            <p>Se você reiniciar, todo o progresso atual (pontos desbloqueados, pistas coletadas e tesouros) será apagado do armazenamento local.</p>
            <div class="reset-actions">
              <button type="button" class="btn btn-danger" id="btn-confirm-reset">
                Sim, Reiniciar do Zero!
              </button>
              <button type="button" class="btn btn-secondary" id="btn-cancel-reset">
                Cancelar e Continuar Jogando
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const close = () => { modalContainer.innerHTML = ''; };
    modalContainer.querySelector('#modal-close').addEventListener('click', close);
    modalContainer.querySelector('#btn-cancel-reset').addEventListener('click', close);
    modalContainer.querySelector('#btn-confirm-reset').addEventListener('click', () => {
      sounds.playClick();
      gameState.resetGame();
      gameState.setScreen('home');
      close();
    });
  }
}

// Inicializar aplicação ao carregar o DOM
window.addEventListener('DOMContentLoaded', () => {
  window.carsTreasureHunt = new TreasureHuntApp();
});
