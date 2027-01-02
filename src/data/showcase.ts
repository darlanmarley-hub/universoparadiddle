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
      'Stick Control, Pozzoli Rítmico e muito mais para evoluir sua técnica e precisão na bateria.',
    descriptionEn:
      'Stick Control, Pozzoli Rhythmic, and much more to level up your drum technique and precision.',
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
