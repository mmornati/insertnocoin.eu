// Every visible string of the site, in French and English.
// Values may hold a little inline HTML written here, never anything that comes from outside.

const GH = 'https://github.com/';

export const games = [
  {
    id: 'breach', url: 'https://breach.insertnocoin.eu/', repo: GH + 'breach-game/breach',
    shots: { fr: ['breach-1', 'breach-2-fr', 'breach-3'], en: ['breach-1', 'breach-2-en', 'breach-3'] },
  },
  {
    id: 'odilon', url: 'https://odilon.insertnocoin.eu/', repo: GH + 'mmornati/odilon',
    shots: { fr: ['odilon-1-fr', 'odilon-2', 'odilon-3', 'odilon-4', 'odilon-5'], en: ['odilon-1-en', 'odilon-2', 'odilon-3', 'odilon-4', 'odilon-5'] },
  },
  {
    id: 'hermetic', url: 'https://hermetic.insertnocoin.eu/', repo: GH + 'mmornati/hermetic',
    shots: { fr: ['hermetic-1', 'hermetic-2', 'hermetic-3', 'hermetic-4', 'hermetic-5'], en: ['hermetic-1', 'hermetic-2', 'hermetic-3', 'hermetic-4', 'hermetic-5'] },
  },
  {
    // The repository is still private: set `repo` once it is public and the site links to it by itself.
    id: 'deadbyheart', url: 'https://deadbyheart.insertnocoin.eu/', repo: null,
    shots: { fr: ['dbh-1', 'dbh-2', 'dbh-3'], en: ['dbh-1', 'dbh-2', 'dbh-3'] },
  },
];

export const text = {
  fr: {
    title: 'Insert No Coin : des jeux gratuits, pour toujours',
    description: 'Quatre jeux à ouvrir dans le navigateur, faits par un développeur qui teste des idées avec l’IA. Gratuits pour toujours, avec leur code source.',
    skip: 'Aller aux jeux',
    nav: { games: 'Les jeux', code: 'Le code', other: 'English', otherLabel: 'Read this page in English', sound: 'Son' },
    hero: {
      lead: 'Quatre jeux qui s’ouvrent dans le navigateur. Gratuits aujourd’hui, gratuits pour toujours, avec leur code source.',
      cta: 'Voir les jeux',
      coin: 'Insérer une pièce quand même',
    },
    refusals: [
      'Pièce refusée. Garde-la.',
      'Toujours non.',
      'La machine est formelle : c’est gratuit.',
      'Tu peux insister, elle aussi.',
      'Offre-toi plutôt un café.',
    ],
    screen: { credits: 'CRÉDITS', refused: 'REFUSÉE', press: 'APPUIE SUR JOUER' },
    why: {
      title: 'Garde ta pièce.',
      body: [
        'Je suis développeur depuis toujours, et les jeux n’ont jamais été bien loin. Aujourd’hui, j’utilise l’IA pour tester des choses, apprendre, faire des benchmarks et valider des concepts d’architecture logicielle. En faire des jeux, c’est ma façon d’y mettre un peu de fun.',
        'Je ne cherche pas à gagner de l’argent avec tout ça. Alors je les mets à disposition, gratuitement, avec le code source.',
      ],
      sign: 'Marco',
      facts: [['Prix', '0 €'], ['Durée de l’offre', 'Pour toujours'], ['À installer', 'Rien'], ['Code source', 'Fourni']],
    },
    source: 'Lire le code',
    soon: 'Code source bientôt en ligne',
    hood: 'Sous le capot',
    games: {
      breach: {
        name: 'BREACH', play: 'Jouer à BREACH', kind: 'Thriller de cybersécurité',
        pitch: 'Premier jour chez Ligne Rouge. On te confie NovaMind, une start-up remplie de chatbots et d’agents IA. Tu l’attaques, tu comprends, puis tu passes du côté de la défense.',
        facts: ['Dix missions, puis des saisons', 'Trois niveaux d’aide', 'Dès 16 ans'],
        hood: 'Le jeu rejoue ta propre attaque contre la règle de défense que tu viens de choisir. Tout est simulé : aucune commande ne sort du navigateur.',
        alt: 'Le bureau de BREACH : un terminal, une messagerie et la carte du réseau',
      },
      odilon: {
        name: 'Le Bureau des Objets Perdus', play: 'Jouer au Bureau des Objets Perdus', kind: 'Aventure point and click',
        pitch: 'Odilon voyage pour rendre ce que les gens ont perdu : un battant de cloche, un écho, une planète oubliée dans un bus. Il est incapable de mentir. Quand un mensonge l’arrangerait, il doit d’abord le rendre vrai.',
        facts: ['Huit épisodes', 'Impossible de mourir ou de rester bloqué'],
        hood: 'Un testeur automatique essaie chaque action depuis chaque situation, pour prouver qu’on peut toujours finir. Le moteur, lui, ne sait rien de l’histoire.',
        alt: 'Odilon devant la porte du village de Sursis-le-Haut',
      },
      hermetic: {
        name: 'Hermetic', play: 'Jouer à Hermetic', kind: 'Escape games en 3D',
        pitch: 'Une salle fermée par épisode : une station qui prend l’eau, une serre en orbite, une horloge arrêtée à une minute de minuit. À fouiller seul ou à deux, chacun avec sa moitié des indices.',
        facts: ['Dix salles', 'En solo ou à deux', 'Ordinateur et téléphone'],
        hood: 'Écrit avec Claude, pour voir jusqu’où une page web peut s’approcher d’une vraie salle. Les textures et les sons sortent du code, et il n’y a aucune étape de build.',
        alt: 'La station inondée d’Undersong, avec son grand hublot',
      },
      deadbyheart: {
        name: 'Dead by Heart', play: 'Jouer à Dead by Heart', kind: 'Action en 3D',
        pitch: 'Une balle te tue. La bataille recommence, exactement la même. Chaque obus et chaque train revient au même instant, alors tu apprends par cœur et tu y retournes.',
        facts: ['Trois batailles par jour', 'Les mêmes pour tout le monde', 'Ni e-mail, ni mot de passe'],
        hood: 'Le navigateur et le serveur partagent les mêmes règles, à 60 pas par seconde. Le serveur rejoue chaque vie avant d’accepter un score.',
        alt: 'Un soldat face à une machine géante devant la porte',
      },
    },
    code: {
      title: 'Le code est à toi aussi.',
      lead: 'Presque tout est déjà sur GitHub. Le reste arrive dès que j’ai fini de ranger les sources.',
      open: 'Voir sur GitHub',
      rows: {
        breach: ['TypeScript, React, xterm.js', 'Licence MIT'],
        odilon: ['TypeScript, PixiJS', 'Code sous licence MIT, dessins et textes réservés'],
        hermetic: ['JavaScript, three.js', 'Licence MIT'],
        deadbyheart: ['JavaScript, three.js, SQLite', 'En cours de nettoyage'],
      },
    },
    end: { title: 'Free play', lead: 'Aucune pièce, aucun compte à rebours. Choisis ta machine.', foot: 'Fait par Marco Mornati, avec de l’IA et beaucoup de plaisir.', github: 'GitHub', blog: 'Blog' },
  },

  en: {
    title: 'Insert No Coin: free games, forever',
    description: 'Four games that open in your browser, made by a developer who tests ideas with AI. Free forever, source code included.',
    skip: 'Skip to the games',
    nav: { games: 'Games', code: 'Code', other: 'Français', otherLabel: 'Lire cette page en français', sound: 'Sound' },
    hero: {
      lead: 'Four games that open in your browser. Free today, free forever, source code included.',
      cta: 'See the games',
      coin: 'Insert a coin anyway',
    },
    refusals: [
      'Coin refused. Keep it.',
      'Still no.',
      'The machine is quite clear: it’s free.',
      'You can insist. So can it.',
      'Get yourself a coffee instead.',
    ],
    screen: { credits: 'CREDITS', refused: 'REFUSED', press: 'JUST PRESS PLAY' },
    why: {
      title: 'Keep your coin.',
      body: [
        'I have always been a developer, and games have never been far away. These days I use AI to try things out, learn, run benchmarks and check software architecture ideas. Turning them into games is how I keep it fun.',
        'I’m not trying to make money from any of this. So here they are, free, with the source code.',
      ],
      sign: 'Marco',
      facts: [['Price', '€0'], ['Offer ends', 'Never'], ['To install', 'Nothing'], ['Source code', 'Included']],
    },
    source: 'Read the code',
    soon: 'Source code coming soon',
    hood: 'Under the hood',
    games: {
      breach: {
        name: 'BREACH', play: 'Play BREACH', kind: 'Cybersecurity thriller',
        pitch: 'First day at Ligne Rouge. Your target is NovaMind, a startup full of chatbots and AI agents. You attack it, you understand it, then you switch sides and defend it.',
        facts: ['Ten missions, then whole seasons', 'Three levels of help', 'Ages 16 and up'],
        hood: 'The game replays your own attack against the defence rule you just picked. Everything is simulated: no command ever leaves the browser.',
        alt: 'The BREACH desktop: a terminal, a messenger and the network map',
      },
      odilon: {
        name: 'The Lost Property Office', play: 'Play The Lost Property Office', kind: 'Point and click adventure',
        pitch: 'Odilon travels to return what people have lost: a bell clapper, an echo, a planet left on a bus. He cannot lie. When a lie would help, he first has to make it true.',
        facts: ['Eight episodes', 'You can’t die or get stuck'],
        hood: 'An automatic tester tries every action from every situation, to prove the game can always be finished. The engine itself knows nothing about the story.',
        alt: 'Odilon at the gate of the village of Sursis-le-Haut',
      },
      hermetic: {
        name: 'Hermetic', play: 'Play Hermetic', kind: '3D escape rooms',
        pitch: 'One sealed room per episode: a station taking on water, a greenhouse in orbit, a clock stopped at one minute to midnight. Search it alone, or as a pair with half the clues each.',
        facts: ['Ten rooms', 'Solo or for two', 'Desktop and phone'],
        hood: 'Written with Claude, to see how close a web page can get to a real escape room. Textures and sounds come out of the code, and there is no build step.',
        alt: 'The flooded station of Undersong, with its large porthole',
      },
      deadbyheart: {
        name: 'Dead by Heart', play: 'Play Dead by Heart', kind: '3D action',
        pitch: 'One bullet kills you. The battle starts again, exactly the same. Every shell and every train comes back at the same instant, so you learn it by heart and go again.',
        facts: ['Three battles a day', 'The same for everyone', 'No email, no password'],
        hood: 'Browser and server share the same rules, at 60 steps per second. The server replays every life before it accepts a score.',
        alt: 'A soldier facing a giant machine in front of the gate',
      },
    },
    code: {
      title: 'The code is yours too.',
      lead: 'Most of it is already on GitHub. The rest follows as soon as I have tidied up the sources.',
      open: 'View on GitHub',
      rows: {
        breach: ['TypeScript, React, xterm.js', 'MIT licence'],
        odilon: ['TypeScript, PixiJS', 'Code under MIT, drawings and texts reserved'],
        hermetic: ['JavaScript, three.js', 'MIT licence'],
        deadbyheart: ['JavaScript, three.js, SQLite', 'Being tidied up'],
      },
    },
    end: { title: 'Free play', lead: 'No coins, no countdown. Pick your machine.', foot: 'Made by Marco Mornati, with AI and a lot of fun.', github: 'GitHub', blog: 'Blog' },
  },
};
