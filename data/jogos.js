// ============================================================================
// Catálogo Pedagógico de Jogos — Configurações, Séries (BNCC) e Metadados
// Separado de script.js para facilitar manutenção e crescimento do portal
// ============================================================================

// Parâmetros globais facilmente configuráveis conforme o repositório crescer
const CONFIG_HUB = {
    itensPorPaginaPadrao: 6,                        // Quantidade inicial de cards por página
    opcoesItensPorPagina: [4, 6, 8, 12, 24, "Todos"], // Opções disponíveis no seletor de paginação
    limiteTopicosInicial: 6,                        // Quantidade de tópicos visíveis no modo recolhido
    incluirRevisaoPadrao: false                     // false = filtra apenas pela turma de 1º contato por padrão
};

// Ordem pedagógica progressiva das séries/turmas na Educação Básica brasileira
const ORDEM_TURMAS = [
    "5º Ano EF",
    "6º Ano EF",
    "7º Ano EF",
    "8º Ano EF",
    "9º Ano EF",
    "1º Ano EM",
    "2º Ano EM",
    "3º Ano EM / ENEM"
];

// Catálogo de jogos com mapeamento de 1º contato (turmaPrincipal) e turmas de revisão (BNCC)
const jogos = [
    {
        id: 1,
        slug: "corrida-fatoracao",
        titulo: "Corrida da Fatoração",
        area: "Matemática",
        turmaPrincipal: "6º Ano EF",
        turmasRevisao: ["7º Ano EF"],
        bncc: "EF06MA05 / EF06MA06",
        tempo: "5–10 min",
        modo: "Arcade / Pista 3 Faixas",
        status: "disponivel",
        descricao: "Pilote pela pista coletando apenas os fatores primos que dividem exatamente o número alvo até reduzi-lo a 1, desviando de divisores incorretos e obstáculos.",
        objetivos: [
            "Reconhecer números primos (2, 3, 5, 7, 11, 13) e critérios de divisibilidade em tempo real (introduzido no 6º Ano EF).",
            "Decompor números naturais compostos em fatores primos sucessivos.",
            "Desenvolver agilidade no cálculo mental de divisão exata."
        ],
        tags: ["Fatoração", "Números Primos", "Divisibilidade", "Aritmética", "Competitivo"],
        link: "./jogos/corrida-fatoracao/index.html",
        imagem: "./assets/capa-fatoracao.svg"
    },
    {
        id: 2,
        slug: "jogo-mmc",
        titulo: "Jogo do MMC e MDC",
        area: "Matemática",
        turmaPrincipal: "7º Ano EF",
        turmasRevisao: ["6º Ano EF", "8º Ano EF"],
        bncc: "EF07MA01 / EF06MA06",
        tempo: "8–12 min",
        modo: "Passo a Passo Interativo",
        status: "disponivel",
        descricao: "Realize a decomposição simultânea de dois números naturais escolhendo divisores primos e determine o Mínimo Múltiplo Comum (MMC) e o Máximo Divisor Comum (MDC).",
        objetivos: [
            "Aplicar o algoritmo da fatoração simultânea sistematizado no 7º Ano EF (com base nos múltiplos vistos no 6º Ano).",
            "Distinguir os fatores primos que dividem ambos os números (MDC) do produto total de fatores (MMC).",
            "Corrigir erros comuns ao repetir números não divisíveis pelo primo escolhido."
        ],
        tags: ["MMC e MDC", "Fatoração", "Múltiplos e Divisores", "Aritmética", "Lógica"],
        link: "./jogos/jogo-mmc/index.html",
        imagem: "./assets/capa-mmc.svg"
    },
    {
        id: 3,
        slug: "grafico-logaritmo",
        titulo: "Gráfico da Função Logarítmica",
        area: "Matemática",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13MAT305 / EM13MAT403",
        tempo: "10–15 min",
        modo: "Laboratório Gráfico",
        status: "disponivel",
        descricao: "Posicione a assíntota vertical e dois pontos notáveis no plano cartesiano para construir o gráfico de funções logarítmicas f(x) = a·log_b(cx + d) + e.",
        objetivos: [
            "Identificar o deslocamento horizontal e a posição da assíntota vertical (argumento igual a zero).",
            "Calcular pontos onde o logaritmando vale 1 e onde iguala a própria base.",
            "Analisar o crescimento ou decrescimento da curva em função da base b e do coeficiente a."
        ],
        tags: ["Logaritmos", "Funções", "Gráficos", "Assíntota", "Plano Cartesiano"],
        link: "./jogos/grafico-logaritmo/index.html",
        imagem: "./assets/capa-grafico-log.svg"
    },
    {
        id: 4,
        slug: "pratica-logaritmos",
        titulo: "Desafio dos Logaritmos",
        area: "Matemática",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13MAT305",
        tempo: "10–15 min",
        modo: "Prática Progressiva",
        status: "disponivel",
        descricao: "Resolva expressões e equações logarítmicas em múltiplos níveis de dificuldade aplicando definição, propriedades operatórias, potências e raízes.",
        objetivos: [
            "Aplicar a definição de logaritmo (log_b(a) = x ⇔ b^x = a) em bases inteiras e fracionárias.",
            "Utilizar propriedades do logaritmo do produto, quociente e potência.",
            "Simplificar expressões logarítmicas com radicais e mudança de base."
        ],
        tags: ["Logaritmos", "Propriedades", "Álgebra", "Exponencial", "Potenciação"],
        link: "./jogos/pratica-logaritmos/index.html",
        imagem: "./assets/capa-pratica-log.svg"
    },
    {
        id: 5,
        slug: "log-existencia",
        titulo: "Condição de Existência de Logaritmos",
        area: "Matemática",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13MAT305 / EM13MAT403",
        tempo: "8–12 min",
        modo: "Construtor de Domínio",
        status: "disponivel",
        descricao: "Analise funções logarítmicas de 1º e 2º grau e construa o conjunto domínio (CE) em ℝ combinando inequações para a base e o logaritmando.",
        objetivos: [
            "Determinar as restrições fundamentais: logaritmando > 0, base > 0 e base ≠ 1.",
            "Resolver inequações do 1º e 2º grau e encontrar a interseção de intervalos reais.",
            "Eliminar condições redundantes para escrever o domínio na forma mais enxuta."
        ],
        tags: ["Logaritmos", "Domínio", "Inequações", "Funções"],
        link: "./jogos/log-existencia/index.html",
        imagem: "./assets/capa-log-existencia.svg"
    },
    {
        id: 6,
        slug: "lancamento-obliquo",
        titulo: "Laboratório de Lançamento Oblíquo",
        area: "Física",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["9º Ano EF", "3º Ano EM / ENEM"],
        bncc: "EM13CNT101 / EM13CNT204",
        tempo: "10–15 min",
        modo: "Simulador Vetorial",
        status: "disponivel",
        descricao: "Ajuste velocidade inicial, ângulo e gravidade, visualize a decomposição dos vetores v_x e v_y em tempo real e calcule os parâmetros para atingir o alvo.",
        objetivos: [
            "Compreender a independência dos movimentos horizontal (MRU) e vertical (MRUV) na Mecânica do 1º Ano EM.",
            "Analisar o comportamento dos vetores velocidade (v_x constante e v_y variável) ao longo da parábola.",
            "Relacionar alcance horizontal, altura máxima e tempo de voo com o ângulo de disparo."
        ],
        tags: ["Cinemática", "Vetores", "MRU e MRUV", "Simulador", "Parábola"],
        link: "./jogos/lancamento-obliquo/index.html",
        imagem: "./assets/capa-lancamento-obliquo.svg"
    },
    {
        id: 7,
        slug: "problemas-lancamento",
        titulo: "Problemas de Lançamento Oblíquo",
        area: "Física",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13CNT101 / EM13CNT204",
        tempo: "10–20 min",
        modo: "Resolução Contextualizada",
        status: "disponivel",
        descricao: "Treine com questões dinâmicas inspiradas no ENEM e vestibulares sobre balística, tempo de subida, altura máxima e alcance, com resolução comentada.",
        objetivos: [
            "Interpretar problemas contextualizados de lançamento oblíquo e horizontal vistos no 1º Ano EM e revisados para o ENEM.",
            "Aplicar as equações cinemáticas usando sen θ, cos θ e aceleração da gravidade g.",
            "Verificar o passo a passo algébrico completo após cada tentativa."
        ],
        tags: ["Cinemática", "Balística", "MRU e MRUV", "ENEM"],
        link: "./jogos/problemas-lancamento/index.html",
        imagem: "./assets/capa-problemas-lancamento.svg"
    },
    {
        id: 8,
        slug: "leis-newton",
        titulo: "Laboratório das Leis de Newton",
        area: "Física",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["9º Ano EF", "3º Ano EM / ENEM"],
        bncc: "EM13CNT101 / EM13CNT204",
        tempo: "10–20 min",
        modo: "Simulador Vetorial & Desafios",
        status: "disponivel",
        descricao: "Simule blocos em superfícies horizontais e planos inclinados com ou sem atrito, analise o diagrama de corpo livre (P, N, F_ap, f_at) e calcule força resultante e aceleração.",
        objetivos: [
            "Aplicar a 2ª Lei de Newton (F_R = m · a) em sistemas com múltiplas forças colineares e perpendiculares.",
            "Analisar o papel da força de atrito estático e dinâmico (f_at = μ · N) na condição de movimento.",
            "Decompor a força peso no plano inclinado (P_x = P · sen θ e P_y = P · cos θ) e calcular a aceleração resultante."
        ],
        tags: ["Leis de Newton", "Dinâmica", "Atrito", "Plano Inclinado", "Força e Aceleração", "Vetores"],
        link: "./jogos/leis-newton/index.html",
        imagem: "./assets/capa-leis-newton.svg"
    },
    {
        id: 9,
        slug: "problemas-newton",
        titulo: "Problemas de Leis de Newton (ENEM)",
        area: "Física",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13CNT101 / EM13CNT204",
        tempo: "10–20 min",
        modo: "Resolução Contextualizada",
        status: "disponivel",
        descricao: "Resolva questões dinâmicas estilo ENEM com diagramas esquemáticos sobre força resultante, frenagem com atrito, plano inclinado, trenó com força oblíqua, blocos em contato e tração.",
        objetivos: [
            "Resolver problemas contextualizados da 2ª e 3ª Leis de Newton com diagramas vetoriais.",
            "Calcular distância de frenagem, força de atrito estático/cinético e alívio da Normal sob força oblíqua.",
            "Determinar a força de contato entre blocos acoplados e a tração em cabos com resolução comentada."
        ],
        tags: ["Leis de Newton", "Dinâmica", "Atrito", "Plano Inclinado", "ENEM", "Força e Aceleração"],
        link: "./jogos/problemas-newton/index.html",
        imagem: "./assets/capa-problemas-newton.svg"
    },
    {
        id: 10,
        slug: "memoria-fracoes",
        titulo: "Memória das Frações e Porcentagens",
        area: "Matemática",
        turmaPrincipal: "5º Ano EF",
        turmasRevisao: ["6º Ano EF", "7º Ano EF"],
        bncc: "EF05MA03 / EF05MA06",
        tempo: "8–12 min",
        modo: "Jogo da Memória (3 Modos)",
        status: "disponivel",
        descricao: "Encontre pares equivalentes no jogo da memória relacionando porcentagens (fração centesimal), representações visuais (pizza e barra), frações simplificadas e números decimais.",
        objetivos: [
            "Associar representações visuais de frações (1/2, 1/4, 3/4, 1/5, 1/10) às suas porcentagens correspondentes.",
            "Praticar a simplificação de frações centesimais (ex.: 25/100 = 1/4) por divisões exatas.",
            "Relacionar porcentagens e frações à escrita em números decimais (ex.: 50% = 0,5; 25% = 0,25)."
        ],
        tags: ["Frações", "Porcentagem", "Números Decimais", "Operações Fundamentais", "Memória"],
        link: "./jogos/memoria-fracoes/index.html",
        imagem: "./assets/capa-memoria-fracoes.svg"
    },
    {
        id: 11,
        slug: "mercadinho-descontos",
        titulo: "Mercadinho dos Descontos",
        area: "Matemática",
        turmaPrincipal: "5º Ano EF",
        turmasRevisao: ["6º Ano EF"],
        bncc: "EF05MA06 / EF05MA07 / EF05MA08",
        tempo: "10–15 min",
        modo: "Simulador de Caixa & Troco",
        status: "disponivel",
        descricao: "Assuma o caixa de um mercadinho somando compras com números decimais (R$), aplicando cupons de desconto de 10%, 20%, 25% e 50% e montando o troco exato com notas e moedas do Real.",
        objetivos: [
            "Resolver adição, subtração e multiplicação com números decimais no contexto do Sistema Monetário Brasileiro.",
            "Calcular descontos percentuais notáveis (10%, 20%, 25% e 50%) usando divisão exata.",
            "Compor valores de troco utilizando cédulas e moedas do Real."
        ],
        tags: ["Operações Fundamentais", "Números Decimais", "Porcentagem", "Sistema Monetário", "Educação Financeira"],
        link: "./jogos/mercadinho-descontos/index.html",
        imagem: "./assets/capa-mercadinho.svg"
    },
    {
        id: 12,
        slug: "bingo-porcentagem",
        titulo: "Bingo das Frações e Porcentagens",
        area: "Matemática",
        turmaPrincipal: "5º Ano EF",
        turmasRevisao: ["6º Ano EF", "7º Ano EF", "8º Ano EF", "9º Ano EF"],
        bncc: "EF05MA06 / EF06MA13 / EF07MA02 / EF09MA05",
        tempo: "10–20 min",
        modo: "Bingo Interativo & Modo Projetor",
        status: "disponivel",
        descricao: "Bingo matemático com HUD pré-jogo para escolher turma (5º ao 9º Ano EF), regra de vitória (Linha/Coluna/Diagonal ou Cartela Cheia), de 1 a 4 cartelas simultâneas com nomes personalizados, seleção entre 8 cartelas e Modo Projetor.",
        objetivos: [
            "Calcular mentalmente porcentagens notáveis, frações de quantidades, descontos, acréscimos e aumentos sucessivos.",
            "Adaptar o nível de dificuldade automaticamente por série (5º Ano EF, 6º Ano EF, 7º Ano EF e 8º/9º Ano EF).",
            "Permitir uso individual com validação automática ou uso coletivo em sala pelo Modo Professor/Projetor."
        ],
        tags: ["Porcentagem", "Frações", "Bingo", "Números Decimais", "Operações Fundamentais"],
        link: "./jogos/bingo-porcentagem/index.html",
        imagem: "./assets/capa-bingo-porcentagem.svg"
    },
    {
        id: 13,
        slug: "batalha-naval-cartesiano",
        titulo: "Batalha Naval no 1º Quadrante",
        area: "Matemática",
        turmaPrincipal: "5º Ano EF",
        turmasRevisao: ["6º Ano EF"],
        bncc: "EF05MA14 / EF05MA15",
        tempo: "8–15 min",
        modo: "Plano Cartesiano (2 Modos)",
        status: "disponivel",
        descricao: "Localize navios posicionados proceduralmente no 1º quadrante do plano cartesiano alternando entre ler o par ordenado (x, y) de um alvo marcado e tocar no ponto exato correspondente à coordenada sorteada.",
        objetivos: [
            "Identificar e escrever pares ordenados (x, y) no 1º quadrante do plano cartesiano (BNCC EF05MA14 / EF05MA15).",
            "Distinguir a ordem de leitura das coordenadas: primeiro o eixo X (horizontal) e depois o eixo Y (vertical).",
            "Desenvolver agilidade espacial em grades 5×5, 8×8 e 10×10 com cronômetro e bônus de sequência."
        ],
        tags: ["Plano Cartesiano", "Par Ordenado", "Coordenadas", "Geometria", "1º Quadrante"],
        link: "./jogos/batalha-naval-cartesiano/index.html",
        imagem: "./assets/capa-batalha-naval-cartesiano.svg"
    },
    {
        id: 14,
        slug: "fabrica-plantas-baixas",
        titulo: "Fábrica de Plantas Baixas",
        area: "Matemática",
        turmaPrincipal: "5º Ano EF",
        turmasRevisao: ["6º Ano EF", "7º Ano EF"],
        bncc: "EF05MA19 / EF05MA20",
        tempo: "10–15 min",
        modo: "Malha Quadriculada Interativa",
        status: "disponivel",
        descricao: "Pinte e construa retângulos e cômodos compostos em L numa malha quadriculada interativa para atender encomendas com metas exatas de Área (m²), Perímetro (m) e conversões entre cm e m.",
        objetivos: [
            "Compreender a diferença entre área (preenchimento interno em m²) e perímetro (contorno externo em m) na malha quadriculada (BNCC EF05MA20).",
            "Investigar figuras retangulares de mesma área com perímetros diferentes e figuras compostas simples em formato de L.",
            "Aplicar conversões diretas entre centímetros e metros (100 cm = 1 m) na resolução de encomendas (BNCC EF05MA19)."
        ],
        tags: ["Área e Perímetro", "Malha Quadriculada", "Geometria", "Medidas", "Conversão cm e m"],
        link: "./jogos/fabrica-plantas-baixas/index.html",
        imagem: "./assets/capa-fabrica-plantas-baixas.svg"
    },
    {
        id: 15,
        slug: "circuito-lanterna",
        titulo: "Circuito da Lanterna",
        area: "Física",
        turmaPrincipal: "5º Ano EF",
        turmasRevisao: ["6º Ano EF", "8º Ano EF"],
        bncc: "EF05CI01 / EF05CI02",
        tempo: "8–15 min",
        modo: "Bancada Interativa & Missões",
        status: "disponivel",
        descricao: "Feche o circuito elétrico de uma lanterna com pilha, fios, interruptor e lâmpada, testando materiais do cotidiano na lacuna para distinguir condutores e isolantes elétricos e praticar segurança elétrica.",
        objetivos: [
            "Investigar na prática quais materiais do cotidiano conduzem ou isolam a corrente elétrica (BNCC EF05CI01).",
            "Compreender a necessidade de um circuito fechado (pilha, fios, interruptor e condutor) para o funcionamento de uma lâmpada.",
            "Relacionar materiais condutores e isolantes a cuidados essenciais de segurança elétrica no dia a dia."
        ],
        tags: ["Eletricidade", "Condutores e Isolantes", "Circuito Elétrico", "Segurança Elétrica", "Laboratório"],
        link: "./jogos/circuito-lanterna/index.html",
        imagem: "./assets/capa-circuito-lanterna.svg"
    },
    {
        id: 16,
        slug: "mira-laser-angulos",
        titulo: "Mira a Laser de Ângulos",
        area: "Matemática",
        turmaPrincipal: "6º Ano EF",
        turmasRevisao: ["7º Ano EF", "8º Ano EF"],
        bncc: "EF06MA25 / EF06MA26",
        tempo: "8–12 min",
        modo: "Transferidor Interativo (3 Níveis)",
        status: "disponivel",
        descricao: "Gire o emissor de laser sobre um transferidor interativo (0° a 180°) para atingir alvos com precisão, classificar ângulos (agudo, reto, obtuso ou raso) e resolver desafios com ângulos complementares e suplementares.",
        objetivos: [
            "Medir e ajustar aberturas angulares de 0° a 180° utilizando o transferidor interativo.",
            "Classificar ângulos em agudo, reto, obtuso e raso associando a representação geométrica à medida em graus.",
            "Determinar ângulos complementares (soma 90°) e suplementares (soma 180°) em desafios progressivos."
        ],
        tags: ["Ângulos", "Geometria", "Transferidor", "Complementares e Suplementares", "Simulador"],
        link: "./jogos/mira-laser-angulos/index.html",
        imagem: "./assets/capa-mira-laser-angulos.svg"
    },
    {
        id: 17,
        slug: "resgate-reta-numerica",
        titulo: "Resgate na Reta Numérica",
        area: "Matemática",
        turmaPrincipal: "6º Ano EF",
        turmasRevisao: ["5º Ano EF", "7º Ano EF"],
        bncc: "EF06MA07 / EF06MA08",
        tempo: "8–12 min",
        modo: "Reta Numérica Interativa (3 Níveis)",
        status: "disponivel",
        descricao: "Arraste ou clique no ponto exato da reta numérica para resgatar marcadores de frações próprias, impróprias, números mistos e decimais equivalentes, com Dica Visual de subdivisão e explicação passo a passo.",
        objetivos: [
            "Associar frações próprias, frações impróprias, números mistos e números decimais equivalentes a pontos na reta numérica.",
            "Comparar e ordenar pares de frações com denominadores diferentes sem grade auxiliar fixa.",
            "Converter frações em decimais (e vice-versa) por meio de divisões exatas e subdivisões de intervalos."
        ],
        tags: ["Frações", "Reta Numérica", "Números Decimais", "Números Mistos", "Comparação de Frações"],
        link: "./jogos/resgate-reta-numerica/index.html",
        imagem: "./assets/capa-resgate-reta-numerica.svg"
    },
    {
        id: 18,
        slug: "densidade-e-misturas",
        titulo: "Afunda ou Flutua? (Densidade e Misturas)",
        area: "Física",
        turmaPrincipal: "6º Ano EF",
        turmasRevisao: ["7º Ano EF", "9º Ano EF"],
        bncc: "EF06CI01 / EF06CI03",
        tempo: "10–15 min",
        modo: "Laboratório Visual (2 Modos)",
        status: "disponivel",
        descricao: "Laboratório interativo com dois modos: no Tanque de Densidade, analise massa e volume (d = m/V) de objetos em diferentes líquidos para prever se afundam ou flutuam; em Separação de Misturas, escolha os métodos adequados em 1 ou 2 etapas.",
        objetivos: [
            "Calcular e comparar densidades (d = m/V) de materiais do cotidiano em líquidos como óleo, água, água salgada e mel.",
            "Distinguir misturas homogêneas e heterogêneas observando suas fases e propriedades físicas.",
            "Selecionar métodos de separação adequados (filtração, decantação, imantação, evaporação e peneiração), inclusive em sequências de duas etapas."
        ],
        tags: ["Densidade", "Misturas", "Separação de Misturas", "Simulador", "Laboratório"],
        link: "./jogos/densidade-e-misturas/index.html",
        imagem: "./assets/capa-densidade-e-misturas.svg"
    },
    {
        id: 19,
        slug: "elevador-numeros-inteiros",
        titulo: "Elevador dos Números Inteiros",
        area: "Matemática",
        turmaPrincipal: "7º Ano EF",
        turmasRevisao: ["8º Ano EF"],
        bncc: "EF07MA03 / EF07MA04",
        tempo: "8–12 min",
        modo: "Prédio & Termômetro Interativos (3 Níveis)",
        status: "disponivel",
        descricao: "Resolva operações com números inteiros em um prédio interativo (−12 a +12) ou no modo Termômetro (°C), escolhendo o andar/temperatura de destino e observando o deslocamento positivo (subir) e negativo (descer) com explicação da regra de sinais.",
        objetivos: [
            "Associar números inteiros positivos, zero e negativos a andares de um prédio, variações de temperatura (°C) e saldos bancários (BNCC EF07MA03).",
            "Resolver adições e subtrações com números inteiros, incluindo parênteses, sinais consecutivos e expressões de 3 termos (BNCC EF07MA04).",
            "Compreender o sentido positivo (subir/aumentar) e negativo (descer/diminuir) por meio de deslocamentos animados e feedback imediato."
        ],
        tags: ["Números Inteiros", "Regra de Sinais", "Operações Fundamentais", "Termômetro", "Simulador"],
        link: "./jogos/elevador-numeros-inteiros/index.html",
        imagem: "./assets/capa-elevador-numeros-inteiros.svg"
    },
    {
        id: 20,
        slug: "balanca-equacoes-1grau",
        titulo: "Balança das Equações do 1º Grau",
        area: "Matemática",
        turmaPrincipal: "7º Ano EF",
        turmasRevisao: ["8º Ano EF", "9º Ano EF"],
        bncc: "EF07MA18",
        tempo: "10–15 min",
        modo: "Balança Interativa (3 Níveis)",
        status: "disponivel",
        descricao: "Manipule uma balança de dois pratos em equilíbrio aplicando operações equivalentes em ambos os membros (somar/subtrair constantes, remover blocos x ou dividir os dois pratos) para isolar x e encontrar a raiz inteira exata.",
        objetivos: [
            "Compreender o princípio da equivalência em equações do 1º grau por meio da analogia visual da balança de dois pratos (BNCC EF07MA18).",
            "Aplicar operações inversas nos dois membros para simplificar equações passo a passo, incluindo soluções inteiras negativas.",
            "Resolver equações com incógnita nos dois pratos (ax + b = cx + d) acompanhando a escrita algébrica em tempo real."
        ],
        tags: ["Equações do 1º Grau", "Álgebra", "Operações Inversas", "Balança", "Simulador"],
        link: "./jogos/balanca-equacoes-1grau/index.html",
        imagem: "./assets/capa-balanca-equacoes-1grau.svg"
    },
    {
        id: 21,
        slug: "oficina-maquinas-simples",
        titulo: "Oficina de Máquinas Simples",
        area: "Física",
        turmaPrincipal: "7º Ano EF",
        turmasRevisao: ["8º Ano EF", "1º Ano EM"],
        bncc: "EF07CI01",
        tempo: "10–15 min",
        modo: "Simulador Interativo (Alavancas & Roldanas)",
        status: "disponivel",
        descricao: "Simulador interativo com dois modos: equilibre alavancas (interfixa, inter-resistente e interpotente) movendo o fulcro ou ajustando a força potente (F_p · d_p = F_r · d_r) e combine roldanas fixas e móveis (F = P / 2ⁿ ou P / n) para erguer cargas pesadas observando vetores e vantagem mecânica.",
        objetivos: [
            "Identificar e diferenciar alavancas interfixas, inter-resistentes e interpotentes no cotidiano aplicando F_p · d_p = F_r · d_r (BNCC EF07CI01).",
            "Combinar roldanas fixas e móveis em talhas exponenciais (F = P / 2ⁿ) e fatoriais (F = P / n) para reduzir o esforço necessário.",
            "Interpretar vetores de força potente e resistente e calcular a vantagem mecânica (VM = F_r / F_p) em tempo real."
        ],
        tags: ["Máquinas Simples", "Alavancas", "Roldanas", "Vantagem Mecânica", "Simulador"],
        link: "./jogos/oficina-maquinas-simples/index.html",
        imagem: "./assets/capa-oficina-maquinas-simples.svg"
    },
    {
        id: 22,
        slug: "casa-termica-calor",
        titulo: "Casa Térmica (Calor e Temperatura)",
        area: "Física",
        turmaPrincipal: "7º Ano EF",
        turmasRevisao: ["8º Ano EF", "2º Ano EM"],
        bncc: "EF07CI02 / EF07CI03",
        tempo: "10–15 min",
        modo: "Simulador Visual (2 Modos)",
        status: "disponivel",
        descricao: "Explore cenas cotidianas animadas de condução, convecção e irradiação térmica (panela, ar-condicionado, aquecedor, Sol no telhado e garrafa térmica), escolha isolantes/condutores, preveja o fluxo de calor no equilíbrio térmico e converta escalas °C ↔ °F.",
        objetivos: [
            "Diferenciar temperatura, calor e equilíbrio térmico prevendo o sentido espontâneo do fluxo de calor entre corpos (BNCC EF07CI02).",
            "Identificar condução, convecção e irradiação em situações cotidianas e selecionar materiais isolantes ou condutores adequados (BNCC EF07CI03).",
            "Converter valores limpos entre as escalas Celsius (°C) e Fahrenheit (°F) utilizando o termômetro duplo interativo."
        ],
        tags: ["Calor e Temperatura", "Propagação de Calor", "Equilíbrio Térmico", "Escalas Termométricas", "Isolantes e Condutores"],
        link: "./jogos/casa-termica-calor/index.html",
        imagem: "./assets/capa-casa-termica-calor.svg"
    },
    {
        id: 23,
        slug: "missao-notacao-cientifica",
        titulo: "Missão Notação Científica",
        area: "Matemática",
        turmaPrincipal: "8º Ano EF",
        turmasRevisao: ["9º Ano EF", "1º Ano EM", "3º Ano EM / ENEM"],
        bncc: "EF08MA01",
        tempo: "10–15 min",
        modo: "Painel de Escalas & Desafios (3 Níveis)",
        status: "disponivel",
        descricao: "Explore um painel interativo de escalas (de átomos, vírus, bactérias e células até distâncias planetárias e astronômicas), mova a vírgula com animação visual para escrever números na forma a × 10ⁿ (1 ≤ a < 10), compare ordens de grandeza e resolva operações simples.",
        objetivos: [
            "Converter números muito grandes (expoente positivo) e decimais muito pequenos (expoente negativo) para notação científica a × 10ⁿ com 1 ≤ a < 10 (BNCC EF08MA01).",
            "Relacionar visualmente o deslocamento da vírgula (esquerda → expoente positivo; direita → expoente negativo) à ordem de grandeza em escalas microscópicas e astronômicas.",
            "Comparar ordens de grandeza (> / < / =) e resolver multiplicações e divisões simples em notação científica com normalização do resultado."
        ],
        tags: ["Notação Científica", "Potenciação", "Ordens de Grandeza", "Escalas", "Simulador"],
        link: "./jogos/missao-notacao-cientifica/index.html",
        imagem: "./assets/capa-missao-notacao-cientifica.svg"
    },
    {
        id: 24,
        slug: "sistemas-lineares-feira",
        titulo: "Mistério dos Sistemas Lineares",
        area: "Matemática",
        turmaPrincipal: "8º Ano EF",
        turmasRevisao: ["9º Ano EF", "1º Ano EM"],
        bncc: "EF08MA08",
        tempo: "10–15 min",
        modo: "Sistemas 2×2 & Plano Cartesiano (3 Níveis)",
        status: "disponivel",
        descricao: "Resolva desafios contextualizados (combos de feira/lanchonete e problemas numéricos) com sistemas lineares 2×2 de soluções inteiras limpas, acompanhe as duas retas no plano cartesiano em Canvas HiDPI, marque o ponto de interseção (x, y) e consulte a Resolução Passo a Passo pelos métodos da adição e da substituição.",
        objetivos: [
            "Modelar e resolver sistemas lineares 2×2 de 1º grau com soluções inteiras por adição e por substituição (BNCC EF08MA08).",
            "Interpretar geometricamente a solução (x, y) de um sistema como o ponto de interseção de duas retas no plano cartesiano.",
            "Traduzir situações cotidianas de combos e preços em equações lineares simultâneas e verificar a consistência da resposta."
        ],
        tags: ["Sistemas Lineares", "Álgebra", "Plano Cartesiano", "Equações do 1º Grau", "Simulador"],
        link: "./jogos/sistemas-lineares-feira/index.html",
        imagem: "./assets/capa-sistemas-lineares-feira.svg"
    },
    {
        id: 25,
        slug: "simulador-conta-luz",
        titulo: "Simulador da Conta de Luz",
        area: "Física",
        turmaPrincipal: "8º Ano EF",
        turmasRevisao: ["9º Ano EF", "3º Ano EM / ENEM"],
        bncc: "EF08CI01 / EF08CI04",
        tempo: "10–15 min",
        modo: "Simulador Residencial (2 Modos)",
        status: "disponivel",
        descricao: "Explore um painel residencial interativo com aparelhos reais (chuveiro 5500 W, ar-condicionado 1500 W, geladeira, ferro elétrico, TV, computador e lâmpadas LED vs. incandescentes), calcule E (kWh) = (P / 1000) · Δt com bandeiras tarifárias, acompanhe o gráfico de barras em tempo real e cumpra metas de economia sem desligar itens essenciais.",
        objetivos: [
            "Calcular o consumo de energia elétrica em kWh (E = (P / 1000) · Δt) e o custo mensal em reais sob diferentes bandeiras tarifárias (BNCC EF08CI04).",
            "Identificar os maiores consumidores residenciais em um gráfico de barras em tempo real e comparar eficiência energética (LED vs. incandescente, Verão vs. Inverno, Inverter e Selo Procel A).",
            "Propor estratégias práticas de uso consciente e economia de energia elétrica sem comprometer necessidades essenciais (BNCC EF08CI01)."
        ],
        tags: ["Consumo Elétrico", "Potência", "Energia (kWh)", "Eficiência Energética", "Simulador"],
        link: "./jogos/simulador-conta-luz/index.html",
        imagem: "./assets/capa-simulador-conta-luz.svg"
    },
    {
        id: 26,
        slug: "montador-circuitos",
        titulo: "Montador de Circuitos (Série vs. Paralelo)",
        area: "Física",
        turmaPrincipal: "8º Ano EF",
        turmasRevisao: ["9º Ano EF", "3º Ano EM / ENEM"],
        bncc: "EF08CI02",
        tempo: "10–15 min",
        modo: "Bancada Interativa & Desafios (2 Modos)",
        status: "disponivel",
        descricao: "Conecte fonte (6 V ou 12 V), interruptores e lâmpadas em associação em série ou em paralelo numa bancada interativa em Canvas HiDPI, observe a corrente elétrica e o brilho real de cada lâmpada, teste o efeito de lâmpada queimada e cumpra desafios de instalação residencial independente.",
        objetivos: [
            "Diferenciar circuitos elétricos em série e em paralelo quanto ao caminho da corrente, divisão de tensão e brilho das lâmpadas (BNCC EF08CI02).",
            "Observar na prática o efeito de uma lâmpada queimada: interrupção total no circuito em série versus funcionamento independente no circuito em paralelo.",
            "Montar instalações residenciais com interruptores independentes por cômodo e comparar os dois tipos de associação."
        ],
        tags: ["Circuito Elétrico", "Série e Paralelo", "Eletricidade", "Corrente Elétrica", "Simulador"],
        link: "./jogos/montador-circuitos/index.html",
        imagem: "./assets/capa-montador-circuitos.svg"
    },
    {
        id: 27,
        slug: "missao-pitagoras-tales",
        titulo: "Missão Pitágoras & Tales",
        area: "Matemática",
        turmaPrincipal: "9º Ano EF",
        turmasRevisao: ["1º Ano EM", "3º Ano EM / ENEM"],
        bncc: "EF09MA13 / EF09MA14",
        tempo: "10–15 min",
        modo: "Cenários Visuais & Desafios (3 Níveis)",
        status: "disponivel",
        descricao: "Resolva desafios geométricos em cenários visuais interativos (escada na parede, rampa de acessibilidade, diagonal de quadra, altura de prédio pela sombra e feixe de retas paralelas cortadas por transversais) aplicando o Teorema de Pitágoras (a² = b² + c²) e o Teorema de Tales com destaque dos segmentos correspondentes e resolução passo a passo comentada.",
        objetivos: [
            "Aplicar o Teorema de Pitágoras (a² = b² + c²) para calcular hipotenusas e catetos em triângulos pitagóricos e situações práticas (BNCC EF09MA13 / EF09MA14).",
            "Utilizar o Teorema de Tales e a semelhança de triângulos para determinar medidas desconhecidas em feixes de paralelas e projeções de sombras (BNCC EF09MA14).",
            "Relacionar visualmente lados e segmentos correspondentes em figuras geométricas e acompanhar a resolução algébrica passo a passo."
        ],
        tags: ["Teorema de Pitágoras", "Teorema de Tales", "Semelhança de Triângulos", "Geometria", "Proporcionalidade"],
        link: "./jogos/missao-pitagoras-tales/index.html",
        imagem: "./assets/capa-missao-pitagoras-tales.svg"
    },
    {
        id: 28,
        slug: "produtos-notaveis-areas",
        titulo: "Quebra-Cabeça dos Produtos Notáveis",
        area: "Matemática",
        turmaPrincipal: "9º Ano EF",
        turmasRevisao: ["1º Ano EM", "3º Ano EM / ENEM"],
        bncc: "EF09MA09",
        tempo: "10–15 min",
        modo: "Montagem Geométrica & Fatoração (2 Modos)",
        status: "disponivel",
        descricao: "Encaixe blocos de áreas (a², ab e b²) em um tabuleiro interativo para construir visualmente (a + b)², (a − b)² e a² − b² = (a + b)(a − b), desmistificando o erro clássico de esquecer o termo 2ab, e treine expansão e fatoração inversa no modo Fatoração Relâmpago.",
        objetivos: [
            "Compreender geometricamente os produtos notáveis (a + b)², (a − b)² e a² − b² = (a + b)(a − b) por decomposição e conservação de áreas (BNCC EF09MA09).",
            "Superar o erro clássico de omitir o termo central ±2ab ao visualizar os dois retângulos de área ab.",
            "Expandir produtos notáveis e fatorar trinômios quadrados perfeitos e diferenças de quadrados com coeficientes numéricos."
        ],
        tags: ["Produtos Notáveis", "Fatoração", "Álgebra", "Áreas Geométricas", "Polinômios"],
        link: "./jogos/produtos-notaveis-areas/index.html",
        imagem: "./assets/capa-produtos-notaveis-areas.svg"
    },
    {
        id: 29,
        slug: "pista-graficos-mru-mruv",
        titulo: "Pista dos Gráficos (MRU e MRUV)",
        area: "Física",
        turmaPrincipal: "9º Ano EF",
        turmasRevisao: ["1º Ano EM", "3º Ano EM / ENEM"],
        bncc: "EF09CI01",
        tempo: "10–15 min",
        modo: "Simulador Sincronizado & Desafios (2 Modos)",
        status: "disponivel",
        descricao: "Simulador sincronizado em Canvas HiDPI com pista horizontal (carrinho com vetor velocidade) acoplada em tempo real aos gráficos S × t e v × t. Varie S₀, v₀ e aceleração a no Laboratório Livre para observar retas e parábolas ao vivo ou ajuste os parâmetros no Desafio da Curva-Alvo e calcule o deslocamento ΔS pela área do gráfico v × t.",
        objetivos: [
            "Interpretar e construir gráficos S × t (retas no MRU vs. parábolas no MRUV) e v × t (retas horizontais vs. inclinadas) em tempo real (BNCC EF09CI01).",
            "Relacionar posição inicial (S₀), velocidade inicial (v₀) e aceleração (a) às equações horárias S(t) = S₀ + v₀t + ½at² e v(t) = v₀ + at.",
            "Determinar o deslocamento ΔS por meio da área sob o gráfico v × t em movimentos acelerados e retardados."
        ],
        tags: ["Cinemática", "MRU e MRUV", "Gráficos S×t e v×t", "Aceleração", "Simulador"],
        link: "./jogos/pista-graficos-mru-mruv/index.html",
        imagem: "./assets/capa-pista-graficos-mru-mruv.svg"
    },
    {
        id: 30,
        slug: "estudio-ondas-som",
        titulo: "Estúdio de Ondas e Som",
        area: "Física",
        turmaPrincipal: "9º Ano EF",
        turmasRevisao: ["2º Ano EM", "3º Ano EM / ENEM"],
        bncc: "EF09CI06 / EF09CI07",
        tempo: "10–15 min",
        modo: "Osciloscópio & Desafios (2 Modos)",
        status: "disponivel",
        descricao: "Explore um osciloscópio interativo em Canvas HiDPI com controles de frequência (f), amplitude (A) e velocidade (v), visualizando cristas, vales e λ = v / f em tempo real, com gerador de tom suave opcional (mutado por padrão), explorador do espectro eletromagnético e missões em 3 níveis.",
        objetivos: [
            "Relacionar frequência à altura (grave/agudo) e amplitude à intensidade (fraco/forte) de ondas sonoras no osciloscópio (BNCC EF09CI06 / EF09CI07).",
            "Aplicar a equação fundamental da ondulatória v = λ · f com valores limpos identificando cristas, vales e comprimento de onda λ.",
            "Classificar as faixas do espectro eletromagnético (rádio, micro-ondas, infravermelho, luz visível, UV, raios X e gama) e suas aplicações tecnológicas."
        ],
        tags: ["Ondulatória", "Som e Acústica", "Espectro Eletromagnético", "Osciloscópio", "Simulador"],
        link: "./jogos/estudio-ondas-som/index.html",
        imagem: "./assets/capa-estudio-ondas-som.svg"
    },
    {
        id: 31,
        slug: "laboratorio-parabola",
        titulo: "Laboratório da Parábola (Função Quadrática)",
        area: "Matemática",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["9º Ano EF", "3º Ano EM / ENEM"],
        bncc: "EM13MAT302",
        tempo: "10–15 min",
        modo: "Plano Cartesiano & Otimização (2 Modos)",
        status: "disponivel",
        descricao: "Explore f(x) = ax² + bx + c em um plano cartesiano interativo em Canvas HiDPI (mouse e toque) em dois modos: ajuste os coeficientes a, b e c no Alvo Parabólico para atingir raízes e vértice (x_v, y_v), ou resolva Desafios de Máximo e Mínimo contextualizados (área de cercado, receita/lucro e altura de projétil) com eixo de simetria, vértice, raízes e resolução passo a passo comentada.",
        objetivos: [
            "Relacionar os coeficientes a, b e c de f(x) = ax² + bx + c à concavidade, interseção no eixo y, eixo de simetria, raízes reais e vértice no plano cartesiano (BNCC EM13MAT302).",
            "Calcular o discriminante Δ = b² − 4ac, as raízes pela fórmula de Bhaskara e as coordenadas do vértice x_v = −b/(2a) e y_v = −Δ/(4a).",
            "Modelar e resolver problemas contextualizados de máximo e mínimo (área máxima, receita/lucro máximo e altura de projétil) e determinar a lei da função a partir do gráfico."
        ],
        tags: ["Função Quadrática", "Parábola", "Vértice", "Máximo e Mínimo", "Plano Cartesiano", "ENEM"],
        link: "./jogos/laboratorio-parabola/index.html",
        imagem: "./assets/capa-laboratorio-parabola.svg"
    },
    {
        id: 32,
        slug: "corrida-exponencial",
        titulo: "Corrida Exponencial",
        area: "Matemática",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13MAT304",
        tempo: "10–15 min",
        modo: "Simulador Gráfico & Missões (2 Modos)",
        status: "disponivel",
        descricao: "Simulador gráfico em Canvas HiDPI comparando curvas exponenciais f(x) = a · bˣ contra retas lineares em cenários reais (crescimento bacteriano, disseminação de informação, juros compostos e meia-vida), com animação de corrida, equações exponenciais por redução à mesma base, Laboratório Livre e resolução algébrica comentada.",
        objetivos: [
            "Distinguir funções exponenciais crescentes (b > 1) e decrescentes (0 < b < 1) e comparar visualmente seu ritmo de variação com funções lineares (BNCC EM13MAT304).",
            "Resolver equações exponenciais por redução à mesma base e calcular valores futuros e passados em fenômenos de crescimento e decaimento.",
            "Modelar e interpretar problemas contextualizados estilo ENEM envolvendo meia-vida radioativa, juros compostos e leitura gráfica."
        ],
        tags: ["Função Exponencial", "Equações Exponenciais", "Meia-Vida", "Juros Compostos", "ENEM", "Simulador"],
        link: "./jogos/corrida-exponencial/index.html",
        imagem: "./assets/capa-corrida-exponencial.svg"
    },
    {
        id: 33,
        slug: "montanha-russa-energia",
        titulo: "Montanha-Russa da Energia Mecânica",
        area: "Física",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["9º Ano EF", "3º Ano EM / ENEM"],
        bncc: "EM13CNT101 / EM13CNT204",
        tempo: "10–15 min",
        modo: "Simulador Físico & Desafios (2 Modos)",
        status: "disponivel",
        descricao: "Simulador físico em Canvas HiDPI com um carrinho percorrendo trilhos curvos (vale, colina e rampa) acoplado a barras dinâmicas em tempo real de Energia Cinética (E_c = m·v²/2), Energia Potencial Gravitacional (E_p = m·g·h), Energia Mecânica Total (E_m) e Energia Térmica por atrito, com Laboratório Livre, Desafios Quantitativos em 3 níveis e controles Play/Pause/Câmera Lenta.",
        objetivos: [
            "Investigar a conservação da Energia Mecânica (E_m = E_c + E_p) em sistemas conservativos sem atrito observando trocas em tempo real entre E_c e E_p (BNCC EM13CNT101 / EM13CNT204).",
            "Calcular velocidades (v = √(2gΔh)) e alturas intermediárias com g = 10 m/s² em pistas curvas, comprovando a independência da massa sem atrito.",
            "Determinar a energia térmica dissipada por atrito e a eficiência mecânica em sistemas dissipativos."
        ],
        tags: ["Energia Mecânica", "Energia Cinética", "Energia Potencial", "Conservação de Energia", "Atrito", "Simulador"],
        link: "./jogos/montanha-russa-energia/index.html",
        imagem: "./assets/capa-montanha-russa-energia.svg"
    },
    {
        id: 34,
        slug: "colisoes-e-impulso",
        titulo: "Laboratório de Colisões e Impulso",
        area: "Física",
        turmaPrincipal: "1º Ano EM",
        turmasRevisao: ["3º Ano EM / ENEM"],
        bncc: "EM13CNT204",
        tempo: "10–15 min",
        modo: "Simulador de Trilho & Desafios (2 Modos)",
        status: "disponivel",
        descricao: "Trilho horizontal sem atrito em Canvas HiDPI com dois carrinhos (massas m₁, m₂ e velocidades v₁, v₂ ajustáveis) simulando colisões perfeitamente inelásticas e elásticas em tempo real, com vetores velocidade, tabela ao vivo de Q₁, Q₂, Q_total e E_c,total antes/depois do choque, cálculo de Impulso (I = F·Δt = ΔQ) e 3 níveis de desafios com resolução comentada.",
        objetivos: [
            "Aplicar a conservação da Quantidade de Movimento (Q_antes = Q_depois) em colisões perfeitamente inelásticas e elásticas unidimensionais (BNCC EM13CNT204).",
            "Utilizar o Teorema do Impulso (I = F·Δt = ΔQ) para determinar impulsos trocados e forças médias de impacto em choques frontais.",
            "Comparar a Energia Cinética total antes e depois da colisão, diferenciando sistemas elásticos (E_c conservada) e inelásticos (dissipação de E_c)."
        ],
        tags: ["Colisões", "Impulso", "Quantidade de Movimento", "Conservação de Energia", "Dinâmica", "Simulador"],
        link: "./jogos/colisoes-e-impulso/index.html",
        imagem: "./assets/capa-colisoes-e-impulso.svg"
    }
];
