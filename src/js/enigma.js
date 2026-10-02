/**
 * Módulo do Enigma Final (O Grande Cofre da Taça Pistão)
 * Atende ao Requisito 4.6 (Enigma Final OBR):
 * - Área para montagem da solução
 * - Drag and Drop ou seleção de encaixe das 5 sabedorias
 * - Painel de ignição mecânica dos Campeões (51 - 66 - 95)
 * - Validação da resposta com feedback em tempo real
 */

import { LOCATIONS, FINAL_ENIGMA_CONFIG } from './locations.js';
import { gameState } from './state.js';
import { sounds } from './audio.js';
import { getCharacterById } from './characters.js';

let draggedPieceId = null;

export function renderEnigma(container) {
  const currentArrangement = [...gameState.data.enigmaSlotArrangement]; // Array de 5 posições (IDs ou null)
  const character = getCharacterById(gameState.data.characterId);

  // Pistas disponíveis (as que ainda não foram colocadas em nenhum slot)
  const placedIds = currentArrangement.filter(id => id !== null);
  const availableClues = LOCATIONS.filter(loc => !placedIds.includes(loc.id));

  const slotsHtml = [0, 1, 2, 3, 4].map(index => {
    const assignedId = currentArrangement[index];
    const loc = assignedId ? LOCATIONS.find(l => l.id === assignedId) : null;

    return `
      <div class="enigma-slot ${loc ? 'is-filled' : 'is-empty'}"
           data-slot-index="${index}"
           tabindex="0"
           role="region"
           aria-label="Slot ${index + 1} de 5: ${loc ? loc.pista.fragmento : 'Vazio. Solte uma sabedoria aqui.'}">
        <div class="slot-header">
          <span class="slot-number">Passo #${index + 1}</span>
          ${loc ? `
            <button type="button" class="btn-remove-slot" data-slot-index="${index}" aria-label="Remover sabedoria do slot ${index + 1}">
              ✕
            </button>
          ` : ''}
        </div>
        
        <div class="slot-content">
          ${loc ? `
            <div class="placed-clue" draggable="true" data-clue-id="${loc.id}">
              <span class="placed-clue__title">${loc.pista.titulo}</span>
              <p class="placed-clue__text">"${loc.pista.fragmento}"</p>
            </div>
          ` : `
            <div class="slot-placeholder">
              <span class="placeholder-icon">⚙️</span>
              <span class="placeholder-text">Encaixe a ${index + 1}ª Sabedoria</span>
            </div>
          `}
        </div>
      </div>
    `;
  }).join('');

  const availableCluesHtml = availableClues.map(loc => {
    return `
      <div class="enigma-clue-chip"
           draggable="true"
           tabindex="0"
           data-clue-id="${loc.id}"
           role="button"
           aria-label="Sabedoria: ${loc.pista.fragmento}. Clique para encaixar no próximo slot livre ou arraste.">
        <span class="chip-badge">#${loc.id}</span>
        <span class="chip-text">"${loc.pista.fragmento}"</span>
        <button type="button" class="btn-quick-place" data-clue-id="${loc.id}" title="Encaixar no próximo slot livre">
          ➕ Encaixar
        </button>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="enigma-view">
      <div class="enigma-header">
        <div class="enigma-title-wrap">
          <span class="enigma-tag">🏁 DESAFIO FINAL DOS CAMPEÕES</span>
          <h2 class="enigma-title">O Cofre Secreto da Taça Pistão de Doc Hudson</h2>
          <p class="enigma-description">
            Piloto <strong>${character.name}</strong>, para abrir o cofre de 1951 você precisa encaixar as 5 Sabedorias de Radiator Springs na sequência de honra e ajustar a combinação de ignição dos mestres das pistas.
          </p>
        </div>
      </div>

      <div class="enigma-main-grid">
        <!-- Coluna da Bancada de Montagem das Pistas -->
        <div class="enigma-assembly-panel">
          <div class="panel-header">
            <h3>Bancada Mecânica de Encaixe</h3>
            <span class="step-guide">Arraste ou clique em "Encaixar" para preencher os 5 slots</span>
          </div>

          <div class="enigma-slots-container" id="enigma-slots">
            ${slotsHtml}
          </div>

          <!-- Pistas em Espera -->
          <div class="available-chips-wrap">
            <h4 class="chips-title">Fragmentos de Sabedoria Disponíveis:</h4>
            <div class="chips-container" id="available-chips">
              ${availableClues.length > 0 ? availableCluesHtml : '<p class="all-placed-msg">✓ Todas as 5 sabedorias foram encaixadas na bancada!</p>'}
            </div>
          </div>
        </div>

        <!-- Coluna do Painel do Cofre de Ignição -->
        <div class="enigma-safe-panel">
          <div class="safe-vault">
            <div class="safe-vault__door">
              <div class="vault-emboss">
                <span class="vault-year">1951</span>
                <span class="vault-seal">★ PISTON CUP ★</span>
              </div>

              <!-- Dials da Ignição Tripla -->
              <div class="ignition-dials-group">
                <div class="dial-card">
                  <span class="dial-label">Hornet</span>
                  <input type="number" id="dial-1" class="dial-input" value="51" min="1" max="99" aria-label="Primeiro código: Número do Doc Hudson (51)" />
                  <span class="dial-hint">Doc #</span>
                </div>
                <div class="dial-divider">-</div>
                <div class="dial-card">
                  <span class="dial-label">Rodovia</span>
                  <input type="number" id="dial-2" class="dial-input" value="66" min="1" max="99" aria-label="Segundo código: Número da Rota Histórica (66)" />
                  <span class="dial-hint">Rota #</span>
                </div>
                <div class="dial-divider">-</div>
                <div class="dial-card">
                  <span class="dial-label">Relâmpago</span>
                  <input type="number" id="dial-3" class="dial-input" value="95" min="1" max="99" aria-label="Terceiro código: Número do McQueen (95)" />
                  <span class="dial-hint">McQueen #</span>
                </div>
              </div>

              <!-- Status do Cofre -->
              <div id="safe-status-box" class="safe-status-box" role="status" aria-live="polite">
                <span class="status-indicator-light" id="safe-light"></span>
                <span class="status-text" id="safe-status-text">Cofre Selado com Fechadura Mecânica</span>
              </div>

              <div class="enigma-actions">
                <button type="button" class="btn btn-primary btn-glow btn-lg" id="btn-validate-enigma">
                  🔓 Destrancar Cofre da Taça Pistão
                </button>
                <button type="button" class="btn btn-secondary" id="btn-reset-slots">
                  ↺ Limpar Bancada
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="enigma-footer">
        <button type="button" class="btn btn-outline" id="btn-enigma-back-map">
          ← Voltar para o Mapa
        </button>
        <button type="button" class="btn btn-outline" id="btn-enigma-open-inventory">
          🎒 Ver Caixa de Ferramentas
        </button>
      </div>
    </div>
  `;

  attachEnigmaEvents(container);
}

function attachEnigmaEvents(container) {
  // Drag and Drop nos Chips e Slots
  const chips = container.querySelectorAll('.enigma-clue-chip');
  const slots = container.querySelectorAll('.enigma-slot');

  chips.forEach(chip => {
    chip.addEventListener('dragstart', (e) => {
      draggedPieceId = parseInt(chip.dataset.clueId, 10);
      chip.classList.add('is-dragging');
      e.dataTransfer.setData('text/plain', chip.dataset.clueId);
      sounds.playClick();
    });

    chip.addEventListener('dragend', () => {
      chip.classList.remove('is-dragging');
      draggedPieceId = null;
    });

    // Botão de clique rápido para colocar no primeiro slot vazio
    const quickBtn = chip.querySelector('.btn-quick-place');
    if (quickBtn) {
      quickBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const clueId = parseInt(chip.dataset.clueId, 10);
        placeClueInFirstFreeSlot(clueId);
      });
    }
  });

  slots.forEach(slot => {
    slot.addEventListener('dragover', (e) => {
      e.preventDefault();
      slot.classList.add('drag-hover');
    });

    slot.addEventListener('dragleave', () => {
      slot.classList.remove('drag-hover');
    });

    slot.addEventListener('drop', (e) => {
      e.preventDefault();
      slot.classList.remove('drag-hover');
      const slotIndex = parseInt(slot.dataset.slotIndex, 10);
      if (draggedPieceId) {
        assignClueToSlot(draggedPieceId, slotIndex);
      }
    });

    // Botão de remover do slot
    const removeBtn = slot.querySelector('.btn-remove-slot');
    if (removeBtn) {
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const slotIndex = parseInt(slot.dataset.slotIndex, 10);
        removeClueFromSlot(slotIndex);
      });
    }
  });

  // Limpar bancada
  const btnReset = container.querySelector('#btn-reset-slots');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      sounds.playClick();
      gameState.setEnigmaSlots([null, null, null, null, null]);
      renderEnigma(container);
    });
  }

  // Voltar para mapa ou inventário
  const btnBack = container.querySelector('#btn-enigma-back-map');
  if (btnBack) {
    btnBack.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('map');
    });
  }

  const btnInv = container.querySelector('#btn-enigma-open-inventory');
  if (btnInv) {
    btnInv.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('inventory');
    });
  }

  // Validação da Solução do Cofre
  const btnValidate = container.querySelector('#btn-validate-enigma');
  if (btnValidate) {
    btnValidate.addEventListener('click', () => {
      validateFinalSolution(container);
    });
  }
}

function placeClueInFirstFreeSlot(clueId) {
  const current = [...gameState.data.enigmaSlotArrangement];
  const freeIndex = current.indexOf(null);
  if (freeIndex !== -1) {
    current[freeIndex] = clueId;
    sounds.playDrift();
    gameState.setEnigmaSlots(current);
    const container = document.getElementById('screen-enigma');
    if (container) renderEnigma(container);
  }
}

function assignClueToSlot(clueId, slotIndex) {
  const current = [...gameState.data.enigmaSlotArrangement];
  // Se o clue já estiver em outro slot, limpa o anterior
  const prevIndex = current.indexOf(clueId);
  if (prevIndex !== -1) {
    current[prevIndex] = null;
  }
  current[slotIndex] = clueId;
  sounds.playDrift();
  gameState.setEnigmaSlots(current);
  const container = document.getElementById('screen-enigma');
  if (container) renderEnigma(container);
}

function removeClueFromSlot(slotIndex) {
  const current = [...gameState.data.enigmaSlotArrangement];
  current[slotIndex] = null;
  sounds.playClick();
  gameState.setEnigmaSlots(current);
  const container = document.getElementById('screen-enigma');
  if (container) renderEnigma(container);
}

function validateFinalSolution(container) {
  const current = gameState.data.enigmaSlotArrangement;
  const statusBox = container.querySelector('#safe-status-box');
  const statusText = container.querySelector('#safe-status-text');
  const statusLight = container.querySelector('#safe-light');

  // Verificar se todos os slots foram preenchidos
  const hasEmptySlots = current.some(val => val === null);
  if (hasEmptySlots) {
    sounds.playError();
    statusBox.className = 'safe-status-box status-warning';
    statusText.textContent = "A bancada está incompleta! Encaixe as 5 Sabedorias de Radiator Springs nos 5 slots.";
    return;
  }

  // Verificar combinação dos dials
  const d1 = container.querySelector('#dial-1').value.trim();
  const d2 = container.querySelector('#dial-2').value.trim();
  const d3 = container.querySelector('#dial-3').value.trim();
  const dialCode = `${d1}-${d2}-${d3}`;

  if (dialCode !== FINAL_ENIGMA_CONFIG.codigoCofre) {
    sounds.playError();
    statusBox.className = 'safe-status-box status-error';
    statusText.textContent = `Código de ignição incorreto (${dialCode}). Dica: Honre o Doc Hudson (51), a Rota (66) e o McQueen (95)!`;
    return;
  }

  // Verificar ordem correta das pistas: 1, 2, 3, 4, 5
  const isSequenceCorrect = current.every((id, idx) => id === idx + 1);

  if (!isSequenceCorrect) {
    sounds.playError();
    statusBox.className = 'safe-status-box status-error';
    statusText.textContent = "Ordem das Sabedorias incorreta! Dica de Doc: Comece valorizando a jornada, depois o contra-esterço, a lealdade do amigo, o respeito à tradição e finalize com o coração!";
    return;
  }

  // SUCESSO ABSOLUTO!
  sounds.playSuccess();
  sounds.playEngineRev();
  statusBox.className = 'safe-status-box status-success';
  statusText.textContent = "🎉 TRAVA DE OURO LIBERADA! O COFRE DA TAÇA PISTÃO SE ABRIU!";
  if (statusLight) statusLight.style.background = '#00e676';

  gameState.completeEnigma();

  setTimeout(() => {
    gameState.setScreen('victory');
  }, 1200);
}
