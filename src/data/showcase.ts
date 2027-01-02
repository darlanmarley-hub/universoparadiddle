export interface ShowcaseItem {
  id: string;
  kind: 'app' | 'course';
  titlePt: string;
  titleEn: string;
  descriptionPt: string;
  descriptionEn: string;
  url: string;
}

// Aplicativos e cursos divulgados na janela "Mais Apps & Cursos"
export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'app-batera-no-tempo',
    kind: 'app',
    titlePt: 'Batera no Tempo',
    titleEn: 'Batera no Tempo',
    descriptionPt:
      'Aplicativo focado em precisão rítmica, metrônomo avançado, groove e firmeza no tempo para bateristas.',
    descriptionEn:
      'App focused on rhythmic precision, advanced metronome training, groove, and rock-solid timing for drummers.',
    url: 'https://bateranotempo.darlanmarley.com/',
  },
  {
    id: 'site-darlan-marley',
    kind: 'course',
    titlePt: 'Darlan Marley — Cursos e Aulas',
    titleEn: 'Darlan Marley — Drum Courses & Lessons',
    descriptionPt:
      'Conheça todos os cursos, mentorias, métodos e materiais oficiais de bateria com Darlan Marley.',
    descriptionEn:
      'Explore all official drum courses, mentoring programs, methods, and study materials by Darlan Marley.',
    url: 'https://darlanmarley.com/',
  },
];
