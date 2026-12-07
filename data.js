'use strict';

const fullName = 'Eliza Maria Ferreira Veras da Silva';
const sources = {
  sbm: ['Sociedade Brasileira de Matemática', 'https://sbm.org.br/noticias/nota-de-pesar-eliza-maria-ferreira-veras-da-silva/', 'Nota de pesar (2025). Formação, bolsas, doutorado, trabalho na UFBA, pioneirismo e homenagem.'],
  news: ['Noticiário da SBM', 'https://cdn.sbm.org.br/wp-content/uploads/2025/06/Noticiario_Eletronico_Maio.pdf#page=22', 'Edição de maio de 2025, p. 22. Trajetória acadêmica, pesquisa e reconhecimento.'],
  ufes: ['Laboratório de Popularização da Ciência da UFES', 'https://leb.ufes.br/pt-br/elisa-maria-ferreira', 'Perfil com as cidades da formação, a docência anterior ao doutorado e o título original da tese.'],
  boletim: ['Noticiário da SBM · Março de 2022', 'https://sbm.org.br/wp-content/uploads/2022/03/Noticiario_SBM_202203_nro041-1.pdf#page=9', 'Perfil de Simone Maria de Moraes sobre a trajetória da professora e pesquisadora.'],
  bolema: ['Bolema · Eliza: trajetória e estratégias de sobrevivência', 'https://www.scielo.br/scielo.php?pid=S0103-636X2023000200407&script=sci_arttext', 'Artigo sobre a trajetória acadêmica de Eliza Maria Ferreira Veras da Silva.'],
  abpn: ['Revista da ABPN', 'https://abpnrevista.org.br/site/article/view/1027', 'Gustavo Augusto Assis Faustino (2020), v. 12, n. 33, p. 684–687. Perfil biográfico e pioneirismo.']
};

const places = {
  itubera: ['Ituberá', 'Bahia · 1944', 'Cidade do Baixo Sul baiano onde nasceu Eliza Maria Ferreira Veras da Silva.', ['ufes', 'sbm'], 69, 74],
  gandu: ['Gandu', 'Bahia · Infância', 'Foi em Gandu que Eliza Maria Ferreira Veras da Silva cresceu e iniciou a formação escolar.', ['ufes'], 57, 63],
  jequie: ['Jequié', 'Bahia · Escola Normal', 'Frequentou a Escola Normal de Jequié. Já nessa etapa, dava aulas de Matemática.', ['ufes'], 37, 54],
  salvador: ['Salvador', 'Bahia · UFBA', 'Ingressou na UFBA em 1964, concluiu a licenciatura e o bacharelado em Matemática e atuou como professora em Salvador, inclusive na UFBA.', ['ufes', 'sbm'], 84, 36],
  montpellier: ['Montpellier', 'França · Pós-graduação', 'Cursou mestrado e doutorado na Universidade de Montpellier com apoio de bolsas da Unesco e do governo francês. Defendeu a tese de doutorado em 1977.', ['sbm', 'news'], 75, 23]
};

const bahiaRoute = ['itubera','gandu','jequie','salvador'];
const bahiaClues = {
  itubera: 'Onde nasceu',
  gandu: 'Onde cresceu e começou a estudar',
  jequie: 'Onde frequentou a Escola Normal',
  salvador: 'Onde estudou e ensinou na UFBA'
};

const archive = [
  ['1944 · Ituberá', 'Nascimento na Bahia', places.itubera[2], ['sbm', 'ufes']],
  ['Formação · Gandu e Jequié', 'Da escola à sala de aula', 'Cresceu e iniciou os estudos em Gandu. Na Escola Normal de Jequié, já ensinava Matemática.', ['ufes']],
  ['1964 · Salvador', 'Ingresso na UFBA', 'Cursou licenciatura e bacharelado em Matemática e conciliou formação com trabalho docente.', ['sbm', 'ufes']],
  ['1973 · Montpellier', 'Mestrado em Montpellier', 'Com uma bolsa financiada pela Unesco, concluiu o mestrado na Universidade de Montpellier, sob orientação de Artibano Micali.', ['boletim', 'bolema']],
  ['1977 · Montpellier', 'Defesa do doutorado', 'Defendeu a tese “Sur les nombres entiers non associatifs”, na área de álgebra.', ['ufes', 'sbm']],
  ['1984–1988 · Salvador', 'Vice-direção do Instituto de Matemática', 'Seguiu formando estudantes na UFBA e exerceu a vice-direção do Instituto de Matemática.', ['ufes', 'sbm']],
  ['2022 · UFBA', 'Reconhecimento do legado', 'A UFBA deu seu nome a um programa de apoio a projetos e iniciação científica em Matemática voltado à formação de jovens negras e negros.', ['sbm', 'news']]
];

const elizaNotes = {
  yard: {date:'1944 · Ituberá e Gandu', title:'O começo no sul da Bahia',
    paragraphs:['Eliza Maria Ferreira Veras da Silva nasceu em Ituberá, em 1944, e começou a formação escolar em Gandu. O apoio de sua mãe, Dahil Neto Ferreira, foi importante para que ela prosseguisse nos estudos.',
      'Ao desenhar o primeiro painel, a equipe pode começar por essas cidades. A história da pesquisadora passa pelas salas de aula da Bahia antes de cruzar o Atlântico.'], sources:['sbm','ufes','boletim']},
  library: {date:'Formação · Jequié', title:'Uma bolsa abre o caminho',
    paragraphs:['Com o apoio da família, Eliza Maria Ferreira Veras da Silva obteve uma bolsa para estudar em Jequié, condicionada à aprovação no exame de admissão. Durante a formação na Escola Normal, já dava aulas de Matemática.',
      'A bolsa é parte da trajetória documentada. A decisão da equipe da feira é como mostrar ao público o que esse apoio tornou possível.'], sources:['ufes','boletim']},
  hall: {date:'1964–1969 · Salvador', title:'Da graduação à docência',
    paragraphs:['Em 1964, Eliza Maria Ferreira Veras da Silva ingressou no curso de Matemática da UFBA. Concluiu licenciatura e bacharelado e ensinou no Colégio Central de Salvador. Em 1969, entrou para o Instituto de Matemática da UFBA como auxiliar de ensino.',
      'O mapa da exposição pode mostrar os dois lados dessa fase: a estudante que seguia a formação e a professora que já ensinava.'], sources:['ufes','bolema']},
  pressroom: {date:'1973 e 1977 · Montpellier', title:'Da dissertação à tese',
    paragraphs:['Com bolsa financiada pela Unesco, Eliza Maria Ferreira Veras da Silva fez o mestrado na Universidade de Montpellier. Defendeu a dissertação em 1973, orientada por Artibano Micali.',
      'Depois de um período de volta à UFBA, retornou à França com bolsa do governo francês. Em 1977, defendeu “Sur les nombres entiers non associatifs”, tese na área de álgebra. Os parênteses da mostra dão um exemplo inicial de como o agrupamento pode mudar um resultado.'], sources:['boletim','bolema','ufes']},
  study: {date:'1977–1994 · UFBA', title:'Pioneirismo e formação de estudantes',
    paragraphs:['A Sociedade Brasileira de Matemática reconhece Eliza Maria Ferreira Veras da Silva como a primeira mulher negra brasileira a conquistar um doutorado em Matemática. Sua trajetória aconteceu em um contexto de desigualdades e barreiras de raça e gênero.',
      'De volta à UFBA, ela atuou também no mestrado em Matemática e exerceu a vice-direção do Instituto de Matemática de 1984 a 1988. Trabalhou no Departamento de Matemática até 1994.'], sources:['sbm','ufes','bolema']},
  workshop: {date:'2022 · UFBA', title:'O legado ganha novos projetos',
    paragraphs:['A UFBA deu o nome de Eliza Maria Ferreira Veras da Silva a um programa de apoio a projetos e iniciação científica em Matemática, voltado à formação de jovens negras e negros.',
      'Iniciação científica é uma oportunidade de participar de uma pesquisa com orientação. A oficina da feira ajuda a equipe a preparar um espaço para falar sobre quem pode fazer Matemática.'], sources:['sbm','news']}
};
const elizaTimeline = ['yard','library','hall','pressroom','study','workshop'];

const budget = 60000;
const panelOriginal = 20000;
const discount = panelOriginal * 15 / 100;
const principal = 18000;
const months = [0, 1, 2, 3];
const interest = months.map(month => ({
  simple: principal * (100 + 5 * month) / 100,
  compound: Math.round(principal * 105 ** month / 100 ** month)
}));
const due = '28 de novembro (data fictícia)';
const groups = {
  map: { title:'Antes de Montpellier', label:'Formação na Bahia', icon:'map', chapter:1, options:{
    digital: ['Mapa digital', 6000, 'Mapa com pontos interativos, apresentado em uma tela.'],
    print: ['Mapa impresso', 12000, 'Cartaz com percurso e legendas das quatro cidades.'],
    hybrid: ['Mapa híbrido', 15000, 'Cartaz de percurso ao lado de uma tela para explorar os pontos.']
  }},
  thesis: { title:'A pesquisa de Montpellier', label:'Pesquisa em Montpellier', icon:'function', chapter:2, options:{
    panel: ['Painel impresso', panelOriginal - discount, 'Equações em um painel de parede com atividade guiada.'],
    digital: ['Apresentação digital', 9000, 'Demonstração interativa em uma tela da escola.']
  }},
  legacy: { title:'O legado na UFBA', label:'Ensino e legado na UFBA', icon:'book', chapter:3, options:{
    simple: ['Kit com juros simples', interest[3].simple, 'Kit de fichas e suportes do fornecedor, com pagamento em três meses.'],
    compound: ['Kit com juros compostos', interest[3].compound, 'O mesmo kit de fichas e suportes, com outra modalidade de juros.'],
    school: ['Materiais da escola', 10500, 'Biografia e fichas de leitura em cartolina e suportes reaproveitados.']
  }},
  extra: { title:'A véspera da abertura', label:'Montagem final', icon:'tools', chapter:4, options:{
    keep: ['Montagem original', 9000, 'Suportes e fixadores comprados para manter o plano original.'],
    reduce: ['Montagem com recursos da escola', 4000, 'Estruturas reutilizadas da escola e compra apenas dos fixadores.']
  }}
};
const stations = ['map', 'thesis', 'legacy'];
const defaults = {map:'hybrid', thesis:'digital', legacy:'school'};
const openingEvents = [0, 2, 4, 5, 6];

const visitorQuestions = {
  bia: {
    name: 'Bia',
    question: 'Quem foi Eliza Maria Ferreira Veras da Silva?',
    options: [
      'Uma professora e pesquisadora baiana, pioneira na Matemática.',
      'Uma pesquisadora francesa que conheceu a Bahia depois do doutorado.',
      'Uma estudante que começou a ensinar só depois da pós-graduação.'
    ],
    correct: 0,
    hint: 'Lembre-se do mapa da Bahia. Ela já dava aulas na época da Escola Normal.',
    reply: 'Agora entendi o começo da história! Ela estudou e ensinou na Bahia antes de defender o doutorado de 1977.',
    sources: ['ufes', 'sbm']
  },
  joao: {
    name: 'João',
    question: 'Você consegue me mostrar por que os parênteses mudam a resposta?',
    reply: 'Entendi! A ordem de fazer as subtrações mudou: deu 2 de um jeito e 6 do outro. O exemplo ajuda a entender a ideia. A tese estudava estruturas algébricas mais avançadas.',
    sources: ['ufes', 'news']
  },
  camila: {
    name: 'Camila',
    question: 'Como essa trajetória se relaciona com o ensino e o acesso à Matemática?',
    options: [
      'Sua ligação com a UFBA terminou antes do doutorado.',
      'Ela formou estudantes na UFBA, e hoje seu nome está ligado a um programa para jovens negras e negros.',
      'Sua atuação foi apenas no ensino primário.'
    ],
    correct: 1,
    hint: 'O último painel mostra o que aconteceu na UFBA e explica a homenagem de 2022.',
    reply: 'Vou contar isso na feira também. A UFBA deu seu nome a um programa de apoio a projetos e iniciação científica em Matemática.',
    sources: ['sbm', 'news']
  }
};

const exhibitionCredits = [
  'Ana Emillyn Vieira Fernandes',
  'Ana Irla Moura de Sales',
  'Ana Isabelle Oliveira Garcia',
  'Emilly Mirella Pereira de Oliveira',
  'Flávia Celeste Moura de Oliveira',
  'Kauã Levy Campos Fontinele',
  'Lara Gabrielly Alves Braga',
  'Marília Moraes Fernandes',
  'Maria Izabelly Tomaz Brito'
];

const elizaPhotos = {
  book: {
    file:'assets/eliza-descolonizando-saberes.jpg', width:927, height:498,
    title:'Eliza com o livro Descolonizando Saberes',
    alt:'Eliza Maria Ferreira Veras da Silva, sentada, com uma blusa estampada e o livro Descolonizando Saberes nas mãos.',
    source:'https://sbm.org.br/wp-content/uploads/2022/03/Noticiario_SBM_202203_nro041-1.pdf#page=8',
    credit:'Noticiário da SBM, março de 2022',
    attribution:'Fotografia de divulgação, publicada no Noticiário da SBM, edição 41, página 8. É a mesma imagem enviada para a mostra.'
  },
  ufba: {
    file:'assets/eliza-acervo-ufba.jpg', width:843, height:1132,
    title:'Retrato de Eliza no acervo do IME/UFBA',
    alt:'Eliza Maria Ferreira Veras da Silva, sentada, usando uma blusa amarela e um colar.',
    source:'https://abpnrevista.org.br/site/article/download/1027/1001#page=3',
    credit:'IME/UFBA, via Revista da ABPN',
    attribution:'Instituto de Matemática e Estatística da UFBA. Reprodução na figura 1 do artigo de Gustavo Augusto Assis Faustino, Revista da ABPN, 2020, página 686.'
  }
};
