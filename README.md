# 🏎️ Caça ao Tesouro: O Mistério da Taça Pistão em Radiator Springs
### 🏁 Desafio de Inovação SeaWeb • Tema: "Os Carros" (Disney Pixar)

> **Escola e Faculdade de Tecnologia SENAI "Roberto Mange"**  
> **Unidade Curricular:** Front-End  
> **Atividade:** Somativa (IA: F2A01)  
> **Destinatária da Entrega:** [@marianyMorais](https://github.com/marianyMorais)  
> **Prazo:** Até 06/12/2026  

---

## 🚗 1. Visão Geral do Projeto

Este projeto consiste em uma aplicação web interativa de caça ao tesouro gamificada, ambientada no universo cinematográfico de **"Os Carros" (Disney Pixar)** na lendária **Radiator Springs (Rota 66)**. 

O jogador assume o volante de seu piloto favorito para explorar os marcos históricos da cidade, enfrentar desafios mecânicos e conceituais elaborados pelos guardiões da cidade, colecionar relíquias automotivas, organizar fragmentos de sabedoria em uma caixa de ferramentas interativa com **Drag and Drop** e decifrar o **Enigma Final do Cofre da Taça Pistão de 1951** na oficina do mestre Doc Hudson.

---

## 👥 2. Sistema de Troca de Personagens

A aplicação permite selecionar e **trocar de personagem a qualquer momento** durante o jogo através da tela inicial ou do **Pit Stop / Garagem (HUD Superior)**:

1. **Relâmpago McQueen (#95):** O veloz e arrojado campeão da Copa Pistão (*"Ka-Chow! Eu sou a velocidade pura!"*).
2. **Mate / Tow Mater (A-113):** O amigo leal e mestre da marcha à ré (*"Dããã! Meu nome é Mate, que nem tomate, só que sem o to!"*).
3. **Sally Carrera (#02):** A elegante advogada e guardiã do Cozy Cone Motel (*"Radiator Springs tem uma alma que nunca para de sonhar."*).
4. **Doc Hudson (#51 - Fabulous Hudson Hornet):** Tricampeão da Taça Pistão e médico mecânico da cidade (*"Se você virar forte pra esquerda na terra batida, você vai pra direita."*).
5. **Luigi & Guido (#500):** Especialistas italianos em pit stops e pneus de alta aderência (*"Peet Stop! Apenas pneus de verdade para campeões!"*).

Cada personagem possui paleta visual exclusiva, avatar SVG responsivo vetorizado em alta definição e falas personalizadas.

---

## 🗺️ 3. Jornada e Progressão (Os 5 Marcos da Rota 66)

A progressão ocorre de maneira sequencial e rigorosamente sincronizada:

| Marco | Localização | Guardião | Tesouro Narrativo (DES) | Pista / Sabedoria Coletada (OBR) |
|---|---|---|---|---|
| **#1** | **Café V8 da Flo** *(Inicialmente Disponível)* | Flo & Ramone | Frasco de Octanagem Suprema da Flo | *"A JORNADA VALE MAIS QUE A LINHA DE CHEGADA"* |
| **#2** | **Casa Della Tires** | Luigi & Guido | Pneu Branco Vintage com Calota de Platina | *"VIRE PARA A ESQUERDA PARA IR À DIREITA"* |
| **#3** | **Oficina do Mate & Lizzie** | Mate | Gancho Dourado de Reboque com Bússola Rústica | *"UM VERDADEIRO AMIGO NUNCA FICA PARA TRÁS"* |
| **#4** | **Cozy Cone Motel** | Sally Carrera | Cone de Neon Brilhante de Radiator Springs | *"O RESPEITO À TRADIÇÃO ILUMINA O FUTURO"* |
| **#5** | **Garagem Médica do Doc** | Doc Hudson | Chave de Ignição Dourada da Taça Pistão 1951 | *"O VERDADEIRO CAMPEÃO CORRE COM O CORAÇÃO"* |

---

## 🧩 4. O Enigma Final (Requisito 4.6 OBR)

Após concluir todos os 5 marcos e colecionar as 5 relíquias:
1. **Bancada Mecânica de Encaixe:** O jogador deve organizar os 5 fragmentos de sabedoria na sequência correta que honra a filosofia de corrida e vida ensinada por Doc Hudson a McQueen.
2. **Painel de Ignição dos Campeões:** O cofre possui uma fechadura tripla com números históricos gravados no chassi dos vencedores:
   - **51** (Doc Hudson #51)
   - **66** (A Rota Histórica 66)
   - **95** (Relâmpago McQueen #95)
3. **Validação Instantânea:** O sistema verifica em tempo real os encaixes e dials. Ao destravar, a fechadura emite sinal luminoso verde e avança para a **Tela de Conclusão / Pódio**.

---

## 📋 5. Matriz de Atendimento aos Critérios SENAI

| Item do Edital | Classificação | Status | Implementação no Projeto |
|---|---|---|---|
| **4.1 Mapa da Aventura** | **OBR** | Concluído | Trilha sinuosa da Rota 66 interativa, 1º ponto desbloqueado, demais bloqueados, estados: *Bloqueado*, *Disponível*, *Em andamento* e *Concluído*. |
| **4.2 Sistema de Progressão** | **OBR** | Concluído | Liberação sequencial estrita após o acerto de cada quiz. |
| **4.3 Sistema de Tesouros** | **DES** | Concluído | 5 relíquias ilustradas com narrativa e raridade vinculadas à história. |
| **4.4 Quiz dos Guardiões** | **OBR** | Concluído | Quizes exclusivos com 4 alternativas, validação, feedback detalhado e botão de retry/ajuste. |
| **4.5 Inventário de Pistas** | **OBR / DES** | Concluído | Caixa de ferramentas com suporte completo a **Drag and Drop nativo HTML5** e botões de reordenação por teclado com acessibilidade ARIA. |
| **4.6 Enigma Final** | **OBR** | Concluído | Bancada de montagem com slots, dials e validação do cofre da Taça Pistão. |
| **4.7 Salvamento Automático** | **DES** | Concluído | Persistência automática em `LocalStorage` (pontos, quizes, tesouros, pistas, ordem e personagem). |
| **Tela Inicial** | **OBR** | Concluído | Título da aventura, seleção de pilotos, iniciar aventura e continuar progresso. |
| **Tela de Tutorial** | **DES** | Concluído | Regras narradas, objetivos e orientações de controle. |
| **Tela do Mapa** | **OBR** | Concluído | Mapa com trilha, pinos interativos e avatar animado do carro se movimentando. |
| **Tela do Quiz** | **OBR** | Concluído | Pergunta, alternativas, feedback e apresentação com 3D glow do tesouro. |
| **Tela do Inventário** | **DES** | Concluído | Lista de pistas reordenável e vitrine de tesouros. |
| **Tela do Enigma Final** | **OBR** | Concluído | Área interativa de montagem e validação da resposta. |
| **Tela de Conclusão** | **DES** | Concluído | Pódio com troféu 3D, animação de confetes em Canvas, resumo da jornada e impressão de certificado. |
| **Semântica HTML5** | Formativo | Concluído | Uso correto de `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`. |
| **Geolocalização** | Formativo | Concluído | Módulo SeaWeb GPS Radar usando `navigator.geolocation` com cálculo de distância Haversine até a Rota 66. |
| **Drag and Drop** | Formativo | Concluído | API Nativa HTML5 Drag and Drop com feedback visual de arrasto e dropzones. |
| **PWA (Progressive Web App)**| Formativo | Concluído | `manifest.webmanifest`, `trabalhador-servico.js` com cache offline e badge de status de conexão (*Online* / *Offline*). |
| **Acessibilidade (WCAG AA)** | Avaliação | Concluído | Navegação fluida por teclado (`Tab`, setas, `Enter`), `aria-live`, contrastes adequados e `prefers-reduced-motion`. |
| **Desktop & Tablet** | Requisito | Concluído | Layout 100% responsivo e touch-friendly otimizado para telas maiores. |

---

## 🛠️ 6. Tecnologias Utilizadas

- **HTML5 Semântico:** Estrutura clara, acessível e otimizada para SEO.
- **CSS3 Puro (Vanilla CSS):** Variáveis de cores, layouts em CSS Grid & Flexbox, efeitos de glassmorphism e animações fluidas sem frameworks pesados.
- **JavaScript Moderno (ES6+):** Arquitetura orientada a módulos (`estado.js`, `personagens.js`, `locais.js`, `inventario.js`, `enigmas.js`, `geolocalizacao.js`, `som.js`, `aplicativo-progressivo.js`).
- **Web Audio API:** Sintetizador de áudio procedural para sons de motor, cliques, derrapagem e fanfarras de vitória sem necessidade de arquivos externos de áudio.
- **Canvas Confetti:** Efeitos visuais dinâmicos de celebração no pódio.
- **Vite:** Ferramenta de build ultrarrápida e servidor de desenvolvimento moderno.

---

## 🚀 7. Como Executar o Projeto Localmente

### Pré-requisitos
- Node.js instalado (versão 18 ou superior).

### Passo a passo
1. Clone ou extraia este repositório no seu computador:
   ```bash
   cd "caça ao tesouro"
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

4. Abra o navegador no endereço indicado (por padrão: `http://localhost:5173/`).

### Gerar Pacote de Produção
Para compilar a versão otimizada para publicação:
```bash
npm run build
```
Os arquivos gerados estarão prontos para deploy na pasta `dist/`.

---

## 🏆 8. Créditos e Homenagem

- **Universo Criativo:** *Cars* © Disney / Pixar Animation Studios.
- **Projeto Acadêmico:** Escola e Faculdade de Tecnologia SENAI "Roberto Mange" - Campinas/SP.
- **Docente Responsável:** Mariana Morais ([@marianyMorais](https://github.com/marianyMorais)).
