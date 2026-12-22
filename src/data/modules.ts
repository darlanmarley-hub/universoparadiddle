import type { BeatStep, DrumPiece, Exercise, Hand, RudimentModule } from '../types/paradiddle';

const SINGLE_PARADIDDLE_STICKING: Hand[] = [
  'R', 'L', 'R', 'R',
  'L', 'R', 'L', 'L',
  'R', 'L', 'R', 'R',
  'L', 'R', 'L', 'L',
];

function buildSingleParadiddleBar(
  drums: DrumPiece[],
  crossIndices: number[] = []
): BeatStep[] {
  return SINGLE_PARADIDDLE_STICKING.map((hand, idx) => ({
    hand,
    drum: drums[idx] ?? 'SD',
    cross: crossIndices.includes(idx),
  }));
}

type GrooveStyle = 'basic' | 'ghost2' | 'ghostAll';

function buildGrooveBar(
  style: GrooveStyle,
  bassDrumIndices: number[],
  openHatIndices: number[] = []
): BeatStep[] {
  return SINGLE_PARADIDDLE_STICKING.map((hand, idx) => {
    const isBackbeat = idx === 4 || idx === 12;
    const isBeat24Double = idx === 6 || idx === 7 || idx === 14 || idx === 15;
    const isBeat13E = idx === 1 || idx === 9;

    const isSnare =
      isBackbeat ||
      (style !== 'basic' && isBeat24Double) ||
      (style === 'ghostAll' && isBeat13E);

    const isGhost =
      (style !== 'basic' && isBeat24Double) ||
      (style === 'ghostAll' && isBeat13E);

    return {
      hand,
      drum: isSnare ? 'SD' : 'HH',
      accent: isBackbeat,
      ghost: isGhost,
      openHat: !isSnare && openHatIndices.includes(idx),
      bassDrum: bassDrumIndices.includes(idx),
    };
  });
}

interface GrooveSpec {
  bd: number[];
  openBasic: number[];
  openGhost2?: number[];
  openGhostAll?: number[];
  desc: string;
}

const GROOVE_SPECS: GrooveSpec[] = [
  { bd: [0, 8], openBasic: [3], openGhost2: [2, 3], openGhostAll: [3], desc: 'Bumbo nos tempos 1 e 3.' },
  { bd: [0, 4, 8, 12], openBasic: [3, 11], openGhost2: [10, 11], openGhostAll: [3, 11], desc: 'Bumbo marcando todos os tempos (1, 2, 3 e 4).' },
  { bd: [0, 8, 10], openBasic: [2, 3], openGhost2: [2, 3], openGhostAll: [11], desc: 'Bumbo no 1 e colcheias no tempo 3 (3 e 3&).' },
  { bd: [0, 2, 8, 10], openBasic: [2, 3], openGhost2: [2, 3], openGhostAll: [11], desc: 'Colcheias de bumbo nos tempos 1 e 3.' },
  { bd: [0, 6, 8], openBasic: [10, 11], openGhost2: [10, 11], openGhostAll: [11], desc: 'Bumbo no 1, contratempo do 2 (2&) e tempo 3.' },
  { bd: [0, 6, 8, 14], openBasic: [10, 11], openGhost2: [2, 3], openGhostAll: [11], desc: 'Bumbo no 1, 2&, 3 e contratempo do 4 (4&).' },
  { bd: [0, 6, 8, 10], openBasic: [2, 3], openGhost2: [2, 3], openGhostAll: [3], desc: 'Bumbo no 1, 2& e colcheias no tempo 3.' },
  { bd: [0, 6, 8, 10, 14], openBasic: [2, 3], openGhost2: [2, 3], openGhostAll: [3, 11], desc: 'Bumbo no 1, 2&, 3, 3& e 4&.' },
  { bd: [0, 2, 6, 8, 10, 14], openBasic: [2, 3, 10, 11], openGhost2: [2, 3], openGhostAll: [3], desc: 'Bumbo em colcheias no 1 e 3 com contratempos no 2& e 4&.' },
  { bd: [0, 6, 10, 14], openBasic: [2, 3], openGhost2: [2, 3], openGhostAll: [2, 3], desc: 'Bumbo no 1 e em todos os contratempos (2&, 3& e 4&).' },
  { bd: [0, 8, 10, 15], openBasic: [2, 3], openGhost2: [2, 3], openGhostAll: [2, 3], desc: 'Bumbo no 1, 3, 3& e última semicolcheia do 4 (4a).' },
  { bd: [0, 6, 10, 15], openBasic: [2, 3], openGhost2: [10, 11], openGhostAll: [10, 11], desc: 'Bumbo sincopado em 1, 2&, 3& e 4a.' },
  { bd: [0, 6, 7, 14], openBasic: [10, 11], openGhost2: [2, 3], openGhostAll: [2, 3], desc: 'Bumbo no 1, duplo no fim do tempo 2 (2& 2a) e 4&.' },
  { bd: [0, 3, 4, 10, 11, 14], openBasic: [2, 3], openGhost2: [11], openGhostAll: [11], desc: 'Bumbo antecipando o 2 (1a 2), duplo no fim do 3 (3& 3a) e 4&.' },
  { bd: [2, 7, 8, 11], openBasic: [14, 15], openGhost2: [10, 11], openGhostAll: [10], desc: 'Bumbo no 1&, 2a, 3 e 3a.' },
  { bd: [0, 3, 6, 8, 11, 14], openBasic: [6, 7], openGhost2: [2, 3, 10, 11], openGhostAll: [3, 11], desc: 'Figuras sincopadas de semicolcheia distribuídas pelos 4 tempos.' },
  { bd: [0, 7, 8, 10, 15], openBasic: [2, 3], openGhost2: [2, 3], openGhostAll: [11], desc: 'Bumbo no 1, 2a, 3, 3& e 4a.' },
  { bd: [0, 3, 4, 10, 11], openBasic: [5, 6], openGhost2: [10, 11], openGhostAll: [11], desc: 'Bumbo em 1, 1a, 2 e 3&, 3a.' },
  { bd: [0, 3, 6, 8, 11, 12], openBasic: [14, 15], openGhost2: [3], openGhostAll: [11], desc: 'Bumbo em 1, 1a, 2&, 3, 3a e 4.' },
  { bd: [0, 2, 7, 8, 15], openBasic: [10, 11], openGhost2: [3, 11], openGhostAll: [3, 11], desc: 'Bumbo em 1, 1&, 2a, 3 e 4a.' },
  { bd: [0, 7, 10, 11], openBasic: [14, 15], desc: 'Bumbo em 1, 2a, 3& e 3a.' },
  { bd: [0, 6, 7, 14], openBasic: [2, 3], desc: 'Bumbo em 1, 2&, 2a e 4&.' },
  { bd: [0, 10, 15], openBasic: [6, 7], desc: 'Bumbo espaçado em 1, 3& e 4a.' },
  { bd: [6, 8, 11, 14], openBasic: [2, 3], desc: 'Sem bumbo no tempo 1: entra em 2&, 3, 3a e 4&.' },
  { bd: [0, 6, 7, 14], openBasic: [2, 3], desc: 'Bumbo em 1, 2&, 2a e 4& com condução contínua.' },
  { bd: [0, 3, 8, 10, 15], openBasic: [6, 7], desc: 'Bumbo em 1, 1a, 3, 3& e 4a.' },
  { bd: [2, 8, 11, 14], openBasic: [6, 7], desc: 'Bumbo iniciando no contratempo 1&, seguido de 3, 3a e 4&.' },
  { bd: [2, 4, 7, 10, 11], openBasic: [14, 15], desc: 'Bumbo sincopado em 1&, 2, 2a, 3& e 3a.' },
  { bd: [0, 10, 11, 14], openBasic: [6, 7], desc: 'Bumbo em 1, 3&, 3a e 4&.' },
  { bd: [0, 3, 4, 7, 8, 11, 12, 15], openBasic: [3, 11], desc: 'Bumbo contínuo em 1, 1a, 2, 2a, 3, 3a, 4 e 4a.' },
];

function buildGrooveSectionExercises(
  prefix: string,
  style: GrooveStyle,
  count: number
): Exercise[] {
  return GROOVE_SPECS.slice(0, count).map((spec, idx) => {
    const num = idx + 1;
    const openHats =
      style === 'basic'
        ? spec.openBasic
        : style === 'ghost2'
          ? (spec.openGhost2 ?? spec.openBasic)
          : (spec.openGhostAll ?? spec.openBasic);

    return {
      id: `${prefix}-ex${num}`,
      title: `Exercício ${num}`,
      subtitle:
        style === 'basic'
          ? 'Chimbal + Caixa (2 e 4) + Bumbo'
          : style === 'ghost2'
            ? 'Com 2 Ghost Notes na Caixa (tempos 2 e 4)'
            : 'Com Ghost Notes nos 4 tempos',
      description: spec.desc,
      bpmDefault: style === 'basic' ? 76 : 70,
      bpmMin: 40,
      bpmMax: 160,
      subdivision: 4,
      beatsPerBar: 4,
      difficulty: num <= 10 ? 'Iniciante' : num <= 20 ? 'Intermediário' : 'Avançado',
      pattern: buildGrooveBar(style, spec.bd, openHats),
    };
  });
}

export const MODULES: RudimentModule[] = [
  {
    id: 'modulo-1-paradiddle-simples',
    title: 'Módulo 1: Paradiddle Simples',
    shortTitle: 'Módulo 1',
    accentColor: 'amber',
    sections: [
      {
        id: 'paradiddle-simples-parte-1',
        title: 'Parte 1 — Caixa, Tom Agudo e Surdo',
        shortTitle: 'Parte 1',
        subtitle: 'Seção 1: Caixa, Tom Agudo e Surdo (RLRR-LRLL)',
        description:
          'Orquestração do paradiddle simples entre três tambores: Caixa (SD), Tom Agudo (ST) e Surdo (LT).',
        explanation:
          'A Parte 1 utiliza paradiddles simples orquestrados entre três tambores (caixa, tom agudo e surdo). Comece cada exercício devagar e não aumente o andamento até dominar o padrão. Repita cada exercício de 15 a 20 vezes antes de avançar.',
        accentColor: 'amber',
        exercises: [
      {
        id: 's1-p1-ex1',
        title: 'Exercício 1',
        subtitle: 'Caixa nos tempos 1 e 2 • Tom Agudo nos tempos 3 e 4',
        description:
          'Tempos 1 e 2 inteiros na caixa. Nos tempos 3 e 4, toque as duas primeiras notas (D-E e E-D) no tom agudo e finalize o toque duplo na caixa.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'ST', 'ST', 'SD', 'SD',
          'ST', 'ST', 'SD', 'SD',
        ]),
        tips: [
          'Comece devagar e só aumente o BPM quando o padrão estiver firme.',
          'Repita de 15 a 20 vezes antes de avançar.',
        ],
      },
      {
        id: 's1-p1-ex2',
        title: 'Exercício 2',
        subtitle: 'Caixa nos tempos 1 e 2 • 3ª nota no Tom Agudo (tempos 3 e 4)',
        description:
          'Tempos 1 e 2 na caixa. Nos tempos 3 e 4, desloque apenas a terceira semicolcheia (primeira nota do toque duplo) para o tom agudo.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'ST', 'SD',
          'SD', 'SD', 'ST', 'SD',
        ]),
        tips: [
          'Atenção à primeira nota do toque duplo subindo para o tom agudo e voltando para a caixa.',
          'Mantenha o pulso firme e uniforme em todos os tempos (1, 2, 3 e 4).',
        ],
      },
      {
        id: 's1-p1-ex3',
        title: 'Exercício 3',
        subtitle: 'Tom Agudo nos tempos 1 e 2 • Caixa nos tempos 3 e 4',
        description:
          'Inversão do Exercício 1: comece os tempos 1 e 2 com as duas primeiras notas no tom agudo e o toque duplo na caixa; finalize os tempos 3 e 4 na caixa.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'ST', 'ST', 'SD', 'SD',
          'ST', 'ST', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
        tips: [
          'Controle a transição do tom agudo para a caixa sem acelerar o toque duplo.',
          'Repita de 15 a 20 vezes antes de passar para o próximo.',
        ],
      },
      {
        id: 's1-p1-ex4',
        title: 'Exercício 4',
        subtitle: '3ª nota no Tom Agudo (tempos 1 e 2) • Caixa nos tempos 3 e 4',
        description:
          'Inversão do Exercício 2: nos tempos 1 e 2, leve a terceira nota de cada grupo ao tom agudo e retorne à caixa; os tempos 3 e 4 permanecem na caixa.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'ST', 'SD',
          'SD', 'SD', 'ST', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
        tips: [
          'Evite tencionar o pulso quando dividir o toque duplo entre tom agudo e caixa.',
          'Mantenha a precisão rítmica marcando os tempos 1, 2, 3 e 4.',
        ],
      },
      {
        id: 's1-p1-ex5',
        title: 'Exercício 5',
        subtitle: 'Cabeça de cada tempo no Tom Agudo',
        description:
          'A primeira semicolcheia de todos os 4 tempos é tocada no tom agudo (alternando D e E), enquanto as demais notas ficam na caixa.',
        bpmDefault: 72,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'ST', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
        ]),
        tips: [
          'As cabeças de tempo no tom agudo marcam o início de cada grupo de 4 notas.',
          'Busque volume uniforme entre mão direita e mão esquerda no tom.',
        ],
      },
      {
        id: 's1-p1-ex6',
        title: 'Exercício 6',
        subtitle: 'Tom Agudo na 2ª nota (1-2) • Surdo na cabeça (3-4)',
        description:
          'Nos tempos 1 e 2, a segunda semicolcheia vai para o tom agudo. Nos tempos 3 e 4, a cabeça do tempo desce para o surdo.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'ST', 'SD', 'SD',
          'SD', 'ST', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
        ]),
        tips: [
          'Nos tempos 3 e 4, note que o tempo 3 começa no surdo com a mão direita e o tempo 4 com a mão esquerda.',
          'Mantenha o andamento lento até o deslocamento entre os três tambores soar natural.',
        ],
      },
      {
        id: 's1-p1-ex7',
        title: 'Exercício 7',
        subtitle: 'Mão Direita no Tom Agudo (tempos 1 e 3 e 2ª nota dos tempos 2 e 4)',
        description:
          'Orquestração contínua entre tom agudo e caixa: nos tempos 1 e 3 o tom agudo cai na 1ª nota (D); nos tempos 2 e 4, cai na 2ª nota (D).',
        bpmDefault: 72,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'ST', 'SD', 'SD', 'SD',
          'SD', 'ST', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'SD', 'ST', 'SD', 'SD',
        ]),
        tips: [
          'Observe que todos os toques no tom agudo neste exercício são feitos com a mão direita (D).',
          'Mantenha a mão esquerda estável na caixa.',
        ],
      },
      {
        id: 's1-p1-ex8',
        title: 'Exercício 8',
        subtitle: 'Surdo na 3ª nota dos tempos 2 e 4',
        description:
          'Tempos 1 e 3 inteiros na caixa. Nos tempos 2 e 4, a terceira semicolcheia (primeira do toque duplo de esquerda) desce para o surdo.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
        ]),
        tips: [
          'Atenção à mão esquerda indo ao surdo na 3ª nota e voltando rápido para a caixa na 4ª nota.',
          'Repita de 15 a 20 vezes mantendo a consistência entre todos os tempos.',
        ],
      },
      {
        id: 's1-p1-ex9',
        title: 'Exercício 9',
        subtitle: 'Combinação de Tom Agudo, Caixa e Surdo',
        description:
          'Tempo 1 com 2ª nota no tom agudo; tempo 2 com 1ª nota no tom agudo; tempo 3 na caixa; tempo 4 com a 3ª nota no surdo.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'ST', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
        ]),
        tips: [
          'Leia compasso por tempo antes de juntar tudo em loop.',
          'Não acelere antes de dominar a troca entre tom agudo e surdo.',
        ],
      },
      {
        id: 's1-p1-ex10',
        title: 'Exercício 10',
        subtitle: 'Toque duplo no Surdo + Tom Agudo + Surdo',
        description:
          'Tempo 1 na caixa; tempo 2 finaliza com o toque duplo (E-E) no surdo; tempo 3 começa no tom agudo; tempo 4 desce a 3ª nota para o surdo.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'LT',
          'ST', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
        ]),
        tips: [
          'No tempo 2, execute o toque duplo de mão esquerda completo no surdo.',
          'Use o rebote natural do surdo para não perder a precisão ao subir para o tom agudo no tempo 3.',
        ],
      },
      {
        id: 's1-p1-ex11',
        title: 'Exercício 11',
        subtitle: 'Caixa, Tom Agudo e Surdo em sequência',
        description:
          'Tempo 1 na caixa; tempo 2 abre no tom agudo; tempo 3 abre no surdo; tempo 4 desce a 3ª nota para o surdo.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex12',
        title: 'Exercício 12',
        subtitle: 'Tom Agudo na cabeça dos tempos 2 e 4',
        description:
          'Tempos 1 e 3 inteiros na caixa; nos tempos 2 e 4, a primeira nota (mão esquerda) sobe para o tom agudo.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex13',
        title: 'Exercício 13',
        subtitle: '2ª nota no Tom Agudo nos tempos 1 e 3',
        description:
          'Nos tempos 1 e 3, a segunda semicolcheia (mão esquerda) sobe para o tom agudo; os tempos 2 e 4 ficam na caixa.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'ST', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'ST', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex14',
        title: 'Exercício 14',
        subtitle: '2ª nota no Tom Agudo nos tempos 1, 3 e 4',
        description:
          'A segunda nota vai ao tom agudo nos tempos 1, 3 e 4, alternando o movimento entre mão esquerda e mão direita.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'ST', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'ST', 'SD', 'SD',
          'SD', 'ST', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex15',
        title: 'Exercício 15',
        subtitle: 'Tom Agudo no tempo 2 • Surdo nos tempos 3 e 4',
        description:
          'Tempo 1 na caixa; tempo 2 com 2ª nota no tom agudo; tempo 3 abre no surdo; tempo 4 com a 3ª nota no surdo.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'SD', 'ST', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex16',
        title: 'Exercício 16',
        subtitle: '4ª nota no Tom Agudo (tempo 3) + Surdo (tempos 2 e 4)',
        description:
          'Tempo 1 na caixa; tempo 2 abre no surdo; tempo 3 sobe a última nota (R) para o tom agudo; tempo 4 desce a 3ª nota para o surdo.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'ST',
          'SD', 'SD', 'LT', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex17',
        title: 'Exercício 17',
        subtitle: 'Surdo na cabeça dos tempos 1 e 3',
        description:
          'Toque a primeira nota dos tempos 1 e 3 (mão direita) no surdo e mantenha todo o restante na caixa.',
        bpmDefault: 72,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'LT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex18',
        title: 'Exercício 18',
        subtitle: 'Tom Agudo (tempos 2 e 3) + Surdo (tempo 4)',
        description:
          'Tempo 1 na caixa; tempo 2 abre no tom agudo; tempo 3 sobe a 3ª nota para o tom agudo; tempo 4 abre no surdo.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'SD', 'SD', 'ST', 'SD',
          'LT', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex19',
        title: 'Exercício 19',
        subtitle: 'Movimento Surdo → Tom Agudo nos tempos 1 e 3',
        description:
          'Nos tempos 1 e 3, comece no surdo (R) e suba imediatamente para o tom agudo (L); nos tempos 2 e 4, comece no surdo (L).',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'LT', 'ST', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'LT', 'ST', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex20',
        title: 'Exercício 20',
        subtitle: 'Alternância Tom Agudo, Caixa e Surdo',
        description:
          'Tempo 1 com 2ª nota no tom agudo; tempo 2 abre no tom agudo; tempo 3 abre no surdo; tempo 4 com 2ª nota no tom agudo.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'ST', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'SD', 'ST', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex21',
        title: 'Exercício 21',
        subtitle: 'Surdo (1 e 3) • Tom Agudo → Surdo (2 e 4)',
        description:
          'Nos tempos 1 e 3, cabeça no surdo; nos tempos 2 e 4, comece no tom agudo (L) e desça para o surdo (R) na 2ª nota.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'LT', 'SD', 'SD', 'SD',
          'ST', 'LT', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'ST', 'LT', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex22',
        title: 'Exercício 22',
        subtitle: 'Deslocamento nas extremidades do compasso',
        description:
          'Tempo 1 termina no tom agudo; tempo 2 na caixa; tempo 3 com as duas primeiras notas no tom agudo; tempo 4 termina no surdo.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'ST',
          'SD', 'SD', 'SD', 'SD',
          'ST', 'ST', 'SD', 'SD',
          'SD', 'SD', 'SD', 'LT',
        ]),
      },
      {
        id: 's1-p1-ex23',
        title: 'Exercício 23',
        subtitle: 'Tom Agudo → Caixa → Surdo nos tempos 2 e 4',
        description:
          'Tempos 1 e 3 na caixa; nos tempos 2 e 4, toque a 1ª nota no tom agudo, a 2ª na caixa, a 3ª no surdo e a 4ª na caixa.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'ST', 'SD', 'LT', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'ST', 'SD', 'LT', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex24',
        title: 'Exercício 24',
        subtitle: 'Surdo nas pontas e Tom Agudo no tempo 2',
        description:
          'Tempo 1 abre no surdo; tempo 2 finaliza no tom agudo; tempo 3 na caixa; tempo 4 abre no surdo.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'LT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'ST',
          'SD', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex25',
        title: 'Exercício 25',
        subtitle: 'Toque duplo no Tom Agudo (tempo 2)',
        description:
          'Tempo 1 abre no surdo; tempo 2 sobe o toque duplo completo (L-L) para o tom agudo; tempo 3 na caixa; tempo 4 com 3ª nota no surdo.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'LT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'ST', 'ST',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex26',
        title: 'Exercício 26',
        subtitle: 'Tom Agudo (1 e 2) • Surdo na 2ª nota (4)',
        description:
          'Tempos 1 e 2 abrem no tom agudo; tempo 3 na caixa; tempo 4 desce a 2ª semicolcheia (R) para o surdo.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'ST', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'LT', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex27',
        title: 'Exercício 27',
        subtitle: 'Tom Agudo no tempo 1 • Surdo no tempo 3',
        description:
          'Tempo 1 abre no tom agudo; tempo 2 na caixa; tempo 3 desce a 3ª nota para o surdo; tempo 4 na caixa.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'ST', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex28',
        title: 'Exercício 28',
        subtitle: 'Duplo no Surdo (1 e 3) • 3ª no Tom Agudo (2 e 4)',
        description:
          'Nos tempos 1 e 3, o toque duplo (R-R) desce para o surdo; nos tempos 2 e 4, a 3ª nota sobe para o tom agudo.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'LT', 'LT',
          'SD', 'SD', 'ST', 'SD',
          'SD', 'SD', 'LT', 'LT',
          'SD', 'SD', 'ST', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex29',
        title: 'Exercício 29',
        subtitle: 'Surdo → Tom Agudo repetido (tempos 1, 2 e 3)',
        description:
          'Nos tempos 1, 2 e 3, comece no surdo e suba na 2ª nota para o tom agudo; finalize o tempo 4 inteiro na caixa.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'LT', 'ST', 'SD', 'SD',
          'LT', 'ST', 'SD', 'SD',
          'LT', 'ST', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p1-ex30',
        title: 'Exercício 30',
        subtitle: 'Tom Agudo (1 e 2) • Surdo alternado (3 e 4)',
        description:
          'Tempos 1 e 2 abrem no tom agudo; tempo 3 alterna surdo na 1ª e 3ª notas; tempo 4 desce a 3ª nota para o surdo.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'ST', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'LT', 'SD', 'LT', 'SD',
          'SD', 'SD', 'LT', 'SD',
        ]),
      },
    ],
  },
  {
    id: 'paradiddle-simples-parte-2',
    title: 'Parte 2 — Dois Tons e Surdo',
    shortTitle: 'Parte 2',
    subtitle: 'Parte 2: Caixa, Dois Tons e Surdo',
    description:
      'Orquestração do paradiddle simples entre quatro tambores: Caixa (SD), Tom Agudo (ST), Tom Médio (MT) e Surdo (LT).',
    explanation:
      'A Parte 2 utiliza paradiddles simples orquestrados entre quatro tambores (caixa, dois tons — Tom Agudo e Tom Médio — e surdo). Mais uma vez, comece devagar, aumentando o andamento somente após dominar o padrão. Certifique-se de repetir cada padrão de 15 a 20 vezes antes de avançar para o próximo.',
    showMediumTomLegend: true,
    accentColor: 'amber',
    exercises: [
      {
        id: 's1-p2-ex1',
        title: 'Exercício 1',
        subtitle: 'Tom Agudo (1 e 3) • Tom Médio (2 e 4)',
        description:
          'Nos tempos 1 e 3, a primeira nota vai ao tom agudo (ST); nos tempos 2 e 4, vai ao tom médio (MT).',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'ST', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex2',
        title: 'Exercício 2',
        subtitle: '3ª nota no Tom Agudo (1 e 3) e Tom Médio (2 e 4)',
        description:
          'Nos tempos 1 e 3, a terceira semicolcheia sobe para o tom agudo; nos tempos 2 e 4, vai ao tom médio.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'ST', 'SD',
          'SD', 'SD', 'MT', 'SD',
          'SD', 'SD', 'ST', 'SD',
          'SD', 'SD', 'MT', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex3',
        title: 'Exercício 3',
        subtitle: 'Descida ST → MT → LT → MT',
        description:
          'Cabeças de tempo desenhando a curva pelos três tons: Tom Agudo no 1, Tom Médio no 2, Surdo no 3 e Tom Médio no 4.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'ST', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex4',
        title: 'Exercício 4',
        subtitle: '2ª nota no Tom Agudo (1 e 3) e Tom Médio (2 e 4)',
        description:
          'Desloque a segunda semicolcheia para o tom agudo nos tempos 1 e 3, e para o tom médio nos tempos 2 e 4.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'ST', 'SD', 'SD',
          'SD', 'MT', 'SD', 'SD',
          'SD', 'ST', 'SD', 'SD',
          'SD', 'MT', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex5',
        title: 'Exercício 5',
        subtitle: 'Surdo no tempo 1 • Tom Médio no tempo 2',
        description:
          'Tempo 1 abre no surdo (LT), tempo 2 abre no tom médio (MT) e os tempos 3 e 4 ficam inteiros na caixa.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'LT', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex6',
        title: 'Exercício 6',
        subtitle: 'Tom Médio no tempo 2 • Tom Agudo no tempo 4',
        description:
          'Tempos 1 e 3 na caixa; tempo 2 abre no tom médio (MT) e tempo 4 abre no tom agudo (ST).',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex7',
        title: 'Exercício 7',
        subtitle: '2ª nota no Tom Médio nos tempos 2 e 4',
        description:
          'Tempos 1 e 3 na caixa; nos tempos 2 e 4, a segunda semicolcheia (mão direita) sobe para o tom médio.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'SD', 'MT', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'MT', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex8',
        title: 'Exercício 8',
        subtitle: '2ª nota descendo ST → MT → LT → MT',
        description:
          'A segunda semicolcheia de cada tempo percorre os tons: Tom Agudo no 1, Tom Médio no 2, Surdo no 3 e Tom Médio no 4.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'ST', 'SD', 'SD',
          'SD', 'MT', 'SD', 'SD',
          'SD', 'LT', 'SD', 'SD',
          'SD', 'MT', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex9',
        title: 'Exercício 9',
        subtitle: 'Caixa (1 e 2) • 3ª nota no ST (3) e MT (4)',
        description:
          'Tempos 1 e 2 inteiros na caixa; no tempo 3 a terceira nota vai ao tom agudo e no tempo 4 vai ao tom médio.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'ST', 'SD',
          'SD', 'SD', 'MT', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex10',
        title: 'Exercício 10',
        subtitle: '3ª no MT (1) • Cabeça no ST (3) e MT (4)',
        description:
          'Tempo 1 leva a 3ª nota ao tom médio; tempo 2 na caixa; tempo 3 abre no tom agudo; tempo 4 abre no tom médio.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'MT', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex11',
        title: 'Exercício 11',
        subtitle: 'Tom Agudo (1), Tom Médio (2), Caixa (3) e Surdo (4)',
        description:
          'Cada tempo começa em um tambor diferente: Tom Agudo no 1, Tom Médio no 2, Caixa no 3 e Surdo no 4.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'ST', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex12',
        title: 'Exercício 12',
        subtitle: 'Alternância de Tom Médio e Tom Agudo',
        description:
          'Tempo 1 abre no tom médio; tempo 2 leva a 3ª nota ao tom médio; tempo 3 abre no tom agudo; tempo 4 leva a 3ª nota ao tom médio.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'MT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'MT', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'SD', 'SD', 'MT', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex13',
        title: 'Exercício 13',
        subtitle: 'Surdo no tempo 1 • 3ª nota no Tom Agudo (tempo 2)',
        description:
          'Tempo 1 abre no surdo; tempo 2 sobe a 3ª nota para o tom agudo; tempos 3 e 4 ficam na caixa.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'LT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'ST', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex14',
        title: 'Exercício 14',
        subtitle: '3ª nota alternando Tom Médio e Tom Agudo',
        description:
          'Em todos os tempos, a terceira semicolcheia sobe: Tom Médio nos tempos 1 e 3, Tom Agudo nos tempos 2 e 4.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'MT', 'SD',
          'SD', 'SD', 'ST', 'SD',
          'SD', 'SD', 'MT', 'SD',
          'SD', 'SD', 'ST', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex15',
        title: 'Exercício 15',
        subtitle: 'Caixa (1) • Tom Agudo (2) • Surdo (3) • Tom Médio (4)',
        description:
          'Tempo 1 inteiro na caixa; depois as cabeças de tempo passam pelo Tom Agudo (2), Surdo (3) e Tom Médio (4).',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex16',
        title: 'Exercício 16',
        subtitle: 'Tom Médio (2) e Surdo (3)',
        description:
          'Tempos 1 e 4 na caixa; tempo 2 abre no tom médio e tempo 3 abre no surdo.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex17',
        title: 'Exercício 17',
        subtitle: 'Tom Agudo (1) e Tom Médio (3)',
        description:
          'Tempos 2 e 4 na caixa; tempo 1 abre no tom agudo e tempo 3 abre no tom médio.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'ST', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex18',
        title: 'Exercício 18',
        subtitle: 'Surdo (1) • 3ª nota no MT (2), ST (3) e LT (4)',
        description:
          'Tempo 1 abre no surdo; nos tempos 2, 3 e 4, a 3ª semicolcheia percorre Tom Médio, Tom Agudo e Surdo.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'LT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'MT', 'SD',
          'SD', 'SD', 'ST', 'SD',
          'SD', 'SD', 'LT', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex19',
        title: 'Exercício 19',
        subtitle: 'Tom Agudo (1) • Surdo (2 e 4) • Tom Médio (3)',
        description:
          'Alternância entre os tons nos tempos ímpares (ST no 1, MT no 3) e o surdo nos tempos pares (2 e 4).',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'ST', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'LT', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex20',
        title: 'Exercício 20',
        subtitle: 'Surdo (1) • 3ª nota descendo ST → MT → LT',
        description:
          'Tempo 1 abre no surdo; nos tempos 2, 3 e 4, a 3ª nota desce do Tom Agudo para o Tom Médio e fecha no Surdo.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'LT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'ST', 'SD',
          'SD', 'SD', 'MT', 'SD',
          'SD', 'SD', 'LT', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex21',
        title: 'Exercício 21',
        subtitle: 'Tom Agudo (1) e Tom Médio (2)',
        description:
          'Tempo 1 abre no tom agudo, tempo 2 abre no tom médio e os tempos 3 e 4 permanecem na caixa.',
        bpmDefault: 70,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'ST', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex22',
        title: 'Exercício 22',
        subtitle: '3ª no Tom Médio (2) • Cabeça no Tom Agudo (3)',
        description:
          'Tempos 1 e 4 na caixa; tempo 2 sobe a 3ª nota ao tom médio e tempo 3 abre no tom agudo.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'MT', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex23',
        title: 'Exercício 23',
        subtitle: 'Tom Médio apenas no tempo 1',
        description:
          'Toque a primeira nota do compasso no tom médio (MT) e mantenha todo o restante na caixa.',
        bpmDefault: 72,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar([
          'MT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'SD', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex24',
        title: 'Exercício 24',
        subtitle: 'ST na 1ª e MT na 3ª (tempos 2 e 4)',
        description:
          'Tempos 1 e 3 na caixa; nos tempos 2 e 4, abra no tom agudo (1ª nota) e toque a 3ª nota no tom médio.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'ST', 'SD', 'MT', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'ST', 'SD', 'MT', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex25',
        title: 'Exercício 25',
        subtitle: 'MT (2) • 3ª no Surdo (3) • ST (4)',
        description:
          'Tempo 1 na caixa; tempo 2 abre no tom médio; tempo 3 desce a 3ª nota ao surdo; tempo 4 abre no tom agudo.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
          'ST', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex26',
        title: 'Exercício 26',
        subtitle: '3ª no Surdo (1 e 3) • Cabeça no Tom Médio (2 e 4)',
        description:
          'Nos tempos 1 e 3, a 3ª semicolcheia desce ao surdo; nos tempos 2 e 4, a cabeça do tempo vai ao tom médio.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'LT', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
          'MT', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex27',
        title: 'Exercício 27',
        subtitle: 'Surdo (1 e 4) • Tom Médio (3)',
        description:
          'Tempo 1 com 3ª nota no surdo; tempo 2 na caixa; tempo 3 abre no tom médio; tempo 4 com 3ª nota no surdo.',
        bpmDefault: 68,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'SD', 'SD', 'LT', 'SD',
          'SD', 'SD', 'SD', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex28',
        title: 'Exercício 28',
        subtitle: 'MT + LT (1) • ST (2) • LT (3) • MT (4)',
        description:
          'Tempo 1 alterna Tom Médio e Surdo (1ª e 3ª notas); tempo 2 abre no Tom Agudo; tempo 3 desce a 3ª ao Surdo; tempo 4 abre no Tom Médio.',
        bpmDefault: 64,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'MT', 'SD', 'LT', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
          'MT', 'SD', 'SD', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex29',
        title: 'Exercício 29',
        subtitle: 'MT (1) • LT (2 e 4) • ST (3)',
        description:
          'Tempos ímpares abrem nos tons (MT no 1, ST no 3) e tempos pares descem a 3ª nota para o surdo.',
        bpmDefault: 66,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar([
          'MT', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
          'ST', 'SD', 'SD', 'SD',
          'SD', 'SD', 'LT', 'SD',
        ]),
      },
      {
        id: 's1-p2-ex30',
        title: 'Exercício 30',
        subtitle: 'Orquestração completa nos quatro tambores',
        description:
          'Tempo 1: MT e LT; tempo 2: MT na cabeça; tempo 3: LT na 1ª e 3ª notas; tempo 4: ST na cabeça e LT na 3ª nota.',
        bpmDefault: 64,
        bpmMin: 40,
        bpmMax: 180,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar([
          'MT', 'SD', 'LT', 'SD',
          'MT', 'SD', 'SD', 'SD',
          'LT', 'SD', 'LT', 'SD',
          'ST', 'SD', 'LT', 'SD',
        ]),
      },
    ],
  },
  {
    id: 'paradiddle-simples-parte-3',
    title: 'Parte 3 — Cruzamento (Cross-Sticking)',
    shortTitle: 'Parte 3',
    subtitle: 'Parte 3: Paradiddles Simples com Cruzamento (⊗)',
    description:
      'Paradiddles simples com cruzamento de baquetas entre os tambores, indicados pelo símbolo X circulado (⊗).',
    explanation:
      'Os trinta exercícios a seguir utilizam paradiddles simples com cruzamento de baquetas (cross-sticking — mover-se de um tambor para outro cruzando uma mão sobre a outra). Todas as notas que exigem cruzamento são indicadas por um X circulado (⊗). Nos padrões 1 a 13, a mão esquerda cruza sobre a direita para tocar o surdo; nos exercícios 14 a 17, a mão esquerda cruza sobre a direita indo do tom agudo ao surdo; nos padrões 18 a 30, a mão direita cruza sobre a esquerda indo do surdo à caixa ou ao tom agudo. Pratique devagar e aumente o andamento conforme sua fluência evoluir.',
    showMediumTomLegend: true,
    accentColor: 'amber',
    exercises: [
      {
        id: 's1-p3-ex1',
        title: 'Exercício 1',
        subtitle: 'Cruzamento da mão esquerda no Surdo (tempos 2 e 4)',
        description:
          'Tempos 1 e 3 na caixa. Na cabeça dos tempos 2 e 4, cruze a mão esquerda sobre a direita para tocar o surdo (⊗).',
        bpmDefault: 62,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
          ],
          [4, 12]
        ),
      },
      {
        id: 's1-p3-ex2',
        title: 'Exercício 2',
        subtitle: 'Cruzamento na 3ª nota (1 e 3) • Tons na cabeça (2 e 4)',
        description:
          'Nos tempos 1 e 3, cruze na 3ª nota para o surdo (⊗); tempo 2 abre no tom médio e tempo 4 abre no tom agudo.',
        bpmDefault: 60,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'LT', 'SD',
            'MT', 'SD', 'SD', 'SD',
            'SD', 'SD', 'LT', 'SD',
            'ST', 'SD', 'SD', 'SD',
          ],
          [2, 10]
        ),
      },
      {
        id: 's1-p3-ex3',
        title: 'Exercício 3',
        subtitle: 'Surdo com cruzamento (2 e 4) e direto (tempo 3)',
        description:
          'Tempo 1 na caixa; tempos 2 e 4 cruzam a mão esquerda no surdo (⊗); tempo 3 toca o surdo direto com a mão direita.',
        bpmDefault: 62,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
          ],
          [4, 12]
        ),
      },
      {
        id: 's1-p3-ex4',
        title: 'Exercício 4',
        subtitle: 'Surdo (1) • Cruzamento (3) • Tom Agudo (4)',
        description:
          'Tempo 1 alterna surdo na 1ª e 3ª notas; tempo 2 na caixa; tempo 3 cruza na 3ª nota ao surdo (⊗); tempo 4 abre no tom agudo.',
        bpmDefault: 60,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'LT', 'SD', 'LT', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'LT', 'SD',
            'ST', 'SD', 'SD', 'SD',
          ],
          [10]
        ),
      },
      {
        id: 's1-p3-ex5',
        title: 'Exercício 5',
        subtitle: 'Cruzamento no tempo 1 • Tom Agudo (2) • Surdo (3)',
        description:
          'Tempo 1 cruza na 3ª nota ao surdo (⊗); tempo 2 abre no tom agudo; tempo 3 abre no surdo; tempo 4 na caixa.',
        bpmDefault: 62,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'LT', 'SD',
            'ST', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
          ],
          [2]
        ),
      },
      {
        id: 's1-p3-ex6',
        title: 'Exercício 6',
        subtitle: 'Tom Agudo (1) • Cruzamento no Surdo (tempos 3 e 4)',
        description:
          'Tempo 1 abre no tom agudo; tempo 2 na caixa; tempos 3 e 4 cruzam na 3ª nota para o surdo (⊗).',
        bpmDefault: 60,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'ST', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'LT', 'SD',
            'SD', 'SD', 'LT', 'SD',
          ],
          [10, 14]
        ),
      },
      {
        id: 's1-p3-ex7',
        title: 'Exercício 7',
        subtitle: 'Tempo 2 inteiro no Surdo • Cruzamento no tempo 4',
        description:
          'Tempo 1 e 3 na caixa; tempo 2 inteiro no surdo; tempo 4 cruza a mão esquerda na cabeça do tempo no surdo (⊗).',
        bpmDefault: 60,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'SD', 'SD',
            'LT', 'LT', 'LT', 'LT',
            'SD', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
          ],
          [12]
        ),
      },
      {
        id: 's1-p3-ex8',
        title: 'Exercício 8',
        subtitle: 'Cruzamento duplo seguido (tempos 1 e 2)',
        description:
          'Cruze na 3ª nota do tempo 1 (⊗) e na 1ª nota do tempo 2 (⊗) no surdo; tempo 3 abre no tom agudo e tempo 4 na caixa.',
        bpmDefault: 60,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'LT', 'SD',
            'LT', 'SD', 'SD', 'SD',
            'ST', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
          ],
          [2, 4]
        ),
      },
      {
        id: 's1-p3-ex9',
        title: 'Exercício 9',
        subtitle: 'Cruzamento apenas no tempo 4',
        description:
          'Tempos 1, 2 e 3 inteiros na caixa; na cabeça do tempo 4, cruze a mão esquerda sobre a direita para tocar o surdo (⊗).',
        bpmDefault: 64,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
          ],
          [12]
        ),
      },
      {
        id: 's1-p3-ex10',
        title: 'Exercício 10',
        subtitle: 'Tom Agudo (2) • Cruzamento no Surdo (3 e 4)',
        description:
          'Tempo 1 na caixa; tempo 2 abre no tom agudo; tempos 3 e 4 cruzam na 3ª semicolcheia para o surdo (⊗).',
        bpmDefault: 62,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'SD', 'SD',
            'ST', 'SD', 'SD', 'SD',
            'SD', 'SD', 'LT', 'SD',
            'SD', 'SD', 'LT', 'SD',
          ],
          [10, 14]
        ),
      },
      {
        id: 's1-p3-ex11',
        title: 'Exercício 11',
        subtitle: 'Tom Agudo (1) • Cruzamento na 3ª nota (3)',
        description:
          'Tempo 1 abre no tom agudo; tempos 2 e 4 na caixa; tempo 3 cruza a 3ª nota para o surdo (⊗).',
        bpmDefault: 64,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar(
          [
            'ST', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'LT', 'SD',
            'SD', 'SD', 'SD', 'SD',
          ],
          [10]
        ),
      },
      {
        id: 's1-p3-ex12',
        title: 'Exercício 12',
        subtitle: 'Cruzamento (1) • Tom Médio (3)',
        description:
          'Tempo 1 cruza a 3ª nota ao surdo (⊗); tempos 2 e 4 na caixa; tempo 3 abre no tom médio.',
        bpmDefault: 64,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Iniciante',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'LT', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'MT', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
          ],
          [2]
        ),
      },
      {
        id: 's1-p3-ex13',
        title: 'Exercício 13',
        subtitle: 'Tom Agudo (1) • Toque duplo cruzado no Surdo (2)',
        description:
          'Tempo 1 abre no tom agudo; tempo 2 executa o toque duplo (E-E) cruzado no surdo (⊗⊗); tempos 3 e 4 na caixa.',
        bpmDefault: 60,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'ST', 'SD', 'SD', 'SD',
            'SD', 'SD', 'LT', 'LT',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
          ],
          [6, 7]
        ),
      },
      {
        id: 's1-p3-ex14',
        title: 'Exercício 14',
        subtitle: 'Duplo no Surdo direto (2) e cruzado (4)',
        description:
          'Tempo 2 finaliza com toque duplo direto no surdo; tempo 4 finaliza com toque duplo cruzado no surdo (⊗⊗).',
        bpmDefault: 60,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'LT', 'LT',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'LT', 'LT',
          ],
          [14, 15]
        ),
      },
      {
        id: 's1-p3-ex15',
        title: 'Exercício 15',
        subtitle: 'Surdo no tempo 2 • Cruzamento no tempo 3',
        description:
          'Tempos 1 e 4 na caixa; tempo 2 abre no surdo; tempo 3 cruza a 3ª nota no surdo (⊗).',
        bpmDefault: 62,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
            'SD', 'SD', 'LT', 'SD',
            'SD', 'SD', 'SD', 'SD',
          ],
          [10]
        ),
      },
      {
        id: 's1-p3-ex16',
        title: 'Exercício 16',
        subtitle: 'Cruzamento (1) • Surdo direto (3)',
        description:
          'Tempo 1 cruza a 3ª nota no surdo (⊗); tempo 3 toca a 1ª e 3ª notas diretas no surdo; tempos 2 e 4 na caixa.',
        bpmDefault: 62,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'LT', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'LT', 'SD', 'LT', 'SD',
            'SD', 'SD', 'SD', 'SD',
          ],
          [2]
        ),
      },
      {
        id: 's1-p3-ex17',
        title: 'Exercício 17',
        subtitle: 'Cruzamento da esquerda nos tempos 2 e 4',
        description:
          'Tempos 1 e 3 na caixa; tempos 2 e 4 cruzam a mão esquerda para o surdo (⊗) na cabeça do tempo.',
        bpmDefault: 62,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
          ],
          [4, 12]
        ),
      },
      {
        id: 's1-p3-ex18',
        title: 'Exercício 18',
        subtitle: 'Tom Agudo (1 e 3) • Cruzamento no Surdo (2 e 4)',
        description:
          'Nos tempos 1 e 3, 2ª nota no tom agudo; nos tempos 2 e 4, cruzamento na cabeça do tempo no surdo (⊗).',
        bpmDefault: 58,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'ST', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
            'SD', 'ST', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
          ],
          [4, 12]
        ),
      },
      {
        id: 's1-p3-ex19',
        title: 'Exercício 19',
        subtitle: 'Surdo (1) • Cruzamento da mão direita no Tom Agudo (3)',
        description:
          'Tempo 1 abre no surdo; no tempo 3, a mão direita cruza sobre a esquerda para tocar a 1ª, 3ª e 4ª notas no tom agudo (⊗).',
        bpmDefault: 58,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'LT', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'ST', 'SD', 'ST', 'ST',
            'SD', 'SD', 'SD', 'SD',
          ],
          [8, 10, 11]
        ),
      },
      {
        id: 's1-p3-ex20',
        title: 'Exercício 20',
        subtitle: '2ª nota no Tom Agudo (3) e cruzada (4)',
        description:
          'Tempos 1 e 2 na caixa; tempo 3 sobe a 2ª nota ao tom agudo; tempo 4 cruza a mão direita na 2ª nota no tom agudo (⊗).',
        bpmDefault: 62,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'ST', 'SD', 'SD',
            'SD', 'ST', 'SD', 'SD',
          ],
          [13]
        ),
      },
      {
        id: 's1-p3-ex21',
        title: 'Exercício 21',
        subtitle: 'Toque duplo cruzado no Tom Agudo (tempo 1)',
        description:
          'No tempo 1, cruze a mão direita sobre a esquerda para o toque duplo (D-D) no tom agudo (⊗⊗); tempos 2, 3 e 4 na caixa.',
        bpmDefault: 62,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'ST', 'ST',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
          ],
          [2, 3]
        ),
      },
      {
        id: 's1-p3-ex22',
        title: 'Exercício 22',
        subtitle: 'Duplo cruzado no Tom Agudo (1) + ST direto (3)',
        description:
          'Tempo 1 com toque duplo cruzado no tom agudo (⊗⊗); tempo 3 toca a 3ª nota direta no tom agudo.',
        bpmDefault: 60,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'ST', 'ST',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'ST', 'SD',
            'SD', 'SD', 'SD', 'SD',
          ],
          [2, 3]
        ),
      },
      {
        id: 's1-p3-ex23',
        title: 'Exercício 23',
        subtitle: 'Duplo cruzado no Tom Agudo (tempos 1 e 3)',
        description:
          'Nos tempos 1 e 3, execute o toque duplo (D-D) cruzado no tom agudo (⊗⊗); tempos 2 e 4 na caixa.',
        bpmDefault: 60,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'ST', 'ST',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'SD', 'ST', 'ST',
            'SD', 'SD', 'SD', 'SD',
          ],
          [2, 3, 10, 11]
        ),
      },
      {
        id: 's1-p3-ex24',
        title: 'Exercício 24',
        subtitle: 'Tom Agudo (1 e 2) • Cruzamento no tempo 3',
        description:
          'Tempos 1 e 2 abrem diretos no tom agudo; tempo 3 cruza na 1ª, 3ª e 4ª notas no tom agudo (⊗); tempo 4 na caixa.',
        bpmDefault: 58,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'ST', 'SD', 'SD', 'SD',
            'ST', 'SD', 'SD', 'SD',
            'ST', 'SD', 'ST', 'ST',
            'SD', 'SD', 'SD', 'SD',
          ],
          [8, 10, 11]
        ),
      },
      {
        id: 's1-p3-ex25',
        title: 'Exercício 25',
        subtitle: 'Cruzamento na cabeça dos tempos 2 e 3 no Tom Agudo',
        description:
          'Tempos 1 e 4 na caixa; na cabeça dos tempos 2 e 3, cruze para o tom agudo (⊗).',
        bpmDefault: 62,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'SD', 'SD',
            'ST', 'SD', 'SD', 'SD',
            'ST', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
          ],
          [4, 8]
        ),
      },
      {
        id: 's1-p3-ex26',
        title: 'Exercício 26',
        subtitle: 'Duplo cruzado no Tom Agudo + Surdo (1-2 e 3-4)',
        description:
          'Tempos 1 e 3 com toque duplo cruzado no tom agudo (⊗⊗); tempos 2 e 4 abrem no surdo.',
        bpmDefault: 58,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'ST', 'ST',
            'LT', 'SD', 'SD', 'SD',
            'SD', 'SD', 'ST', 'ST',
            'LT', 'SD', 'SD', 'SD',
          ],
          [2, 3, 10, 11]
        ),
      },
      {
        id: 's1-p3-ex27',
        title: 'Exercício 27',
        subtitle: 'Tom Agudo cruzado (tempo 2 e 2ª nota do tempo 4)',
        description:
          'Tempos 1 e 3 com a 2ª nota no tom agudo; tempo 2 cruza na cabeça (⊗) e tempo 4 cruza na 2ª nota (⊗) no tom agudo.',
        bpmDefault: 58,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'SD', 'SD',
            'ST', 'SD', 'SD', 'SD',
            'SD', 'ST', 'SD', 'SD',
            'SD', 'ST', 'SD', 'SD',
          ],
          [4, 13]
        ),
      },
      {
        id: 's1-p3-ex28',
        title: 'Exercício 28',
        subtitle: 'Cruzamento na cabeça do tempo 1 e 2ª nota do tempo 4',
        description:
          'Tempo 1 abre cruzado no tom agudo (⊗); tempo 3 com 2ª nota no tom agudo; tempo 4 cruza na 2ª nota (⊗).',
        bpmDefault: 58,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'ST', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'SD', 'ST', 'SD', 'SD',
            'SD', 'ST', 'SD', 'SD',
          ],
          [0, 13]
        ),
      },
      {
        id: 's1-p3-ex29',
        title: 'Exercício 29',
        subtitle: 'Duplo cruzado no Tom Agudo (1) + Surdo cruzado (4)',
        description:
          'Tempo 1 com toque duplo cruzado no tom agudo (⊗⊗); tempo 2 abre no surdo; tempo 4 abre cruzado no surdo (⊗).',
        bpmDefault: 58,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Avançado',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'ST', 'ST',
            'LT', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
          ],
          [2, 3, 12]
        ),
      },
      {
        id: 's1-p3-ex30',
        title: 'Exercício 30',
        subtitle: 'Tom Agudo (1) + Surdo cruzado (3)',
        description:
          'Tempo 1 leva a 3ª nota ao tom agudo; tempo 2 na caixa; tempo 3 abre cruzado no surdo (⊗); tempo 4 na caixa.',
        bpmDefault: 62,
        bpmMin: 40,
        bpmMax: 170,
        subdivision: 4,
        beatsPerBar: 4,
        difficulty: 'Intermediário',
        pattern: buildSingleParadiddleBar(
          [
            'SD', 'SD', 'ST', 'SD',
            'SD', 'SD', 'SD', 'SD',
            'LT', 'SD', 'SD', 'SD',
            'SD', 'SD', 'SD', 'SD',
          ],
          [8]
        ),
      },
    ],
  },
  {
    id: 'paradiddle-simples-parte-4a',
    title: 'Parte 4A — Levadas Rock/Funk',
    shortTitle: 'Parte 4A',
    subtitle: 'Parte 4: Padrões de Rock/Funk com Paradiddles Simples',
    description:
      'Uso do paradiddle simples como levada de rock/funk no chimbal (HH), caixa (SD) acentuada em 2 e 4, e bumbo (BD).',
    explanation:
      'Estes exercícios aplicam o paradiddle simples como levada de rock ou funk. A mão direita toca no chimbal fechado, enquanto a mão esquerda alterna entre o chimbal e a caixa acentuada nos tempos 2 e 4. Os círculos (o) acima do chimbal indicam abertura opcional do chimbal — domine primeiro o padrão básico antes de adicionar a abertura.',
    legendMode: 'groove',
    accentColor: 'amber',
    exercises: buildGrooveSectionExercises('s1-p4a', 'basic', 30),
  },
  {
    id: 'paradiddle-simples-parte-4b',
    title: 'Parte 4B — Levadas com Ghost Notes',
    shortTitle: 'Parte 4B',
    subtitle: 'Parte 4 (Cont.): Duas Notas Fantasmas na Caixa',
    description:
      'Adição de duas notas fantasmas (entre parênteses) na caixa nos grupos dos tempos 2 e 4, equilibradas com os acentos.',
    explanation:
      'Nestes vinte exercícios, adicionamos duas notas fantasmas — indicadas entre parênteses (•) — nos grupos 2 e 4, mantendo a mão esquerda na caixa. Todas as notas fantasmas devem ser tocadas bem suaves, contrastando com os acentos fortes nos tempos 2 e 4 e um bumbo firme.',
    legendMode: 'groove',
    accentColor: 'amber',
    exercises: buildGrooveSectionExercises('s1-p4b', 'ghost2', 20),
  },
  {
    id: 'paradiddle-simples-parte-4c',
    title: 'Parte 4C — Ghost Notes Avançadas',
    shortTitle: 'Parte 4C',
    subtitle: 'Parte 4 (Cont.): Notas Fantasmas em Todos os Tempos',
    description:
      'A mão esquerda permanece na caixa durante todo o compasso, adicionando notas fantasmas também no "e" dos tempos 1 e 3.',
    explanation:
      'Agora adicionamos mais notas fantasmas na 2ª semicolcheia ("e") do 1º e 3º tempos. A manulação do paradiddle simples permite que a mão esquerda permaneça o tempo todo na caixa. Mantenha as notas fantasmas bem baixas em comparação aos acentos de 2 e 4.',
    legendMode: 'groove',
    accentColor: 'amber',
    exercises: buildGrooveSectionExercises('s1-p4c', 'ghostAll', 20),
  },
    ],
  },
];
