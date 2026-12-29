import { stories } from "./stories/fr";
import type { Dictionary } from "./types";

const fr: Dictionary = {
  common: {
    tagline:
      "Entraînement à la lecture pour les personnes qui ont perdu une partie de leur champ visuel.",
    back: "Retour",
    startOver: "Recommencer",
    stop: "Arrêter",
    minutes: "{n} min",
    wpm: "{n} mots par minute",
    notSaved:
      "Impossible d'enregistrer sur cet appareil. Le temps d'entraînement et les résultats seront perdus quand vous quitterez la page.",
  },
  home: {
    text: "Texte",
    checkFirst: "Faites ce test avant de commencer l'entraînement pour voir vos progrès plus tard.",
    today: "{n} minutes sur 20 aujourd'hui",
    practiceHint:
      "Lisez une ligne de texte qui défile, jusqu'à 20 minutes par jour. Faites une pause quand vous voulez.",
    changeText: "Choisir un texte",
    independent: "Un projet indépendant fondé sur la recherche",
    check: "Faire le test",
    checkHint: "Trois textes courts, environ 3 minutes",
    checkMissed: "Faites un test maintenant pour voir vos progrès plus tard.",
    checkDue:
      "Vous avez pratiqué au moins 5 heures depuis le dernier test. C'est le bon moment pour en refaire un.",
    progress: "Mes progrès",
    settings: "Réglages",
    about: "À propos",
  },
  practice: {
    title: "Entraînement",
    steps: [
      "Le texte défile de droite à gauche sur une seule ligne.",
      "Lisez-le pendant qu'il défile. Ce n'est pas grave si vous manquez quelques mots.",
      "Touchez Moins vite ou Plus vite jusqu'à pouvoir tout juste suivre.",
      "Touchez le texte ou Pause quand vous voulez vous arrêter. L'application se souvient de l'endroit.",
    ],
    warning: "Arrêtez si vous avez des vertiges, des nausées ou mal à la tête.",
    start: "Démarrer",
    pause: "Pause",
    resume: "Continuer",
    speed: "Vitesse",
    slower: "Moins vite",
    faster: "Plus vite",
    size: "Taille du texte",
    smaller: "Plus petit",
    larger: "Plus grand",
    finished: "Vous êtes à la fin du texte.",
    next: "Texte suivant",
    readAgain: "Relire",
    undo: "Annuler",
    left: "Encore environ {n} min",
    doneToday: "Vous avez fait 20 minutes aujourd'hui. Bravo !",
  },
  texts: {
    title: "Choisir un texte",
    fresh: "Du nouveau",
    freshHint: "Recevez un texte de Wikipédia sur un sujet agréable.",
    yours: "Mes textes",
    stories: "Histoires",
    done: "Terminé",
    remove: "Supprimer",
    wikiTitle: "Trouver un sujet sur Wikipédia",
    wikiLabel: "Quel sujet vous intéresse ?",
    search: "Chercher",
    searching: "Recherche…",
    noResults: "Aucun résultat. Essayez un autre mot.",
    error: "Wikipédia ne répond pas. Vérifiez la connexion à Internet et réessayez.",
    ownTitle: "Ajouter votre propre texte",
    ownName: "Nom",
    ownText: "Collez le texte ici",
    ownSave: "Enregistrer et lire",
    full: "Il n'y a plus de place. Supprimez un texte et réessayez.",
    topics: ["Aurore polaire", "Tricot", "Chocolat", "Chien", "Phare"],
  },
  check: {
    title: "Vitesse de lecture",
    steps: [
      "Vous allez lire trois textes courts. Ils ne bougent pas.",
      "Appuyez sur Démarrer. Le texte apparaît après un compte à rebours de 3. Lisez-le une fois, à votre rythme habituel.",
      "Appuyez sur « Terminé » dès que vous arrivez à la fin.",
      "Répondez ensuite par oui ou par non à une question sur le texte.",
    ],
    sizeHint:
      "Choisissez une taille facile à lire. Gardez la même à chaque fois, pour pouvoir comparer les résultats.",
    sizePreview: "Aperçu",
    start: "Démarrer",
    textOf: "Texte {n} sur 3",
    getReady: "Préparez-vous",
    interrupted: "Vous avez été interrompu, ce texte recommence donc.",
    done: "Terminé",
    yes: "Oui",
    no: "Non",
    problem: "Un problème ?",
    result: "Votre vitesse de lecture",
    correct: "Bonnes réponses : {n} sur 3",
    previous: "La dernière fois : {n} mots par minute",
    previousSame: "La dernière fois avec ces textes : {n} mots par minute",
    resultHint:
      "La vitesse varie d'un jour à l'autre et d'un texte à l'autre. Ce qui compte, c'est l'évolution sur plusieurs semaines.",
    again: "Refaire le test",
    home: "Terminer",
  },
  progress: {
    title: "Mes progrès",
    total: "Entraînement total",
    checks: "Vitesse de lecture",
    none: "Pas encore de test.",
  },
  settings: {
    title: "Réglages",
    language: "Langue",
    appearance: "Apparence",
    system: "Comme l'appareil",
    light: "Clair",
    dark: "Sombre",
    data: "Vos données",
    backup: "Enregistrer dans un fichier",
    restore: "Charger un fichier",
    restoreExplain:
      "Le contenu du fichier remplace les textes, le temps d'entraînement et les résultats sur cet appareil. Cette action est irréversible.",
    restoreConfirm: "Oui, remplacer",
    restored: "Tout le contenu du fichier est maintenant ici.",
    restoreInvalid: "Ce fichier n'a pas été enregistré depuis Read-Right.",
    delete: "Tout supprimer",
    deleteExplain:
      "Supprime de cet appareil vos textes, votre temps d'entraînement et vos résultats. C'est définitif.",
    deleteConfirm: "Oui, supprimer",
    cancel: "Annuler",
  },
  install: {
    offer: "Read-Right en application, même sans connexion",
    title: "Installer l'application",
    why: "Elle s'ouvre alors comme les autres applications et fonctionne sans connexion.",
    button: "Installer",
    hide: "Masquer",
    ios: "Dans Safari, touchez Partager, puis « Sur l'écran d'accueil ». Si vous ne voyez pas Partager, touchez d'abord •••.",
    iosData:
      "L'application repart de zéro. Pour emporter ce que vous avez fait ici, enregistrez-le d'abord dans un fichier depuis les réglages, puis chargez ce fichier dans l'application.",
    menu: "Ouvrez le menu du navigateur et choisissez « Installer » ou « Ajouter à l'écran d'accueil », si vous le trouvez.",
  },
  about: {
    title: "À propos et sources",
    methodTitle: "Comment ça marche",
    method:
      "Quand une partie du champ visuel manque, il est plus difficile de voir le mot suivant ou de trouver le début de la ligne. Un texte qui défile sur le côté fait répéter aux yeux les petits mouvements utilisés pour lire. Cela ne fait pas revenir la vision perdue.",
    evidenceTitle: "Ce que dit la recherche",
    evidence:
      "Dans leur étude, des personnes ayant ce type de difficulté lisaient un texte ordinaire environ 15 % plus vite en moyenne après 5 heures d'entraînement. Un groupe de comparaison sans perte du champ visuel n'a pas progressé. L'étude portait sur un autre programme que celui-ci, et les participants n'étaient pas répartis au hasard.",
    limitsTitle: "Ce que ce n'est pas",
    limits:
      "C'est un outil d'entraînement, pas un dispositif médical, et il ne peut pas poser de diagnostic. Il n'a pas été testé dans une étude. Demandez à votre médecin ou à un spécialiste de la rééducation visuelle si cet entraînement vous convient. Consultez en urgence si votre vue change brusquement.",
    privacyTitle: "Vie privée",
    privacy:
      "Vos textes, votre temps d'entraînement et vos résultats restent sur cet appareil. Ils sont perdus si vous effacez les données du navigateur, et Safari les supprime après une semaine sans visite si l'application n'est pas sur l'écran d'accueil. Quand vous cherchez sur Wikipédia ou chargez un texte, Wikipédia peut voir ce que vous avez demandé.",
    credit:
      "La méthode s'appuie sur les recherches publiées par l'équipe du Read-Right original à University College London (UCL). Ce projet est indépendant : il n'est ni réalisé ni approuvé par UCL.",
    contactTitle: "Contact",
    contact:
      "Vous avez une question ou une suggestion, ou vous avez trouvé une erreur ? Le code est ouvert sur GitHub, où vous pouvez nous écrire en créant un ticket (« issue »). Tout ce qui y est écrit est public.",
  },
  starter: {
    title: "La clé du chalet",
    text: "Chaque été, Ingrid ramait jusqu'à la petite île où sa famille avait un chalet. La clé était toujours accrochée à un clou sous l'escalier. Cette année, le clou était vide. Elle chercha sous le paillasson, dans la remise à bois et dans les vieilles bottes près de la porte. Puis elle entendit un bruit sur le toit. Une pie était posée près de la cheminée avec quelque chose de brillant dans le bec. Ingrid posa un morceau de pain sur la marche et s'assit pour attendre. Au bout d'un moment, l'oiseau descendit, lâcha la clé et prit le pain. Depuis, il y a toujours une tranche de pain sur la marche, et la clé est toujours à son clou.",
  },
  stories,
  checkTexts: [
    {
      text: "Anna va au marché tous les samedis matin. Elle achète du pain, des pommes et un petit bouquet de fleurs. La semaine dernière, il pleuvait si fort que la plupart des étals étaient fermés. Elle est allée au café du coin et a parlé avec un vieil ami pendant deux heures.",
      question: "Anna est-elle allée au café ?",
      answer: true,
    },
    {
      text: "Notre voisin a un chien brun qui s'appelle Max. Chaque après-midi, il attend près du portail que les enfants rentrent de l'école. Un jour, il a couru sur la route et a disparu toute la nuit. Le matin, il était assis sur les marches, mouillé et très affamé.",
      question: "Le chien a-t-il disparu pendant une semaine entière ?",
      answer: false,
    },
    {
      text: "Le train pour la côte part à neuf heures. Pierre avait fait son sac la veille, mais il ne trouvait pas son billet. Il a cherché dans la cuisine, dans l'entrée et sous le lit. Enfin, il l'a trouvé dans le livre qu'il voulait lire pendant le voyage.",
      question: "Le billet était-il dans le livre ?",
      answer: true,
    },
    {
      text: "Ma grand-mère cultivait des tomates dans une petite serre derrière la maison. Elle les arrosait tôt le matin, avant que les autres se réveillent. En août, il y en avait tant qu'elle en donnait à toute la rue. Avec le reste, elle faisait de la soupe pour tout l'hiver.",
      question: "Cultivait-elle des carottes dans la serre ?",
      answer: false,
    },
    {
      text: "La bibliothèque de notre ville est dans une ancienne caserne de pompiers. Les grandes portes rouges sont encore là, et les enfants aiment lire dans le vieux camion. Le jeudi, il y a du café et du gâteau, et un auteur lit à voix haute. Il est souvent difficile de trouver une chaise libre.",
      question: "La bibliothèque est-elle dans une ancienne caserne ?",
      answer: true,
    },
    {
      text: "Deux frères ont passé trois ans à construire un bateau dans leur garage. Quand il a enfin été prêt, ils ont vu qu'il était trop large pour la porte. Ils ont dû abattre une partie du mur pour le sortir. Le bateau est maintenant au port, et le garage a une nouvelle fenêtre.",
      question: "Les frères ont-ils construit une voiture ?",
      answer: false,
    },
    {
      text: "Mon grand-père avait une grande horloge au mur de la cuisine. Elle avançait toujours de dix minutes, et personne ne pouvait la régler. Comme ça, disait-il, il n'était jamais en retard pour le bus. Quand il a déménagé, l'horloge l'a suivi, et elle n'est toujours pas à l'heure.",
      question: "L'horloge retardait-elle ?",
      answer: false,
    },
    {
      text: "Le boulanger de notre rue se lève à trois heures chaque nuit. À notre réveil, toute la rue sent le pain frais. Son chat gris dort sur une chaise à côté du four chaud. Sur le chemin de l'école, les enfants s'arrêtent toujours devant la vitrine pour le saluer.",
      question: "Le chat dort-il à côté du four ?",
      answer: true,
    },
    {
      text: "L'été dernier, nous avons campé près d'un petit lac. La première nuit, il a tant plu que l'eau est entrée dans la tente. Un fermier nous a vus et nous a laissés dormir dans la grange. Le matin, il y avait des œufs et du café, et nous sommes restés toute la semaine.",
      question: "Ont-ils dormi à l'hôtel ?",
      answer: false,
    },
    {
      text: "Maria avait tricoté une paire de gants rouges pour l'hiver. Un jour, elle en a perdu un dans le bus. Elle l'a cherché pendant une semaine et avait presque renoncé. Puis elle l'a vu à l'avant du bus, contre la vitre, où le chauffeur l'avait accroché pour elle.",
      question: "Maria a-t-elle retrouvé le gant ?",
      answer: true,
    },
    {
      text: "L'école a acheté un vieux piano dans une maison près de la rivière. Une des touches ne marchait pas, alors la maîtresse a ouvert le couvercle. Dedans, il y avait une lettre écrite par une fillette cent ans plus tôt. Elle est maintenant dans un cadre, au mur de la salle de musique.",
      question: "Y avait-il une lettre dans le piano ?",
      answer: true,
    },
    {
      text: "Deux sœurs tiennent un petit hôtel au bord de la mer. L'hiver, elles ont peu de clients, alors l'an dernier elles ont peint toutes les chambres. Chacune a sa propre couleur, et les clients choisissent celle qu'ils aiment. La chambre jaune plaît le plus, car elle a le soleil du matin.",
      question: "Toutes les chambres ont-elles la même couleur ?",
      answer: false,
    },
  ],
};

export default fr;
