export interface ShowcaseItem {
  id: string;
  kind: 'app' | 'course';
  titlePt: string;
  titleEn: string;
  descriptionPt: string;
  descriptionEn: string;
  url: string;
}

// Adicione ou edite aqui seus aplicativos e cursos com os links de venda/acesso:
export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'app-sonare',
    kind: 'app',
    titlePt: 'Sonare — Treino Musical Interativo',
    titleEn: 'Sonare — Interactive Music Training',
    descriptionPt:
      'Aplicativo interativo para desenvolver leitura, ritmo e técnica no seu instrumento.',
    descriptionEn:
      'Interactive app to build sight-reading, rhythm, and technique on your instrument.',
    url: '',
  },
  {
    id: 'curso-bateria',
    kind: 'course',
    titlePt: 'Treinamento Completo de Bateria',
    titleEn: 'Complete Drum Training Course',
    descriptionPt:
      'Aulas passo a passo para dominar grooves, viradas, coordenação e musicalidade.',
    descriptionEn:
      'Step-by-step lessons to master grooves, fills, coordination, and musicality.',
    url: '',
  },
];
