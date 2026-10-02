/**
 * Módulo de Inventário de Pistas e Tesouros
 * Atende ao Requisito 4.5 (Inventário de Pistas OBR):
 * - Visualizar pistas coletadas
 * - Reorganizar pistas via Drag and Drop nativo
 * - Reordenação por teclado e acessibilidade ARIA (WCAG AA)
 * - Estados das pistas: Bloqueada, Incompleta, Completa
 * - Preparação para o Enigma Final (DES)
 */

import { LOCATIONS } from './locations.js';
import { gameState } from './state.js';
import { sounds } from './audio.js';

let draggedClueId = null;

export function renderInventory(container) {
  const currentOrder = gameState.data.inventoryClueOrder;
  const locationsState = gameState.data.locations;
  const totalClues = gameState.getCollectedCluesCount();
  const allCompleted = gameState.areAllLocationsCompleted();

  const cluesHtml = currentOrder.map((locId, index) => {
    const loc = LOCATIONS.find(l => l.id === locId);
    const state = locationsState.find(l => l.id === locId);
    const isUnlocked = state && state.pistaStatus === 'completa';
    const clueState = isUnlocked ? 'completa' : 'bloqueada';

    return `
      <li class="clue-item clue-item--${clueState} ${isUnlocked ? 'is-draggable' : 'is-locked'}"
          draggable="${isUnlocked ? 'true' : 'false'}"
          data-clue-id="${loc.id}"
          data-index="${index}"
          tabindex="0"
          role="listitem"
          aria-label="Pista ${index + 1} de 5: ${isUnlocked ? loc.pista.titulo : 'Bloqueada'}. Posição ${index + 1}.">
        <div class="clue-item__handle" aria-hidden="true" title="Arraste para reordenar">
          ${isUnlocked ? '⠿' : '🔒'}
        </div>
        
        <div class="clue-item__badge" aria-hidden="true">
          #${index + 1}
        </div>

        <div class="clue-item__body">
          <div class="clue-item__header">
            <h4 class="clue-item__title">${isUnlocked ? loc.pista.titulo : 'Fragmento Trancado'}</h4>
            <span class="clue-item__status-pill status-${clueState}">
              ${isUnlocked ? '✓ Completa' : '🔒 Bloqueada'}
            </span>
          </div>

          <p class="clue-item__text">
            ${isUnlocked ? `"${loc.pista.fragmento}"` : 'Complete o desafio e o quiz no marco correspondente da Rota 66 para decifrar este fragmento.'}
          </p>

          <div class="clue-item__meta">
            <span class="clue-item__source"><i aria-hidden="true">${loc.icon}</i> ${loc.name}</span>
            ${isUnlocked ? `<span class="clue-item__treasure-badge">Tesouro: ${loc.tesouro.nome}</span>` : ''}
          </div>
        </div>

        ${isUnlocked ? `
          <div class="clue-item__keyboard-actions" aria-label="Ações de reordenação por teclado">
            <button type="button" class="btn-reorder btn-move-up" data-dir="up" data-index="${index}" ${index === 0 ? 'disabled' : ''} aria-label="Mover '${loc.pista.titulo}' para cima" title="Mover para cima">
              ▲
            </button>
            <button type="button" class="btn-reorder btn-move-down" data-dir="down" data-index="${index}" ${index === currentOrder.length - 1 ? 'disabled' : ''} aria-label="Mover '${loc.pista.titulo}' para baixo" title="Mover para baixo">
              ▼
            </button>
          </div>
        ` : ''}
      </li>
    `;
  }).join('');

  // Render dos Tesouros Coletados
  const treasuresHtml = LOCATIONS.map(loc => {
    const state = locationsState.find(l => l.id === loc.id);
    const collected = state && state.tesouroColetado;

    return `
      <div class="treasure-card ${collected ? 'is-collected' : 'is-uncollected'}" tabindex="0" role="article" aria-label="${collected ? `Tesouro coletado: ${loc.tesouro.nome}` : 'Tesouro ainda não descoberto'}">
        <div class="treasure-card__icon">
          ${collected ? loc.tesouro.iconeSvg : '<div class="locked-treasure-icon" aria-hidden="true">❓</div>'}
        </div>
        <div class="treasure-card__info">
          <span class="treasure-card__rarity ${collected ? loc.tesouro.raridade.toLowerCase() : ''}">${collected ? loc.tesouro.raridade : 'Trancado'}</span>
          <h5 class="treasure-card__name">${collected ? loc.tesouro.nome : 'Tesouro Oculto'}</h5>
          <p class="treasure-card__desc">${collected ? loc.tesouro.narrativa : `Aguardando resolução do quiz no ${loc.name}.`}</p>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="inventory-view">
      <div class="inventory-header">
        <div class="inventory-title-group">
          <h3 class="section-title">🎒 Caixa de Ferramentas & Pistas</h3>
          <p class="section-subtitle">
            Reorganize as sabedorias coletadas para preparar o Enigma Final do Cofre de Doc Hudson.
          </p>
        </div>
        <div class="inventory-counter-badge" aria-live="polite">
          <span class="counter-number">${totalClues}/5</span>
          <span class="counter-label">Pistas Coletadas</span>
        </div>
      </div>

      <!-- Live region para acessibilidade do leitor de tela -->
      <div id="inventory-aria-announcer" class="sr-only" aria-live="polite" role="status"></div>

      <div class="inventory-layout">
        <!-- Coluna de Pistas com Drag & Drop -->
        <div class="inventory-section clues-section">
          <div class="section-badge-header">
            <h4>Organização das Pistas (Arraste ou use os botões)</h4>
            <span class="tip-pill">💡 Dica: Arraste os cards para alterar a ordem</span>
          </div>
          <ul class="clues-list" id="clues-drag-list" role="list">
            ${cluesHtml}
          </ul>
        </div>

        <!-- Coluna de Tesouros Coletados -->
        <div class="inventory-section treasures-section">
          <div class="section-badge-header">
            <h4>Coleção de Relíquias de Radiator Springs</h4>
            <span class="tip-pill">${gameState.getCollectedTreasuresCount()}/5 Relíquias</span>
          </div>
          <div class="treasures-grid">
            ${treasuresHtml}
          </div>
        </div>
      </div>

      <!-- Rodapé de Ação: Preparar Enigma Final -->
      <div class="inventory-footer">
        ${allCompleted ? `
          <div class="ready-enigma-banner">
            <div class="banner-text">
              <strong>🎉 Todas as 5 sabedorias foram desvendadas!</strong>
              <span>A oficina de Doc Hudson agora está aberta para o Enigma Final do Cofre da Taça Pistão.</span>
            </div>
            <button type="button" class="btn btn-primary btn-glow" id="btn-goto-enigma">
              Ir para o Enigma Final 🏆
            </button>
          </div>
        ` : `
          <div class="locked-enigma-banner">
            <span>Continue sua jornada pelo mapa para encontrar todas as 5 pistas e liberar o Enigma Final. (Faltam ${5 - totalClues} pista${5 - totalClues > 1 ? 's' : ''})</span>
            <button type="button" class="btn btn-secondary" id="btn-back-to-map">
              Voltar ao Mapa da Rota 66 🗺️
            </button>
          </div>
        `}
      </div>
    </div>
  `;

  attachInventoryEvents(container);
}

function attachInventoryEvents(container) {
  const list = container.querySelector('#clues-drag-list');
  const announcer = container.querySelector('#inventory-aria-announcer');

  // Drag and Drop Nativo HTML5
  const items = list.querySelectorAll('.clue-item.is-draggable');

  items.forEach(item => {
    item.addEventListener('dragstart', (e) => {
      draggedClueId = parseInt(item.dataset.clueId, 10);
      item.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', item.dataset.clueId);
      sounds.playClick();
    });

    item.addEventListener('dragend', () => {
      item.classList.remove('is-dragging');
      list.querySelectorAll('.clue-item').forEach(i => i.classList.remove('drag-over-top', 'drag-over-bottom'));
      draggedClueId = null;
    });

    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      const bounding = item.getBoundingClientRect();
      const offset = e.clientY - bounding.top;
      if (offset < bounding.height / 2) {
        item.classList.add('drag-over-top');
        item.classList.remove('drag-over-bottom');
      } else {
        item.classList.add('drag-over-bottom');
        item.classList.remove('drag-over-top');
      }
    });

    item.addEventListener('dragleave', () => {
      item.classList.remove('drag-over-top', 'drag-over-bottom');
    });

    item.addEventListener('drop', (e) => {
      e.preventDefault();
      item.classList.remove('drag-over-top', 'drag-over-bottom');
      const targetClueId = parseInt(item.dataset.clueId, 10);
      if (draggedClueId && draggedClueId !== targetClueId) {
        reorderClues(draggedClueId, targetClueId);
      }
    });
  });

  // Reordenação por teclado via botões e atalhos
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-reorder');
    if (!btn) return;
    const index = parseInt(btn.dataset.index, 10);
    const dir = btn.dataset.dir;
    const currentOrder = [...gameState.data.inventoryClueOrder];

    if (dir === 'up' && index > 0) {
      const temp = currentOrder[index];
      currentOrder[index] = currentOrder[index - 1];
      currentOrder[index - 1] = temp;
      updateOrderAndAnnounce(currentOrder, temp, index - 1);
    } else if (dir === 'down' && index < currentOrder.length - 1) {
      const temp = currentOrder[index];
      currentOrder[index] = currentOrder[index + 1];
      currentOrder[index + 1] = temp;
      updateOrderAndAnnounce(currentOrder, temp, index + 1);
    }
  });

  // Navegação para Enigma ou Mapa
  const btnEnigma = container.querySelector('#btn-goto-enigma');
  if (btnEnigma) {
    btnEnigma.addEventListener('click', () => {
      sounds.playEngineRev();
      gameState.setScreen('enigma');
    });
  }

  const btnMap = container.querySelector('#btn-back-to-map');
  if (btnMap) {
    btnMap.addEventListener('click', () => {
      sounds.playClick();
      gameState.setScreen('map');
    });
  }
}

function reorderClues(draggedId, targetId) {
  const currentOrder = [...gameState.data.inventoryClueOrder];
  const fromIndex = currentOrder.indexOf(draggedId);
  const toIndex = currentOrder.indexOf(targetId);

  if (fromIndex !== -1 && toIndex !== -1) {
    currentOrder.splice(fromIndex, 1);
    currentOrder.splice(toIndex, 0, draggedId);
    sounds.playDrift();
    updateOrderAndAnnounce(currentOrder, draggedId, toIndex);
  }
}

function updateOrderAndAnnounce(newOrder, movedClueId, newIndex) {
  gameState.reorderInventory(newOrder);
  const loc = LOCATIONS.find(l => l.id === movedClueId);
  const title = loc ? loc.pista.titulo : `Pista ${movedClueId}`;

  const announcer = document.getElementById('inventory-aria-announcer');
  if (announcer) {
    announcer.textContent = `A pista "${title}" foi movida para a posição ${newIndex + 1} de 5.`;
  }

  // Re-renderizar o inventário
  const container = document.getElementById('screen-inventory');
  if (container) {
    renderInventory(container);
    // Restaurar foco no item movido
    const newItem = container.querySelector(`[data-clue-id="${movedClueId}"]`);
    if (newItem) newItem.focus();
  }
}
