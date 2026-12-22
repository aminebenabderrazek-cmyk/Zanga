import { AIDifficulty, PlayerColorId } from '../engine/types';

export type Language = 'fr' | 'ar';

export interface Translations {
  isRTL: boolean;
  appName: string;
  editionBadge: string;
  tagline: string;
  byTfash: string;
  soloTitle: string;
  soloSubtitle: string;
  localTitle: string;
  localSubtitle: string;
  onlineTitle: string;
  onlineSoon: string;
  onlineSubtitle: string;
  players2: string;
  players4: string;
  wallsEach: (count: number) => string;
  difficultyLabel: string;
  difficulties: Record<AIDifficulty, string>;
  startGame: string;
  howToPlay: string;
  tfashCardTitle: string;
  tfashCardPrice: string;
  tfashCardBody: string;
  tfashCardCta: string;
  // Smart Match Lobby
  lobbyTitle: string;
  lobbyFormat: string;
  lobbyPlayersSection: string;
  lobbyHuman: string;
  lobbyBot: string;
  lobbyNamePlaceholder: (index: number) => string;
  lobbyBotDefaultName: (colorName: string) => string;
  lobbyHumanDefaultName: (index: number) => string;
  lobbyColorTapHint: string;
  lobbyAtLeastOneHuman: string;
  lobbyGoalLabel: string;
  goalOppositeTitle: string;
  goalOppositeSub: string;
  goalCenterTitle: string;
  goalCenterSub: string;
  // Game screen
  turnOf: (name: string) => string;
  aiThinking: string;
  moveMode: string;
  wallMode: string;
  horizontal: string;
  vertical: string;
  rotate: string;
  placeWall: string;
  cancel: string;
  undo: string;
  restart: string;
  home: string;
  tabletopMode: string;
  classicMode: string;
  waitingForTurn: (name: string) => string;
  wallsRemaining: (count: number) => string;
  tapTileHint: string;
  tapGrooveHint: string;
  confirmWallHint: string;
  coachMoveOrDrag: string;
  coachConfirmTitle: string;
  coachConfirmSub: string;
  coachNoWalls: string;
  noWallsLeft: string;
  errOverlap: string;
  errBlocksPath: string;
  errNoWalls: string;
  // Player color names
  playerNames: Record<PlayerColorId, string>;
  youBadge: string;
  aiBadge: string;
  // Victory modal
  victoryTitle: string;
  defeatTitle: string;
  victorySubtitle: (name: string) => string;
  defeatSubtitle: (name: string) => string;
  victoryCenterSubtitle: (name: string) => string;
  defeatCenterSubtitle: (name: string) => string;
  turnsStat: string;
  wallsUsedStat: string;
  playAgain: string;
  takeRevenge: string;
  backHome: string;
  // Rules modal (5 official rules from tfash.tn/fr/zanga)
  rulesTitle: string;
  rulesSubtitle: string;
  rulesClose: string;
  rulesSteps: Array<{ title: string; body: string }>;
  // Starter wheel modal
  wheelTitle: string;
  wheelSubtitle: string;
  wheelSpinCta: string;
  wheelSpinning: string;
  wheelWinner: (name: string) => string;
  wheelYouStart: string;
  wheelStartMatch: string;
  wheelSkip: string;
  // Confirmation dialogs (Quit, Undo, Restart)
  confirmExitTitle: string;
  confirmExitBody: string;
  confirmExitYes: string;
  confirmExitNo: string;
  confirmUndoTitle: string;
  confirmUndoBody: string;
  confirmUndoYes: string;
  confirmUndoNo: string;
  confirmRestartTitle: string;
  confirmRestartBody: string;
  confirmRestartYes: string;
  confirmRestartNo: string;
  // Settings modal
  settingsTitle: string;
  settingsThemeSection: string;
  themeCyber: string;
  themeLight: string;
  settingsAudioSection: string;
  settingsGameSection: string;
  settingMusic: string;
  settingMusicSub: string;
  settingSound: string;
  settingSoundSub: string;
  settingHaptics: string;
  settingHapticsSub: string;
  settingWheel: string;
  settingWheelSub: string;
  settingCoach: string;
  settingCoachSub: string;
  settingLanguage: string;
  settingColors1v1: string;
  settingPlayer1Color: string;
  settingPlayer2Color: string;
  settingsDone: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  fr: {
    isRTL: false,
    appName: 'ZANGA',
    editionBadge: 'EDITION 01',
    tagline: 'Une course de chats dans la médina',
    byTfash: 'Imprimé en 3D par Tfash • Akouda, Tunisie',
    soloTitle: 'Solo vs Bots',
    soloSubtitle: '1 contre 1 ou 1 contre 3 IA stratèges',
    localTitle: 'Entre amis (Table)',
    localSubtitle: '2 à 4 joueurs — mixe Humains & Bots',
    onlineTitle: 'Multijoueur en ligne',
    onlineSoon: 'BIENTÔT',
    onlineSubtitle: 'Salles privées par code WhatsApp & duels classés',
    players2: 'Duo (2J)',
    players4: 'Quatuor (4J)',
    wallsEach: (n) => `${n} murs chacun`,
    difficultyLabel: 'Niveau des Bots',
    difficulties: {
      easy: 'Facile',
      medium: 'Moyen',
      hard: 'Difficile',
    },
    startGame: 'Lancer la partie',
    howToPlay: 'Règles',
    tfashCardTitle: 'Zanga · Edition 01 (Jeu physique 3D)',
    tfashCardPrice: '72 TND · Prix de lancement',
    tfashCardBody:
      'Plateau charbon & murs aux 4 couleurs imprimés en 3D en Tunisie. Paiement à la livraison.',
    tfashCardCta: 'Précommander sur tfash.tn/fr/zanga',
    lobbyTitle: 'Salon de partie',
    lobbyFormat: 'Format de la table',
    lobbyPlayersSection: 'Joueurs & Bots (touche pour modifier)',
    lobbyHuman: 'Humain',
    lobbyBot: 'Bot',
    lobbyNamePlaceholder: (idx) => `Prénom joueur ${idx + 1}`,
    lobbyBotDefaultName: (colorName) => `Bot ${colorName}`,
    lobbyHumanDefaultName: (idx) => `Joueur ${idx + 1}`,
    lobbyColorTapHint: 'Touche un chat pour changer sa couleur',
    lobbyAtLeastOneHuman: 'Au moins 1 joueur humain requis',
    lobbyGoalLabel: 'Objectif de la partie',
    goalOppositeTitle: 'Traversée (Officiel)',
    goalOppositeSub: 'Atteindre le bord opposé',
    goalCenterTitle: 'Course au Centre',
    goalCenterSub: 'Conquérir la case centrale',
    turnOf: (name) => `Tour : ${name}`,
    aiThinking: 'Réflexion en cours…',
    moveMode: 'Déplacer',
    wallMode: 'Poser un mur',
    horizontal: 'Horizontal',
    vertical: 'Vertical',
    rotate: 'Pivoter',
    placeWall: 'Poser le mur',
    cancel: 'Annuler',
    undo: 'Retour',
    restart: 'Rejouer',
    home: 'Accueil',
    tabletopMode: 'Mode Table',
    classicMode: 'Vue simple',
    waitingForTurn: (name) => `Tour de ${name}…`,
    wallsRemaining: (n) => `${n} mur${n > 1 ? 's' : ''}`,
    tapTileHint: 'Touche une case lumineuse ou glisse un mur.',
    tapGrooveHint: 'Glisse • 1 clic = pivoter • 2 clics = poser.',
    confirmWallHint: 'Glisse • 1 clic = pivoter • 2 clics = poser.',
    coachMoveOrDrag: 'Avance ton chat ou glisse un mur →',
    coachConfirmTitle: 'Double-clique sur le plateau pour poser !',
    coachConfirmSub: '1 clic = pivoter • Chat / hors map = annuler',
    coachNoWalls: 'Plus de murs : avance ton chat !',
    noWallsLeft: 'Plus de murs disponibles — déplace ton chat !',
    errOverlap: 'Un mur occupe déjà cet emplacement.',
    errBlocksPath:
      'Interdit ! Chaque chat doit toujours garder une sortie libre.',
    errNoWalls: 'Tu n’as plus de murs en réserve.',
    playerNames: {
      coral: 'Rouge',
      turquoise: 'Bleu',
      orange: 'Orange',
      yellow: 'Jaune',
    },
    youBadge: 'TOI',
    aiBadge: 'BOT',
    victoryTitle: 'Victoire !',
    defeatTitle: 'Partie perdue',
    victorySubtitle: (name) => `${name} a traversé la Zanga en premier !`,
    defeatSubtitle: (name) => `${name} a atteint le bord opposé avant toi.`,
    victoryCenterSubtitle: (name) => `${name} a conquis le centre en premier !`,
    defeatCenterSubtitle: (name) => `${name} a pris la case centrale avant toi.`,
    turnsStat: 'Tours joués',
    wallsUsedStat: 'Murs posés',
    playAgain: 'Nouvelle partie',
    takeRevenge: 'Prendre sa revanche',
    backHome: 'Menu principal',
    rulesTitle: 'Comment jouer · 30 s',
    rulesSubtitle: 'Les 5 règles officielles de Zanga Edition 01',
    rulesClose: 'C’est compris !',
    rulesSteps: [
      {
        title: '1. Le but',
        body: 'Amenez votre chat de l’autre côté du plateau. Le premier arrivé gagne.',
      },
      {
        title: '2. À votre tour : une seule chose',
        body: 'Déplacez votre chat d’une case, ou posez un mur sur le chemin d’un autre (10 murs à 2 joueurs, 5 murs à 4 joueurs).',
      },
      {
        title: '3. Sautez le chat, jamais le mur',
        body: 'Un chat juste devant le vôtre ? Sautez par-dessus. Personne ne saute un mur.',
      },
      {
        title: '4. Pas de pas en diagonale',
        body: 'Sauf face à un chat qui a un mur ou le bord derrière lui : passez alors à côté.',
      },
      {
        title: '5. Bloquez-les, ne les enfermez jamais',
        body: 'Ralentissez les autres autant que vous voulez, mais chaque chat garde toujours une sortie.',
      },
    ],
    wheelTitle: 'Qui commence ?',
    wheelSubtitle: 'Tourne la Roue des Chats !',
    wheelSpinCta: 'Tourner la roue',
    wheelSpinning: 'Tirage en cours…',
    wheelWinner: (name) => `${name} commence !`,
    wheelYouStart: 'C’est toi qui commences !',
    wheelStartMatch: 'C’est parti !',
    wheelSkip: 'Tirage rapide',
    confirmExitTitle: 'Quitter la partie ?',
    confirmExitBody:
      'La partie en cours sera perdue. Êtes-vous sûr de vouloir revenir au menu principal ?',
    confirmExitYes: 'Oui, quitter',
    confirmExitNo: 'Continuer',
    confirmUndoTitle: 'Annuler le dernier coup ?',
    confirmUndoBody:
      'Voulez-vous vraiment revenir en arrière et annuler le dernier mouvement ?',
    confirmUndoYes: 'Oui, annuler',
    confirmUndoNo: 'Non, garder',
    confirmRestartTitle: 'Recommencer la partie ?',
    confirmRestartBody:
      'La progression actuelle sera effacée et une nouvelle partie démarrera.',
    confirmRestartYes: 'Recommencer',
    confirmRestartNo: 'Annuler',
    settingsTitle: 'Réglages',
    settingsThemeSection: 'Apparence',
    themeCyber: 'Cyber-Médina',
    themeLight: 'Atelier Clair',
    settingsAudioSection: 'Audio & Sensations',
    settingsGameSection: 'Gameplay',
    settingMusic: 'Musique d’ambiance',
    settingMusicSub: 'Mélodie douce en arrière-plan pendant les parties',
    settingSound: 'Effets sonores',
    settingSoundSub: 'Clac des murs, pas des chats, roue et célébrations',
    settingHaptics: 'Vibrations tactiles',
    settingHapticsSub: 'Petites vibrations sur téléphone lors des actions',
    settingWheel: 'Roue de départ',
    settingWheelSub: 'Tourner la Roue des Chats pour désigner qui commence',
    settingCoach: 'Écran d’aide (2 joueurs)',
    settingCoachSub: 'Rappels clignotants pour glisser, pivoter et valider',
    settingLanguage: 'Langue de l’application',
    settingColors1v1: 'Couleurs par défaut (1v1)',
    settingPlayer1Color: 'Joueur 1',
    settingPlayer2Color: 'Joueur 2 / Bot',
    settingsDone: 'Enregistrer',
  },
  ar: {
    isRTL: true,
    appName: 'الزنقة',
    editionBadge: 'EDITION 01',
    tagline: 'سباق القطاطس في المدينة',
    byTfash: 'مصنوعة بالطباعة 3D من Tfash • أكودة، تونس',
    soloTitle: 'لعب ضد البوتات',
    soloSubtitle: '1 ضد 1 أو 1 ضد 3 بوتات أذكياء',
    localTitle: 'مع صحابك (طاولة)',
    localSubtitle: '2 أو 4 لاعبين — خلط بشر وبوتات',
    onlineTitle: 'أونلاين مع صحابك',
    onlineSoon: 'قريبًا',
    onlineSubtitle: 'غرف خاصة بكود واتساب وماتشات سريعة',
    players2: 'زوز (2)',
    players4: 'أربعة (4)',
    wallsEach: (n) => `${n} حيط لكل واحد`,
    difficultyLabel: 'مستوى البوتات',
    difficulties: {
      easy: 'ساهل',
      medium: 'متوسط',
      hard: 'صعيب',
    },
    startGame: 'إبدا الطرح',
    howToPlay: 'القواعد',
    tfashCardTitle: 'الزنقة · Edition 01 (اللعبة الحقيقية 3D)',
    tfashCardPrice: '72 دينار · سعر الإطلاق',
    tfashCardBody:
      'بلاتو فحمي وحيوط بألوان القطاطس الأربعة مطبوعة 3D في تونس. الدفع عند الاستلام.',
    tfashCardCta: 'اطلبها على tfash.tn/fr/zanga',
    lobbyTitle: 'إعداد الطرح',
    lobbyFormat: 'عدد اللاعبين',
    lobbyPlayersSection: 'اللاعبون والبوتات (انزل للتغيير)',
    lobbyHuman: 'لاعب',
    lobbyBot: 'بوت',
    lobbyNamePlaceholder: (idx) => `اسم اللاعب ${idx + 1}`,
    lobbyBotDefaultName: (colorName) => `بوت ${colorName}`,
    lobbyHumanDefaultName: (idx) => `لاعب ${idx + 1}`,
    lobbyColorTapHint: 'انزل على القطّوس باش تبدّل لونه',
    lobbyAtLeastOneHuman: 'لازم لاعب بشري واحد على الأقل',
    lobbyGoalLabel: 'هدف الطرح',
    goalOppositeTitle: 'العبور (الرسمي)',
    goalOppositeSub: 'اوصل للجهة المقابلة',
    goalCenterTitle: 'سباق الوسط',
    goalCenterSub: 'اوصل للخانة الوسطى',
    turnOf: (name) => `دور : ${name}`,
    aiThinking: 'يفكر…',
    moveMode: 'حرّك القطّوس',
    wallMode: 'حطّ حيط',
    horizontal: 'أفقي',
    vertical: 'عمودي',
    rotate: 'دوّر',
    placeWall: 'أكّد الحيط',
    cancel: 'إلغاء',
    undo: 'تراجع',
    restart: 'عاود الطرح',
    home: 'الرئيسية',
    tabletopMode: 'وضع الطاولة',
    classicMode: 'عرض عادي',
    waitingForTurn: (name) => `دور ${name}…`,
    wallsRemaining: (n) => `${n} حيط`,
    tapTileHint: 'انزل على خانة منوّرة وإلّا اسحب حيط.',
    tapGrooveHint: 'اسحب • نقرة = تدوير • نقرتين = تثبيت.',
    confirmWallHint: 'اسحب • نقرة = تدوير • نقرتين = تثبيت.',
    coachMoveOrDrag: 'قدّم القطّوس وإلّا اسحب حيط →',
    coachConfirmTitle: 'انزل مرتين على البلاتو باش تثبّت الحيط!',
    coachConfirmSub: 'نقرة = تدوير • القطّوس / برّا البلاتو = إلغاء',
    coachNoWalls: 'وفاو الحيوط: قدّم القطّوس!',
    noWallsLeft: 'وفاو الحيوط متاعك — حرّك القطّوس!',
    errOverlap: 'فمّا حيط ديجا في البلاصة هذي.',
    errBlocksPath: 'ما تنجّمش! لازم ديما يبقى طريق مفتوح لكل قطّوس.',
    errNoWalls: 'ما عادش عندك حيوط.',
    playerNames: {
      coral: 'الأحمر',
      turquoise: 'الأزرق',
      orange: 'البرتقالي',
      yellow: 'الأصفر',
    },
    youBadge: 'أنت',
    aiBadge: 'BOT',
    victoryTitle: 'يعطيك الصحّة! ربحت!',
    defeatTitle: 'خسرت الطرح',
    victorySubtitle: (name) => `${name} وصل للجهة الأخرى أوّل واحد!`,
    defeatSubtitle: (name) => `${name} سبقك للجهة الأخرى.`,
    victoryCenterSubtitle: (name) => `${name} ربح سباق الوسط أوّل واحد!`,
    defeatCenterSubtitle: (name) => `${name} سبقك للخانة الوسطى.`,
    turnsStat: 'عدد الأدوار',
    wallsUsedStat: 'الحيوط المحطوطة',
    playAgain: 'طرح جديد',
    takeRevenge: 'خوذ ثارك',
    backHome: 'القائمة الرئيسية',
    rulesTitle: 'كيفاش تلعب · 30 ثانية',
    rulesSubtitle: 'القواعد الخمس الرسمية للزنقة Edition 01',
    rulesClose: 'فهمت!',
    rulesSteps: [
      {
        title: '1. الهدف',
        body: 'وصّل قطّوسك للجهة المقابلة من البلاتو. أوّل واحد يوصل يربح.',
      },
      {
        title: '2. في دورك: حاجة وحدة برك',
        body: 'قدّم قطّوسك خانة وحدة، وإلّا حطّ حيط في طريق غيرك (10 حيوط للزوز، 5 حيوط للأربعة).',
      },
      {
        title: '3. نقّز فوق القطّوس، موش الحيط',
        body: 'فمّا قطّوس قدّامك مباشرة؟ تنجّم تنقّز فوقه. أمّا حدّ ما ينقّز فوق حيط.',
      },
      {
        title: '4. ما فمّاش مشي بالمايل',
        body: 'إلّا إذا القطّوس اللي قدّامك وراه حيط وإلّا حافة البلاتو: وقتها تعدّى من جنبو.',
      },
      {
        title: '5. عطّلهم، ما تسكّرش عليهم بالكلّ',
        body: 'طوّل الطريق على خصومك قدّ ما تحب، أمّا كل قطّوس لازم تبقى عندو ثنيّة مفتوحة.',
      },
    ],
    wheelTitle: 'شكون يبدا الطرح؟',
    wheelSubtitle: 'دوّر عجلة القطاطس!',
    wheelSpinCta: 'دوّر العجلة',
    wheelSpinning: 'جاري السحب…',
    wheelWinner: (name) => `${name} يبدا اللعب!`,
    wheelYouStart: 'أنت تبدا الطرح!',
    wheelStartMatch: 'يلا نبداو!',
    wheelSkip: 'قرعة سريعة',
    confirmExitTitle: 'تخرج من الطرح؟',
    confirmExitBody:
      'الطرح الحالي باش يضيع. متأكد تحب ترجع للقائمة الرئيسية؟',
    confirmExitYes: 'إيه، أخرج',
    confirmExitNo: 'كمّل اللعب',
    confirmUndoTitle: 'تراجع على آخر حركة؟',
    confirmUndoBody: 'متأكد تحب ترجع خطوة لتالي وتلغي آخر حركة؟',
    confirmUndoYes: 'إيه، تراجع',
    confirmUndoNo: 'لا، خلّيها',
    confirmRestartTitle: 'تعاود الطرح من الأوّل؟',
    confirmRestartBody:
      'الطرح الحالي باش يتفسخ وتبداو طرح جديد من الأوّل.',
    confirmRestartYes: 'عاود الطرح',
    confirmRestartNo: 'إلغاء',
    settingsTitle: 'الإعدادات',
    settingsThemeSection: 'المظهر',
    themeCyber: 'سايبر المدينة',
    themeLight: 'ورشة فاتحة',
    settingsAudioSection: 'الصوت والإحساس',
    settingsGameSection: 'اللعب',
    settingMusic: 'موسيقى هادية',
    settingMusicSub: 'نغمة خفيفة في الخلفية أثناء اللعب',
    settingSound: 'المؤثرات الصوتية',
    settingSoundSub: 'صوت الحيوط، حركة القطاطس، العجلة والفوز',
    settingHaptics: 'الاهتزاز اللمسي',
    settingHapticsSub: 'اهتزاز خفيف في التليفون مع كل حركة',
    settingWheel: 'عجلة البداية',
    settingWheelSub: 'تدوير عجلة القطاطس باش تعرف شكون يبدا',
    settingCoach: 'شاشة الإرشاد (لاعبين)',
    settingCoachSub: 'تذكير بالومض للسحب، التدوير وتثبيت الحيط',
    settingLanguage: 'لغة التطبيق',
    settingColors1v1: 'الألوان الافتراضية (1 ضد 1)',
    settingPlayer1Color: 'لاعب 1',
    settingPlayer2Color: 'لاعب 2 / بوت',
    settingsDone: 'حفظ',
  },
};
