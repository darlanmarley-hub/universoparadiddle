export type Hand = 'R' | 'L';

export type Handedness = 'destro' | 'canhoto';

export type DrumPiece = 'HH' | 'RIDE' | 'ST' | 'MT' | 'SD' | 'LT';

export interface BeatStep {
  hand: Hand;
  drum?: DrumPiece;
  rest?: boolean;
  withHiHat?: boolean;
  hhFoot?: boolean;
  openHat?: boolean;
  bassDrum?: boolean;
  cross?: boolean;
  accent?: boolean;
  ghost?: boolean;
  ornament?: 'flam' | 'drag';
  durationBeats?: number;
}

export interface Exercise {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  bpmDefault: number;
  bpmMin?: number;
  bpmMax?: number;
  subdivision: number; // e.g., 4 = semicolcheias (16th notes), 6 = sextinas
  beatsPerBar: number;
  pattern: BeatStep[];
  tips?: string[];
  difficulty: 'Iniciante' | 'Intermediário' | 'Avançado';
}

export interface RudimentSection {
  id: string;
  title: string;
  shortTitle: string;
  subtitle?: string;
  description: string;
  explanation?: string;
  showMediumTomLegend?: boolean;
  legendMode?: 'toms3' | 'toms4' | 'groove';
  isFillExercise?: boolean;
  fillIntroMode?: 'rock' | 'jazz' | 'shuffle';
  timeSignature?: string;
  bracketGroupSize?: number;
  accentColor: 'amber' | 'cyan' | 'violet' | 'emerald' | 'rose' | 'indigo' | 'orange' | 'teal' | 'pink' | 'sky' | 'lime' | 'fuchsia' | 'yellow' | 'red' | 'blue';
  exercises: Exercise[];
}

export interface RudimentModule {
  id: string;
  title: string;
  shortTitle: string;
  accentColor: 'amber' | 'cyan' | 'violet' | 'emerald' | 'rose' | 'indigo' | 'orange' | 'teal' | 'pink' | 'sky' | 'lime' | 'fuchsia' | 'yellow' | 'red' | 'blue';
  sections: RudimentSection[];
}
