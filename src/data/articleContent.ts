export type PillarId = 'decomposition' | 'patterns' | 'abstraction' | 'algorithms' | 'folder';

export interface PillarMeta {
  id: Exclude<PillarId, 'folder'>;
  index: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentVar: string;
  articlePage: string;
  theorySummary: string;
  bageFinding: string;
  classroomTip: string;
}

export const TEAM_MEMBERS = [
  {
    name: 'Gabriel Bezerra Cabral',
    shortName: 'Gabriel Cabral',
    registration: '2026281510064',
    email: 'b.cabral@aluno.uepb.edu.br',
  },
  {
    name: 'José Lucas Dantas de Lima',
    shortName: 'José Lucas',
    registration: '2026281510050',
    email: 'dantas.lucas@aluno.uepb.edu.br',
  },
  {
    name: 'Leonardo Martins Rodrigues',
    shortName: 'Leonardo Martins',
    registration: '2026281510055',
    email: 'leonardo.martins@aluno.uepb.edu.br',
  },
  {
    name: 'Luis Gabriel Paiva Soares',
    shortName: 'Luis Gabriel',
    registration: '2026281510025',
    email: 'luis.paiva@aluno.uepb.edu.br',
  },
] as const;

export const ARTICLE_INFO = {
  title: 'O Pensamento Computacional como Ferramenta de Suporte ao Desenvolvimento de Diferentes Aprendizagens',
  shortReference: 'Camargo et al. (RBIE, v. 31, p. 289–306, jun. 2023 · Qualis CAPES A3)',
  fullReferenceAbnt:
    'CAMARGO, Leandro da Silva; LIMA, Claudio Cleverson de; PERNAS, Ana Marilza; YAMIN, Adenauer. O Pensamento Computacional como Ferramenta de Suporte ao Desenvolvimento de Diferentes Aprendizagens. Revista Brasileira de Informática na Educação, Porto Alegre, v. 31, p. 289-306, 2023. DOI: 10.5753/rbie.2023.2856.',
  url: 'https://journals-sol.sbc.org.br/index.php/rbie/article/view/2856',
  doi: '10.5753/rbie.2023.2856',
  publishedAt: '25 de junho de 2023',
  journal: 'Revista Brasileira de Informática na Educação (RBIE — SBC)',
  qualis: 'Qualis CAPES A3 (2021–2024)',
  authors: [
    { name: 'Leandro da Silva Camargo', institution: 'Universidade Federal de Pelotas (UFPel)' },
    { name: 'Claudio Cleverson de Lima', institution: 'Instituto Federal Sul-rio-grandense (IFSul)' },
    { name: 'Ana Marilza Pernas', institution: 'Universidade Federal de Pelotas (UFPel)' },
    { name: 'Adenauer Yamin', institution: 'Universidade Federal de Pelotas (UFPel)' },
  ],
  introduction:
    'A aceleração tecnológica exige novas habilidades de resolução de problemas desde a infância. O Pensamento Computacional (CT), cunhado por Papert (1980) e difundido por Wing (2006), não significa pensar como máquinas: o foco está na mente humana, ampliando a criatividade em qualquer disciplina, com ou sem computador.',
  objective:
    'Identificar as bases teóricas para aplicar o Pensamento Computacional, suas classificações (taxonomias) e os desafios para adaptá-lo ao currículo do 6º ano do Ensino Fundamental em Bagé-RS — série em que o estudante desenvolve maior autonomia e pensamento crítico.',
  methodology:
    'Pesquisa exploratória em três etapas: (1) pesquisa bibliográfica (BNCC, SBC, CIEB); (2) cruzamento dos microdados do Censo Escolar INEP (2021) — 60 escolas em Bagé (45 com laboratório) e 1.604 alunos no 6º ano — com a seleção de 6 escolas com melhores notas no ENEM (3 públicas estaduais e 3 privadas); e (3) questionário de 8 perguntas aplicado por contato telefônico amigável (após apenas 1 resposta por e-mail), garantindo 100% de participação.',
  results:
    'Todos os educadores entrevistados desconheciam o Pensamento Computacional e o associavam equivocadamente a "pensar como máquinas", restringindo os laboratórios a softwares básicos de produtividade. Decomposição e Padrões eram percebidos na Matemática, enquanto Abstração e Algoritmos não eram trabalhados em sala.',
  conclusions:
    'Os autores propõem iniciar com atividades de Computação Desplugada (sem depender de computadores), evoluindo gradualmente, e criar um curso curto de capacitação docente em parceria com a Prefeitura Municipal de Bagé e a 13ª Coordenadoria Regional de Educação (CRE).',
} as const;

export const PILLARS: PillarMeta[] = [
  {
    id: 'decomposition',
    index: '01',
    title: 'Decomposição',
    shortTitle: 'Decomposição',
    subtitle: 'Dividir para conquistar',
    accentVar: 'var(--ed-terracotta)',
    articlePage: 'p. 291, 295 e 302',
    theorySummary:
      'Dividir um problema complexo em subproblemas menores e independentes reduz a sobrecarga cognitiva e permite resolver cada parte com clareza antes de integrar o todo.',
    bageFinding:
      'Na pesquisa de campo em Bagé-RS (p. 302), a decomposição foi o pilar mais reconhecido pelos professores entrevistados, sendo frequentemente associado à resolução de exercícios em Matemática.',
    classroomTip:
      'Mostre primeiro o sistema acoplado e clique em "Decompor": cada submódulo passa a ser resolvido de forma isolada e remonta a planta completa automaticamente.',
  },
  {
    id: 'patterns',
    index: '02',
    title: 'Reconhecimento de Padrões',
    shortTitle: 'Padrões',
    subtitle: 'Identificar regularidades',
    accentVar: 'var(--ed-ochre)',
    articlePage: 'p. 295, 301 e 302',
    theorySummary:
      'Identificar ciclos, simetrias e repetições permite prever elementos ausentes, reaproveitar soluções já testadas e comprimir longas sequências em regras compactas.',
    bageFinding:
      'Segundo a Figura 6 do artigo (p. 301), a identificação de padrões foi o segundo conceito mais percebido nas aulas — e foi usada pelos próprios autores para detectar que escolas públicas e privadas partilhavam o mesmo desconhecimento docente.',
    classroomTip:
      'Altere as peças destacadas para restaurar a regularidade e observe o painel de compressão reduzir 12 elementos em uma fórmula curta.',
  },
  {
    id: 'abstraction',
    index: '03',
    title: 'Abstração',
    shortTitle: 'Abstração',
    subtitle: 'Filtrar o essencial',
    accentVar: 'var(--ed-slate)',
    articlePage: 'p. 291, 295 e 302',
    theorySummary:
      'Abstrair é separar o que realmente importa do que é ruído. Na Computação, um mapa urbano cheio de detalhes visuais é modelado como um grafo limpo de vértices e arestas com tempos ou custos.',
    bageFinding:
      'Achado crítico do artigo (p. 302): a Abstração (junto com Algoritmos) NÃO era percebida nas práticas de sala de aula das 6 escolas investigadas em Bagé-RS.',
    classroomTip:
      'Desative as camadas de ruído visual para revelar o grafo puro de Bagé-RS e clique nos nós para traçar a rota ótima (comparada ao algoritmo de menor caminho).',
  },
  {
    id: 'algorithms',
    index: '04',
    title: 'Algoritmos',
    shortTitle: 'Algoritmos',
    subtitle: 'Computação desplugada',
    accentVar: 'var(--ed-forest)',
    articlePage: 'p. 296 e 304–305',
    theorySummary:
      'Um algoritmo é uma sequência finita, clara e ordenada de passos para atingir um objetivo. Com estruturas de repetição (loops), transformamos instruções longas em soluções elegantes.',
    bageFinding:
      'Nas Considerações Finais (p. 304–305), os autores recomendam iniciar a inserção do Pensamento Computacional pela Computação Desplugada — dinâmicas lógicas no pátio da escola, sem precisar de computadores.',
    classroomTip:
      'Combine blocos simples e blocos de repetição (REPETIR 2× / 3×) para guiar o estudante pelo pátio da escola até o laboratório e compare o total de blocos usados.',
  },
];
