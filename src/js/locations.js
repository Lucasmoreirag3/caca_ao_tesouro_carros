/**
 * Definição dos Pontos da Aventura em Radiator Springs (Rota 66)
 * Conforme Requisitos 4.1, 4.2, 4.3, 4.4, 4.5, 5 do documento SENAI.
 */

export const LOCATIONS = [
  {
    id: 1,
    name: "Café V8 da Flo",
    subtitle: "O Ponto de Encontro Mais Quente da Rota 66",
    x: 16, // % no mapa visual
    y: 72,
    icon: "☕",
    themeColor: "#00e5ff",
    bgPattern: "flo-neon",
    description: "Flo serve o combustível mais refinado dos Estados Unidos sob luminosos de neon art déco. Aqui começam as maiores amizades e as pistas sobre o passado glorioso da Rota 66.",
    status: "disponivel", // disponivel, bloqueado, em_andamento, concluido
    tesouro: {
      id: "tesouro-1",
      nome: "Frasco de Octanagem Suprema da Flo",
      raridade: "Raro",
      iconeSvg: `<svg viewBox="0 0 60 60" class="treasure-svg">
        <defs>
          <linearGradient id="t1-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#00e5ff"/>
            <stop offset="100%" stop-color="#d500f9"/>
          </linearGradient>
        </defs>
        <path d="M 24 10 L 36 10 L 36 18 L 44 26 L 44 50 Q 44 54 40 54 L 20 54 Q 16 54 16 50 L 16 26 L 24 18 Z" fill="url(#t1-grad)" stroke="#ffffff" stroke-width="2"/>
        <line x1="22" y1="14" x2="38" y2="14" stroke="#fff" stroke-width="2"/>
        <text x="30" y="42" font-family="sans-serif" font-weight="bold" font-size="14" fill="#ffffff" text-anchor="middle">V8</text>
        <circle cx="30" cy="38" r="14" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="2,2"/>
      </svg>`,
      narrativa: "Um frasco selado com combustível vintage refinado por Flo em 1957. Seu aroma doce e borbulhante contém o primeiro segredo da rota."
    },
    quiz: {
      guardiao: "Flo & Ramone",
      pergunta: "O Café V8 era o coração dos viajantes. Por que a Rota 66 perdeu o movimento intenso de carros no passado?",
      alternativas: [
        { id: 'a', texto: "A construção da Interestadual 40 contornou a cidade para economizar 10 minutos de viagem." },
        { id: 'b', texto: "Acabou a gasolina em todo o estado do Arizona por mais de uma década." },
        { id: 'c', texto: "Os carros voadores substituíram os veículos terrestres na década de 1970." },
        { id: 'd', texto: "Radiator Springs foi completamente coberta por uma inundação do Lago Willy." }
      ],
      correta: 'a',
      feedbackAcerto: "Na lata, querido! Como Flo sempre diz: 'A Interestadual não foi feita para curtir o passeio, foi feita para cortar caminho. A Rota 66 era sobre a viagem!'. Você conquistou a primeira pista!",
      feedbackErro: "Peraí, motor apagando! Pense no que o McQueen aprendeu com a Sally sobre como as pessoas antigamente viajavam para viver a estrada, e não apenas para chegar mais rápido. Ajuste os carburadores e tente de novo!"
    },
    pista: {
      id: "pista-1",
      ordemCorreta: 1,
      titulo: "1ª Sabedoria de Radiator Springs",
      fragmento: "A JORNADA VALE MAIS QUE A LINHA DE CHEGADA",
      status: "bloqueada", // bloqueada, incompleta, completa
      dica: "A primeira regra dos viajantes da Rota 66."
    },
    coordenadas: { lat: 35.5312, lng: -113.4290, altitude: "1.450m" }
  },
  {
    id: 2,
    name: "Casa Della Tires",
    subtitle: "O Santuário dos Pneus de Luigi & Guido",
    x: 36,
    y: 35,
    icon: "🛞",
    themeColor: "#fdd835",
    bgPattern: "luigi-tires",
    description: "A famosa torre inclinada de pneus de Luigi! Se você precisa de pneus de corrida com faixa branca ou uma troca de pit stop em tempo recorde, este é o lugar certo.",
    status: "bloqueado",
    tesouro: {
      id: "tesouro-2",
      nome: "Pneu Branco Vintage com Calota de Platina",
      raridade: "Épico",
      iconeSvg: `<svg viewBox="0 0 60 60" class="treasure-svg">
        <circle cx="30" cy="30" r="24" fill="#1e1e1e" stroke="#ffffff" stroke-width="6"/>
        <circle cx="30" cy="30" r="16" fill="#37474f" stroke="#fdd835" stroke-width="2"/>
        <circle cx="30" cy="30" r="8" fill="#ffd54f"/>
        <line x1="30" y1="16" x2="30" y2="44" stroke="#ffffff" stroke-width="2"/>
        <line x1="16" y1="30" x2="44" y2="30" stroke="#ffffff" stroke-width="2"/>
        <circle cx="30" cy="30" r="3" fill="#111"/>
      </svg>`,
      narrativa: "Um exemplar original de pneu de competição aro 15, polido pelas mãos ágeis de Guido. Concede aderência lendária em qualquer curva fechada."
    },
    quiz: {
      guardiao: "Luigi & Guido",
      pergunta: "Guido desafia você no Pit Stop! Em uma curva fechada no cascalho da curva de Willy's Butte, o que Doc Hudson ensinou sobre a direção?",
      alternativas: [
        { id: 'a', texto: "Acelerar ao máximo e frear de repente no meio do precipício." },
        { id: 'b', texto: "Virar para a esquerda se você quiser derrapar e virar para a direita no cascalho." },
        { id: 'c', texto: "Puxar o freio de mão e rezar para não cair no cacto do deserto." },
        { id: 'd', texto: "Trocar os 4 pneus no meio da curva em alta velocidade." }
      ],
      correta: 'b',
      feedbackAcerto: "Bravíssimo! 'Turn right to go left' - o lendário contra-esterço do Hudson Hornet! Você pegou o espírito das pistas de terra!",
      feedbackErro: "Mamma Mia! Você quase foi parar direto nos cactos como o McQueen na primeira tentativa! Lembre-se do conselho do velho Doc sobre contra-esterço no cascalho!"
    },
    pista: {
      id: "pista-2",
      ordemCorreta: 2,
      titulo: "2ª Sabedoria de Radiator Springs",
      fragmento: "VIRE PARA A ESQUERDA PARA IR À DIREITA",
      status: "bloqueada",
      dica: "A lendária técnica das pistas de terra ensinada por Doc Hudson."
    },
    coordenadas: { lat: 35.5328, lng: -113.4310, altitude: "1.455m" }
  },
  {
    id: 3,
    name: "Oficina & Ferro-Velho do Mate",
    subtitle: "O Quartel-General da Marcha à Ré e Amizade Verdadeira",
    x: 58,
    y: 68,
    icon: "🪝",
    themeColor: "#8d5524",
    bgPattern: "mater-junkyard",
    description: "O quintal mais divertido de Radiator Springs, repleto de tratores dormindo e peças raras da Rota 66. Mate guarda aqui relíquias que contam a história do condado.",
    status: "bloqueado",
    tesouro: {
      id: "tesouro-3",
      nome: "Gancho Dourado de Reboque com Bússola Rústica",
      raridade: "Épico",
      iconeSvg: `<svg viewBox="0 0 60 60" class="treasure-svg">
        <path d="M 20 12 L 40 12 L 40 24 L 28 36 L 28 44 Q 28 50 34 50 Q 40 50 40 42" fill="none" stroke="#ffd700" stroke-width="4" stroke-linecap="round"/>
        <circle cx="20" cy="12" r="4" fill="#8d5524"/>
        <circle cx="34" cy="24" r="10" fill="#2e7d32" stroke="#fff" stroke-width="1.5"/>
        <polygon points="34,18 36,24 34,23 32,24" fill="#ff1744"/>
        <polygon points="34,30 36,24 34,25 32,24" fill="#ffffff"/>
      </svg>`,
      narrativa: "O gancho que já salvou carros de desfiladeiros e que nunca deixou um amigo para trás. A bússola aponta sempre para o coração leal de um companheiro."
    },
    quiz: {
      guardiao: "Mate (Tow Mater)",
      pergunta: "Mate é o campeão indiscutível da marcha à ré. Qual é a filosofia de vida que ele compartilhou com McQueen enquanto dirigiam no escuro?",
      alternativas: [
        { id: 'a', texto: "Eu não preciso saber pra onde tô indo, só preciso saber de onde é que eu vim!" },
        { id: 'b', texto: "Quem anda de ré gasta menos gasolina porque o motor gira ao contrário." },
        { id: 'c', texto: "Sempre acelere mais rápido que o xerife para não tomar multa." },
        { id: 'd', texto: "Tratores são os animais mais perigosos do deserto do Arizona." }
      ],
      correta: 'a',
      feedbackAcerto: "Dããã! Isso aí, cumpadre! 'Eu não preciso saber pra onde tô indo, só preciso saber de onde vim!' Você é um amigo dos bão!",
      feedbackErro: "Puxa vida, meu radiador tá assobiando! Não foi essa resposta que o Mate deu na noite dos tratores. Tenta de novo, amigão!"
    },
    pista: {
      id: "pista-3",
      ordemCorreta: 3,
      titulo: "3ª Sabedoria de Radiator Springs",
      fragmento: "UM VERDADEIRO AMIGO NUNCA FICA PARA TRÁS",
      status: "bloqueada",
      dica: "A lei suprema da amizade de Tow Mater."
    },
    coordenadas: { lat: 35.5340, lng: -113.4335, altitude: "1.448m" }
  },
  {
    id: 4,
    name: "Cozy Cone Motel",
    subtitle: "O Roda-Roda Motel de Sally Carrera",
    x: 76,
    y: 30,
    icon: "⛺",
    themeColor: "#ff6f00",
    bgPattern: "cozy-cone",
    description: "Quartos confortáveis em formato de cones gigantes de trânsito alaranjados. Sally revitalizou as luzes de neon e fez deste lugar um refúgio acolhedor na beira da estrada.",
    status: "bloqueado",
    tesouro: {
      id: "tesouro-4",
      nome: "Cone de Neon Brilhante de Radiator Springs",
      raridade: "Lendário",
      iconeSvg: `<svg viewBox="0 0 60 60" class="treasure-svg">
        <defs>
          <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over"/>
          </filter>
        </defs>
        <polygon points="30,8 14,50 46,50" fill="#ff6d00" stroke="#ffe082" stroke-width="2" filter="url(#neon-glow)"/>
        <polygon points="30,8 20,32 40,32" fill="#ff9100"/>
        <rect x="18" y="32" width="24" height="6" fill="#ffffff" opacity="0.9"/>
        <rect x="10" y="50" width="40" height="5" rx="2" fill="#ffab00"/>
      </svg>`,
      narrativa: "Uma relíquia de neon que brilha no tom exato do entardecer do Desfiladeiro Wheel Well. Ilumina qualquer noite escura com a chama da esperança."
    },
    quiz: {
      guardiao: "Sally Carrera",
      pergunta: "Sally levou McQueen para conhecer o Wheel Well Motel abandonado no topo do desfiladeiro. Por que ela escolheu viver em Radiator Springs em vez de Los Angeles?",
      alternativas: [
        { id: 'a', texto: "Ela quebrou o motor na Rota 66 e os moradores acolheram-na com amor, ensinando-a a desacelerar e ser feliz." },
        { id: 'b', texto: "Ela estava fugindo da polícia de Beverly Hills por excesso de velocidade." },
        { id: 'c', texto: "O clima do deserto não enferruja a pintura metálica do seu chassi Porsche." },
        { id: 'd', texto: "Ela comprou a cidade inteira por dez centavos em um leilão judicial." }
      ],
      correta: 'a',
      feedbackAcerto: "Exatamente! Radiator Springs não é apenas um lugar no mapa, é uma família que sabe acolher e valorizar a vida simples e bela.",
      feedbackErro: "Hum, rota errada! Lembre-se do que Sally sentiu quando viu o desfiladeiro pela primeira vez e como a cidade a acolheu com os braços abertos."
    },
    pista: {
      id: "pista-4",
      ordemCorreta: 4,
      titulo: "4ª Sabedoria de Radiator Springs",
      fragmento: "O RESPEITO À TRADIÇÃO ILUMINA O FUTURO",
      status: "bloqueada",
      dica: "A lição de ouro de Sally ao reacender os neons da cidade."
    },
    coordenadas: { lat: 35.5358, lng: -113.4352, altitude: "1.470m" }
  },
  {
    id: 5,
    name: "Clínica & Garagem do Doc Hudson",
    subtitle: "O Museu Secreto do Fabulous Hudson Hornet #51",
    x: 90,
    y: 65,
    icon: "🏆",
    themeColor: "#d4af37",
    bgPattern: "hudson-clinic",
    description: "A clínica médica de carros e tribunal da cidade. No fundo da oficina, atrás da cortina, repousam os maiores troféus da história automobilística e o lendário cofre com a Taça Pistão.",
    status: "bloqueado",
    tesouro: {
      id: "tesouro-5",
      nome: "Chave de Ignição Dourada da Taça Pistão de 1951",
      raridade: "Mítico",
      iconeSvg: `<svg viewBox="0 0 60 60" class="treasure-svg">
        <defs>
          <linearGradient id="t5-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fff176"/>
            <stop offset="50%" stop-color="#ffd700"/>
            <stop offset="100%" stop-color="#ff6f00"/>
          </linearGradient>
        </defs>
        <circle cx="20" cy="22" r="12" fill="none" stroke="url(#t5-gold)" stroke-width="4"/>
        <text x="20" y="26" font-family="'Georgia', serif" font-weight="bold" font-size="10" fill="#ffd700" text-anchor="middle">51</text>
        <rect x="28" y="20" width="24" height="4" fill="url(#t5-gold)"/>
        <rect x="42" y="24" width="4" height="6" fill="url(#t5-gold)"/>
        <rect x="48" y="24" width="4" height="8" fill="url(#t5-gold)"/>
      </svg>`,
      narrativa: "A chave mestra de ouro puro que abre o cofre selado da Taça Pistão de Doc Hudson. Embutida com o selo do Fabulous Hudson Hornet."
    },
    quiz: {
      guardiao: "Doc Hudson (O Juiz)",
      pergunta: "Doc Hudson conquistou três Taças Pistão e ensinou a McQueen a maior lição de sua carreira antes do desempate na Califórnia. O que Doc disse sobre troféus?",
      alternativas: [
        { id: 'a', texto: "'É apenas uma taça vazia. Se você não tem com quem compartilhar e honrar as pessoas, ela não vale nada.'" },
        { id: 'b', texto: "'Troféus devem ser derretidos para fabricar novos pistões de titânio.'" },
        { id: 'c', texto: "'O importante é vencer a todo custo, mesmo empurrando os rivais para fora.'" },
        { id: 'd', texto: "'Quem tem mais troféus ganha o direito de nunca mais trocar de óleo.'" }
      ],
      correta: 'a',
      feedbackAcerto: "Magnífico, campeão! 'É apenas uma taça vazia sem honra e companheirismo'. Você completou todos os pontos e agora possui as 5 chaves de sabedoria para desvendar o Enigma Final!",
      feedbackErro: "Pise no freio, jovem piloto! Pense na transformação de McQueen na corrida final quando ele parou para empurrar o Rei The King até a linha de chegada. Tente novamente!"
    },
    pista: {
      id: "pista-5",
      ordemCorreta: 5,
      titulo: "5ª Sabedoria de Radiator Springs",
      fragmento: "O VERDADEIRO CAMPEÃO CORRE COM O CORAÇÃO",
      status: "bloqueada",
      dica: "A sabedoria imortal gravada na alma de Doc Hudson."
    },
    coordenadas: { lat: 35.5375, lng: -113.4380, altitude: "1.460m" }
  }
];

export const FINAL_ENIGMA_CONFIG = {
  codigoCofre: "51-66-95", // 51 (Doc Hudson), 66 (Rota 66), 95 (Relâmpago McQueen)
  slotsCount: 5,
  titulo: "O Grande Cofre da Taça Pistão de Radiator Springs",
  subtitulo: "Organize as 5 Sabedorias na ordem cronológica de honra e acione a ignição mestra dos Campeões.",
  fraseCompletaEsperada: [
    "A JORNADA VALE MAIS QUE A LINHA DE CHEGADA",
    "VIRE PARA A ESQUERDA PARA IR À DIREITA",
    "UM VERDADEIRO AMIGO NUNCA FICA PARA TRÁS",
    "O RESPEITO À TRADIÇÃO ILUMINA O FUTURO",
    "O VERDADEIRO CAMPEÃO CORRE COM O CORAÇÃO"
  ]
};
