/**
 * Definição dos Personagens do Universo "Os Carros" (Disney Pixar)
 * Inclui metadados, cores temáticas, frases marcantes e avatares SVG estilizados.
 */

export const CHARACTERS = [
  {
    id: 'mcqueen',
    name: 'Relâmpago McQueen',
    number: '95',
    title: 'O Campeão da Taça Pistão',
    quote: 'Ka-Chow! Eu sou a velocidade pura!',
    description: 'Carro de corrida veloz, audacioso e determinado. Aprendeu com Doc Hudson que vencer uma corrida é muito mais do que cruzar a linha de chegada.',
    themeColor: '#e52521',
    accentColor: '#fdd835',
    bgGradient: 'linear-gradient(135deg, #b71c1c 0%, #e52521 50%, #fdd835 100%)',
    specialTrait: 'Nitro de Alta Rotação (Reflexos Rápidos)',
    svg: `<svg viewBox="0 0 160 100" class="car-svg" aria-label="Relâmpago McQueen">
      <defs>
        <linearGradient id="mcq-body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ff3d3d"/>
          <stop offset="60%" stop-color="#d50000"/>
          <stop offset="100%" stop-color="#9b0000"/>
        </linearGradient>
        <linearGradient id="mcq-bolt" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ffee55"/>
          <stop offset="70%" stop-color="#ff9100"/>
          <stop offset="100%" stop-color="#ff3d00"/>
        </linearGradient>
      </defs>
      <!-- Spoiler traseiro -->
      <path d="M 15 35 L 20 20 L 40 20 L 32 35 Z" fill="#9b0000" stroke="#ff3d3d" stroke-width="1.5"/>
      <rect x="12" y="18" width="30" height="4" rx="2" fill="#ff3d3d"/>
      <!-- Chassi principal -->
      <path d="M 20 65 Q 25 35 55 32 Q 75 22 110 25 Q 135 30 148 50 Q 155 60 152 70 Q 135 73 125 73 Q 115 55 95 55 Q 75 55 65 73 Q 40 73 30 73 Q 22 73 20 65 Z" fill="url(#mcq-body)" stroke="#7f0000" stroke-width="1.5"/>
      <!-- Para-brisa / Olhos -->
      <path d="M 68 33 Q 85 26 106 28 Q 115 35 118 45 Q 85 43 65 42 Q 66 36 68 33 Z" fill="#ffffff" stroke="#333" stroke-width="1"/>
      <ellipse cx="88" cy="36" rx="4" ry="5" fill="#1565c0"/>
      <circle cx="89" cy="35" r="1.5" fill="#fff"/>
      <ellipse cx="102" cy="36" rx="4" ry="5" fill="#1565c0"/>
      <circle cx="103" cy="35" r="1.5" fill="#fff"/>
      <path d="M 80 30 Q 95 33 110 31" stroke="#d50000" stroke-width="2" fill="none"/>
      <!-- Relâmpago lateral e Número 95 -->
      <path d="M 45 60 L 75 48 L 70 54 L 98 44 L 88 56 L 115 52 L 80 64 L 84 58 Z" fill="url(#mcq-bolt)"/>
      <text x="68" y="66" font-family="'Impact', sans-serif" font-size="16" font-style="italic" fill="#ffea00" stroke="#b71c1c" stroke-width="0.8">95</text>
      <!-- Farol dianteiro sorridente -->
      <path d="M 140 52 Q 148 55 146 62 Q 138 60 137 54 Z" fill="#fff9c4" stroke="#fbc02d" stroke-width="1"/>
      <!-- Sorriso na grade -->
      <path d="M 135 68 Q 142 72 147 66" stroke="#ffffff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <!-- Rodas -->
      <g>
        <circle cx="48" cy="72" r="15" fill="#1a1a1a" stroke="#d50000" stroke-width="2.5"/>
        <circle cx="48" cy="72" r="8" fill="#ffd600"/>
        <circle cx="48" cy="72" r="3" fill="#1a1a1a"/>
        <circle cx="120" cy="72" r="15" fill="#1a1a1a" stroke="#d50000" stroke-width="2.5"/>
        <circle cx="120" cy="72" r="8" fill="#ffd600"/>
        <circle cx="120" cy="72" r="3" fill="#1a1a1a"/>
      </g>
    </svg>`
  },
  {
    id: 'mate',
    name: 'Mate (Tow Mater)',
    number: 'A-113',
    title: 'O Campeão da Marcha à Ré',
    quote: 'Dããã! Meu nome é Mate, que nem tomate, só que sem o to!',
    description: 'O melhor amigo que alguém poderia ter em Radiator Springs. Mestre absoluto no reboque, na amizade sincera e em andar de ré como ninguém.',
    themeColor: '#8d5524',
    accentColor: '#4db6ac',
    bgGradient: 'linear-gradient(135deg, #5d4037 0%, #8d5524 50%, #4db6ac 100%)',
    specialTrait: 'Gancho Mágico de Reboque (Descobre Pistas Rústicas)',
    svg: `<svg viewBox="0 0 160 100" class="car-svg" aria-label="Mate">
      <defs>
        <linearGradient id="mate-rust" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#8d5524"/>
          <stop offset="50%" stop-color="#6d4c41"/>
          <stop offset="85%" stop-color="#4e342e"/>
          <stop offset="100%" stop-color="#00897b"/>
        </linearGradient>
      </defs>
      <!-- Braço do Guincho / Reboque -->
      <line x1="25" y1="65" x2="15" y2="25" stroke="#37474f" stroke-width="4"/>
      <line x1="15" y1="25" x2="55" y2="45" stroke="#37474f" stroke-width="3"/>
      <line x1="15" y1="25" x2="8" y2="42" stroke="#cfd8dc" stroke-width="2"/>
      <!-- Gancho -->
      <path d="M 8 42 Q 4 52 10 54 Q 16 52 14 46" fill="none" stroke="#cfd8dc" stroke-width="3" stroke-linecap="round"/>
      <!-- Cabine rústica quadrada -->
      <path d="M 25 65 L 25 50 L 52 50 L 58 35 L 98 35 L 105 50 L 140 54 L 142 70 Q 125 73 115 73 Q 105 58 88 58 Q 72 58 65 73 Z" fill="url(#mate-rust)" stroke="#3e2723" stroke-width="1.5"/>
      <!-- Para-brisa com olhos expressivos -->
      <path d="M 64 38 L 94 38 L 98 48 L 60 48 Z" fill="#ffffff" stroke="#3e2723" stroke-width="1"/>
      <ellipse cx="73" cy="43" rx="4" ry="4.5" fill="#689f38"/>
      <circle cx="74" cy="42" r="1.5" fill="#fff"/>
      <ellipse cx="86" cy="43" rx="4" ry="4.5" fill="#689f38"/>
      <circle cx="87" cy="42" r="1.5" fill="#fff"/>
      <!-- Dentes protuberantes clássicos do Mate -->
      <rect x="130" y="65" width="4" height="6" fill="#fff" stroke="#333" stroke-width="0.8"/>
      <rect x="135" y="65" width="4" height="6" fill="#fff" stroke="#333" stroke-width="0.8"/>
      <!-- Luz de advertência no teto -->
      <circle cx="78" cy="32" r="3.5" fill="#ffb300" stroke="#e65100" stroke-width="1"/>
      <!-- Roda traseira e dianteira com aros enferrujados clássicos -->
      <circle cx="45" cy="72" r="15" fill="#212121" stroke="#4e342e" stroke-width="3"/>
      <circle cx="45" cy="72" r="6" fill="#8d5524"/>
      <circle cx="112" cy="72" r="14" fill="#212121" stroke="#4e342e" stroke-width="3"/>
      <circle cx="112" cy="72" r="6" fill="#8d5524"/>
    </svg>`
  },
  {
    id: 'sally',
    name: 'Sally Carrera',
    number: '02',
    title: 'A Guardiã do Roda-Roda',
    quote: 'Radiator Springs tem uma alma pura que nunca para de sonhar.',
    description: 'Porsche 911 charmosa, inteligente e dedicada advogada da cidade. Conhece cada centímetro da Rota 66 e é a dona do famoso Cozy Cone Motel.',
    themeColor: '#0288d1',
    accentColor: '#80deea',
    bgGradient: 'linear-gradient(135deg, #01579b 0%, #0288d1 60%, #b2ebf2 100%)',
    specialTrait: 'Elegância e Memória Histórica de Radiator Springs',
    svg: `<svg viewBox="0 0 160 100" class="car-svg" aria-label="Sally Carrera">
      <defs>
        <linearGradient id="sally-blue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#4fc3f7"/>
          <stop offset="50%" stop-color="#0288d1"/>
          <stop offset="100%" stop-color="#01579b"/>
        </linearGradient>
      </defs>
      <!-- Chassi curvilíneo Porsche 911 -->
      <path d="M 22 66 Q 28 42 60 36 Q 80 25 110 30 Q 138 38 146 54 Q 150 63 148 68 Q 136 71 126 71 Q 116 57 98 57 Q 80 57 70 71 Q 42 71 32 71 Q 25 71 22 66 Z" fill="url(#sally-blue)" stroke="#01579b" stroke-width="1.5"/>
      <!-- Para-brisa / Olhos azuis brilhantes -->
      <path d="M 68 37 Q 85 30 104 32 Q 112 40 114 47 Q 85 45 66 44 Z" fill="#ffffff" stroke="#333" stroke-width="1"/>
      <ellipse cx="85" cy="39" rx="3.5" ry="4.5" fill="#00acc1"/>
      <circle cx="86" cy="38" r="1.5" fill="#fff"/>
      <ellipse cx="98" cy="39" rx="3.5" ry="4.5" fill="#00acc1"/>
      <circle cx="99" cy="38" r="1.5" fill="#fff"/>
      <!-- Pequena tatuagem clássica de listra oculta atrás -->
      <path d="M 38 48 Q 44 46 50 49" stroke="#b2ebf2" stroke-width="1.5" fill="none" opacity="0.8"/>
      <!-- Faróis arredondados Porsche -->
      <ellipse cx="138" cy="54" rx="4" ry="5" fill="#e0f7fa" stroke="#b2ebf2" stroke-width="1"/>
      <!-- Rodas cromadas esportivas -->
      <circle cx="50" cy="72" r="14" fill="#263238" stroke="#b0bec5" stroke-width="2.5"/>
      <circle cx="50" cy="72" r="6" fill="#eceff1"/>
      <circle cx="118" cy="72" r="14" fill="#263238" stroke="#b0bec5" stroke-width="2.5"/>
      <circle cx="118" cy="72" r="6" fill="#eceff1"/>
    </svg>`
  },
  {
    id: 'doc',
    name: 'Doc Hudson',
    number: '51',
    title: 'O Fabulous Hudson Hornet',
    quote: 'Se você virar forte pra esquerda na terra batida, você vai pra direita.',
    description: 'Tricampeão da Taça Pistão (1951, 1952, 1953), juiz respeitado e médico mecânico de Radiator Springs. O guardião do maior enigma das pistas.',
    themeColor: '#1a237e',
    accentColor: '#ffd700',
    bgGradient: 'linear-gradient(135deg, #0d1b2a 0%, #1a237e 60%, #ffd700 100%)',
    specialTrait: 'Derrapagem na Poeira (Mestre Supremo dos Enigmas)',
    svg: `<svg viewBox="0 0 160 100" class="car-svg" aria-label="Doc Hudson">
      <defs>
        <linearGradient id="doc-navy" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#283593"/>
          <stop offset="50%" stop-color="#1a237e"/>
          <stop offset="100%" stop-color="#0a1033"/>
        </linearGradient>
      </defs>
      <!-- Chassi clássico 1951 Hudson Hornet Coupe -->
      <path d="M 18 66 Q 24 38 52 35 Q 75 24 105 26 Q 134 32 148 52 Q 154 62 150 69 Q 135 72 125 72 Q 115 56 95 56 Q 75 56 66 72 Q 40 72 28 72 Q 20 72 18 66 Z" fill="url(#doc-navy)" stroke="#0d1b2a" stroke-width="1.8"/>
      <!-- Friso lateral dourado / cromado -->
      <path d="M 22 62 Q 70 59 146 58" stroke="#ffd700" stroke-width="1.8" fill="none"/>
      <!-- Para-brisa clássico / Olhos experientes -->
      <path d="M 64 36 Q 82 28 102 30 Q 110 38 114 46 Q 84 45 62 44 Z" fill="#ffffff" stroke="#222" stroke-width="1"/>
      <ellipse cx="80" cy="38" rx="4" ry="4.5" fill="#455a64"/>
      <circle cx="81" cy="37" r="1.5" fill="#fff"/>
      <ellipse cx="94" cy="38" rx="4" ry="4.5" fill="#455a64"/>
      <circle cx="95" cy="37" r="1.5" fill="#fff"/>
      <!-- Número 51 vintage na lateral -->
      <text x="68" y="56" font-family="'Georgia', serif" font-weight="bold" font-size="14" fill="#ffd700">51</text>
      <!-- Grade cromada frontal clássica -->
      <path d="M 144 56 Q 148 60 146 66 L 140 66" stroke="#cfd8dc" stroke-width="2" fill="none"/>
      <!-- Rodas elegantes com faixa branca retrô -->
      <circle cx="48" cy="72" r="15" fill="#111" stroke="#ffffff" stroke-width="4"/>
      <circle cx="48" cy="72" r="7" fill="#ffd700"/>
      <circle cx="120" cy="72" r="15" fill="#111" stroke="#ffffff" stroke-width="4"/>
      <circle cx="120" cy="72" r="7" fill="#ffd700"/>
    </svg>`
  },
  {
    id: 'luigi',
    name: 'Luigi & Guido',
    number: '500',
    title: 'Os Reis do Pit Stop Italiano',
    quote: 'Peet Stop! Apenas pneus de alta performance para verdadeiros campeões!',
    description: 'Fiat 500 apaixonado pela Ferrari e seu fiel empilhador Guido. Recordistas mundiais na troca de 4 pneus em menos de 4 segundos.',
    themeColor: '#fbc02d',
    accentColor: '#388e3c',
    bgGradient: 'linear-gradient(135deg, #d32f2f 0%, #fbc02d 50%, #388e3c 100%)',
    specialTrait: 'Pit Stop Supersônico (Troca e Alinhamento Preciso)',
    svg: `<svg viewBox="0 0 160 100" class="car-svg" aria-label="Luigi e Guido">
      <defs>
        <linearGradient id="luigi-yellow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fff59d"/>
          <stop offset="50%" stop-color="#fbc02d"/>
          <stop offset="100%" stop-color="#f57f17"/>
        </linearGradient>
      </defs>
      <!-- Chassi Fiat 500 compacto e carismático -->
      <path d="M 32 68 Q 36 40 65 30 Q 95 30 115 45 Q 128 52 135 64 Q 136 71 128 72 Q 120 60 108 60 Q 96 60 90 72 Q 62 72 56 60 Q 48 60 42 72 Z" fill="url(#luigi-yellow)" stroke="#e65100" stroke-width="1.6"/>
      <!-- Teto solar de lona escura -->
      <rect x="68" y="29" width="30" height="4" rx="2" fill="#3e2723"/>
      <!-- Para-brisa / Olhos alegres italianos -->
      <path d="M 64 35 Q 85 33 105 39 Q 108 48 98 50 Q 72 48 62 46 Z" fill="#ffffff" stroke="#333" stroke-width="1"/>
      <ellipse cx="78" cy="42" rx="3.5" ry="4" fill="#6d4c41"/>
      <circle cx="79" cy="41" r="1.5" fill="#fff"/>
      <ellipse cx="90" cy="43" rx="3.5" ry="4" fill="#6d4c41"/>
      <circle cx="91" cy="42" r="1.5" fill="#fff"/>
      <!-- Bigodinho / Para-choque cromado clássico -->
      <path d="M 124 64 Q 132 66 135 60" stroke="#cfd8dc" stroke-width="2.5" fill="none"/>
      <!-- Rodas fofas estilo retrô -->
      <circle cx="48" cy="72" r="13" fill="#212121" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="48" cy="72" r="5" fill="#b0bec5"/>
      <circle cx="108" cy="72" r="13" fill="#212121" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="108" cy="72" r="5" fill="#b0bec5"/>
    </svg>`
  }
];

export function getCharacterById(id) {
  return CHARACTERS.find(c => c.id === id) || CHARACTERS[0];
}
