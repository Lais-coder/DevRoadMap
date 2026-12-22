import {
  addDays,
  applyReviewResult,
  completeCorrection,
  getNextReview,
  parseDateKey,
} from '../errors/errorSchedule';
import type {
  ErrorCategory,
  ErrorKind,
  ErrorQuestion,
  MonthlyGoal,
} from '../errors/errorTypes';
import type { Essay, EssayArea, EssayStatus } from '../essays/essayTypes';
import type {
  Subject,
  Topic,
  TopicPriority,
  TopicStatus,
} from '../subjects/subjectTypes';
import { getDateKey, type StudyTask } from '../tasks/taskTypes';
import type { StudyTrack } from '../tracks/trackTypes';

/**
 * Dados de exemplo para desenvolvimento, com datas relativas a hoje. Sem
 * dependências do React Native: o seed da API (`seed-demo.ts`) também usa.
 */

/** Marca os registros de exemplo, para removê-los sem tocar nos demais. */
export const DEMO_PREFIX = 'demo-';

export function isDemoItem(item: { id: string }) {
  return item.id.startsWith(DEMO_PREFIX);
}

export interface DemoData {
  subjects: Subject[];
  topics: Topic[];
  tasks: StudyTask[];
  essays: Essay[];
  questions: ErrorQuestion[];
  goals: MonthlyGoal[];
}

const SUBJECTS: [
  key: string,
  name: string,
  color: string,
  tracks: StudyTrack[],
  topics: [string, TopicStatus, TopicPriority][],
][] = [
  ['mat', 'Matemática', '#7FA6C4', ['enem', 'uece'], [
    ['Função quadrática', 'in_progress', 'high'],
    ['Porcentagem e juros', 'completed', 'high'],
    ['Geometria espacial', 'not_started', 'medium'],
    ['Probabilidade', 'review', 'medium'],
    ['Regra de três', 'completed', 'low'],
  ]],
  ['por', 'Português', '#A29BB8', ['enem', 'uece', 'concurso'], [
    ['Interpretação de texto', 'in_progress', 'high'],
    ['Crase', 'completed', 'medium'],
    ['Concordância verbal', 'review', 'medium'],
    ['Figuras de linguagem', 'completed', 'low'],
  ]],
  ['bio', 'Biologia', '#8BAA98', ['enem', 'uece'], [
    ['Genética', 'in_progress', 'high'],
    ['Ecologia', 'completed', 'high'],
    ['Citologia', 'not_started', 'medium'],
  ]],
  ['his', 'História', '#C9A477', ['uece', 'enem'], [
    ['História do Ceará', 'in_progress', 'high'],
    ['Era Vargas', 'completed', 'medium'],
    ['Brasil Colônia', 'review', 'medium'],
  ]],
  ['dir', 'Direito Constitucional', '#C58F8F', ['concurso'], [
    ['Direitos fundamentais', 'completed', 'high'],
    ['Organização do Estado', 'in_progress', 'high'],
    ['Controle de constitucionalidade', 'not_started', 'medium'],
  ]],
  ['rac', 'Raciocínio Lógico', '#88B3B8', ['concurso'], [
    ['Proposições e conectivos', 'in_progress', 'high'],
    ['Sequências lógicas', 'completed', 'medium'],
  ]],
  ['ing', 'Inglês', '#A29BB8', ['ingles'], [
    ['Present perfect', 'review', 'high'],
    ['Phrasal verbs', 'in_progress', 'medium'],
    ['Reading comprehension', 'in_progress', 'high'],
    ['Simple past', 'completed', 'low'],
  ]],
];

/** [título, disciplina, conteúdo, dia relativo, início, minutos, feita, foco] */
const TASKS: [
  string,
  string | undefined,
  string | undefined,
  number,
  string,
  number,
  boolean,
  StudyTrack?,
][] = [
  ['Lista de função quadrática', 'mat', 'Função quadrática', -8, '08:00', 60, true],
  ['Resumo de ecologia', 'bio', 'Ecologia', -7, '09:30', 45, true],
  ['Simulado ENEM: Linguagens', undefined, undefined, -5, '14:00', 150, true, 'enem'],
  ['Questões de direitos fundamentais', 'dir', 'Direitos fundamentais', -4, '19:00', 50, true],
  ['Listening: podcast em inglês', 'ing', undefined, -3, '20:00', 30, true],
  ['Mapa mental: Era Vargas', 'his', 'Era Vargas', -2, '10:00', 40, true],
  ['Exercícios de probabilidade', 'mat', 'Probabilidade', -1, '08:00', 60, false],
  ['Tabela-verdade: 15 questões', 'rac', 'Proposições e conectivos', -1, '19:00', 45, true],
  ['Interpretação: 10 questões da UECE', 'por', 'Interpretação de texto', 0, '08:00', 50, true, 'uece'],
  ['Genética: leis de Mendel', 'bio', 'Genética', 0, '10:00', 60, false],
  ['Phrasal verbs com get e take', 'ing', 'Phrasal verbs', 0, '18:30', 30, false],
  ['Organização do Estado: leitura da lei', 'dir', 'Organização do Estado', 1, '19:00', 60, false],
  ['História do Ceará: videoaula', 'his', 'História do Ceará', 1, '09:00', 45, false, 'uece'],
  ['Geometria espacial: teoria', 'mat', 'Geometria espacial', 2, '08:00', 70, false],
  ['Simulado ENEM: Matemática', undefined, undefined, 4, '14:00', 150, false, 'enem'],
  ['Prova antiga da UECE', undefined, undefined, 6, '08:00', 180, false, 'uece'],
];

/** [tema, área, status, foco, dias atrás, nota, observações] */
const ESSAYS: [
  string,
  EssayArea,
  EssayStatus,
  StudyTrack,
  number,
  number?,
  string?,
][] = [
  ['Desafios para a valorização da herança africana no Brasil', 'social_issues', 'result', 'enem', 30, 760, 'Boa argumentação. Detalhar melhor a proposta de intervenção.'],
  ['Impactos da inteligência artificial no mercado de trabalho', 'technology', 'result', 'enem', 12, 840, 'Evolução na coesão. Atenção à concordância.'],
  ['A importância da preservação da caatinga', 'environment', 'reviewing', 'uece', 5],
  ['Acesso à saúde mental entre jovens', 'health_science', 'in_progress', 'enem', 1],
  ['Transparência na administração pública', 'rights_citizenship', 'finished', 'concurso', 3],
  ['My study routine and future goals', 'education', 'start', 'ingles', 0],
];

type Step =
  /** Resultado da próxima revisão, registrado na data programada. */
  | 'ok'
  | 'fail'
  /** Nova correção, no dia seguinte ao erro repetido. */
  | 'fix';

interface QuestionSpec {
  title: string;
  subject: string;
  topic: string;
  source: string;
  kind: ErrorKind;
  daysAgo: number;
  track?: StudyTrack;
  category?: ErrorCategory;
  notes?: [mistake: string, correction: string, learned: string, prevent: string];
  /** Só para questões corrigidas no dia do registro. */
  steps?: Step[];
  mastered?: boolean;
}

const QUESTIONS: QuestionSpec[] = [
  {
    title: 'Lucro máximo de uma empresa a partir de L(x) = -x² + 40x - 300',
    subject: 'mat', topic: 'Função quadrática', source: 'ENEM 2023 · Q. 152', track: 'enem',
    kind: 'wrong', category: 'application', daysAgo: 48, steps: ['ok', 'ok', 'ok', 'ok'], mastered: true,
    notes: ['Calculei as raízes em vez do vértice.', 'O lucro máximo está no vértice: x = -b/2a = 20 e L(20) = 100.', 'Máximo ou mínimo de parábola é sempre o vértice.', 'Procurar as palavras "máximo" e "mínimo" no enunciado.'],
  },
  {
    title: 'Uso da crase antes de pronomes de tratamento',
    subject: 'por', topic: 'Crase', source: 'UECE 2024.1 · Q. 8', track: 'uece',
    kind: 'guessed', category: 'memorization', daysAgo: 44, steps: ['ok', 'ok', 'ok', 'ok'], mastered: true,
    notes: ['Marquei pelo som da frase.', 'Não há crase antes de "Vossa Excelência", que não aceita artigo.', 'Só há crase quando a palavra seguinte aceita o artigo "a".', 'Trocar por uma palavra masculina e ver se aparece "ao".'],
  },
  {
    title: 'Altura mínima da bola descrita por uma parábola',
    subject: 'mat', topic: 'Função quadrática', source: 'UECE 2023.2 · Q. 21', track: 'uece',
    kind: 'wrong', category: 'content_gap', daysAgo: 36, steps: ['ok', 'fail', 'fix', 'ok', 'fail'],
    notes: ['Confundi a coordenada x com a coordenada y do vértice.', 'A altura é o y do vértice: -Δ/4a.', 'x do vértice diz quando acontece; y diz quanto vale.', 'Escrever o que cada eixo representa antes de calcular.'],
  },
  {
    title: 'Cruzamento de heterozigotos e proporção fenotípica',
    subject: 'bio', topic: 'Genética', source: 'ENEM 2022 · Q. 118', track: 'enem',
    kind: 'wrong', category: 'content_gap', daysAgo: 33, steps: ['ok', 'fail', 'fix', 'ok', 'ok'],
    notes: ['Usei a proporção do genótipo como se fosse a do fenótipo.', 'Aa x Aa gera 1:2:1 em genótipo e 3:1 em fenótipo.', 'Genótipo é o par de genes; fenótipo é o que aparece.', 'Montar sempre o quadro de Punnett.'],
  },
  {
    title: 'Negação de "Todo servidor é estável"',
    subject: 'rac', topic: 'Proposições e conectivos', source: 'Concurso TJ-CE 2024 · Q. 31',
    kind: 'wrong', category: 'interpretation', daysAgo: 27, steps: ['ok', 'ok', 'ok'],
    notes: ['Neguei com "nenhum servidor é estável".', 'A negação de "todo A é B" é "algum A não é B".', 'Para negar "todo", basta um contraexemplo.', 'Perguntar: qual é o mínimo que torna a frase falsa?'],
  },
  {
    title: 'Competência privativa da União para legislar',
    subject: 'dir', topic: 'Organização do Estado', source: 'Concurso TRE-CE 2023 · Q. 44',
    kind: 'insecure', category: 'memorization', daysAgo: 20, steps: ['ok', 'ok'],
    notes: ['Fiquei em dúvida entre privativa e concorrente.', 'Direito penal, civil e trabalho estão no art. 22: privativa da União.', 'Privativa pode ser delegada por lei complementar.', 'Revisar os artigos 22 e 24 lado a lado.'],
  },
  {
    title: 'Present perfect com "since" e "for"',
    subject: 'ing', topic: 'Present perfect', source: 'Lista 4 · Q. 12',
    kind: 'wrong', category: 'application', daysAgo: 16, steps: ['ok', 'ok'],
    notes: ['Usei "since" com duração.', '"For" indica duração; "since", o ponto de início.', 'For two years, since 2024.', 'Perguntar: é um período ou uma data?'],
  },
  {
    title: 'Relação entre desmatamento e ciclo da água',
    subject: 'bio', topic: 'Ecologia', source: 'ENEM 2024 · Q. 97',
    kind: 'guessed', category: 'insecurity', daysAgo: 15, steps: ['ok'],
    notes: ['Fiquei entre duas alternativas e chutei.', 'Sem árvores há menos evapotranspiração e, portanto, menos chuva.', 'A floresta devolve água para a atmosfera.', 'Desenhar o ciclo antes de ler as alternativas.'],
  },
  {
    title: 'Movimento liderado por Padre Cícero em Juazeiro',
    subject: 'his', topic: 'História do Ceará', source: 'UECE 2024.2 · Q. 35', track: 'uece',
    kind: 'wrong', category: 'content_gap', daysAgo: 8, steps: ['ok'],
    notes: ['Não conhecia a Sedição de Juazeiro.', 'Em 1914, o movimento derrubou o governador Franco Rabelo.', 'Religião e política se misturavam no Cariri.', 'Fazer uma linha do tempo do Ceará.'],
  },
  {
    title: 'Ideia central de uma crônica de Rachel de Queiroz',
    subject: 'por', topic: 'Interpretação de texto', source: 'UECE 2025.1 · Q. 3', track: 'uece',
    kind: 'wrong', category: 'interpretation', daysAgo: 7, steps: [],
    notes: ['Escolhi um detalhe do texto, não a ideia central.', 'A ideia central aparece em todos os parágrafos.', 'Detalhe verdadeiro não é o mesmo que tema.', 'Resumir o texto em uma frase antes das alternativas.'],
  },
  {
    title: 'Probabilidade de retirar duas bolas da mesma cor',
    subject: 'mat', topic: 'Probabilidade', source: 'Simulado ENEM · Q. 140', track: 'enem',
    kind: 'wrong', category: 'careless', daysAgo: 1, steps: [],
    notes: ['Esqueci que não havia reposição.', 'Na segunda retirada, o total de bolas diminui em um.', 'Sem reposição, os eventos dependem um do outro.', 'Grifar "com reposição" ou "sem reposição".'],
  },
  {
    title: 'Significado de "put off" no contexto',
    subject: 'ing', topic: 'Phrasal verbs', source: 'Lista 5 · Q. 7',
    kind: 'wrong', category: 'memorization', daysAgo: 0, steps: [],
    notes: ['Traduzi palavra por palavra.', '"Put off" significa adiar.', 'O sentido do phrasal verb não é a soma das palavras.', 'Anotar cada um com uma frase de exemplo.'],
  },
  {
    title: 'Volume de um cone inscrito em um cilindro',
    subject: 'mat', topic: 'Geometria espacial', source: 'Simulado ENEM · Q. 158', track: 'enem',
    kind: 'difficulty', category: 'content_gap', daysAgo: 5,
  },
  {
    title: 'Concordância do verbo "haver" com sentido de existir',
    subject: 'por', topic: 'Concordância verbal', source: 'Concurso TJ-CE 2024 · Q. 5', track: 'concurso',
    kind: 'wrong', daysAgo: 2,
  },
  {
    title: 'Inference question about climate change text',
    subject: 'ing', topic: 'Reading comprehension', source: 'Simulado · Q. 3',
    kind: 'insecure', daysAgo: 1,
  },
  {
    title: 'Heredograma com herança ligada ao X',
    subject: 'bio', topic: 'Genética', source: 'UECE 2024.1 · Q. 52', track: 'uece',
    kind: 'guessed', daysAgo: 0,
  },
];

function topicId(subject: string, title: string) {
  const index = SUBJECTS.find(([key]) => key === subject)?.[4].findIndex(
    ([name]) => name === title,
  );
  if (index === undefined || index < 0) {
    throw new Error(`Conteúdo de exemplo inexistente: ${subject}/${title}`);
  }
  return `${DEMO_PREFIX}topic-${subject}-${index}`;
}

export function buildDemoData(now: Date): DemoData {
  const today = getDateKey(now);
  /** Meio-dia da data local; hoje usa o horário atual, para não cair no futuro. */
  const at = (key: string) => {
    if (key >= today) return now;
    const date = parseDateKey(key);
    date.setHours(12);
    return date;
  };
  const daysAgo = (days: number) => at(addDays(today, -days));
  const subjectId = (key: string) => `${DEMO_PREFIX}subject-${key}`;
  const createdAt = daysAgo(56).toISOString();

  function buildQuestion(spec: QuestionSpec, number: number): ErrorQuestion {
    const registered = daysAgo(spec.daysAgo);
    const [mistakeNotes, correctionNotes, learningNotes, preventionNotes] =
      spec.notes ?? [];
    let question: ErrorQuestion = {
      id: `${DEMO_PREFIX}question-${number}`,
      number,
      title: spec.title,
      kind: spec.kind,
      source: spec.source,
      track: spec.track,
      subjectId: subjectId(spec.subject),
      topicId: topicId(spec.subject, spec.topic),
      category: spec.category,
      status: 'pending',
      mistakeNotes,
      correctionNotes,
      learningNotes,
      preventionNotes,
      theoryReviewed: spec.category === 'content_gap' && Boolean(spec.steps),
      reviews: [],
      canExplain: false,
      solvesSimilar: false,
      createdAt: registered.toISOString(),
      updatedAt: registered.toISOString(),
    };
    if (!spec.steps) return question;

    let cursor = registered;
    question = completeCorrection(question, cursor);
    for (const step of spec.steps) {
      if (step === 'fix') {
        cursor = at(addDays(getDateKey(cursor), 1));
        question = completeCorrection(question, cursor);
        continue;
      }
      const review = getNextReview(question);
      if (!review) break;
      cursor = at(review.scheduledDate);
      question = applyReviewResult(
        question,
        review.id,
        step === 'ok' ? 'success' : 'fail',
        {
          canExplain: Boolean(spec.mastered),
          solvesSimilar: Boolean(spec.mastered) || review.stage === 'day_15',
        },
        cursor,
      );
    }
    return { ...question, updatedAt: cursor.toISOString() };
  }

  const month = today.slice(0, 7);
  const nextMonth = getDateKey(
    new Date(now.getFullYear(), now.getMonth() + 1, 1),
  ).slice(0, 7);

  return {
    subjects: SUBJECTS.map(([key, name, color, tracks]) => ({
      id: subjectId(key),
      name,
      color,
      tracks,
      createdAt,
    })),
    topics: SUBJECTS.flatMap(([key, , , , topics]) =>
      topics.map(([title, status, priority]) => ({
        id: topicId(key, title),
        subjectId: subjectId(key),
        title,
        status,
        priority,
        createdAt,
      })),
    ),
    tasks: TASKS.map(
      ([title, subject, topic, day, startTime, minutes, completed, track], index) => ({
        id: `${DEMO_PREFIX}task-${index + 1}`,
        title,
        date: addDays(today, day),
        startTime,
        durationMinutes: minutes,
        subjectId: subject ? subjectId(subject) : undefined,
        topicId: subject && topic ? topicId(subject, topic) : undefined,
        track,
        status: completed ? ('done' as const) : ('todo' as const),
        completed,
      }),
    ),
    essays: ESSAYS.map(
      ([theme, area, status, track, days, score, feedback], index) => ({
        id: `${DEMO_PREFIX}essay-${index + 1}`,
        theme,
        area,
        status,
        track,
        score,
        feedback,
        createdAt: daysAgo(days).toISOString(),
        updatedAt: daysAgo(days).toISOString(),
      }),
    ),
    // As mais recentes primeiro, como no app.
    questions: QUESTIONS.slice()
      .sort((a, b) => b.daysAgo - a.daysAgo)
      .map((spec, index) => buildQuestion(spec, index + 1))
      .reverse(),
    goals: [
      { id: `${DEMO_PREFIX}goal-1`, track: 'enem', month, text: 'Fazer dois simulados completos', done: true },
      { id: `${DEMO_PREFIX}goal-2`, track: 'uece', month, text: 'Corrigir todas as questões pendentes', done: false },
      { id: `${DEMO_PREFIX}goal-3`, track: 'enem', month: nextMonth, text: 'Dominar função quadrática', done: false },
      { id: `${DEMO_PREFIX}goal-4`, track: 'concurso', month, text: 'Revisar organização do Estado', done: false },
      { id: `${DEMO_PREFIX}goal-5`, track: 'ingles', month, text: 'Ouvir um podcast por semana', done: true },
    ],
  };
}
