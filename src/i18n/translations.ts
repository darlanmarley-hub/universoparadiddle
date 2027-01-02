export type AppLanguage = 'pt' | 'en';

export const UI_TEXT = {
  pt: {
    profileLabel: 'Perfil',
    openProfile: 'Abrir Meu Perfil',
    tagline: 'Da técnica à criatividade.',
    installPrompt: 'Adicione o app na tela inicial do seu celular:',
    closeInstall: 'Fechar aviso',
    androidApp: 'App no Android',
    iosApp: 'App no iOS',
    progress: 'Progresso',
    sticking: 'Manulação',
    rightHanded: 'Destro',
    leftHanded: 'Canhoto',
    modules: 'Módulos',
    done: 'Praticado',
    markDone: 'Marcar',
    quickTips: 'Dicas rápidas',
    play: 'Tocar',
    pause: 'Pausar',
    loadingSession: 'Carregando sessão...',
    reconnectTitle: 'Universo Paradiddle',
    reconnectHeading: 'Sessão pausada neste aparelho',
    reconnectDesc:
      'Você entrou na sua conta em outro dispositivo. Clique abaixo para voltar aqui com 1 clique e continuar de onde parou.',
    reconnectBtn: 'CONECTAR NOVAMENTE',
    reconnectingBtn: 'RECONECTANDO...',
    signOut: 'Sair da conta',
    myProfile: 'Meu Perfil',
    addPhoto: 'Colocar foto',
    changePhoto: 'Trocar foto',
    removePhoto: 'Remover foto',
    editName: 'Editar nome',
    saveName: 'Salvar nome',
    profileNameLabel: 'Nome do perfil',
    save: 'Salvar',
    cancel: 'Cancelar',
    checkingUpdates: 'Verificando atualizações...',
    updatedReloading: 'Atualizado! Recarregando...',
    installModalTitle: 'App na Tela Inicial',
    gotIt: 'Entendi',
    bpmDecrease: 'Diminuir 1 BPM (segure para ajuste contínuo)',
    bpmIncrease: 'Aumentar 1 BPM (segure para ajuste contínuo)',
    bpmWheelHint: 'Use a roda do mouse para ajustar de 1 em 1 BPM',
    kitLabel: 'Kit:',
    cloudSaving: 'Salvando na nuvem...',
    cloudSaved: 'Salvo na nuvem',
    cloudError: 'Sem conexão — salvo no aparelho',
    offlineModeTitle: 'Modo Offline',
    offlineReady: 'Ativado (funciona sem internet)',
    offlineTapToEnable: 'Baixar app para usar sem internet',
    offlineCaching: 'Preparando arquivos...',
    updateAvailableTitle: 'Nova atualização disponível!',
    updateAvailableDesc: 'Uma nova versão do Universo Paradiddle foi publicada.',
    updateNowBtn: 'Atualizar agora',
    profileHintAddPhoto: 'Toque para abrir perfil e foto',
    profileHintOpen: 'Ver perfil, plano e opções',
    activePlan: 'Plano Assinado',
    activeBadge: 'Ativo',
    lifetimeAccess: 'Acesso Vitalício',
    annualSubscription: 'Assinatura Anual',
    proPlan: 'Universo Pro',
    validUntilPrefix: 'Acesso completo válido até ',
    fullAccessDesc:
      'Acesso completo a todos os módulos, partituras interativas e kits acústicos reais.',
    languageLabel: 'Idioma',
    supabaseAccount: 'Conta Supabase',
    appVersion: 'Versão do aplicativo',
    updateApp: 'Atualizar app',
    highTom: 'Tom agudo',
    midTom: 'Tom médio',
    floorTom: 'Surdo',
  },
  en: {
    profileLabel: 'Profile',
    openProfile: 'Open My Profile',
    tagline: 'From technique to creativity.',
    installPrompt: 'Add the app to your phone home screen:',
    closeInstall: 'Close notice',
    androidApp: 'Android App',
    iosApp: 'iOS App',
    progress: 'Progress',
    sticking: 'Sticking',
    rightHanded: 'Right',
    leftHanded: 'Left',
    modules: 'Modules',
    done: 'Completed',
    markDone: 'Mark',
    quickTips: 'Quick tips',
    play: 'Play',
    pause: 'Pause',
    loadingSession: 'Loading session...',
    reconnectTitle: 'Universo Paradiddle',
    reconnectHeading: 'Session paused on this device',
    reconnectDesc:
      'You signed in on another device. Click below to resume here in 1 click and continue where you left off.',
    reconnectBtn: 'RECONNECT NOW',
    reconnectingBtn: 'RECONNECTING...',
    signOut: 'Sign out',
    myProfile: 'My Profile',
    addPhoto: 'Add photo',
    changePhoto: 'Change photo',
    removePhoto: 'Remove photo',
    editName: 'Edit name',
    saveName: 'Save name',
    profileNameLabel: 'Profile name',
    save: 'Save',
    cancel: 'Cancel',
    checkingUpdates: 'Checking for updates...',
    updatedReloading: 'Updated! Reloading...',
    installModalTitle: 'App on Home Screen',
    gotIt: 'Got it',
    bpmDecrease: 'Decrease 1 BPM (hold for continuous adjustment)',
    bpmIncrease: 'Increase 1 BPM (hold for continuous adjustment)',
    bpmWheelHint: 'Use mouse wheel to adjust by 1 BPM',
    kitLabel: 'Kit:',
    cloudSaving: 'Saving to cloud...',
    cloudSaved: 'Saved to cloud',
    cloudError: 'Offline — saved on device',
    offlineModeTitle: 'Offline Mode',
    offlineReady: 'Enabled (works without internet)',
    offlineTapToEnable: 'Download app to use offline',
    offlineCaching: 'Preparing files...',
    updateAvailableTitle: 'New update available!',
    updateAvailableDesc: 'A new version of Universo Paradiddle has been published.',
    updateNowBtn: 'Update now',
    profileHintAddPhoto: 'Tap to open profile & photo',
    profileHintOpen: 'View profile, plan & options',
    activePlan: 'Active Plan',
    activeBadge: 'Active',
    lifetimeAccess: 'Lifetime Access',
    annualSubscription: 'Annual Subscription',
    proPlan: 'Universo Pro',
    validUntilPrefix: 'Full access valid until ',
    fullAccessDesc:
      'Full access to all modules, interactive sheet music, and real acoustic drum kits.',
    languageLabel: 'Language',
    supabaseAccount: 'Account',
    appVersion: 'App version',
    updateApp: 'Update app',
    highTom: 'High Tom',
    midTom: 'Mid Tom',
    floorTom: 'Floor Tom',
  },
} as const;

const EXACT_TRANSLATIONS: Record<string, string> = {
  'Comece devagar e só aumente o BPM quando o padrão estiver firme.':
    'Start slow and only increase the BPM once the pattern feels solid.',
  'Repita de 15 a 20 vezes antes de avançar.':
    'Repeat 15 to 20 times before moving forward.',
  'Atenção à primeira nota do toque duplo subindo para o tom agudo e voltando para a caixa.':
    'Pay attention to the first note of the double stroke moving up to the high tom and returning to the snare.',
  'Mantenha o pulso firme e uniforme em todos os tempos (1, 2, 3 e 4).':
    'Keep a steady, even pulse across all beats (1, 2, 3, and 4).',
  'Controle a transição do tom agudo para a caixa sem acelerar o toque duplo.':
    'Control the transition from the high tom to the snare without rushing the double stroke.',
  'Repita de 15 a 20 vezes antes de passar para o próximo.':
    'Repeat 15 to 20 times before moving on to the next one.',
  'Evite tencionar o pulso quando dividir o toque duplo entre tom agudo e caixa.':
    'Avoid tensing your wrist when splitting the double stroke between the high tom and snare.',
  'Mantenha a precisão rítmica marcando os tempos 1, 2, 3 e 4.':
    'Maintain rhythmic precision by marking beats 1, 2, 3, and 4.',
  'As cabeças de tempo no tom agudo marcam o início de cada grupo de 4 notas.':
    'The downbeats on the high tom mark the start of each 4-note group.',
  'Busque volume uniforme entre mão direita e mão esquerda no tom.':
    'Aim for even volume between your right and left hands on the tom.',
  'Nos tempos 3 e 4, note que o tempo 3 começa no surdo com a mão direita e o tempo 4 com a mão esquerda.':
    'On beats 3 and 4, notice that beat 3 starts on the floor tom with the right hand and beat 4 with the left hand.',
  'Mantenha o andamento lento até o deslocamento entre os três tambores soar natural.':
    'Keep the tempo slow until moving across the three toms sounds natural.',
  'Observe que todos os toques no tom agudo neste exercício são feitos com a mão direita (D).':
    'Notice that every hit on the high tom in this exercise is played with the right hand (R).',
  'Mantenha a mão esquerda estável na caixa.':
    'Keep your left hand steady on the snare.',
  'Atenção à mão esquerda indo ao surdo na 3ª nota e voltando rápido para a caixa na 4ª nota.':
    'Watch your left hand moving to the floor tom on the 3rd note and returning quickly to the snare on the 4th note.',
  'Repita de 15 a 20 vezes mantendo a consistência entre todos os tempos.':
    'Repeat 15 to 20 times while keeping consistency across all beats.',
  'Leia compasso por tempo antes de juntar tudo em loop.':
    'Read beat by beat before putting everything together in a loop.',
  'Não acelere antes de dominar a troca entre tom agudo e surdo.':
    'Do not speed up before mastering the switch between the high tom and floor tom.',
  'No tempo 2, execute o toque duplo de mão esquerda completo no surdo.':
    'On beat 2, play the full left-hand double stroke on the floor tom.',
  'Use o rebote natural do surdo para não perder a precisão ao subir para o tom agudo no tempo 3.':
    'Use the natural rebound of the floor tom so you do not lose precision when moving up to the high tom on beat 3.',
  'A Parte 1 utiliza paradiddles simples orquestrados entre três tambores (caixa, tom agudo e surdo). Comece cada exercício devagar e não aumente o andamento até dominar o padrão. Repita cada exercício de 15 a 20 vezes antes de avançar.':
    'Part 1 uses single paradiddles orchestrated across three drums (snare, high tom, and floor tom). Start each exercise slowly and do not increase the tempo until you master the pattern. Repeat each exercise 15 to 20 times before moving on.',
  'A Parte 2 utiliza paradiddles simples orquestrados entre quatro tambores (caixa, dois tons — Tom Agudo e Tom Médio — e surdo). Mais uma vez, comece devagar, aumentando o andamento somente após dominar o padrão. Certifique-se de repetir cada padrão de 15 a 20 vezes antes de avançar para o próximo.':
    'Part 2 uses single paradiddles orchestrated across four drums (snare, two rack toms — High Tom and Mid Tom — and floor tom). Again, start slowly and only increase the tempo after mastering the pattern. Be sure to repeat each pattern 15 to 20 times before moving on.',
  'Os trinta exercícios a seguir utilizam paradiddles simples com cruzamento de baquetas (cross-sticking — mover-se de um tambor para outro cruzando uma mão sobre a outra). Todas as notas que exigem cruzamento são indicadas por um X circulado (⊗). Nos padrões 1 a 13, a mão esquerda cruza sobre a direita para tocar o surdo; nos exercícios 14 a 17, a mão esquerda cruza sobre a direita indo do tom agudo ao surdo; nos padrões 18 a 30, a mão direita cruza sobre a esquerda indo do surdo à caixa ou ao tom agudo. Pratique devagar e aumente o andamento conforme sua fluência evoluir.':
    'The following thirty exercises use single paradiddles with cross-sticking (moving from one drum to another by crossing one hand over the other). All notes requiring cross-sticking are marked with a circled X (⊗). In patterns 1 to 13, the left hand crosses over the right to play the floor tom; in exercises 14 to 17, the left hand crosses over the right from the high tom to the floor tom; in patterns 18 to 30, the right hand crosses over the left from the floor tom to the snare or high tom. Practice slowly and increase the tempo as your fluency grows.',
  'Estes exercícios aplicam o paradiddle simples como levada de rock ou funk. A mão direita toca no chimbal fechado, enquanto a mão esquerda alterna entre o chimbal e a caixa acentuada nos tempos 2 e 4. Os círculos (o) acima do chimbal indicam abertura opcional do chimbal — domine primeiro o padrão básico antes de adicionar a abertura.':
    'These exercises apply the single paradiddle as a rock or funk groove. The right hand plays on the closed hi-hat, while the left hand alternates between the hi-hat and the accented snare on beats 2 and 4. The circles (o) above the hi-hat indicate optional hi-hat openings — master the basic pattern first before adding the openings.',
  'Nestes vinte exercícios, adicionamos duas notas fantasmas — indicadas entre parênteses (•) — nos grupos 2 e 4, mantendo a mão esquerda na caixa. Todas as notas fantasmas devem ser tocadas bem suaves, contrastando com os acentos fortes nos tempos 2 e 4 e um bumbo firme.':
    'In these twenty exercises, we add two ghost notes — shown in parentheses (•) — in groups 2 and 4, keeping the left hand on the snare. All ghost notes should be played very softly, contrasting with the strong accents on beats 2 and 4 and a solid kick drum.',
  'Agora adicionamos mais notas fantasmas na 2ª semicolcheia ("e") do 1º e 3º tempos. A manulação do paradiddle simples permite que a mão esquerda permaneça o tempo todo na caixa. Mantenha as notas fantasmas bem baixas em comparação aos acentos de 2 e 4.':
    'Now we add more ghost notes on the 2nd sixteenth note ("e") of beats 1 and 3. The single paradiddle sticking allows the left hand to stay on the snare the entire time. Keep the ghost notes very low compared to the accents on 2 and 4.',
  'As três páginas a seguir demonstram o uso de paradiddles simples como viradas (fills) de rock. Cada compasso de virada é precedido por três compassos de uma levada básica de rock (a mão direita pode tocar no chimbal ou no prato de condução). Os padrões 1 a 5 usam três tambores (caixa, tom agudo e surdo); os padrões 6 a 10 usam quatro tambores (caixa, tom agudo, tom médio e surdo); e os padrões 11 a 15 usam cruzamento (⊗). Repita cada exercício de 15 a 20 vezes e pratique em diversos andamentos.':
    'The following three pages demonstrate using single paradiddles as rock fills. Each fill bar is preceded by three bars of a basic rock beat (the right hand can play the hi-hat or ride cymbal). Patterns 1 to 5 use three drums (snare, high tom, and floor tom); patterns 6 to 10 use four drums (snare, high tom, mid tom, and floor tom); and patterns 11 to 15 use cross-sticking (⊗). Repeat each exercise 15 to 20 times and practice at various tempos.',
  'As páginas a seguir demonstram o uso de paradiddles simples como viradas de jazz. Cada compasso de virada é precedido por três compassos da levada de prato de condução de jazz (swing), com bumbo nos quatro tempos e chimbal no pé (HHF) em 2 e 4. Nos padrões 1 a 5 as viradas usam três tambores (caixa, tom agudo e surdo), e nos padrões 6 a 10 usam quatro tambores (caixa, tom agudo, tom médio e surdo). Nota (*): na terceira repetição da levada, omita a última nota da tercina do tempo 4 para dar tempo à mão direita de ir ao tambor inicial da virada.':
    'The following pages demonstrate using single paradiddles as jazz fills. Each fill bar is preceded by three bars of a jazz ride cymbal swing pattern, with kick drum on all four beats and hi-hat foot (HHF) on 2 and 4. In patterns 1 to 5 the fills use three drums (snare, high tom, and floor tom), and in patterns 6 to 10 they use four drums (snare, high tom, mid tom, and floor tom). Note (*): on the third repeat of the beat, omit the last note of the beat 4 triplet to give the right hand time to move to the starting drum of the fill.',
  'Na Parte 1 da Seção 2, utilizamos paradiddles duplos em tercinas de colcheia orquestrados entre três tambores (caixa, tom agudo e surdo). Pratique primeiro apenas na caixa até ficar confortável com a manulação (D E D E D D — E D E D E E). Comece devagar e mantenha o andamento firme e uniforme.':
    'In Part 1 of Section 2, we use double paradiddles in eighth-note triplets orchestrated across three drums (snare, high tom, and floor tom). Practice on the snare alone first until comfortable with the sticking (R L R L R R — L R L R L L). Start slowly and keep the tempo steady and even.',
  'A Parte 2 utiliza paradiddles duplos orquestrados entre quatro tambores (caixa, dois tons e surdo). Pratique cada exercício de forma lenta e metódica, avançando apenas após dominar o anterior. Os exercícios 1 a 10 trabalham apenas caixa e dois tons; o surdo entra a partir do exercício 12.':
    'Part 2 uses double paradiddles orchestrated across four drums (snare, two rack toms, and floor tom). Practice each exercise slowly and methodically, moving forward only after mastering the previous one. Exercises 1 to 10 use only the snare and two rack toms; the floor tom enters starting at exercise 12.',
  'Os exercícios a seguir utilizam paradiddles duplos com cruzamento de baquetas (mão direita sobre esquerda ou esquerda sobre direita), indicados pelo X circulado (⊗). Nos padrões 1 a 11, a mão esquerda cruza sobre a direita para tocar o surdo. Nos exercícios 12 a 17, a mão esquerda cruza indo do tom agudo ao surdo. Nos padrões 18 a 30, a mão direita cruza sobre a esquerda indo do surdo para a caixa ou tom agudo.':
    'The following exercises use double paradiddles with cross-sticking (right hand over left or left hand over right), marked with a circled X (⊗). In patterns 1 to 11, the left hand crosses over the right to play the floor tom. In exercises 12 to 17, the left hand crosses from the high tom to the floor tom. In patterns 18 to 30, the right hand crosses over the left from the floor tom to the snare or high tom.',
  'Nos padrões 1 a 10, a mão direita permanece no chimbal fechado, exceto no tempo 4, quando vai para a caixa acentuada (>). A mão esquerda vai para a caixa acentuada apenas no tempo 2 (>). Domine primeiro o padrão básico antes de adicionar as aberturas opcionais de chimbal (o).':
    'In patterns 1 to 10, the right hand stays on the closed hi-hat, except on beat 4 when it moves to the accented snare (>). The left hand moves to the accented snare only on beat 2 (>). Master the basic pattern first before adding the optional hi-hat openings (o).',
  'Estes exercícios utilizam os mesmos padrões de bumbo da página anterior, adicionando uma nota fantasma (entre parênteses) na segunda nota da 1ª tercina, tocada bem suave com a mão esquerda. Os acentos seguem firmes na esquerda (tempo 2) e direita (tempo 4).':
    'These exercises use the same kick drum patterns as the previous page, adding a ghost note (in parentheses) on the second note of the 1st triplet, played very softly with the left hand. Accents remain firm on the left hand (beat 2) and right hand (beat 4).',
  'Note a adição da nota fantasma na segunda nota da 3ª tercina. Essa nota fantasma é tocada suave com a mão direita, seguida imediatamente pelo acento forte de mão direita na caixa no tempo 4.':
    'Notice the addition of the ghost note on the second note of the 3rd triplet. This ghost note is played softly with the right hand, followed immediately by the strong right-hand accent on the snare on beat 4.',
  'Adição de notas fantasmas nas tercinas 1, 3 e 4. A mão esquerda permanece na caixa durante todo o compasso, enquanto a direita conduz no chimbal (ou prato de condução) e vai à caixa no tempo 4. Faça clara distinção entre as ghost notes suaves e os acentos fortes em 2 e 4.':
    'Ghost notes added on triplets 1, 3, and 4. The left hand stays on the snare throughout the bar, while the right hand rides the hi-hat (or ride cymbal) and moves to the snare on beat 4. Make a clear distinction between the soft ghost notes and the strong accents on 2 and 4.',
  'Cada compasso de virada é precedido por três compassos da levada rock/shuffle em tercinas. Os padrões 1 a 5 usam três tambores (caixa, tom agudo e surdo); os padrões 6 a 10 usam quatro tambores (caixa, dois tons e surdo); e os padrões 11 a 15 usam cruzamento (⊗). Mantenha o pulso firme na transição da levada para a virada.':
    'Each fill bar is preceded by three bars of the triplet rock/shuffle groove. Patterns 1 to 5 use three drums (snare, high tom, and floor tom); patterns 6 to 10 use four drums (snare, two rack toms, and floor tom); and patterns 11 to 15 use cross-sticking (⊗). Keep a steady pulse on the transition from groove to fill.',
  'Cada compasso de virada é precedido por três compassos da levada de prato de condução de jazz (com bumbo em 1-2-3-4 e chimbal no pé em 2 e 4). Os padrões 1 a 5 usam três tambores e os padrões 6 a 10 usam quatro tambores. Nota (*): na terceira repetição da levada, omita a última nota da tercina do tempo 4 para dar tempo à mão direita de ir ao tambor inicial da virada.':
    'Each fill bar is preceded by three bars of the jazz ride cymbal groove (with kick drum on 1-2-3-4 and hi-hat foot on 2 and 4). Patterns 1 to 5 use three drums and patterns 6 to 10 use four drums. Note (*): on the third repeat of the groove, omit the last note of the beat 4 triplet to give the right hand time to move to the starting drum of the fill.',
  'A Parte 1 desta seção trabalha paradiddles triplos entre três tambores (caixa, tom agudo e surdo). Tenha total segurança na manulação (D E D E D E D D — E D E D E D E E) antes de iniciar os exercícios. Busque precisão antes da velocidade e domine cada padrão antes de avançar.':
    'Part 1 of this section works on triple paradiddles across three drums (snare, high tom, and floor tom). Be fully comfortable with the sticking (R L R L R L R R — L R L R L R L L) before starting the exercises. Aim for accuracy before speed and master each pattern before moving forward.',
  'A Parte 2 apresenta paradiddles triplos orquestrados entre quatro tambores (caixa, dois tons e surdo). Pratique devagar no início e só aumente o andamento quando conseguir tocar cada exercício com precisão e fluidez.':
    'Part 2 presents triple paradiddles orchestrated across four drums (snare, two rack toms, and floor tom). Practice slowly at first and only increase the tempo once you can play each exercise accurately and smoothly.',
  'Os exercícios a seguir utilizam paradiddles triplos com cruzamento de baquetas (mão direita sobre esquerda ou esquerda sobre direita), indicados pelo X circulado (⊗). Nos exercícios 1 a 18, a mão esquerda cruza sobre a direita para tocar o surdo; nos exercícios 19 e 20, a mão esquerda cruza do tom agudo ao surdo. Pratique com calma para dominar a leitura e a técnica.':
    'The following exercises use triple paradiddles with cross-sticking (right hand over left or left hand over right), marked with a circled X (⊗). In exercises 1 to 18, the left hand crosses over the right to play the floor tom; in exercises 19 and 20, the left hand crosses from the high tom to the floor tom. Practice calmly to master both reading and technique.',
  'Nos padrões Rock/Funk com paradiddle triplo, a mão direita toca continuamente no chimbal fechado, exceto no tempo 2, quando vai para a caixa acentuada (>). A mão esquerda vai para a caixa acentuada apenas no tempo 4. Pratique primeiro sem as aberturas opcionais de chimbal (o) antes de adicioná-las.':
    'In the Rock/Funk triple paradiddle patterns, the right hand plays continuously on the closed hi-hat, except on beat 2 when it moves to the accented snare (>). The left hand moves to the accented snare only on beat 4. Practice first without the optional hi-hat openings (o) before adding them.',
  'Estes padrões combinam o paradiddle triplo com linhas de bumbo mais complexas em semicolcheias. Comece devagar, destaque os acentos na caixa nos tempos 2 e 4 e mantenha a firmeza do pulso.':
    'These patterns combine the triple paradiddle with more complex sixteenth-note kick drum lines. Start slowly, bring out the snare accents on beats 2 and 4, and keep a steady pulse.',
  'Cada exercício apresenta três compassos de levada básica de rock seguidos por uma virada em paradiddle triplo. Os exercícios 1 a 5 utilizam três tambores (caixa, tom agudo e surdo); os exercícios 6 a 10 utilizam quatro tambores (caixa, dois tons e surdo); e os exercícios 11 a 15 combinam paradiddles triplos e cruzamento (⊗).':
    'Each exercise features three bars of a basic rock beat followed by a triple paradiddle fill. Exercises 1 to 5 use three drums (snare, high tom, and floor tom); exercises 6 to 10 use four drums (snare, two rack toms, and floor tom); and exercises 11 to 15 combine triple paradiddles with cross-sticking (⊗).',
  'Cada virada começa com três compassos da levada de prato de condução de jazz (com bumbo em todos os tempos e chimbal no pé em 2 e 4). Os padrões 1 a 5 usam três tambores; os padrões 6 a 10 usam quatro tambores; e os padrões 11 a 15 combinam paradiddles triplos e cruzamento (⊗). Nota (*): na terceira repetição da levada, omita a última nota da tercina do tempo 4 para dar tempo à mão direita de iniciar a virada.':
    'Each fill begins with three bars of the jazz ride cymbal groove (with kick drum on all beats and hi-hat foot on 2 and 4). Patterns 1 to 5 use three drums; patterns 6 to 10 use four drums; and patterns 11 to 15 combine triple paradiddles and cross-sticking (⊗). Note (*): on the third repeat of the groove, omit the last note of the beat 4 triplet to give the right hand time to start the fill.',
  'Paradiddles simples em tercinas têm uma sensação rítmica totalmente diferente das semicolcheias. As três últimas notas do padrão são toques simples alternados (R L R L / D E D E), funcionando como retorno para reiniciar o compasso com a mão direita.':
    'Single paradiddles in triplets have a completely different rhythmic feel from sixteenth notes. The last three notes of the pattern are alternating single strokes (R L R L), acting as a turnaround to restart the bar with the right hand.',
  'A Parte 2 distribui o paradiddle simples em tercinas pelos quatro tambores (caixa, tom agudo, tom médio e surdo). Comece devagar e repita cada padrão de 15 a 20 vezes antes de avançar.':
    'Part 2 distributes the single paradiddle in triplets across all four drums (snare, high tom, mid tom, and floor tom). Start slowly and repeat each pattern 15 to 20 times before moving on.',
  'Os vinte exercícios a seguir aplicam o cruzamento de baquetas (mão direita sobre esquerda ou esquerda sobre direita) nos paradiddles simples em tercinas, indicados pelo X circulado (⊗). Aumente o andamento apenas quando dominar a fluidez dos cruzamentos.':
    'The following twenty exercises apply cross-sticking (right hand over left or left hand over right) to single paradiddles in triplets, marked with a circled X (⊗). Increase the tempo only once you master smooth cross-sticking.',
  'Cada virada é precedida por três compassos de levada rock em tercinas. Os padrões 1 a 5 usam três tambores; os padrões 6 a 10 usam quatro tambores; e os padrões 11 a 15 combinam paradiddles simples em tercinas com cruzamento (⊗).':
    'Each fill is preceded by three bars of a triplet rock groove. Patterns 1 to 5 use three drums; patterns 6 to 10 use four drums; and patterns 11 to 15 combine triplet single paradiddles with cross-sticking (⊗).',
  'Cada virada é precedida por três compassos da levada de jazz no prato de condução. Os padrões 1 a 5 usam três tambores; os padrões 6 a 10 usam quatro tambores; e os padrões 11 a 15 utilizam cruzamento (⊗). Nota (*): na terceira repetição da levada, omita a última nota da tercina do tempo 4.':
    'Each fill is preceded by three bars of the jazz ride cymbal groove. Patterns 1 to 5 use three drums; patterns 6 to 10 use four drums; and patterns 11 to 15 use cross-sticking (⊗). Note (*): on the third repeat of the groove, omit the last note of the beat 4 triplet.',
  'Paradiddles duplos em semicolcheias têm uma sensação diferente das tercinas. As últimas quatro semicolcheias do padrão são toques simples alternados (R L R L / D E D E), funcionando como retorno para reiniciar o compasso com a mão direita.':
    'Double paradiddles in sixteenth notes have a different feel from triplets. The last four sixteenth notes of the pattern are alternating single strokes (R L R L), acting as a turnaround to restart the bar with the right hand.',
  'A Parte 2 distribui o paradiddle duplo em semicolcheias pelos quatro tambores (caixa, tom agudo, tom médio e surdo). Pratique devagar até dominar cada movimento antes de acelerar.':
    'Part 2 distributes the double paradiddle in sixteenth notes across all four drums (snare, high tom, mid tom, and floor tom). Practice slowly until you master every movement before speeding up.',
  'Os exercícios a seguir aplicam cruzamentos de baquetas (⊗) nos paradiddles duplos em semicolcheias. Foque na precisão dos movimentos antes de aumentar a velocidade.':
    'The following exercises apply cross-sticking (⊗) to double paradiddles in sixteenth notes. Focus on movement accuracy before increasing speed.',
  'Cada compasso de virada é precedido por três compassos da levada básica de rock. Os padrões 1 a 5 usam três tambores; os padrões 6 a 10 usam quatro tambores; e os padrões 11 a 15 incorporam cruzamento (⊗).':
    'Each fill bar is preceded by three bars of the basic rock beat. Patterns 1 to 5 use three drums; patterns 6 to 10 use four drums; and patterns 11 to 15 incorporate cross-sticking (⊗).',
  'Os paradiddles triplos em tercinas formam frases de dois compassos. As três últimas notas da sequência são toques simples alternados para que a manulação retorne à mão direita na repetição.':
    'Triple paradiddles in triplets form two-bar phrases. The last three notes of the sequence are alternating single strokes so that the sticking returns to the right hand on the repeat.',
  'Quatro tambores são utilizados nos dez exercícios a seguir com paradiddles triplos em tercinas.':
    'Four drums are used in the following ten exercises featuring triple paradiddles in triplets.',
  'Tocar paradiddles triplos em tercinas com cruzamento exige total concentração. Pratique devagar com metrônomo para manter o tempo estável.':
    'Playing triple paradiddles in triplets with cross-sticking calls for total concentration. Practice slowly with a metronome to keep steady time.',
  'Como as viradas têm dois compassos de duração, apenas dois compassos da levada rock em tercinas precedem cada virada para completar uma frase de quatro compassos. Os padrões 1 a 5 usam três tambores; os padrões 6 a 10 usam quatro tambores; e os padrões 11 a 15 usam cruzamento (⊗).':
    'Since the fills are two bars long, only two bars of the triplet rock groove precede each fill to complete a four-bar phrase. Patterns 1 to 5 use three drums; patterns 6 to 10 use four drums; and patterns 11 to 15 use cross-sticking (⊗).',
  'Apenas dois compassos da levada de jazz precedem a virada de dois compassos para formar uma frase de quatro compassos. Nota (*): na segunda repetição da levada de jazz, omita a terceira nota da quarta tercina para preparar a transição.':
    'Only two bars of the jazz groove precede the two-bar fill to form a four-bar phrase. Note (*): on the second repeat of the jazz groove, omit the third note of the fourth triplet to prepare the transition.',
};

const EN_REPLACEMENTS: [RegExp, string][] = [
  [/\bMódulo\b/g, 'Module'],
  [/\bParte\b/g, 'Part'],
  [/\bExercício\b/g, 'Exercise'],
  [/\bParadiddle Simples\b/gi, 'Single Paradiddle'],
  [/\bParadiddle Duplo\b/gi, 'Double Paradiddle'],
  [/\bParadiddle Triplo\b/gi, 'Triple Paradiddle'],
  [/\bParadiddle Invertido\b/gi, 'Inverted Paradiddle'],
  [/\bParadiddle Reverso\b/gi, 'Reverse Paradiddle'],
  [/\bConcepções Avançadas\b/gi, 'Advanced Concepts'],
  [/\bParadiddles Lineares e Deslocados\b/gi, 'Linear & Displaced Paradiddles'],
  [/\bParadiddles em Grupos Ímpares\b/gi, 'Odd-Grouping Paradiddles'],
  [/\bParadiddles Híbridos, Puh-Duh-Duh e Shuffle\b/gi, 'Hybrid Paradiddles, Puh-Duh-Duh & Shuffle'],
  [/\bParadiddles Gospel Chops \(Mão \+ Bumbo\)\b/gi, 'Gospel Chops Paradiddles (Hand + Kick)'],
  [/\bParadiddles em Compassos Compostos e Ímpares\b/gi, 'Compound & Odd-Meter Paradiddles'],
  [/\bParadiddles com Ornamentos\b/gi, 'Ornamented Paradiddles'],
  [/\bDeslocamentos do Paradiddle Duplo e Triplo\b/gi, 'Double & Triple Paradiddle Displacements'],
  [/\bIndependência de 4 Membros\b/gi, '4-Way Independence'],
  [/\bPé Esquerdo & Ride\b/gi, 'Left Foot & Ride'],
  [/\bPirâmide de Subdivisões\b/gi, 'Subdivision Pyramid'],
  [/\bHíbridos de Drumline\b/gi, 'Drumline Hybrids'],
  [/\bGospel Chops Avançado\b/gi, 'Advanced Gospel Chops'],
  [/\bSemicolcheias & Fusas\b/gi, '16th & 32nd Notes'],
  [/\bViradas de Rock\b/gi, 'Rock Fills'],
  [/\bViradas de Shuffle\b/gi, 'Shuffle Fills'],
  [/\bViradas Gospel Chops no Rock\b/gi, 'Gospel Chops Rock Fills'],
  [/\bViradas Gospel Chops com Fusas no Rock\b/gi, 'Gospel Chops 32nd-Note Rock Fills'],
  [/\bExplosões Contínuas em Fusas\b/gi, 'Continuous 32nd-Note Bursts'],
  [/\bSextinas\b/gi, 'Sextuplets'],
  [/\bTercinas\b/gi, 'Triplets'],
  [/\bSemicolcheias\b/gi, '16th Notes'],
  [/\bsemicolcheias\b/g, '16th notes'],
  [/\bsemicolcheia\b/g, '16th note'],
  [/\bFusas\b/g, '32nd Notes'],
  [/\bfusas\b/g, '32nd notes'],
  [/\bfusa\b/g, '32nd note'],
  [/\b16 Notas\b/gi, '16 Notes'],
  [/\b12 Notas\b/gi, '12 Notes'],
  [/\bCompasso\b/gi, 'Time Signature'],
  [/\bTom agudo\b/g, 'High Tom'],
  [/\btom agudo\b/g, 'high tom'],
  [/\bTom médio\b/g, 'Mid Tom'],
  [/\btom médio\b/g, 'mid tom'],
  [/\bSurdo\b/g, 'Floor Tom'],
  [/\bsurdo\b/g, 'floor tom'],
  [/\bcaixa\b/g, 'snare'],
  [/\bCaixa\b/g, 'Snare'],
  [/\bbumbo\b/g, 'kick'],
  [/\bBumbo\b/g, 'Kick'],
  [/\bchimbal\b/g, 'hi-hat'],
  [/\bChimbal\b/g, 'Hi-hat'],
  [/\bprato de condução\b/gi, 'ride cymbal'],
  [/\bnotas fantasmas\b/gi, 'ghost notes'],
  [/\bnota fantasma\b/gi, 'ghost note'],
  [/\btoques duplos\b/gi, 'double strokes'],
  [/\btoque duplo\b/gi, 'double stroke'],
  [/\btoques simples\b/gi, 'single strokes'],
  [/\btoque simples\b/gi, 'single stroke'],
  [/\bAcentos\b/g, 'Accents'],
  [/\bacentos\b/g, 'accents'],
  [/\bAcento\b/g, 'Accent'],
  [/\bacento\b/g, 'accent'],
  [/\bnos tambores\b/gi, 'around the toms'],
  [/\bpelos tambores\b/gi, 'around the toms'],
  [/\bna caixa\b/gi, 'on the snare'],
  [/\bno surdo\b/gi, 'on the floor tom'],
  [/\bno tom agudo\b/gi, 'on the high tom'],
  [/\bno tom médio\b/gi, 'on the mid tom'],
  [/\bnos tempos\b/gi, 'on beats'],
  [/\bno tempo\b/gi, 'on beat'],
  [/\bcom bumbo\b/gi, 'with kick'],
  [/\bsem repetir\b/gi, 'without repeating'],
  [/\bAlternância\b/g, 'Alternating'],
  [/\balternando\b/gi, 'alternating'],
  [/\bDescida\b/g, 'Descent'],
  [/\bdescendo\b/gi, 'descending'],
  [/\bSubida\b/g, 'Ascent'],
  [/\bsubindo\b/gi, 'ascending'],
  [/\bmão direita\b/gi, 'right hand'],
  [/\bmão esquerda\b/gi, 'left hand'],
  [/\bpé esquerdo\b/gi, 'left foot'],
  [/\blevada Rock\b/gi, 'Rock groove'],
  [/\blevada Shuffle\b/gi, 'Shuffle groove'],
  [/\blevada\b/gi, 'groove'],
  [/\bvirada\b/gi, 'fill'],
  [/\bviradas\b/gi, 'fills'],
  [/\bcompassos de\b/gi, 'bars of'],
  [/\bcompasso de\b/gi, 'bar of'],
  [/\bcompasso\b/gi, 'bar'],
  [/\bcompassos\b/gi, 'bars'],
  [/\btodos os\b/gi, 'all'],
  [/\btodas as\b/gi, 'all'],
  [/\bmantendo\b/gi, 'keeping'],
  [/\bcriando\b/gi, 'creating'],
  [/\bexecutando\b/gi, 'playing'],
  [/\btocando\b/gi, 'playing'],
  [/\busando\b/gi, 'using'],
  [/\baplicando\b/gi, 'applying'],
  [/\bcombinando\b/gi, 'combining'],
  [/\bdestacando\b/gi, 'highlighting'],
  [/\bmarcando\b/gi, 'marking'],
  [/\bfechando\b/gi, 'closing'],
  [/\babrindo\b/gi, 'opening'],
  [/\bcruzando\b/gi, 'crossing'],
  [/\bdeslocado\b/gi, 'displaced'],
  [/\bdeslocados\b/gi, 'displaced'],
  [/\bdeslocamento\b/gi, 'displacement'],
  [/\bentre\b/gi, 'between'],
  [/\bsobre\b/gi, 'over'],
  [/\bantes\b/gi, 'before'],
  [/\bdepois\b/gi, 'after'],
  [/\benquanto\b/gi, 'while'],
  [/\bpara\b/gi, 'to'],
  [/\bcom\b/gi, 'with'],
  [/\bsem\b/gi, 'without'],
  [/\bnotas\b/gi, 'notes'],
  [/\bnota\b/gi, 'note'],
  [/\btempos\b/gi, 'beats'],
  [/\btempo\b/gi, 'beat'],
  [/\bgrupos\b/gi, 'groups'],
  [/\bgrupo\b/gi, 'group'],
  [/\bblocos\b/gi, 'blocks'],
  [/\bbloco\b/gi, 'block'],
  [/\bcélula\b/gi, 'cell'],
  [/\bfrase\b/gi, 'phrase'],
  [/\bpulso\b/gi, 'pulse'],
  [/\bvelocidade\b/gi, 'speed'],
  [/\bprecisão\b/gi, 'precision'],
  [/\bfluidez\b/gi, 'fluidity'],
  [/\bcontrole\b/gi, 'control'],
  [/\bindependência\b/gi, 'independence'],
  [/\bmáxima\b/gi, 'maximum'],
  [/\bfinal\b/gi, 'final'],
  [/\binicial\b/gi, 'initial'],
  [/\bclássico\b/gi, 'classic'],
  [/\bclássica\b/gi, 'classic'],
  [/\bmoderno\b/gi, 'modern'],
  [/\bmoderna\b/gi, 'modern'],
  [/\bcompleto\b/gi, 'complete'],
  [/\bcompleta\b/gi, 'complete'],
  [/\bcontinuo\b/gi, 'continuous'],
  [/\bcontínuo\b/gi, 'continuous'],
  [/\bcontínua\b/gi, 'continuous'],
  [/\bavançado\b/gi, 'advanced'],
  [/\bavançada\b/gi, 'advanced'],
];

export function translateContent(text: string, lang: AppLanguage): string {
  if (lang === 'pt') return text;
  if (EXACT_TRANSLATIONS[text]) return EXACT_TRANSLATIONS[text];
  let result = text;
  for (const [pattern, replacement] of EN_REPLACEMENTS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}
