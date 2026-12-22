export type Hand = 'R' | 'L';

export type Handedness = 'destro' | 'canhoto';

export type DrumPiece = 'HH' | 'ST' | 'MT' | 'SD' | 'LT';

export interface BeatStep {
  hand: Hand;
  drum?: DrumPiece;
  openHat?: boolean;
  bassDrum?: boolean;
  cross?: boolean;
  accent?: boolean;
  ghost?: boolean;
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
  accentColor: 'amber' | 'cyan' | 'violet' | 'emerald';
  exercises: Exercise[];
}

export interface RudimentModule {
  id: string;
  title: string;
  shortTitle: string;
  accentColor: 'amber' | 'cyan' | 'violet' | 'emerald';
  sections: RudimentSection[];
}
