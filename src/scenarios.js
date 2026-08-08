// Contenu du pilote. Chaque scénario = une mini-leçon de 5 minutes.
// `narration` est lu à voix haute via l'API Web Speech (gratuite, embarquée, hors-ligne).
export const scenarios = [
  {
    id: 'crise-marche',
    theme: 'Gérer une crise en public',
    level: 1,
    situation: "Au marché, votre enfant de 4 ans se jette au sol et hurle parce que vous refusez de lui acheter un jouet.",
    narration: "Voici une situation fréquente. Votre enfant hurle au marché parce que vous avez dit non. Que faites-vous ?",
    choices: [
      {
        text: "Je crie plus fort pour qu'il arrête",
        correct: false,
        feedback: "Crier ajoute de la tension et apprend à l'enfant que les cris sont la solution. Essayons une autre option."
      },
      {
        text: "Je m'accroupis à sa hauteur, je reste calme et je nomme ce qu'il ressent",
        correct: true,
        feedback: "Excellent choix. En restant calme et en nommant l'émotion (« je vois que tu es déçu »), vous aidez l'enfant à se calmer sans céder."
      },
      {
        text: "Je cède et j'achète le jouet pour que ça s'arrête",
        correct: false,
        feedback: "Céder soulage sur le moment mais renforce la crise la prochaine fois. Mieux vaut rester ferme et calme."
      }
    ]
  },
  {
    id: 'sans-cris-coups',
    theme: 'Communiquer sans crier ni frapper',
    level: 1,
    situation: "Votre enfant a encore renversé de l'eau sur le tapis après un avertissement.",
    narration: "Votre enfant a désobéi une nouvelle fois. Comment réagissez-vous, sans crier ni frapper ?",
    choices: [
      {
        text: "Je le corrige physiquement pour qu'il comprenne",
        correct: false,
        feedback: "La correction physique fait peur mais n'enseigne pas le bon comportement, et abîme la confiance."
      },
      {
        text: "Je respire, j'explique calmement la conséquence et je fais nettoyer ensemble",
        correct: true,
        feedback: "C'est la bonne approche : une conséquence liée à l'acte, expliquée calmement, apprend la responsabilité."
      },
      {
        text: "J'ignore complètement, ça n'a pas d'importance",
        correct: false,
        feedback: "Ignorer ne pose pas de limite claire. L'enfant a besoin de comprendre les conséquences de ses actes."
      }
    ]
  },
  {
    id: 'ado-communication',
    theme: 'Communiquer avec son adolescent',
    level: 2,
    situation: "Votre adolescent rentre tard sans prévenir et refuse de répondre à vos questions.",
    narration: "Votre adolescent rentre tard et se ferme. Comment ouvrir le dialogue ?",
    choices: [
      {
        text: "Je le punis immédiatement et j'interdis les sorties",
        correct: false,
        feedback: "Une punition immédiate sans dialogue renforce souvent le silence et la distance."
      },
      {
        text: "J'attends un moment calme puis je pose des questions ouvertes, sans juger",
        correct: true,
        feedback: "Très bien. Choisir le bon moment et poser des questions ouvertes favorise la confiance et la sincérité."
      },
      {
        text: "Je ne dis rien, de peur de le braquer",
        correct: false,
        feedback: "Le silence total prive l'ado d'un cadre. Il a besoin de sentir que vous êtes présent et attentif."
      }
    ]
  }
];

export const languages = [
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' },
  { code: 'ff', label: 'Fulfulde (pilote)' },
  { code: 'ew', label: 'Ewondo (pilote)' }
];
