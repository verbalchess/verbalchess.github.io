
// ChatGPT prompts

/*

// file letters
i would like a json array with the english letters a through h as element "en" and their spanish names as the element "es", french as "fr", german as "de", the italian as "it", the portuguese as "pt"

// array of words into 5 languages
This is a json array of English words. Please translate them into collequial language for use in a chess app. The result should be a new json array with each array entry being an object where the English word is the "en" element and the Spanish word is the "es” element, French in the "fr" element, German in the "de" element, Italian in the "it" element and Portuguese in the "pt"

*/

/*

{ "en": "a", "es": "a", "fr": "a", "de": "a", "it": "a", "pt": "a" },
  { "en": "b", "es": "be", "fr": "bé", "de": "be", "it": "bi", "pt": "bê" },
  { "en": "c", "es": "ce", "fr": "cé", "de": "ze", "it": "ci", "pt": "cê" },
  { "en": "d", "es": "de", "fr": "dé", "de": "de", "it": "di", "pt": "dê" },
  { "en": "e", "es": "e", "fr": "e", "de": "e", "it": "e", "pt": "ê" },
  { "en": "f", "es": "efe", "fr": "effe", "de": "ef", "it": "effe", "pt": "efe" },
  { "en": "g", "es": "ge", "fr": "gé", "de": "ge", "it": "gi", "pt": "gê" },
  { "en": "h", "es": "hache", "fr": "hache", "de": "ha", "it": "acca", "pt": "agá" }
*/

const completeWordlist = [
 "return",
 "delete",
 "a",
 "abort",
 "accept",
 "decline",
 "invite",
 "account",
 "address",
 "alfa",
 "and",
 "anna",
 "annual",
 "arena",
 "as",
 "at",
 "back",
 "b",
 "bella",
 "bishop",
 "black",
 "blind",
 "blindfold",
 "blindness",
 "board",
 "bravo",
 "cancel",
 "capture",
 "captures",
 "castle",
 "cesar",
 "challenge",
 "charlie",
 "chess",
 "claim",
 "color",
 "colors",
 "command",
 "computer",
 "confirm",
 "connect",
 "contact",
 "continue",
 "control",
 "coordinate",
 "coordinates",
 "correspondence",
 "d",
 "david",
 "day",
 "days",
 "delta",
 "describe",
 "difficulty",
 "disc",
 "disconnect",
 "discs",
 "done",
 "down",
 "draw",
 "e",
 "echo",
 "eight",
 "eighteen",
 "eighty",
 "eleven",
 "email",
 "empty",
 "end",
 "engine",
 "engines",
 "english",
 "eva",
 "explain",
 "export",
 "f",
 "felix",
 "fifteen",
 "fifty",
 "file",
 "five",
 "for",
 "forty",
 "four",
 "fourteen",
 "fox",
 "foxtrot",
 "french",
 "g",
 "game",
 "games",
 "general",
 "german",
 "go",
 "golf",
 "gustav",
 "h",
 "hector",
 "history",
 "hotel",
 "ignore",
 "in",
 "increment",
 "inside",
 "italian",
 "join",
 "keyword",
 "king",
 "knight",
 "landing",
 "language",
 "languages",
 "last",
 "leave",
 "lee",
 "left",
 "letters",
 "line",
 "listen",
 "locate",
 "log",
 "long",
 "maximum",
 "minutes",
 "month",
 "monthly",
 "move",
 "moves",
 "mute",
 "my",
 "names",
 "new",
 "next",
 "nine",
 "nineteen",
 "ninety",
 "no",
 "none",
 "odds",
 "off",
 "offer",
 "offered",
 "on",
 "one",
 "open",
 "opponent",
 "option",
 "options",
 "outside",
 "pawn",
 "perpetual",
 "piece",
 "pieces",
 "play",
 "player",
 "portuguese",
 "practice",
 "previous",
 "queen",
 "random",
 "rank",
 "rapid",
 "rated",
 "recognizer",
 "refresh",
 "register",
 "regular",
 "remember",
 "repeat",
 "replay",
 "resign",
 "reveal",
 "revert",
 "review",
 "right",
 "robot",
 "rook",
 "scroll",
 "sec",
 "second",
 "c",
 "set",
 "seven",
 "seventeen",
 "seventy",
 "short",
 "show",
 "side",
 "sign",
 "six",
 "sixteen",
 "sixty",
 "skill",
 "spanish",
 "speaking",
 "speech",
 "square",
 "start",
 "strength",
 "subscriber",
 "system",
 "take",
 "takes",
 "ten",
 "terms",
 "thirteen",
 "thirty",
 "three",
 "time",
 "tournament",
 "translated",
 "twelve",
 "twenty",
 "two",
 "up",
 "update",
 "verify",
 "voice",
 "voices",
 "white",
 "words",
 "yes",
 "you",
 "zero",
 "total",
 "blitz",
 "classical",
 "daily",
 "analyze",
 "year",
 "rewind",
 "about",
 "minute",
 "hour",
 "hours",
 "says",
 "fill",
 "border",
 "arrow",
 "blue",
 "yellow",
 "green",
 "red",
 "student",
 "test",
 "password",
 "students"
] 

const rawJson = [
    {
        "en": "init",
        "es": "inicio",
        "fr": "début",
        "de": "Start",
        "it": "inizio",
        "pt": "início"
    },
    {
        "en": "trim",
        "es": "recortar",
        "fr": "élaguer",
        "de": "kürzen",
        "it": "pota",
        "pt": "podar"
    },
    {
        "en": "viewer",
        "es": "visor",
        "fr": "visionneuse",
        "de": "Ansicht",
        "it": "visualizzatore",
        "pt": "visualizador"
    },
    {
        "en": "forward",
        "es": "adelante",
        "fr": "avancer",
        "de": "vor",
        "it": "avanti",
        "pt": "avançar"
    },
    {
        "en": "comments",
        "es": "comentarios",
        "fr": "commentaires",
        "de": "Kommentare",
        "it": "commenti",
        "pt": "comentários"
    },
    {
        "en": "manager",
        "es": "gestor",
        "fr": "gestionnaire",
        "de": "Verwaltung",
        "it": "gestore",
        "pt": "gestor"
    },
    {
        "en": "builder",
        "es": "constructor",
        "fr": "constructeur",
        "de": "Aufbau",
        "it": "costruttore",
        "pt": "construtor"
    },
    {
        "en": "score",
        "es": "puntuación",
        "fr": "score",
        "de": "Bewertung",
        "it": "punteggio",
        "pt": "avaliação"
    },
    {
        "en": "lines",
        "es": "líneas",
        "fr": "lignes",
        "de": "Linien",
        "it": "linee",
        "pt": "linhas"
    },
    {
        "en": "filter",
        "es": "filtro",
        "fr": "filtre",
        "de": "Filter",
        "it": "filtro",
        "pt": "filtro"
    },
    {
        "en": "rep",
        "es": "rep",
        "fr": "rép",
        "de": "Rep",
        "it": "rep",
        "pt": "rep"
    },
    {
        "en": "coverage",
        "es": "cobertura",
        "fr": "couverture",
        "de": "Abdeckung",
        "it": "copertura",
        "pt": "cobertura"
    },
    {
        "en": "tree",
        "es": "árbol",
        "fr": "arbre",
        "de": "Baum",
        "it": "albero",
        "pt": "árvore"
    },
    {
        "en": "graph",
        "es": "gráfico",
        "fr": "graphique",
        "de": "Grafik",
        "it": "grafico",
        "pt": "gráfico"
    },
    {
        "en": "comment",
        "es": "comentario",
        "fr": "commentaire",
        "de": "Kommentar",
        "it": "commento",
        "pt": "comentário"
    },
    {
        "en": "build",
        "es": "construir",
        "fr": "construire",
        "de": "aufbauen",
        "it": "costruisci",
        "pt": "construir"
    },
    {
        "en": "drill",
        "es": "práctica",
        "fr": "entraînement",
        "de": "Training",
        "it": "allenamento",
        "pt": "treino"
    },
    {
        "en": "lock",
        "es": "bloquear",
        "fr": "verrouiller",
        "de": "sperren",
        "it": "blocca",
        "pt": "bloquear"
    },
    {
        "en": "locked",
        "es": "bloqueado",
        "fr": "verrouillé",
        "de": "gesperrt",
        "it": "bloccato",
        "pt": "bloqueado"
    },
    {
        "en": "add",
        "es": "añadir",
        "fr": "ajouter",
        "de": "hinzufügen",
        "it": "aggiungi",
        "pt": "adicionar"
    },
    {
        "en": "edit",
        "es": "editar",
        "fr": "modifier",
        "de": "bearbeiten",
        "it": "modifica",
        "pt": "editar"
    },
    {
        "en": "copy",
        "es": "copiar",
        "fr": "copier",
        "de": "kopieren",
        "it": "copia",
        "pt": "copiar"
    },
    {
        "en": "deleted",
        "es": "borrado",
        "fr": "supprimé",
        "de": "gelöscht",
        "it": "eliminato",
        "pt": "apagado"
    },
    {
        "en": "repertoires",
        "es": "repertorios",
        "fr": "répertoires",
        "de": "Repertoire",
        "it": "repertori",
        "pt": "repertório"
    },
    {
        "en": "repertoire",
        "es": "repertorio",
        "fr": "répertoire",
        "de": "Repertoire",
        "it": "repertorio",
        "pt": "repertório"
    },
    {
        "en": "percent",
        "es": "porcentaje",
        "fr": "pourcentage",
        "de": "Prozent",
        "it": "percentuale",
        "pt": "porcentagem"
    },
    {
        "en": "target",
        "es": "objetivo",
        "fr": "objectif",
        "de": "Ziel",
        "it": "obiettivo",
        "pt": "meta"
    },
    {
        "en": "thousand",
        "es": "mil",
        "fr": "mille",
        "de": "tausend",
        "it": "mille",
        "pt": "mil"
    },
    {
        "en": "hundred",
        "es": "cien",
        "fr": "cent",
        "de": "hundert",
        "it": "cento",
        "pt": "cem"
    },
    {
        "en": "band",
        "es": "franja",
        "fr": "tranche",
        "de": "Band",
        "it": "fascia",
        "pt": "faixa"
    },
    {
        "en": "persona",
        "es": "personaje",
        "fr": "personnage",
        "de": "Persönlichkeit",
        "it": "personaggio",
        "pt": "persona"
    },
    {
        "en": "fen",
        "es": "fen",
        "fr": "fen",
        "de": "fen",
        "it": "fen",
        "pt": "fen"
    },
    {
        "en": "ask",
        "es": "preguntar",
        "fr": "demander",
        "de": "fragen",
        "it": "chiedi",
        "pt": "perguntar"
    },
    {
        "en": "beginner",
        "es": "principiante",
        "fr": "débutant",
        "de": "Anfänger",
        "it": "principiante",
        "pt": "iniciante"
    },
    {
        "en": "plus",
        "es": "más",
        "fr": "plus",
        "de": "plus",
        "it": "più",
        "pt": "mais"
    },
    {
        "en": "intermediate",
        "es": "intermedio",
        "fr": "intermédiaire",
        "de": "Fortgeschrittene",
        "it": "intermedio",
        "pt": "intermediário"
    },
    {
        "en": "expert",
        "es": "experto",
        "fr": "expert",
        "de": "Experte",
        "it": "esperto",
        "pt": "especialista"
    },
    {
        "en": "master",
        "es": "maestro",
        "fr": "maître",
        "de": "Meister",
        "it": "maestro",
        "pt": "mestre"
    },
    {
        "en": "helpful",
        "es": "amable",
        "fr": "bienveillant",
        "de": "hilfsbereit",
        "it": "gentile",
        "pt": "prestativo"
    },
    {
        "en": "park",
        "es": "parque",
        "fr": "parc",
        "de": "Park",
        "it": "parco",
        "pt": "parque"
    },
    {
        "en": "hustler",
        "es": "tramposo",
        "fr": "arnaqueur",
        "de": "Abzocker",
        "it": "imbroglione",
        "pt": "malandro"
    },
    {
        "en": "kid",
        "es": "niño",
        "fr": "enfant",
        "de": "Kind",
        "it": "bambino",
        "pt": "criança"
    },
    {
        "en": "coach",
        "es": "entrenador",
        "fr": "entraîneur",
        "de": "Trainer",
        "it": "allenatore",
        "pt": "treinador"
    },
    {
        "en": "stern",
        "es": "severo",
        "fr": "sévère",
        "de": "streng",
        "it": "severo",
        "pt": "severo"
    },
    {
        "en": "soviet",
        "es": "soviética",
        "fr": "soviétique",
        "de": "sowjetische",
        "it": "sovietica",
        "pt": "soviética"
    },
    {
        "en": "school",
        "es": "escuela",
        "fr": "école",
        "de": "Schule",
        "it": "scuola",
        "pt": "escola"
    },
    {
        "en": "swashbuckling",
        "es": "espadachín",
        "fr": "panache",
        "de": "verwegen",
        "it": "spavaldo",
        "pt": "espadachim"
    },
    {
        "en": "morphy",
        "es": "morphy",
        "fr": "morphy",
        "de": "morphy",
        "it": "morphy",
        "pt": "morphy"
    },
    {
        "en": "shakespeare",
        "es": "shakespeare",
        "fr": "shakespeare",
        "de": "shakespeare",
        "it": "shakespeare",
        "pt": "shakespeare"
    },
    {
        "en": "decline",
        "es": "rechazar",
        "fr": "refuser",
        "de": "ablehnen",
        "it": "rifiuta",
        "pt": "recusar"
    },
    {
        "en": "clock",
        "es": "reloj",
        "fr": "pendule",
        "de": "Uhr",
        "it": "orologio",
        "pt": "relógio"
    },
    {
        "en": "invite",
        "es": "invitar",
        "fr": "inviter",
        "de": "einladen",
        "it": "invitare",
        "pt": "convidar"
    },
    {
        "en": "link",
        "es": "enlace",
        "fr": "lien",
        "de": "Link",
        "it": "link",
        "pt": "link"
    },
    {
        "en": "copied",
        "es": "copiado",
        "fr": "copié",
        "de": "kopiert",
        "it": "copiato",
        "pt": "copiado"
    },
    {
        "en": "per",
        "es": "por",
        "fr": "par",
        "de": "pro",
        "it": "per",
        "pt": "por"
    },
    {
        "en": "use",
        "es": "usar",
        "fr": "utiliser",
        "de": "verwenden",
        "it": "usare",
        "pt": "usar"
    },
    {
        "en": "blindfold",
        "es": "ciegas",
        "fr": "aveugle",
        "de": "blind",
        "it": "bendato",
        "pt": "venda"
    },
    {
        "en": "command",
        "es": "comando",
        "fr": "commande",
        "de": "befehl",
        "it": "comando",
        "pt": "comando"
    },
    {
        "en": "computer",
        "es": "computadora",
        "fr": "ordinateur",
        "de": "Computer",
        "it": "computer",
        "pt": "computador"
    },
    {
        "en": "continue",
        "es": "continuar",
        "fr": "continuer",
        "de": "weiter",
        "it": "continua",
        "pt": "continuar"
    },
    {
        "en": "done",
        "es": "hecho",
        "fr": "terminé",
        "de": "fertig",
        "it": "fatto",
        "pt": "concluído"
    },
    {
        "en": "down",
        "es": "abajo",
        "fr": "bas",
        "de": "unten",
        "it": "giù",
        "pt": "baixo"
    },
    {
        "en": "end",
        "es": "fin",
        "fr": "fin",
        "de": "Ende",
        "it": "fine",
        "pt": "fim"
    },
    {
        "en": "game",
        "es": "partida",
        "fr": "partie",
        "de": "Spiel",
        "it": "partita",
        "pt": "jogo"
    },
    {
        "en": "history",
        "es": "historial",
        "fr": "historique",
        "de": "Verlauf",
        "it": "cronologia",
        "pt": "histórico"
    },
    {
        "en": "in",
        "es": "en",
        "fr": "dans",
        "de": "in",
        "it": "in",
        "pt": "em"
    },
    {
        "en": "log",
        "es": "registro",
        "fr": "journal",
        "de": "Protokoll",
        "it": "registro",
        "pt": "registro"
    },
    {
        "en": "scroll",
        "es": "desplazar",
        "fr": "faire défiler",
        "de": "scrollen",
        "it": "scorri",
        "pt": "rolar"
    },
    {
        "en": "up",
        "es": "arriba",
        "fr": "haut",
        "de": "oben",
        "it": "su",
        "pt": "cima"
    },
    {
        "en": "sign",
        "es": "firma",
        "fr": "signature",
        "de": "Anmelden",
        "it": "accedi",
        "pt": "entrar"
    },
    {
        "en": "previous",
        "es": "anterior",
        "fr": "précédent",
        "de": "vorherig",
        "it": "precedente",
        "pt": "anterior"
    },
    {
        "en": "register",
        "es": "registrarse",
        "fr": "registre",
        "de": "registrieren",
        "it": "registrati",
        "pt": "cadastrar"
    },
    {
        "en": "my",
        "es": "mi",
        "fr": "mon",
        "de": "mein",
        "it": "mio",
        "pt": "meu"
    },
    {
        "en": "account",
        "es": "cuenta",
        "fr": "compte",
        "de": "Konto",
        "it": "account",
        "pt": "conta"
    },
    {
        "en": "options",
        "es": "opciones",
        "fr": "options",
        "de": "Optionen",
        "it": "opzioni",
        "pt": "opções"
    },
    {
        "en": "replay",
        "es": "repetición",
        "fr": "rejouer",
        "de": "wiedergeben",
        "it": "ripeti",
        "pt": "repetir"
    },
    {
        "en": "reveal",
        "es": "revelar",
        "fr": "révéler",
        "de": "zeigen",
        "it": "mostra",
        "pt": "revelar"
    },
    {
        "en": "revert",
        "es": "revertir",
        "fr": "revenir",
        "de": "verbergen",
        "it": "ripristina",
        "pt": "reverter"
    },
    {
        "en": "review",
        "es": "revisión",
        "fr": "révision",
        "de": "überprüfen",
        "it": "revisiona",
        "pt": "revisar"
    },
    {
        "en": "start",
        "es": "iniciar",
        "fr": "commencer",
        "de": "starten",
        "it": "inizia",
        "pt": "iniciar"
    },
    {
        "en": "takeback",
        "es": "retirar jugada",
        "fr": "reprendre",
        "de": "Rücknahme",
        "it": "annulla",
        "pt": "desfazer"
    },
    {
        "en": "equal",
        "es": "igual",
        "fr": "égal",
        "de": "gleich",
        "it": "uguale",
        "pt": "igual"
    },
    {
        "en": "explain",
        "es": "explicar",
        "fr": "expliquer",
        "de": "erklären",
        "it": "spiega",
        "pt": "explicar"
    },
    {
        "en": "play",
        "es": "jugar",
        "fr": "jouer",
        "de": "spielen",
        "it": "gioca",
        "pt": "jogar"
    },
    {
        "en": "lee",
        "es": "lee",
        "fr": "lee",
        "de": "lee",
        "it": "lee",
        "pt": "lee"
    },
    {
        "en": "chess",
        "es": "ajedrez",
        "fr": "échecs",
        "de": "Schach",
        "it": "scacchi",
        "pt": "xadrez"
    },
    {
        "en": "engine",
        "es": "motor",
        "fr": "moteur",
        "de": "Engine",
        "it": "motore",
        "pt": "motor"
    },
    {
        "en": "engines",
        "es": "máquina",
        "fr": "moteurs",
        "de": "Engines",
        "it": "motori",
        "pt": "motores"
    },
    {
        "en": "ignore",
        "es": "ignorar",
        "fr": "ignorer",
        "de": "ignorieren",
        "it": "ignora",
        "pt": "ignorar"
    },
    {
        "en": "mute",
        "es": "silenciar",
        "fr": "muet",
        "de": "stumm",
        "it": "muto",
        "pt": "silenciar"
    },
    {
        "en": "listen",
        "es": "escuchar",
        "fr": "écouter",
        "de": "zuhören",
        "it": "ascolta",
        "pt": "ouvir"
    },
    {
        "en": "show",
        "es": "mostrar",
        "fr": "afficher",
        "de": "anzeigen",
        "it": "mostra",
        "pt": "mostrar"
    },
    {
        "en": "landing",
        "es": "inicio",
        "fr": "accueil",
        "de": "Startseite",
        "it": "pagina iniziale",
        "pt": "inicial"
    },
    {
        "en": "on",
        "es": "en",
        "fr": "activé",
        "de": "ein",
        "it": "acceso",
        "pt": "ligado"
    },
    {
        "en": "line",
        "es": "línea",
        "fr": "ligne",
        "de": "Linie",
        "it": "linea",
        "pt": "linha"
    },
    {
        "en": "lichess",
        "es": "lichess",
        "fr": "lichess",
        "de": "lichess",
        "it": "lichess",
        "pt": "lichess"
    },
    {
        "en": "combined",
        "es": "combinado",
        "fr": "combiné",
        "de": "kombiniert",
        "it": "combinato",
        "pt": "combinado"
    },
    {
        "en": "loose",
        "es": "sueltas",
        "fr": "défense",
        "de": "ungedeckte",
        "it": "indifesi",
        "pt": "soltas"
    },
    {
        "en": "forks",
        "es": "horquillas",
        "fr": "fourchettes",
        "de": "Gabeln",
        "it": "forchette",
        "pt": "garfos"
    },
    {
        "en": "whole",
        "es": "enteras",
        "fr": "entières",
        "de": "ganze",
        "it": "intere",
        "pt": "inteiras"
    },
    {
        "en": "online",
        "es": "online",
        "fr": "online",
        "de": "online",
        "it": "online",
        "pt": "online"
    },
    {
        "en": "verbal",
        "es": "verbal",
        "fr": "verbal",
        "de": "verbal",
        "it": "verbale",
        "pt": "verbal"
    },
    {
        "en": "signin",
        "es": "iniciar sesión",
        "fr": "connexion",
        "de": "Anmelden",
        "it": "accedi",
        "pt": "entrar"
    },
    {
        "en": "preferences",
        "es": "preferencias",
        "fr": "préférences",
        "de": "Einstellungen",
        "it": "preferenze",
        "pt": "preferências"
    },
    {
        "en": "support",
        "es": "soporte",
        "fr": "support",
        "de": "Support",
        "it": "supporto",
        "pt": "suporte"
    },
    {
        "en": "page",
        "es": "página",
        "fr": "page",
        "de": "Seite",
        "it": "pagina",
        "pt": "página"
    },
    {
        "en": "new",
        "es": "nuevo",
        "fr": "nouveau",
        "de": "neu",
        "it": "nuovo",
        "pt": "novo"
    },
    {
        "en": "info",
        "es": "información",
        "fr": "info",
        "de": "Info",
        "it": "info",
        "pt": "informações"
    },
    {
        "en": "option",
        "es": "opción",
        "fr": "option",
        "de": "Option",
        "it": "opzione",
        "pt": "opção"
    },
    {
        "en": "take",
        "es": "tomar",
        "fr": "prendre",
        "de": "nehmen",
        "it": "prendi",
        "pt": "pegar"
    },
    {
        "en": "back",
        "es": "atrás",
        "fr": "retour",
        "de": "zurück",
        "it": "indietro",
        "pt": "voltar"
    },
    {
        "en": "repeat",
        "es": "repetir",
        "fr": "répéter",
        "de": "wiederholen",
        "it": "ripeti",
        "pt": "repetir"
    },
    {
        "en": "describe",
        "es": "describir",
        "fr": "décrire",
        "de": "beschreiben",
        "it": "descrivi",
        "pt": "descrever"
    },
    {
        "en": "at",
        "es": "en",
        "fr": "à",
        "de": "bei",
        "it": "a",
        "pt": "em"
    },
    {
        "en": "move",
        "es": "movimiento",
        "fr": "coup",
        "de": "Zug",
        "it": "mossa",
        "pt": "mover"
    },
    {
        "en": "takes",
        "es": "por toma captura",
        "fr": "capture",
        "de": "nimmt",
        "it": "prende",
        "pt": "toma"
    },
    {
        "en": "capture",
        "es": "capturar",
        "fr": "capturer",
        "de": "schlagen",
        "it": "cattura",
        "pt": "capturar"
    },
    {
        "en": "captures",
        "es": "captura",
        "fr": "captures",
        "de": "schlägt",
        "it": "catture",
        "pt": "captura"
    },
    {
        "en": "castle",
        "es": "enroque",
        "fr": "roque",
        "de": "rochade",
        "it": "arrocco",
        "pt": "roque"
    },
    {
        "en": "side",
        "es": "lado",
        "fr": "côté",
        "de": "Seite",
        "it": "lato",
        "pt": "lado"
    },
    {
        "en": "short",
        "es": "corto",
        "fr": "court",
        "de": "kurz",
        "it": "corto",
        "pt": "curto"
    },
    {
        "en": "long",
        "es": "largo",
        "fr": "long",
        "de": "lang",
        "it": "lungo",
        "pt": "longo"
    },
    {
        "en": "rook",
        "es": "torre",
        "fr": "tour",
        "de": "Turm",
        "it": "torre",
        "pt": "torre"
    },
    {
        "en": "bishop",
        "es": "alfil",
        "fr": "fou",
        "de": "Läufer",
        "it": "alfiere",
        "pt": "bispo"
    },
    {
        "en": "knight",
        "es": "caballo",
        "fr": "cavalier",
        "de": "Springer",
        "it": "cavallo",
        "pt": "cavalo"
    },
    {
        "en": "king",
        "es": "rey",
        "fr": "roi",
        "de": "König",
        "it": "re",
        "pt": "rei"
    },
    {
        "en": "queen",
        "es": "dama",
        "fr": "dame",
        "de": "Dame",
        "it": "donna",
        "pt": "rainha"
    },
    {
        "en": "pawn",
        "es": "peón",
        "fr": "pion",
        "de": "Bauer",
        "it": "pedone",
        "pt": "peão"
    },
    {
        "en": "alfa",
        "es": "alfa",
        "fr": "alfa",
        "de": "alfa",
        "it": "alfa",
        "pt": "alfa"
    },
    {
        "en": "bravo",
        "es": "bravo",
        "fr": "bravo",
        "de": "bravo",
        "it": "bravo",
        "pt": "bravo"
    },
    {
        "en": "charlie",
        "es": "charlie",
        "fr": "charlie",
        "de": "charlie",
        "it": "charlie",
        "pt": "charlie"
    },
    {
        "en": "delta",
        "es": "delta",
        "fr": "delta",
        "de": "delta",
        "it": "delta",
        "pt": "delta"
    },
    {
        "en": "echo",
        "es": "eco",
        "fr": "écho",
        "de": "echo",
        "it": "echo",
        "pt": "eco"
    },
    {
        "en": "fox",
        "es": "fox",
        "fr": "fox",
        "de": "fuchs",
        "it": "fox",
        "pt": "raposa"
    },
    {
        "en": "foxtrot",
        "es": "foca",
        "fr": "foxtrot",
        "de": "foxtrott",
        "it": "foxtrot",
        "pt": "foxtrot"
    },
    {
        "en": "golf",
        "es": "golf",
        "fr": "golf",
        "de": "golf",
        "it": "golf",
        "pt": "golf"
    },
    {
        "en": "hotel",
        "es": "hotel",
        "fr": "hôtel",
        "de": "hotel",
        "it": "hotel",
        "pt": "hotel"
    },
    {
        "en": "anna",
        "es": "ana",
        "fr": "anna",
        "de": "anna",
        "it": "anna",
        "pt": "anna"
    },
    {
        "en": "bella",
        "es": "bella",
        "fr": "bella",
        "de": "bella",
        "it": "bella",
        "pt": "bella"
    },
    {
        "en": "cesar",
        "es": "césar",
        "fr": "césar",
        "de": "cesar",
        "it": "cesar",
        "pt": "césar"
    },
    {
        "en": "david",
        "es": "david",
        "fr": "david",
        "de": "david",
        "it": "david",
        "pt": "david"
    },
    {
        "en": "eva",
        "es": "eva",
        "fr": "eva",
        "de": "eva",
        "it": "eva",
        "pt": "eva"
    },
    {
        "en": "felix",
        "es": "félix",
        "fr": "félix",
        "de": "felix",
        "it": "felix",
        "pt": "félix"
    },
    {
        "en": "gustav",
        "es": "gustavo",
        "fr": "gustave",
        "de": "gustav",
        "it": "gustav",
        "pt": "gustav"
    },
    {
        "en": "hector",
        "es": "héctor",
        "fr": "hector",
        "de": "hector",
        "it": "hector",
        "pt": "hector"
    },
    {
        "en": "zero",
        "es": "cero",
        "fr": "zéro",
        "de": "null",
        "it": "zero",
        "pt": "zero"
    },
    {
        "en": "one",
        "es": "uno",
        "fr": "un",
        "de": "eins",
        "it": "uno",
        "pt": "um"
    },
    {
        "en": "two",
        "es": "dos",
        "fr": "deux",
        "de": "zwei",
        "it": "due",
        "pt": "dois"
    },
    {
        "en": "three",
        "es": "tres",
        "fr": "trois",
        "de": "drei",
        "it": "tre",
        "pt": "três"
    },
    {
        "en": "four",
        "es": "cuatro",
        "fr": "quatre",
        "de": "vier",
        "it": "quattro",
        "pt": "quatro"
    },
    {
        "en": "five",
        "es": "cinco",
        "fr": "cinq",
        "de": "fünf",
        "it": "cinque",
        "pt": "cinco"
    },
    {
        "en": "six",
        "es": "seis",
        "fr": "six",
        "de": "sechs",
        "it": "sei",
        "pt": "seis"
    },
    {
        "en": "seven",
        "es": "siete",
        "fr": "sept",
        "de": "sieben",
        "it": "sette",
        "pt": "sete"
    },
    {
        "en": "eight",
        "es": "ocho",
        "fr": "huit",
        "de": "acht",
        "it": "otto",
        "pt": "oito"
    },
    {
        "en": "black",
        "es": "negras",
        "fr": "noir",
        "de": "schwarz",
        "it": "nero",
        "pt": "preto"
    },
    {
        "en": "white",
        "es": "blancas",
        "fr": "blanc",
        "de": "weiß",
        "it": "bianco",
        "pt": "branco"
    },
    {
        "en": "rank",
        "es": "fila",
        "fr": "rang",
        "de": "Reihe",
        "it": "riga",
        "pt": "fileira"
    },
    {
        "en": "file",
        "es": "columna",
        "fr": "colonne",
        "de": "Spalte",
        "it": "colonna",
        "pt": "coluna"
    },
    {
        "en": "square",
        "es": "casilla",
        "fr": "case",
        "de": "Feld",
        "it": "casella",
        "pt": "casa"
    },
    {
        "en": "locate",
        "es": "localizar",
        "fr": "localiser",
        "de": "finden",
        "it": "localizza",
        "pt": "localizar"
    },
    {
        "en": "empty",
        "es": "vacía",
        "fr": "vide",
        "de": "leer",
        "it": "vuoto",
        "pt": "vazio"
    },
    {
        "en": "next",
        "es": "siguiente",
        "fr": "suivant",
        "de": "nächste",
        "it": "successivo",
        "pt": "próximo"
    },
    {
        "en": "general",
        "es": "general",
        "fr": "général",
        "de": "allgemein",
        "it": "generale",
        "pt": "geral"
    },
    {
        "en": "blindness",
        "es": "ceguera",
        "fr": "cécité",
        "de": "Blindheit",
        "it": "cecità",
        "pt": "cegueira"
    },
    {
        "en": "difficulty",
        "es": "dificultad",
        "fr": "difficulté",
        "de": "Schwierigkeit",
        "it": "difficoltà",
        "pt": "dificuldade"
    },
    {
        "en": "blind",
        "es": "ciego",
        "fr": "aveugle",
        "de": "blind",
        "it": "cieco",
        "pt": "cego"
    },
    {
        "en": "for",
        "es": "para",
        "fr": "pour",
        "de": "für",
        "it": "per",
        "pt": "para"
    },
    {
        "en": "opponent",
        "es": "oponente",
        "fr": "adversaire",
        "de": "Gegner",
        "it": "avversario",
        "pt": "oponente"
    },
    {
        "en": "moves",
        "es": "movimientos",
        "fr": "coups",
        "de": "Züge",
        "it": "mosse",
        "pt": "lances"
    },
    {
        "en": "strength",
        "es": "fuerza",
        "fr": "force",
        "de": "Stärke",
        "it": "forza",
        "pt": "força"
    },
    {
        "en": "skill",
        "es": "habilidad",
        "fr": "compétence",
        "de": "level",
        "it": "abilità",
        "pt": "habilidade"
    },
    {
        "en": "color",
        "es": "color",
        "fr": "couleur",
        "de": "Farbe",
        "it": "colore",
        "pt": "cor"
    },
    {
        "en": "you",
        "es": "tú",
        "fr": "vous",
        "de": "du",
        "it": "tu",
        "pt": "você"
    },
    {
        "en": "keyword",
        "es": "palabra clave",
        "fr": "mot-clé",
        "de": "Schlüsselwort",
        "it": "parola chiave",
        "pt": "palavra chave"
    },
    {
        "en": "key",
        "es": "clave",
        "fr": "clé",
        "de": "Schlüssel",
        "it": "chiave",
        "pt": "chave"
    },
    {
        "en": "word",
        "es": "palabra",
        "fr": "mot",
        "de": "Wort",
        "it": "parola",
        "pt": "palavra"
    },
    {
        "en": "required",
        "es": "requerido",
        "fr": "requis",
        "de": "erforderlich",
        "it": "necessario",
        "pt": "obrigatório"
    },
    {
        "en": "first",
        "es": "primero",
        "fr": "premier",
        "de": "erste",
        "it": "primo",
        "pt": "primeiro"
    },
    {
        "en": "begin",
        "es": "comenzar",
        "fr": "commencer",
        "de": "beginnen",
        "it": "inizia",
        "pt": "começar"
    },
    {
        "en": "last",
        "es": "último",
        "fr": "dernier",
        "de": "letzte",
        "it": "ultimo",
        "pt": "último"
    },
    {
        "en": "nine",
        "es": "nueve",
        "fr": "neuf",
        "de": "neun",
        "it": "nove",
        "pt": "nove"
    },
    {
        "en": "ten",
        "es": "diez",
        "fr": "dix",
        "de": "zehn",
        "it": "dieci",
        "pt": "dez"
    },
    {
        "en": "eleven",
        "es": "once",
        "fr": "onze",
        "de": "elf",
        "it": "undici",
        "pt": "onze"
    },
    {
        "en": "twelve",
        "es": "doce",
        "fr": "douze",
        "de": "zwölf",
        "it": "dodici",
        "pt": "doze"
    },
    {
        "en": "thirteen",
        "es": "trece",
        "fr": "treize",
        "de": "dreizehn",
        "it": "tredici",
        "pt": "treze"
    },
    {
        "en": "fourteen",
        "es": "catorce",
        "fr": "quatorze",
        "de": "vierzehn",
        "it": "quattordici",
        "pt": "quatorze"
    },
    {
        "en": "fifteen",
        "es": "quince",
        "fr": "quinze",
        "de": "fünfzehn",
        "it": "quindici",
        "pt": "quinze"
    },
    {
        "en": "sixteen",
        "es": "dieciséis",
        "fr": "seize",
        "de": "sechzehn",
        "it": "sedici",
        "pt": "dezesseis"
    },
    {
        "en": "seventeen",
        "es": "diecisiete",
        "fr": "dix-sept",
        "de": "siebzehn",
        "it": "diciassette",
        "pt": "dezessete"
    },
    {
        "en": "eighteen",
        "es": "dieciocho",
        "fr": "dix-huit",
        "de": "achtzehn",
        "it": "diciotto",
        "pt": "dezoito"
    },
    {
        "en": "nineteen",
        "es": "diecinueve",
        "fr": "dix-neuf",
        "de": "neunzehn",
        "it": "diciannove",
        "pt": "dezenove"
    },
    {
        "en": "twenty",
        "es": "veinte",
        "fr": "vingt",
        "de": "zwanzig",
        "it": "venti",
        "pt": "vinte"
    },
    {
        "en": "thirty",
        "es": "treinta",
        "fr": "trente",
        "de": "dreißig",
        "it": "trenta",
        "pt": "trinta"
    },
    {
        "en": "forty",
        "es": "cuarenta",
        "fr": "quarante",
        "de": "vierzig",
        "it": "quaranta",
        "pt": "quarenta"
    },
    {
        "en": "fifty",
        "es": "cincuenta",
        "fr": "cinquante",
        "de": "fünfzig",
        "it": "cinquanta",
        "pt": "cinquenta"
    },
    {
        "en": "sixty",
        "es": "sesenta",
        "fr": "soixante",
        "de": "sechzig",
        "it": "sessanta",
        "pt": "sessenta"
    },
    {
        "en": "seventy",
        "es": "setenta",
        "fr": "soixante-dix",
        "de": "siebzig",
        "it": "settanta",
        "pt": "setenta"
    },
    {
        "en": "eighty",
        "es": "ochenta",
        "fr": "quatre-vingts",
        "de": "achtzig",
        "it": "ottanta",
        "pt": "oitenta"
    },
    {
        "en": "ninety",
        "es": "noventa",
        "fr": "quatre-vingt-dix",
        "de": "neunzig",
        "it": "novanta",
        "pt": "noventa"
    },
    {
        "en": "komodo",
        "es": "komodo",
        "fr": "komodo",
        "de": "komodo",
        "it": "komodo",
        "pt": "komodo"
    },
    {
        "en": "komo",
        "es": "komo",
        "fr": "komo",
        "de": "komo",
        "it": "komo",
        "pt": "komo"
    },
    {
        "en": "sfish",
        "es": "sfish",
        "fr": "sfish",
        "de": "sfish",
        "it": "sfish",
        "pt": "sfish"
    },
    {
        "en": "stockfish",
        "es": "stockfish",
        "fr": "stockfish",
        "de": "stockfish",
        "it": "stockfish",
        "pt": "stockfish"
    },
    {
        "en": "as",
        "es": "como",
        "fr": "comme",
        "de": "so",
        "it": "come",
        "pt": "como"
    },
    {
        "en": "best",
        "es": "mejor",
        "fr": "meilleur",
        "de": "beste",
        "it": "migliore",
        "pt": "melhor"
    },
    {
        "en": "to",
        "es": "a",
        "fr": "à",
        "de": "zu",
        "it": "a",
        "pt": "para"
    },
    {
        "en": "maximum",
        "es": "máximo",
        "fr": "maximum",
        "de": "Maximum",
        "it": "massimo",
        "pt": "máximo"
    },
    {
        "en": "piece",
        "es": "pieza",
        "fr": "pièce",
        "de": "Figur",
        "it": "pezzo",
        "pt": "peça"
    },
    {
        "en": "name",
        "es": "nombre",
        "fr": "nom",
        "de": "Name",
        "it": "nome",
        "pt": "nome"
    },
    {
        "en": "needed",
        "es": "necesario",
        "fr": "nécessaire",
        "de": "benötigt",
        "it": "necessario",
        "pt": "necessário"
    },
    {
        "en": "including",
        "es": "incluyendo",
        "fr": "y compris",
        "de": "einschließlich",
        "it": "incluso",
        "pt": "incluindo"
    },
    {
        "en": "no",
        "es": "no",
        "fr": "non",
        "de": "nein",
        "it": "no",
        "pt": "não"
    },
    {
        "en": "disc",
        "es": "disco",
        "fr": "disque",
        "de": "Scheibe",
        "it": "disco",
        "pt": "disco"
    },
    {
        "en": "discs",
        "es": "discos",
        "fr": "disques",
        "de": "Scheiben",
        "it": "dischi",
        "pt": "discos"
    },
    {
        "en": "regular",
        "es": "normal",
        "fr": "normal",
        "de": "normal",
        "it": "normale",
        "pt": "regular"
    },
    {
        "en": "board",
        "es": "tablero",
        "fr": "plateau",
        "de": "Brett",
        "it": "scacchiera",
        "pt": "tabuleiro"
    },
    {
        "en": "pieces",
        "es": "piezas",
        "fr": "pièces",
        "de": "Figuren",
        "it": "pezzi",
        "pt": "peças"
    },
    {
        "en": "check",
        "es": "jaque",
        "fr": "échec",
        "de": "Schach",
        "it": "scacco",
        "pt": "xeque"
    },
    {
        "en": "mate",
        "es": "mate",
        "fr": "mat",
        "de": "Matt",
        "it": "scacco matto",
        "pt": "mate"
    },
    {
        "en": "promotes",
        "es": "corona",
        "fr": "promotion",
        "de": "befördert",
        "it": "promuove",
        "pt": "promove"
    },
    {
        "en": "yes",
        "es": "sí",
        "fr": "oui",
        "de": "ja",
        "it": "sì",
        "pt": "sim"
    },
    {
        "en": "has",
        "es": "tiene",
        "fr": "a",
        "de": "hat",
        "it": "ha",
        "pt": "tem"
    },
    {
        "en": "blank",
        "es": "vacío",
        "fr": "vide",
        "de": "leer",
        "it": "vuoto",
        "pt": "em branco"
    },
    {
        "en": "result",
        "es": "resultado",
        "fr": "résultat",
        "de": "Ergebnis",
        "it": "risultato",
        "pt": "resultado"
    },
    {
        "en": "seconds",
        "es": "segundos",
        "fr": "secondes",
        "de": "Sekunden",
        "it": "secondi",
        "pt": "segundos"
    },
    {
        "en": "connect",
        "es": "conectar",
        "fr": "connecter",
        "de": "verbinden",
        "it": "connetti",
        "pt": "conectar"
    },
    {
        "en": "disconnect",
        "es": "desconectar",
        "fr": "déconnecter",
        "de": "trennen",
        "it": "disconnetti",
        "pt": "desconectar"
    },
    {
        "en": "rapid",
        "es": "rápido",
        "fr": "rapide",
        "de": "rapid",
        "it": "rapido",
        "pt": "rápido"
    },
    {
        "en": "pairing",
        "es": "emparejamiento",
        "fr": "appariement",
        "de": "Paarung",
        "it": "accoppiamento",
        "pt": "emparelhamento"
    },
    {
        "en": "pair",
        "es": "pareja",
        "fr": "paire",
        "de": "Paar",
        "it": "coppia",
        "pt": "par"
    },
    {
        "en": "correspondence",
        "es": "por correspondencia",
        "fr": "correspondance",
        "de": "Korrespondenz",
        "it": "corrispondenza",
        "pt": "correspondência"
    },
    {
        "en": "open",
        "es": "abierto",
        "fr": "ouvert",
        "de": "offen",
        "it": "aperto",
        "pt": "aberto"
    },
    {
        "en": "games",
        "es": "partidas",
        "fr": "parties",
        "de": "Spiele",
        "it": "partite",
        "pt": "partidas"
    },
    {
        "en": "challenge",
        "es": "reto",
        "fr": "défi",
        "de": "Herausforderung",
        "it": "sfida",
        "pt": "desafio"
    },
    {
        "en": "friend",
        "es": "amigo",
        "fr": "ami",
        "de": "Freund",
        "it": "amico",
        "pt": "amigo"
    },
    {
        "en": "friends",
        "es": "amigos",
        "fr": "amis",
        "de": "Freunde",
        "it": "amici",
        "pt": "amigos"
    },
    {
        "en": "arena",
        "es": "arena",
        "fr": "arène",
        "de": "Arena",
        "it": "arena",
        "pt": "arena"
    },
    {
        "en": "tournament",
        "es": "torneo",
        "fr": "tournoi",
        "de": "Turnier",
        "it": "torneo",
        "pt": "torneio"
    },
    {
        "en": "tournaments",
        "es": "torneos",
        "fr": "tournois",
        "de": "Turniere",
        "it": "tornei",
        "pt": "torneios"
    },
    {
        "en": "robot",
        "es": "robot",
        "fr": "robot",
        "de": "Roboter",
        "it": "robot",
        "pt": "robô"
    },
    {
        "en": "join",
        "es": "unirse",
        "fr": "rejoindre",
        "de": "beitreten",
        "it": "unisciti",
        "pt": "entrar"
    },
    {
        "en": "leave",
        "es": "salir",
        "fr": "quitter",
        "de": "verlassen",
        "it": "lascia",
        "pt": "sair"
    },
    {
        "en": "go",
        "es": "ir",
        "fr": "aller",
        "de": "los",
        "it": "vai",
        "pt": "ir"
    },
    {
        "en": "refresh",
        "es": "actualizar",
        "fr": "rafraîchir",
        "de": "aktualisieren",
        "it": "aggiorna",
        "pt": "atualizar"
    },
    {
        "en": "time",
        "es": "tiempo",
        "fr": "temps",
        "de": "Zeit",
        "it": "tempo",
        "pt": "tempo"
    },
    {
        "en": "control",
        "es": "control",
        "fr": "contrôle",
        "de": "Kontrolle",
        "it": "controllo",
        "pt": "controle"
    },
    {
        "en": "rated",
        "es": "calificado",
        "fr": "classé",
        "de": "bewertet",
        "it": "classificata",
        "pt": "classificado"
    },
    {
        "en": "random",
        "es": "aleatorio",
        "fr": "aléatoire",
        "de": "zufällig",
        "it": "casuale",
        "pt": "aleatório"
    },
    {
        "en": "minute",
        "es": "minuto",
        "fr": "minute",
        "de": "Minute",
        "it": "minuto",
        "pt": "minuto"
    },
    {
        "en": "minutes",
        "es": "minutos",
        "fr": "minutes",
        "de": "Minuten",
        "it": "minuti",
        "pt": "minutos"
    },
    {
        "en": "and",
        "es": "y",
        "fr": "et",
        "de": "und",
        "it": "e",
        "pt": "e"
    },
    {
        "en": "second",
        "es": "segundo",
        "fr": "seconde",
        "de": "Sekunde",
        "it": "secondo",
        "pt": "segundo"
    },
    {
        "en": "sec",
        "es": "seg",
        "fr": "sec",
        "de": "Sek",
        "it": "sec",
        "pt": "seg"
    },
    {
        "en": "increment",
        "es": "incremento",
        "fr": "supplémentaire",
        "de": "zusätzlich",
        "it": "incremento",
        "pt": "incremento"
    },
    {
        "en": "abort",
        "es": "abortar",
        "fr": "annuler",
        "de": "abbrechen",
        "it": "interrompi",
        "pt": "abortar"
    },
    {
        "en": "resign",
        "es": "rendirse",
        "fr": "abandonner",
        "de": "aufgeben",
        "it": "abbandona",
        "pt": "desistir"
    },
    {
        "en": "draw",
        "es": "tablas",
        "fr": "nul",
        "de": "Remis",
        "it": "patta",
        "pt": "empate"
    },
    {
        "en": "odds",
        "es": "ventaja",
        "fr": "avantage",
        "de": "vorgabe",
        "it": "vantaggio",
        "pt": "vantagem"
    },
    {
        "en": "offline",
        "es": "desconectado",
        "fr": "hors ligne",
        "de": "offline",
        "it": "offline",
        "pt": "offline"
    },
    {
        "en": "offer",
        "es": "ofrecer",
        "fr": "proposer",
        "de": "anbieten",
        "it": "offri",
        "pt": "oferta"
    },
    {
        "en": "offered",
        "es": "ofrecido",
        "fr": "proposé",
        "de": "angeboten",
        "it": "offerto",
        "pt": "oferecido"
    },
    {
        "en": "accept",
        "es": "aceptar",
        "fr": "accepter",
        "de": "akzeptieren",
        "it": "accetta",
        "pt": "aceitar"
    },
    {
        "en": "bot",
        "es": "bot",
        "fr": "bot",
        "de": "Bot",
        "it": "bot",
        "pt": "bot"
    },
    {
        "en": "off",
        "es": "apagado",
        "fr": "désactivé",
        "de": "aus",
        "it": "spento",
        "pt": "desligado"
    },
    {
        "en": "coordinate",
        "es": "coordenada",
        "fr": "coordonnée",
        "de": "Koordinate",
        "it": "coordinata",
        "pt": "coordenada"
    },
    {
        "en": "coordinates",
        "es": "coordenadas",
        "fr": "coordonnées",
        "de": "Koordinaten",
        "it": "coordinate",
        "pt": "coordenadas"
    },
    {
        "en": "chessvis",
        "es": "chessvis",
        "fr": "chessvis",
        "de": "chessvis",
        "it": "chessvis",
        "pt": "chessvis"
    },
    {
        "en": "colors",
        "es": "colores",
        "fr": "couleurs",
        "de": "Farben",
        "it": "colori",
        "pt": "cores"
    },
    {
        "en": "select",
        "es": "seleccionar",
        "fr": "sélectionner",
        "de": "auswählen",
        "it": "seleziona",
        "pt": "selecionar"
    },
    {
        "en": "voices",
        "es": "voces",
        "fr": "voix",
        "de": "Stimmen",
        "it": "voci",
        "pt": "vozes"
    },
    {
        "en": "words",
        "es": "palabras",
        "fr": "mots",
        "de": "Wörter",
        "it": "parole",
        "pt": "palavras"
    },
    {
        "en": "contact",
        "es": "contacto",
        "fr": "contact",
        "de": "Kontakt",
        "it": "contatto",
        "pt": "contato"
    },
    {
        "en": "terms",
        "es": "términos",
        "fr": "conditions",
        "de": "Bedingungen",
        "it": "termini",
        "pt": "termos"
    },
    {
        "en": "cancel",
        "es": "cancelar",
        "fr": "annuler",
        "de": "abbrechen",
        "it": "annulla",
        "pt": "cancelar"
    },
    {
        "en": "light",
        "es": "claro",
        "fr": "clair",
        "de": "hell",
        "it": "chiaro",
        "pt": "claro"
    },
    {
        "en": "night",
        "es": "noche",
        "fr": "nuit",
        "de": "nacht",
        "it": "notte",
        "pt": "escuro"
    },
    {
        "en": "blue",
        "es": "azul",
        "fr": "bleu",
        "de": "blau",
        "it": "blu",
        "pt": "azul"
    },
    {
        "en": "style",
        "es": "estilo",
        "fr": "style",
        "de": "Stil",
        "it": "stile",
        "pt": "estilo"
    },
    {
        "en": "guard",
        "es": "proteger",
        "fr": "protéger",
        "de": "decken",
        "it": "proteggere",
        "pt": "proteger"
    },
    {
        "en": "guards",
        "es": "protege",
        "fr": "protège",
        "de": "deckt",
        "it": "protegge",
        "pt": "protege"
    },
    {
        "en": "guarding",
        "es": "protección",
        "fr": "protection",
        "de": "Deckung",
        "it": "protezione",
        "pt": "proteção"
    },
    {
        "en": "hide",
        "es": "ocultar",
        "fr": "masquer",
        "de": "ausblenden",
        "it": "nascondi",
        "pt": "ocultar"
    },
    {
        "en": "nothing",
        "es": "nada",
        "fr": "rien",
        "de": "nichts",
        "it": "niente",
        "pt": "nada"
    },
    {
        "en": "position",
        "es": "posición",
        "fr": "position",
        "de": "Stellung",
        "it": "posizione",
        "pt": "posição"
    },
    {
        "en": "restart",
        "es": "reiniciar",
        "fr": "recommencer",
        "de": "Neustart",
        "it": "ricomincia",
        "pt": "reiniciar"
    },
    {
        "en": "starting",
        "es": "inicial",
        "fr": "initiale",
        "de": "Anfangs",
        "it": "iniziale",
        "pt": "inicial"
    },
    {
        "en": "visualization",
        "es": "visualización",
        "fr": "visualisation",
        "de": "Visualisierung",
        "it": "visualizzazione",
        "pt": "visualização"
    },
    {
        "en": "kings",
        "es": "reyes",
        "fr": "rois",
        "de": "Könige",
        "it": "re",
        "pt": "reis"
    },
    {
        "en": "queens",
        "es": "damas",
        "fr": "dames",
        "de": "Damen",
        "it": "donne",
        "pt": "damas"
    },
    {
        "en": "rooks",
        "es": "torres",
        "fr": "tours",
        "de": "Türme",
        "it": "torri",
        "pt": "torres"
    },
    {
        "en": "bishops",
        "es": "alfiles",
        "fr": "fous",
        "de": "Läufer",
        "it": "alfieri",
        "pt": "bispos"
    },
    {
        "en": "knights",
        "es": "caballos",
        "fr": "cavaliers",
        "de": "Springer",
        "it": "cavalli",
        "pt": "cavalos"
    },
    {
        "en": "pawns",
        "es": "peones",
        "fr": "pions",
        "de": "Bauern",
        "it": "pedoni",
        "pt": "peões"
    },
    {
        "en": "eighth",
        "es": "octavo",
        "fr": "huitième",
        "de": "Achtel",
        "it": "ottavo",
        "pt": "oitavo"
    },
    {
        "en": "quarter",
        "es": "cuarto",
        "fr": "quart",
        "de": "Viertel",
        "it": "quarto",
        "pt": "quarto"
    },
    {
        "en": "half",
        "es": "mitad",
        "fr": "moitié",
        "de": "Hälfte",
        "it": "metà",
        "pt": "metade"
    },
    {
        "en": "full",
        "es": "completo",
        "fr": "entier",
        "de": "ganz",
        "it": "intero",
        "pt": "inteiro"
    },
    {
        "en": "mine",
        "es": "mío",
        "fr": "mien",
        "de": "meins",
        "it": "mio",
        "pt": "meu"
    },
    {
        "en": "correct",
        "es": "correcto",
        "fr": "correct",
        "de": "richtig",
        "it": "corretto",
        "pt": "correto"
    },
    {
        "en": "give",
        "es": "rendir",
        "fr": "abandon",
        "de": "aufgeben",
        "it": "arrendersi",
        "pt": "desistir"
    },
    {
        "en": "clear",
        "es": "borrar",
        "fr": "effacer",
        "de": "leeren",
        "it": "cancella",
        "pt": "limpar"
    },
    {
        "en": "read",
        "es": "leer",
        "fr": "lire",
        "de": "vorlesen",
        "it": "leggi",
        "pt": "ler"
    },
    {
        "en": "remove",
        "es": "quitar",
        "fr": "retirer",
        "de": "entfernen",
        "it": "rimuovi",
        "pt": "remover"
    },
    {
        "en": "removed",
        "es": "quitado",
        "fr": "retiré",
        "de": "entfernt",
        "it": "rimosso",
        "pt": "removido"
    },
    {
        "en": "of",
        "es": "de",
        "fr": "sur",
        "de": "von",
        "it": "su",
        "pt": "de"
    },
    {
        "en": "spread",
        "es": "extensión",
        "fr": "étendue",
        "de": "Ausdehnung",
        "it": "estensione",
        "pt": "extensão"
    },
    {
        "en": "beginning",
        "es": "principio",
        "fr": "début",
        "de": "anfang",
        "it": "inizio",
        "pt": "início"
    },
    {
        "en": "following",
        "es": "seguimiento",
        "fr": "suivi",
        "de": "verfolgen",
        "it": "seguire",
        "pt": "seguimento"
    },
    {
        "en": "source",
        "es": "origen",
        "fr": "source",
        "de": "quelle",
        "it": "fonte",
        "pt": "origem"
    },
    {
        "en": "specific",
        "es": "específicas",
        "fr": "spécifiques",
        "de": "bestimmte",
        "it": "specifici",
        "pt": "específicas"
    },
    {
        "en": "location",
        "es": "ubicación",
        "fr": "endroit",
        "de": "stelle",
        "it": "posizione",
        "pt": "local"
    },
    {
        "en": "get",
        "es": "obtener",
        "fr": "obtenir",
        "de": "holen",
        "it": "ottieni",
        "pt": "obter"
    },
    {
        "en": "undo",
        "es": "deshacer",
        "fr": "annuler",
        "de": "rückgängig",
        "it": "annulla",
        "pt": "desfazer"
    },
    {
        "en": "work",
        "es": "trabajo",
        "fr": "travail",
        "de": "arbeit",
        "it": "lavoro",
        "pt": "trabalho"
    },
    {
        "en": "actual",
        "es": "real",
        "fr": "réelle",
        "de": "tatsächlich",
        "it": "reale",
        "pt": "real"
    },
    {
        "en": "error",
        "es": "error",
        "fr": "erreur",
        "de": "Fehler",
        "it": "errore",
        "pt": "erro"
    },
    {
        "en": "errors",
        "es": "errores",
        "fr": "erreurs",
        "de": "Fehler",
        "it": "errori",
        "pt": "erros"
    },
    {
        "en": "puzzle",
        "es": "problema",
        "fr": "problème",
        "de": "aufgabe",
        "it": "problema",
        "pt": "problema"
    },
    {
        "en": "puzzles",
        "es": "problemas",
        "fr": "problèmes",
        "de": "aufgaben",
        "it": "problemi",
        "pt": "problemas"
    },
    {
        "en": "rating",
        "es": "puntuación",
        "fr": "classement",
        "de": "wertung",
        "it": "punteggio",
        "pt": "pontuação"
    },
    {
        "en": "lowest",
        "es": "mínimo",
        "fr": "minimum",
        "de": "niedrigste",
        "it": "minimo",
        "pt": "mínimo"
    },
    {
        "en": "highest",
        "es": "máximo",
        "fr": "maximum",
        "de": "höchste",
        "it": "massimo",
        "pt": "máximo"
    },
    {
        "en": "range",
        "es": "rango",
        "fr": "plage",
        "de": "bereich",
        "it": "intervallo",
        "pt": "intervalo"
    },
    {
        "en": "drift",
        "es": "variar",
        "fr": "évoluer",
        "de": "wandern",
        "it": "variare",
        "pt": "variar"
    },
    {
        "en": "hint",
        "es": "pista",
        "fr": "indice",
        "de": "tipp",
        "it": "suggerimento",
        "pt": "dica"
    },
    {
        "en": "categories",
        "es": "categorías",
        "fr": "catégories",
        "de": "kategorien",
        "it": "categorie",
        "pt": "categorias"
    },
    {
        "en": "favorite",
        "es": "favorito",
        "fr": "favori",
        "de": "favorit",
        "it": "preferito",
        "pt": "favorito"
    },
    {
        "en": "favorites",
        "es": "favoritos",
        "fr": "favoris",
        "de": "favoriten",
        "it": "preferiti",
        "pt": "favoritos"
    },
    {
        "en": "selected",
        "es": "seleccionadas",
        "fr": "sélection",
        "de": "ausgewählt",
        "it": "selezionate",
        "pt": "selecionadas"
    },
    {
        "en": "ticked",
        "es": "marcada",
        "fr": "cochée",
        "de": "angehakt",
        "it": "spuntata",
        "pt": "marcada"
    },
    {
        "en": "unticked",
        "es": "desmarcada",
        "fr": "décochée",
        "de": "abgehakt",
        "it": "tolta",
        "pt": "desmarcada"
    },
    {
        "en": "all",
        "es": "todos",
        "fr": "tous",
        "de": "alle",
        "it": "tutti",
        "pt": "todos"
    },
    {
        "en": "phases",
        "es": "fases",
        "fr": "phases",
        "de": "phasen",
        "it": "fasi",
        "pt": "fases"
    },
    {
        "en": "motifs",
        "es": "motivos",
        "fr": "motifs",
        "de": "motive",
        "it": "motivi",
        "pt": "motivos"
    },
    {
        "en": "advanced",
        "es": "avanzado",
        "fr": "avancé",
        "de": "fortgeschritten",
        "it": "avanzato",
        "pt": "avançado"
    },
    {
        "en": "mates",
        "es": "mates",
        "fr": "mats",
        "de": "matts",
        "it": "matti",
        "pt": "mates"
    },
    {
        "en": "special",
        "es": "especiales",
        "fr": "spéciaux",
        "de": "besondere",
        "it": "speciali",
        "pt": "especiais"
    },
    {
        "en": "goals",
        "es": "objetivos",
        "fr": "objectifs",
        "de": "ziele",
        "it": "obiettivi",
        "pt": "objetivos"
    },
    {
        "en": "lengths",
        "es": "duración",
        "fr": "longueurs",
        "de": "längen",
        "it": "lunghezze",
        "pt": "comprimentos"
    },
    {
        "en": "origin",
        "es": "origen",
        "fr": "origine",
        "de": "herkunft",
        "it": "origine",
        "pt": "origem"
    },
    {
        "en": "count",
        "es": "número",
        "fr": "nombre",
        "de": "anzahl",
        "it": "numero",
        "pt": "número"
    },
    {
        "en": "openings",
        "es": "aperturas",
        "fr": "ouvertures",
        "de": "eröffnungen",
        "it": "aperture",
        "pt": "aberturas"
    },
    {
        "en": "other",
        "es": "otros",
        "fr": "autres",
        "de": "andere",
        "it": "altri",
        "pt": "outros"
    },
    {
        "en": "do",
        "es": "hacer",
        "fr": "refaire",
        "de": "noch",
        "it": "rifare",
        "pt": "refazer"
    },
    {
        "en": "download",
        "es": "descargar",
        "fr": "télécharger",
        "de": "herunterladen",
        "it": "scarica",
        "pt": "descarregar"
    },
    {
        "en": "more",
        "es": "más",
        "fr": "plus",
        "de": "mehr",
        "it": "altri",
        "pt": "mais"
    },
    {
        "en": "solved",
        "es": "resueltos",
        "fr": "résolus",
        "de": "gelöst",
        "it": "risolti",
        "pt": "resolvidos"
    },
    {
        "en": "tried",
        "es": "intentados",
        "fr": "tentés",
        "de": "versucht",
        "it": "provati",
        "pt": "tentados"
    },
    {
        "en": "explore",
        "es": "explorar",
        "fr": "explorer",
        "de": "erkunden",
        "it": "esplora",
        "pt": "explorar"
    },
    {
        "en": "even",
        "es": "igualado",
        "fr": "égalité",
        "de": "ausgeglichen",
        "it": "pari",
        "pt": "igualado"
    },
    {
        "en": "by",
        "es": "por",
        "fr": "de",
        "de": "um",
        "it": "di",
        "pt": "por"
    },
    {
        "en": "immediately",
        "es": "inmediatamente",
        "fr": "immédiatement",
        "de": "sofort",
        "it": "subito",
        "pt": "imediatamente"
    },
    {
        "en": "after",
        "es": "después",
        "fr": "après",
        "de": "nach",
        "it": "dopo",
        "pt": "depois"
    },
    {
        "en": "timer",
        "es": "reloj",
        "fr": "minuteur",
        "de": "uhr",
        "it": "timer",
        "pt": "relógio"
    },
    {
        "en": "starts",
        "es": "empieza",
        "fr": "démarre",
        "de": "startet",
        "it": "parte",
        "pt": "começa"
    },
    {
        "en": "speed",
        "es": "velocidad",
        "fr": "vitesse",
        "de": "tempo",
        "it": "velocità",
        "pt": "velocidade"
    },
    {
        "en": "when",
        "es": "cuándo",
        "fr": "quand",
        "de": "wann",
        "it": "quando",
        "pt": "quando"
    },
    {
        "en": "visualize",
        "es": "visualizar",
        "fr": "visualiser",
        "de": "visualisieren",
        "it": "visualizza",
        "pt": "visualizar"
    },
    {
        "en": "replicate",
        "es": "replicar",
        "fr": "reproduire",
        "de": "nachbauen",
        "it": "replica",
        "pt": "replicar"
    },
    {
        "en": "ready",
        "es": "listo",
        "fr": "prêt",
        "de": "bereit",
        "it": "pronto",
        "pt": "pronto"
    },
    {
        "en": "static",
        "es": "estático",
        "fr": "statique",
        "de": "statisch",
        "it": "statico",
        "pt": "estático"
    },
    {
        "en": "anonymous",
        "es": "anónimo",
        "fr": "anonyme",
        "de": "anonym",
        "it": "anonimo",
        "pt": "anônimo"
    },
    {
        "en": "inside",
        "es": "dentro",
        "fr": "intérieur",
        "de": "innen",
        "it": "interno",
        "pt": "dentro"
    },
    {
        "en": "outside",
        "es": "fuera",
        "fr": "extérieur",
        "de": "außen",
        "it": "esterno",
        "pt": "fora"
    },
    {
        "en": "none",
        "es": "ninguno",
        "fr": "aucun",
        "de": "keine",
        "it": "nessuno",
        "pt": "nenhum"
    },
    {
        "en": "set",
        "es": "ajustar",
        "fr": "définir",
        "de": "einstellen",
        "it": "imposta",
        "pt": "definir"
    },
    {
        "en": "kids",
        "es": "niños",
        "fr": "enfants",
        "de": "Kinder",
        "it": "bambini",
        "pt": "crianças"
    },
    {
        "en": "player",
        "es": "jugador",
        "fr": "joueur",
        "de": "Spieler",
        "it": "giocatore",
        "pt": "jogador"
    },
    {
        "en": "voice",
        "es": "voz",
        "fr": "voix",
        "de": "Stimme",
        "it": "voce",
        "pt": "voz"
    },
    {
        "en": "names",
        "es": "nombres",
        "fr": "noms",
        "de": "Namen",
        "it": "nomi",
        "pt": "nomes"
    },
    {
        "en": "letters",
        "es": "letras",
        "fr": "lettres",
        "de": "Buchstaben",
        "it": "lettere",
        "pt": "letras"
    },
    {
        "en": "remember",
        "es": "recordar",
        "fr": "se souvenir",
        "de": "merken",
        "it": "ricorda",
        "pt": "lembrar"
    },
    {
        "en": "email",
        "es": "correo electrónico",
        "fr": "email",
        "de": "E-Mail",
        "it": "email",
        "pt": "email"
    },
    {
        "en": "address",
        "es": "dirección",
        "fr": "adresse",
        "de": "Adresse",
        "it": "indirizzo",
        "pt": "endereço"
    },
    {
        "en": "confirm",
        "es": "confirmar",
        "fr": "confirmer",
        "de": "bestätigen",
        "it": "conferma",
        "pt": "confirmar"
    },
    {
        "en": "forgot",
        "es": "olvidé",
        "fr": "oublié",
        "de": "vergessen",
        "it": "dimenticato",
        "pt": "esqueci"
    },
    {
        "en": "password",
        "es": "contraseña",
        "fr": "mot de passe",
        "de": "Passwort",
        "it": "password",
        "pt": "senha"
    },
    {
        "en": "list",
        "es": "lista",
        "fr": "liste",
        "de": "Liste",
        "it": "lista",
        "pt": "lista"
    },
    {
        "en": "say",
        "es": "decir",
        "fr": "dire",
        "de": "sagen",
        "it": "di'",
        "pt": "dizer"
    },
    {
        "en": "casual",
        "es": "amistosa",
        "fr": "amical",
        "de": "casual",
        "it": "informale",
        "pt": "casual"
    },
    {
        "en": "highlight",
        "es": "resaltar",
        "fr": "mettre en évidence",
        "de": "hervorheben",
        "it": "evidenzia",
        "pt": "destacar"
    },
    {
        "en": "now",
        "es": "ahora",
        "fr": "maintenant",
        "de": "jetzt",
        "it": "ora",
        "pt": "agora"
    },
    {
        "en": "mins",
        "es": "min",
        "fr": "min",
        "de": "Min",
        "it": "min",
        "pt": "min"
    },
    {
        "en": "players",
        "es": "jugadores",
        "fr": "joueurs",
        "de": "Spieler",
        "it": "giocatori",
        "pt": "jogadores"
    },
    {
        "en": "hourly",
        "es": "cada hora",
        "fr": "horaire",
        "de": "stündlich",
        "it": "ogni ora",
        "pt": "por hora"
    },
    {
        "en": "days",
        "es": "días",
        "fr": "jours",
        "de": "Tage",
        "it": "giorni",
        "pt": "dias"
    },
    {
        "en": "issue",
        "es": "fallo",
        "fr": "faute",
        "de": "fehler",
        "it": "sbaglio",
        "pt": "problema"
    },
    {
        "en": "declined",
        "es": "rechazado",
        "fr": "refusé",
        "de": "abgelehnt",
        "it": "rifiutato",
        "pt": "recusado"
    },
    {
        "en": "accepted",
        "es": "aceptado",
        "fr": "accepté",
        "de": "akzeptiert",
        "it": "accettato",
        "pt": "aceito"
    },
    {
        "en": "expired",
        "es": "expirado",
        "fr": "expiré",
        "de": "abgelaufen",
        "it": "scaduto",
        "pt": "expirado"
    },
    {
        "en": "send",
        "es": "enviar",
        "fr": "envoyer",
        "de": "senden",
        "it": "invia",
        "pt": "enviar"
    },
    {
        "en": "again",
        "es": "otra vez",
        "fr": "à nouveau",
        "de": "nochmals",
        "it": "di nuovo",
        "pt": "novamente"
    },
    {
        "en": "response",
        "es": "respuesta",
        "fr": "réponse",
        "de": "Antwort",
        "it": "risposta",
        "pt": "resposta"
    },
    {
        "en": "issued",
        "es": "emitido",
        "fr": "émis",
        "de": "ausgestellt",
        "it": "emesso",
        "pt": "emitido"
    },
    {
        "en": "created",
        "es": "creado",
        "fr": "créé",
        "de": "erstellt",
        "it": "creato",
        "pt": "criado"
    },
    {
        "en": "not",
        "es": "no",
        "fr": "non",
        "de": "nicht",
        "it": "non",
        "pt": "não"
    },
    {
        "en": "language",
        "es": "idioma",
        "fr": "langue",
        "de": "Sprache",
        "it": "lingua",
        "pt": "idioma"
    },
    {
        "en": "selection",
        "es": "selección",
        "fr": "sélection",
        "de": "Auswahl",
        "it": "selezione",
        "pt": "seleção"
    },
    {
        "en": "system",
        "es": "sistema",
        "fr": "système",
        "de": "System",
        "it": "sistema",
        "pt": "sistema"
    },
    {
        "en": "english",
        "es": "inglés",
        "fr": "anglais",
        "de": "Englisch",
        "it": "inglese",
        "pt": "inglês"
    },
    {
        "en": "spanish",
        "es": "español",
        "fr": "espagnol",
        "de": "Spanisch",
        "it": "spagnolo",
        "pt": "espanhol"
    },
    {
        "en": "speaking",
        "es": "hablando",
        "fr": "parlant",
        "de": "sprechend",
        "it": "parlante",
        "pt": "falando"
    },
    {
        "en": "menu",
        "es": "menú",
        "fr": "menu",
        "de": "Menü",
        "it": "menu",
        "pt": "menu"
    },
    {
        "en": "hear",
        "es": "oír",
        "fr": "entendre",
        "de": "hören",
        "it": "ascolta",
        "pt": "escutar"
    },
    {
        "en": "current",
        "es": "actual",
        "fr": "actuel",
        "de": "aktuell",
        "it": "attuale",
        "pt": "atual"
    },
    {
        "en": "update",
        "es": "actualizar",
        "fr": "mettre à jour",
        "de": "aktualisieren",
        "it": "aggiorna",
        "pt": "atualizar"
    },
    {
        "en": "signed",
        "es": "conectado",
        "fr": "connecté",
        "de": "angemeldet",
        "it": "connesso",
        "pt": "conectado"
    },
    {
        "en": "checking",
        "es": "comprobando",
        "fr": "vérification",
        "de": "prüfen",
        "it": "controllando",
        "pt": "verificando"
    },
    {
        "en": "welcome",
        "es": "bienvenido",
        "fr": "bienvenue",
        "de": "willkommen",
        "it": "benvenuto",
        "pt": "bem-vindo"
    },
    {
        "en": "click",
        "es": "clic",
        "fr": "cliquer",
        "de": "klicken",
        "it": "clicca",
        "pt": "clique"
    },
    {
        "en": "or",
        "es": "o",
        "fr": "ou",
        "de": "oder",
        "it": "o",
        "pt": "ou"
    },
    {
        "en": "verify",
        "es": "verificar",
        "fr": "vérifier",
        "de": "verifizieren",
        "it": "verifica",
        "pt": "verificar"
    },
    {
        "en": "verified",
        "es": "verificado",
        "fr": "vérifié",
        "de": "verifiziert",
        "it": "verificato",
        "pt": "verificado"
    },
    {
        "en": "lifetime",
        "es": "de por vida",
        "fr": "à vie",
        "de": "lebenslang",
        "it": "a vita",
        "pt": "vitalício"
    },
    {
        "en": "annual",
        "es": "anual",
        "fr": "annuel",
        "de": "jährlich",
        "it": "annuale",
        "pt": "anual"
    },
    {
        "en": "monthly",
        "es": "mensual",
        "fr": "mensuel",
        "de": "monatlich",
        "it": "mensile",
        "pt": "mensal"
    },
    {
        "en": "year",
        "es": "año",
        "fr": "année",
        "de": "Jahr",
        "it": "anno",
        "pt": "ano"
    },
    {
        "en": "month",
        "es": "mes",
        "fr": "mois",
        "de": "Monat",
        "it": "mese",
        "pt": "mês"
    },
    {
        "en": "choices",
        "es": "opciones",
        "fr": "choix",
        "de": "Optionen",
        "it": "scelte",
        "pt": "escolhas"
    },
    {
        "en": "explanation",
        "es": "explicación",
        "fr": "explication",
        "de": "Erklärung",
        "it": "spiegazione",
        "pt": "explicação"
    },
    {
        "en": "translated",
        "es": "traducido",
        "fr": "traduit",
        "de": "übersetzt",
        "it": "tradotto",
        "pt": "traduzido"
    },
    {
        "en": "german",
        "es": "alemán",
        "it": "tedesco",
        "de": "Deutsch",
        "fr": "allemand",
        "pt": "alemão"
    },
    {
        "en": "italian",
        "es": "italiano",
        "it": "italiano",
        "de": "Italienisch",
        "fr": "italien",
        "pt": "italiano"
    },
    {
        "en": "french",
        "es": "francés",
        "it": "francese",
        "de": "Französisch",
        "fr": "français",
        "pt": "francês"
    },
    {
        "en": "a",
        "es": "a",
        "it": "a",
        "fr": "a",
        "de": "a",
        "pt": "a"
    },
    {
        "en": "b",
        "es": "be",
        "it": "bi",
        "fr": "bé",
        "de": "be",
        "pt": "b"
    },
    {
        "en": "c",
        "es": "ce",
        "it": "ci",
        "fr": "cé",
        "de": "ce",
        "pt": "c"
    },
    {
        "en": "d",
        "es": "de",
        "it": "di",
        "fr": "dé",
        "de": "de",
        "pt": "d"
    },
    {
        "en": "e",
        "es": "e",
        "it": "e",
        "fr": "e",
        "de": "e",
        "pt": "e"
    },
    {
        "en": "f",
        "es": "efe",
        "it": "effe",
        "fr": "effe",
        "de": "f",
        "pt": "f"
    },
    {
        "en": "g",
        "es": "ge",
        "it": "gi",
        "fr": "gé",
        "de": "ge",
        "pt": "g"
    },
    {
        "en": "h",
        "es": "hache",
        "it": "acca",
        "fr": "hache",
        "de": "ha",
        "pt": "h"
    },
    {
        "en": "user",
        "es": "usuario",
        "fr": "utilisateur",
        "de": "Benutzer",
        "it": "utente",
        "pt": "usuário"
    },
    {
        "en": "hi",
        "es": "hola",
        "fr": "salut",
        "de": "hallo",
        "it": "ciao",
        "pt": "oi"
    },
    {
        "en": "enter",
        "es": "entrar",
        "fr": "entrer",
        "de": "eingeben",
        "it": "entrare",
        "pt": "entrar"
    },
    {
        "en": "reset",
        "es": "reiniciar",
        "fr": "réinitialiser",
        "de": "zurücksetzen",
        "it": "reimpostare",
        "pt": "redefinir"
    },
    {
        "en": "make",
        "es": "hacer",
        "fr": "faire",
        "de": "machen",
        "it": "fare",
        "pt": "fazer"
    },
    {
        "en": "loading",
        "es": "cargando",
        "fr": "chargement",
        "de": "laden",
        "it": "caricamento",
        "pt": "carregando"
    },
    {
        "en": "over",
        "es": "terminado",
        "fr": "terminé",
        "de": "beendet",
        "it": "finito",
        "pt": "acabou"
    },
    {
        "en": "winner",
        "es": "ganador",
        "fr": "gagnant",
        "de": "Gewinner",
        "it": "vincitore",
        "pt": "vencedor"
    },
    {
        "en": "waiting",
        "es": "esperando",
        "fr": "en attente",
        "de": "wartend",
        "it": "in attesa",
        "pt": "aguardando"
    },
    {
        "en": "timed",
        "es": "con tiempo",
        "fr": "chronométré",
        "de": "zeitlimit",
        "it": "a tempo",
        "pt": "cronometrado"
    },
    {
        "en": "day",
        "es": "día",
        "fr": "jour",
        "de": "Tag",
        "it": "giorno",
        "pt": "dia"
    },
    {
        "en": "languages",
        "es": "idiomas",
        "fr": "langues",
        "de": "Sprachen",
        "it": "lingue",
        "pt": "idiomas"
    },
    {
        "en": "recognizer",
        "es": "reconocimiento",
        "fr": "reconnaissance",
        "de": "Erkenner",
        "it": "riconoscitore",
        "pt": "reconhecedor"
    },
    {
        "en": "practice",
        "es": "práctica",
        "fr": "pratique",
        "de": "übung",
        "it": "pratica",
        "pt": "praticar"
    },
    {
        "en": "speech",
        "es": "voz",
        "fr": "voix",
        "de": "Sprache",
        "it": "voce",
        "pt": "fala"
    },
    {
        "en": "heard",
        "es": "escuchado",
        "fr": "entendu",
        "de": "gehört",
        "it": "sentito",
        "pt": "ouvido"
    },
    {
        "en": "letter",
        "es": "letra",
        "fr": "lettre",
        "de": "Buchstabe",
        "it": "lettera",
        "pt": "letra"
    },
    {
    "en": "portuguese",
    "es": "portugués",
    "fr": "portugais",
    "de": "portugiesisch",
    "it": "portoghese",
    "pt": "português"
  },
  {
    "en": "moving",
    "es": "moviendo",
    "fr": "en train de bouger",
    "de": "am Ziehen",
    "it": "sta muovendo",
    "pt": "movendo"
  },
  {
    "en": "claim",
    "es": "reclamar",
    "fr": "réclamer",
    "de": "reklamieren",
    "it": "reclamare",
    "pt": "reclamar"
  },
  {
    "en": "win",
    "es": "ganar",
    "fr": "gagner",
    "de": "gewinnen",
    "it": "vincere",
    "pt": "vencer"
  },
  {
    "en": "code",
    "es": "código",
    "fr": "code",
    "de": "Code",
    "it": "codice",
    "pt": "código"
  },
  {
    "en": "install",
    "es": "instalar",
    "fr": "installer",
    "de": "installieren",
    "it": "installare",
    "pt": "instalar"
  },
   {
    "en": "friend",
    "es": "amigo",
    "fr": "ami",
    "de": "Freund",
    "it": "amico",
    "pt": "amigo"
  },
  {
    "en": "taken",
    "es": "capturada",
    "fr": "prise",
    "de": "geschlagen",
    "it": "catturata",
    "pt": "capturada"
  },
  {
    "en": "continue",
    "es": "continuar",
    "fr": "continuer",
    "de": "weiter",
    "it": "continua",
    "pt": "continuar"
  },
  {
    "en": "manual",
    "es": "manual",
    "fr": "manuel",
    "de": "manuell",
    "it": "manuale",
    "pt": "manual"
  },
  {
    "en": "flip",
    "es": "girar",
    "fr": "retourner",
    "de": "drehen",
    "it": "ruotare",
    "pt": "girar"
  },
  {
    "en": "wins",
    "es": "gana",
    "fr": "gagne",
    "de": "gewinnt",
    "it": "vince",
    "pt": "vence"
  },
  {
    "en": "just",
    "es": "justo",
    "fr": "à l'instant",
    "de": "gerade",
    "it": "appena",
    "pt": "agora mesmo"
  },
  {
    "en": "later",
    "es": "más tarde",
    "fr": "plus tard",
    "de": "später",
    "it": "più tardi",
    "pt": "mais tarde"
  },
  {
    "en": "orientation",
    "es": "orientación",
    "fr": "orientation",
    "de": "Ausrichtung",
    "it": "orientamento",
    "pt": "orientação"
  },
  {
    "en": "rotate",
    "es": "girar",
    "fr": "faire pivoter",
    "de": "drehen",
    "it": "ruotare",
    "pt": "girar"
  },
  {
    "en": "playing",
    "es": "jugando",
    "fr": "en cours",
    "de": "läuft",
    "it": "in corso",
    "pt": "jogando"
  },
  {
    "en": "automatically",
    "es": "automáticamente",
    "fr": "automatiquement",
    "de": "automatisch",
    "it": "automaticamente",
    "pt": "automaticamente"
  },
  {
    "en": "pass",
    "es": "pasar",
    "fr": "passer",
    "de": "überspringen",
    "it": "passa",
    "pt": "passar"
  },
  {
    "en": "across",
    "es": "al otro lado",
    "fr": "en face",
    "de": "gegenüber",
    "it": "di fronte",
    "pt": "do outro lado"
  },
  {
    "en": "table",
    "es": "mesa",
    "fr": "table",
    "de": "Tisch",
    "it": "tavolo",
    "pt": "mesa"
  },
  {
    "en": "export",
    "es": "exportar",
    "fr": "exporter",
    "de": "exportieren",
    "it": "esporta",
    "pt": "exportar"
  },
  {
    "en": "app",
    "es": "app",
    "fr": "appli",
    "de": "App",
    "it": "app",
    "pt": "app",
    "sv": "app"
  },
  {
    "en": "maia",
    "es": "Maia",
    "fr": "maia",
    "de": "maia",
    "it": "maia",
    "pt": "maia",
    "sv": "maia"
  },
  {
    "en": "tuned",
    "es": "ajustado",
    "fr": "optimisé",
    "de": "Abgestimmt",
    "it": "ottimizzato",
    "pt": "ajustado",
    "sv": "anpassad"
  },
  {
    "en": "ratings",
    "es": "ratings",
    "fr": "classements",
    "de": "wertungen",
    "it": "rating",
    "pt": "ratings",
    "sv": "ratingar"
  },
    {
    "en": "elo",
    "es": "elo",
    "fr": "elo",
    "de": "elo",
    "it": "elo",
    "pt": "elo",
    "sv": "elo"
  },
  {
    "en": "left",
    "es": "izquierda",
    "fr": "gauche",
    "de": "links",
    "it": "sinistra",
    "pt": "esquerda",
    "sv": "vänster"
  },
  {
    "en": "right",
    "es": "derecha",
    "fr": "droite",
    "de": "rechts",
    "it": "destra",
    "pt": "direita",
    "sv": "höger"
  },
    {
        "en": "delete",
        "es": "eliminar",
        "fr": "supprimer",
        "de": "löschen",
        "it": "eliminare",
        "pt": "excluir"
    },
    {
        "en": "return",
        "es": "volver",
        "fr": "retour",
        "de": "zurück",
        "it": "torna",
        "pt": "voltar"
    },
    {
        "en": "female",
        "es": "femenina",
        "fr": "féminine",
        "de": "weiblich",
        "it": "femminile",
        "pt": "feminina"
    },
    {
        "en": "male",
        "es": "masculina",
        "fr": "masculine",
        "de": "männlich",
        "it": "maschile",
        "pt": "masculina"
    },
    {
        "en": "pgn",
        "es": "PGN",
        "fr": "PGN",
        "de": "PGN",
        "it": "PGN",
        "pt": "PGN"
    },
    {
        "en": "total",
        "es": "total",
        "fr": "total",
        "de": "gesamt",
        "it": "totale",
        "pt": "total"
    },
    {
        "en": "blitz",
        "es": "blitz",
        "fr": "blitz",
        "de": "Blitz",
        "it": "blitz",
        "pt": "blitz"
    },
    {
        "en": "classical",
        "es": "clásica",
        "fr": "classique",
        "de": "klassisch",
        "it": "classica",
        "pt": "clássica"
    },
    {
        "en": "daily",
        "es": "diaria",
        "fr": "quotidienne",
        "de": "täglich",
        "it": "giornaliera",
        "pt": "diária"
    },
    {
        "en": "analyze",
        "es": "analizar",
        "fr": "analyser",
        "de": "analysieren",
        "it": "analizza",
        "pt": "analisar"
    },
    {
        "en": "rewind",
        "es": "retroceder",
        "fr": "rembobiner",
        "de": "anfang",
        "it": "riavvolgi",
        "pt": "rebobinar"
    },
    {
        "en": "about",
        "es": "unos",
        "fr": "environ",
        "de": "etwa",
        "it": "circa",
        "pt": "cerca de"
    },
    {
        "en": "hour",
        "es": "hora",
        "fr": "heure",
        "de": "Stunde",
        "it": "ora",
        "pt": "hora"
    },
    {
        "en": "hours",
        "es": "horas",
        "fr": "heures",
        "de": "Stunden",
        "it": "ore",
        "pt": "horas"
    },
    {
        "en": "says",
        "es": "dice",
        "fr": "dit",
        "de": "sagt",
        "it": "dice",
        "pt": "diz"
    },
    {
        "en": "fill",
        "es": "rellenar",
        "fr": "remplir",
        "de": "füllen",
        "it": "riempi",
        "pt": "preencher"
    },
    {
        "en": "border",
        "es": "borde",
        "fr": "bordure",
        "de": "Rahmen",
        "it": "bordo",
        "pt": "borda"
    },
    {
        "en": "arrow",
        "es": "flecha",
        "fr": "flèche",
        "de": "Pfeil",
        "it": "freccia",
        "pt": "seta"
    },
    {
        "en": "yellow",
        "es": "amarillo",
        "fr": "jaune",
        "de": "gelb",
        "it": "giallo",
        "pt": "amarelo"
    },
    {
        "en": "green",
        "es": "verde",
        "fr": "vert",
        "de": "grün",
        "it": "verde",
        "pt": "verde"
    },
    {
        "en": "red",
        "es": "rojo",
        "fr": "rouge",
        "de": "rot",
        "it": "rosso",
        "pt": "vermelho"
    },
    {
        "en": "student",
        "es": "alumno",
        "fr": "élève",
        "de": "Schüler",
        "it": "studente",
        "pt": "aluno"
    },
    {
        "en": "test",
        "es": "probar",
        "fr": "tester",
        "de": "testen",
        "it": "prova",
        "pt": "testar"
    },
    {
        "en": "students",
        "es": "alumnos",
        "fr": "élèves",
        "de": "Schüler",
        "it": "studenti",
        "pt": "alunos"
    },
    {
        "en": "novice",
        "es": "novato",
        "fr": "novice",
        "de": "Neuling",
        "it": "novizio",
        "pt": "novato"
    },
    {
        "en": "stay",
        "es": "quedarse",
        "fr": "rester",
        "de": "bleiben",
        "it": "restare",
        "pt": "ficar"
    },
    {
        "en": "visualized",
        "es": "visualizado",
        "fr": "visualisé",
        "de": "visualisiert",
        "it": "visualizzato",
        "pt": "visualizado"
    },
    {
        "en": "your",
        "es": "tu",
        "fr": "votre",
        "de": "dein",
        "it": "tuo",
        "pt": "seu"
    },
    {
        "en": "who",
        "es": "quién",
        "fr": "qui",
        "de": "wer",
        "it": "chi",
        "pt": "quem"
    },
    {
        "en": "follow",
        "es": "seguir",
        "fr": "suivre",
        "de": "folgen",
        "it": "seguire",
        "pt": "seguir"
    },
    {
        "en": "compare",
        "es": "comparar",
        "fr": "comparer",
        "de": "vergleichen",
        "it": "confrontare",
        "pt": "comparar"
    },
    {
        "en": "this",
        "es": "este",
        "fr": "cet",
        "de": "dieses",
        "it": "questo",
        "pt": "este"
    },
    {
        "en": "data",
        "es": "datos",
        "fr": "données",
        "de": "daten",
        "it": "dati",
        "pt": "dados"
    },
    {
        "en": "sync",
        "es": "sincronizar",
        "fr": "synchroniser",
        "de": "synchronisieren",
        "it": "sincronizza",
        "pt": "sincronizar"
    },
    {
        "en": "connections",
        "es": "conexiones",
        "fr": "connexions",
        "de": "verbindungen",
        "it": "connessioni",
        "pt": "conexões"
    },
    {
        "en": "analysis",
        "es": "análisis",
        "fr": "analyse",
        "de": "analyse",
        "it": "analisi",
        "pt": "análise"
    },
    {
        "en": "category",
        "es": "categoría",
        "fr": "catégorie",
        "de": "kategorie",
        "it": "categoria",
        "pt": "categoria"
    },
    {
        "en": "chat",
        "es": "chat",
        "fr": "chat",
        "de": "chat",
        "it": "chat",
        "pt": "chat"
    },
    {
        "en": "clipboard",
        "es": "portapapeles",
        "fr": "presse",
        "de": "zwischenablage",
        "it": "appunti",
        "pt": "transferência"
    },
    {
        "en": "com",
        "es": "com",
        "fr": "com",
        "de": "com",
        "it": "com",
        "pt": "com"
    },
    {
        "en": "device",
        "es": "dispositivo",
        "fr": "appareil",
        "de": "gerät",
        "it": "dispositivo",
        "pt": "dispositivo"
    },
    {
        "en": "dot",
        "es": "punto",
        "fr": "point",
        "de": "punkt",
        "it": "punto",
        "pt": "ponto"
    },
    {
        "en": "dropbox",
        "es": "dropbox",
        "fr": "dropbox",
        "de": "dropbox",
        "it": "dropbox",
        "pt": "dropbox"
    },
    {
        "en": "explorer",
        "es": "explorador",
        "fr": "explorateur",
        "de": "explorer",
        "it": "esploratore",
        "pt": "explorador"
    },
    {
        "en": "groups",
        "es": "grupos",
        "fr": "groupes",
        "de": "gruppen",
        "it": "gruppi",
        "pt": "grupos"
    },
    {
        "en": "initial",
        "es": "inicial",
        "fr": "initiale",
        "de": "ausgang",
        "it": "iniziale",
        "pt": "inicial"
    },
    {
        "en": "learn",
        "es": "aprender",
        "fr": "apprendre",
        "de": "lernen",
        "it": "impara",
        "pt": "aprender"
    },
    {
        "en": "lesson",
        "es": "lección",
        "fr": "leçon",
        "de": "lektion",
        "it": "lezione",
        "pt": "lição"
    },
    {
        "en": "level",
        "es": "nivel",
        "fr": "niveau",
        "de": "stufe",
        "it": "livello",
        "pt": "nível"
    },
    {
        "en": "load",
        "es": "cargar",
        "fr": "charger",
        "de": "laden",
        "it": "carica",
        "pt": "carregar"
    },
    {
        "en": "mark",
        "es": "marcar",
        "fr": "marquer",
        "de": "markieren",
        "it": "segna",
        "pt": "marcar"
    },
    {
        "en": "markup",
        "es": "marcas",
        "fr": "annotations",
        "de": "markierungen",
        "it": "annotazioni",
        "pt": "marcações"
    },
    {
        "en": "opening",
        "es": "apertura",
        "fr": "ouverture",
        "de": "eröffnung",
        "it": "apertura",
        "pt": "abertura"
    },
    {
        "en": "paste",
        "es": "pegar",
        "fr": "coller",
        "de": "einfügen",
        "it": "incolla",
        "pt": "colar"
    },
    {
        "en": "period",
        "es": "periodo",
        "fr": "période",
        "de": "zeitraum",
        "it": "periodo",
        "pt": "período"
    },
    {
        "en": "pull",
        "es": "descargar",
        "fr": "récupérer",
        "de": "holen",
        "it": "scarica",
        "pt": "descarregar"
    },
    {
        "en": "relay",
        "es": "retransmitir",
        "fr": "relais",
        "de": "relais",
        "it": "ritrasmissione",
        "pt": "retransmitir"
    },
    {
        "en": "room",
        "es": "sala",
        "fr": "salle",
        "de": "raum",
        "it": "stanza",
        "pt": "sala"
    },
    {
        "en": "save",
        "es": "guardar",
        "fr": "enregistrer",
        "de": "speichern",
        "it": "salva",
        "pt": "guardar"
    },
    {
        "en": "scores",
        "es": "evaluaciones",
        "fr": "évaluations",
        "de": "bewertungen",
        "it": "valutazioni",
        "pt": "avaliações"
    },
    {
        "en": "speak",
        "es": "hablar",
        "fr": "parler",
        "de": "sprechen",
        "it": "parla",
        "pt": "falar"
    },
    {
        "en": "substack",
        "es": "substack",
        "fr": "substack",
        "de": "substack",
        "it": "substack",
        "pt": "substack"
    },
    {
        "en": "turn",
        "es": "girar",
        "fr": "tourner",
        "de": "drehen",
        "it": "gira",
        "pt": "girar"
    },
    {
        "en": "type",
        "es": "tipo",
        "fr": "type",
        "de": "art",
        "it": "tipo",
        "pt": "tipo"
    },
    {
        "en": "news",
        "es": "noticias",
        "fr": "nouvelles",
        "de": "neuigkeiten",
        "it": "notizie",
        "pt": "notícias"
    },
    {
        "en": "commands",
        "es": "comandos",
        "fr": "commandes",
        "de": "befehle",
        "it": "comandi",
        "pt": "comandos"
    },
    {
        "en": "number",
        "es": "número",
        "fr": "numéro",
        "de": "nummer",
        "it": "numero",
        "pt": "número"
    },
    {
        "en": "cloud",
        "es": "nube",
        "fr": "nuage",
        "de": "wolke",
        "it": "nuvola",
        "pt": "nuvem"
    },
    {
        "en": "import",
        "es": "importar",
        "fr": "importer",
        "de": "importieren",
        "it": "importa",
        "pt": "importar"
    },
    {
        "en": "outcomes",
        "es": "resultados",
        "fr": "résultats",
        "de": "ergebnisse",
        "it": "risultati",
        "pt": "resultados"
    },
    {
        "en": "standing",
        "es": "situación",
        "fr": "situation",
        "de": "stand",
        "it": "situazione",
        "pt": "situação"
    },
    {
        "en": "bars",
        "es": "barras",
        "fr": "barres",
        "de": "balken",
        "it": "barre",
        "pt": "barras"
    },
  {"en": "switch", "es": "cambiar", "fr": "changer", "de": "wechseln", "it": "cambia", "pt": "trocar"},
  {"en": "rename", "es": "renombrar", "fr": "renommer", "de": "umbenennen", "it": "rinomina", "pt": "renomear"},
  {"en": "only", "es": "solo", "fr": "seulement", "de": "nur", "it": "solo", "pt": "só"},
  {"en": "profiles", "es": "perfiles", "fr": "profils", "de": "profile", "it": "profili", "pt": "perfis"},
  {"en": "answer", "es": "responder", "fr": "répondre", "de": "antworten", "it": "rispondi", "pt": "responder"},
  {"en": "won", "es": "ganada", "fr": "gagnée", "de": "gewonnen", "it": "vinta", "pt": "ganha"},
  {"en": "lost", "es": "perdida", "fr": "perdue", "de": "verloren", "it": "persa", "pt": "perdida"},
  {"en": "marble", "es": "mármol", "fr": "marbre", "de": "Marmor", "it": "marmo", "pt": "mármore"},
  {"en": "wood", "es": "madera", "fr": "bois", "de": "Holz", "it": "legno", "pt": "madeira"},
  {"en": "newsletter", "es": "boletín", "fr": "newsletter", "de": "Newsletter", "it": "newsletter", "pt": "boletim"},
    {
        "en": "study",
        "es": "estudia",
        "fr": "étudier",
        "de": "studieren",
        "it": "studia",
        "pt": "estudar"
    },
    {
        "en": "linen",
        "es": "lino",
        "fr": "lin",
        "de": "Leinen",
        "it": "lino",
        "pt": "linho"
    },
    {
        "en": "exercises",
        "es": "ejercicios",
        "fr": "exercices",
        "de": "Übungen",
        "it": "esercizi",
        "pt": "exercícios"
    },
    {
        "en": "exercise",
        "es": "ejercicio",
        "fr": "exercice",
        "de": "Übung",
        "it": "esercizio",
        "pt": "exercício"
    },
    {
        "en": "threats",
        "es": "amenazas",
        "fr": "menaces",
        "de": "Drohungen",
        "it": "minacce",
        "pt": "ameaças"
    },
    {
        "en": "threat",
        "es": "amenaza",
        "fr": "menace",
        "de": "Drohung",
        "it": "minaccia",
        "pt": "ameaça"
    },
    {
        "en": "checks",
        "es": "jaques",
        "fr": "échecs",
        "de": "schachs",
        "it": "scacchi",
        "pt": "xeques"
    },
    {
        "en": "attacked",
        "es": "atacadas",
        "fr": "attaquées",
        "de": "angegriffen",
        "it": "attaccati",
        "pt": "atacadas"
    },
    {
        "en": "hanging",
        "es": "colgadas",
        "fr": "prise",
        "de": "hängend",
        "it": "presa",
        "pt": "penduradas"
    },
    {
        "en": "free",
        "es": "libres",
        "fr": "libres",
        "de": "freie",
        "it": "liberi",
        "pt": "livres"
    },
    {
        "en": "endgame",
        "es": "final",
        "fr": "finale",
        "de": "endspiel",
        "it": "finale",
        "pt": "final"
    },
    {
        "en": "endgames",
        "es": "finales",
        "fr": "finales",
        "de": "endspiele",
        "it": "finali",
        "pt": "finais"
    },
    {
        "en": "trainer",
        "es": "entrenador",
        "fr": "entraîneur",
        "de": "trainer",
        "it": "allenatore",
        "pt": "treinador"
    },
    {
        "en": "minor",
        "es": "menores",
        "fr": "mineures",
        "de": "leichtfiguren",
        "it": "minori",
        "pt": "menores"
    },
    {
        "en": "mixed",
        "es": "mixtos",
        "fr": "mixtes",
        "de": "gemischt",
        "it": "misti",
        "pt": "mistos"
    },
    {
        "en": "complex",
        "es": "complejos",
        "fr": "complexes",
        "de": "komplex",
        "it": "complessi",
        "pt": "complexos"
    },
    {
        "en": "any",
        "es": "cualquiera",
        "fr": "quelconque",
        "de": "beliebig",
        "it": "qualsiasi",
        "pt": "qualquer"
    },
    {
        "en": "chapter",
        "es": "capítulo",
        "fr": "chapitre",
        "de": "kapitel",
        "it": "capitolo",
        "pt": "capítulo"
    },
    {
        "en": "lecture",
        "es": "conferencia",
        "fr": "conférence",
        "de": "vorlesung",
        "it": "conferenza",
        "pt": "palestra"
    },
    {
        "en": "section",
        "es": "sección",
        "fr": "section",
        "de": "abschnitt",
        "it": "sezione",
        "pt": "seção"
    },
    {
        "en": "example",
        "es": "ejemplo",
        "fr": "exemple",
        "de": "beispiel",
        "it": "esempio",
        "pt": "exemplo"
    },
    {
        "en": "what",
        "es": "variante",
        "fr": "variante",
        "de": "variante",
        "it": "variante",
        "pt": "variante"
    },
    {
        "en": "if",
        "es": "si",
        "fr": "si",
        "de": "wenn",
        "it": "se",
        "pt": "se"
    },
    {
        "en": "try",
        "es": "intentar",
        "fr": "essayer",
        "de": "versuchen",
        "it": "provare",
        "pt": "tentar"
    },
    {
        "en": "similar",
        "es": "parecida",
        "fr": "semblable",
        "de": "ähnliche",
        "it": "simile",
        "pt": "parecida"
    },
    {
        "en": "own",
        "es": "propia",
        "fr": "propre",
        "de": "eigene",
        "it": "propria",
        "pt": "própria"
    },
    {
        "en": "real",
        "es": "reales",
        "fr": "réelles",
        "de": "echte",
        "it": "reali",
        "pt": "reais"
    },
    {
        "en": "common",
        "es": "común",
        "fr": "commun",
        "de": "gesunder",
        "it": "comune",
        "pt": "comum"
    },
    {
        "en": "sense",
        "es": "sentido",
        "fr": "sens",
        "de": "verstand",
        "it": "senso",
        "pt": "senso"
    },
    {
        "en": "fundamentals",
        "es": "fundamentos",
        "fr": "fondements",
        "de": "grundlagen",
        "it": "fondamenti",
        "pt": "fundamentos"
    },
    {
        "en": "books",
        "es": "libros",
        "fr": "livres",
        "de": "bücher",
        "it": "libri",
        "pt": "livros"
    },
    {
        "en": "find",
        "es": "encontrar",
        "fr": "trouver",
        "de": "finden",
        "it": "trova",
        "pt": "encontrar"
    },
    {
        "en": "squares",
        "es": "casillas",
        "fr": "cases",
        "de": "felder",
        "it": "caselle",
        "pt": "casas"
    },
    {
        "en": "steps",
        "es": "pasos",
        "fr": "pas",
        "de": "schritte",
        "it": "passi",
        "pt": "passos"
    },
    {
        "en": "lessons",
        "es": "lecciones",
        "fr": "leçons",
        "de": "lektionen",
        "it": "lezioni",
        "pt": "lições"
    },
    {
        "en": "same",
        "es": "mismo",
        "fr": "même",
        "de": "gleich",
        "it": "stesso",
        "pt": "mesmo"
    },
    {
        "en": "values",
        "es": "valores",
        "fr": "valeurs",
        "de": "werte",
        "it": "valori",
        "pt": "valores"
    },
    {
        "en": "easy",
        "es": "fácil",
        "fr": "facile",
        "de": "leicht",
        "it": "facile",
        "pt": "fácil"
    },
    {
        "en": "harder",
        "es": "difícil",
        "fr": "difficile",
        "de": "schwerer",
        "it": "difficile",
        "pt": "difícil"
    },
    {
        "en": "medium",
        "es": "medio",
        "fr": "moyen",
        "de": "mittel",
        "it": "medio",
        "pt": "médio"
    },
    {
        "en": "hard",
        "es": "difícil",
        "fr": "difficile",
        "de": "schwer",
        "it": "difficile",
        "pt": "difícil"
    },
    {
        "en": "reading",
        "es": "leer",
        "fr": "lire",
        "de": "lesen",
        "it": "leggere",
        "pt": "ler"
    },
    {
        "en": "how",
        "es": "cómo",
        "fr": "comment",
        "de": "wie",
        "it": "come",
        "pt": "como"
    },
    {
        "en": "notation",
        "es": "notación",
        "fr": "notation",
        "de": "notation",
        "it": "notazione",
        "pt": "notação"
    }
]

/* Last word */

const phraseJson = 
[
    {
        "en": "Verbal Chess (free): play chess by voice",
        "es": "Verbal Chess (gratis): juega al ajedrez con la voz",
        "fr": "Verbal Chess (gratuit) : jouez aux échecs à la voix",
        "de": "Verbal Chess (kostenlos): Schach per Sprache spielen",
        "it": "Verbal Chess (gratis): gioca a scacchi con la voce",
        "pt": "Verbal Chess (grátis): jogue xadrez com a voz"
    },
    {
        "en": "Play chess entirely by voice, free. Say your moves and hear your opponent's: play Stockfish or bots, practice blindfold chess, or play on Lichess. Made for blind and visually impaired players and anyone who wants hands-free chess. No account needed, and it works offline.",
        "es": "Juega al ajedrez solo con la voz, gratis. Di tus jugadas y escucha las de tu rival: juega contra Stockfish o bots, practica el ajedrez a ciegas o juega en Lichess. Hecho para jugadores ciegos o con baja visión y para cualquiera que quiera jugar sin usar las manos. No necesitas cuenta y funciona sin conexión.",
        "fr": "Jouez aux échecs entièrement à la voix, gratuitement. Dites vos coups et écoutez ceux de votre adversaire : jouez contre Stockfish ou des bots, entraînez-vous aux échecs à l'aveugle ou jouez sur Lichess. Conçu pour les joueurs aveugles ou malvoyants et pour tous ceux qui veulent jouer sans les mains. Sans compte, et utilisable hors ligne.",
        "de": "Spiele Schach komplett per Sprache, kostenlos. Sag deine Züge an und höre die deines Gegners: Spiele gegen Stockfish oder Bots, übe Blindschach oder spiele auf Lichess. Gemacht für blinde und sehbehinderte Spieler und für alle, die Schach ohne Hände spielen wollen. Kein Konto nötig, und es funktioniert offline.",
        "it": "Gioca a scacchi interamente con la voce, gratis. Di' le tue mosse e ascolta quelle dell'avversario: gioca contro Stockfish o i bot, allenati agli scacchi alla cieca o gioca su Lichess. Pensato per giocatori ciechi o ipovedenti e per chiunque voglia giocare a mani libere. Non serve un account e funziona offline.",
        "pt": "Jogue xadrez inteiramente com a voz, grátis. Diga os seus lances e ouça os do adversário: jogue contra o Stockfish ou bots, treine xadrez às cegas ou jogue no Lichess. Feito para jogadores cegos ou com baixa visão e para quem quer jogar sem usar as mãos. Não precisa de conta e funciona offline."
    },
    {
        "en": "ChessVis (free): visualization training, puzzles and openings",
        "es": "ChessVis (gratis): entrenamiento de visualización, problemas y aperturas",
        "fr": "ChessVis (gratuit) : entraînement à la visualisation, problèmes et ouvertures",
        "de": "ChessVis (kostenlos): Visualisierungstraining, Aufgaben und Eröffnungen",
        "it": "ChessVis (gratis): allenamento alla visualizzazione, problemi e aperture",
        "pt": "ChessVis (grátis): treino de visualização, problemas e aberturas"
    },
    {
        "en": "Free chess training: 5 million puzzles, visualization tools like Who's Guarding Whom and visualized puzzles, and opening preparation from games at your rating. Build and drill your repertoire, play Stockfish or Lichess. No subscription, no cost, no account.",
        "es": "Entrenamiento de ajedrez gratis: 5 millones de problemas, herramientas de visualización como Quién protege a quién y problemas visualizados, y preparación de aperturas a partir de partidas de tu nivel. Crea y practica tu repertorio, juega contra Stockfish o en Lichess. Sin suscripción, sin coste, sin cuenta.",
        "fr": "Entraînement aux échecs gratuit : 5 millions de problèmes, des outils de visualisation comme Qui protège qui et les problèmes visualisés, et une préparation des ouvertures à partir de parties de votre niveau. Construisez et révisez votre répertoire, jouez contre Stockfish ou sur Lichess. Sans abonnement, sans frais, sans compte.",
        "de": "Kostenloses Schachtraining: 5 Millionen Aufgaben, Visualisierungsübungen wie Wer deckt wen und visualisierte Aufgaben sowie Eröffnungsvorbereitung aus Partien auf deinem Niveau. Baue dein Repertoire auf und übe es, spiele gegen Stockfish oder auf Lichess. Kein Abo, keine Kosten, kein Konto.",
        "it": "Allenamento di scacchi gratuito: 5 milioni di problemi, strumenti di visualizzazione come Chi protegge chi e i problemi visualizzati, e preparazione delle aperture dalle partite del tuo livello. Costruisci e ripassa il tuo repertorio, gioca contro Stockfish o su Lichess. Nessun abbonamento, nessun costo, nessun account.",
        "pt": "Treino de xadrez grátis: 5 milhões de problemas, ferramentas de visualização como Quem protege quem e problemas visualizados, e preparação de aberturas a partir de partidas do seu nível. Construa e treine o seu repertório, jogue contra o Stockfish ou no Lichess. Sem assinatura, sem custos, sem conta."
    },
    {
        "en": "EyeGaze Chess (free): play chess using only your eyes",
        "es": "EyeGaze Chess (gratis): juega al ajedrez solo con los ojos",
        "fr": "EyeGaze Chess (gratuit) : jouez aux échecs avec vos yeux seulement",
        "de": "EyeGaze Chess (kostenlos): Schach spielen nur mit den Augen",
        "it": "EyeGaze Chess (gratis): gioca a scacchi usando solo gli occhi",
        "pt": "EyeGaze Chess (grátis): jogue xadrez usando apenas os olhos"
    },
    {
        "en": "Free chess for people who play with an eye tracker. Play the computer or anyone on Lichess, and solve puzzles, using only your eyes. Big move buttons take the place of small squares. It works with the Tobii PCEye and other trackers that click where you look. No account needed.",
        "es": "Ajedrez gratis para quienes juegan con un rastreador ocular. Juega contra el ordenador o contra cualquiera en Lichess y resuelve problemas usando solo los ojos. Unos botones grandes de jugadas sustituyen a las casillas pequeñas. Funciona con el Tobii PCEye y otros rastreadores que hacen clic donde miras. No necesitas cuenta.",
        "fr": "Des échecs gratuits pour ceux qui jouent avec un système de suivi du regard. Jouez contre l'ordinateur ou contre n'importe qui sur Lichess, et résolvez des problèmes, avec vos yeux seulement. De grands boutons de coups remplacent les petites cases. Fonctionne avec le Tobii PCEye et les autres systèmes qui cliquent là où vous regardez. Sans compte.",
        "de": "Kostenloses Schach für alle, die mit einer Augensteuerung spielen. Spiele gegen den Computer oder gegen jeden auf Lichess und löse Aufgaben, nur mit den Augen. Große Zugtasten ersetzen die kleinen Felder. Es funktioniert mit dem Tobii PCEye und anderen Geräten, die dort klicken, wo du hinschaust. Kein Konto nötig.",
        "it": "Scacchi gratuiti per chi gioca con un puntatore oculare. Gioca contro il computer o contro chiunque su Lichess e risolvi problemi usando solo gli occhi. Grandi pulsanti per le mosse prendono il posto delle piccole case. Funziona con il Tobii PCEye e con altri puntatori che fanno clic dove guardi. Non serve un account.",
        "pt": "Xadrez grátis para quem joga com um rastreador ocular. Jogue contra o computador ou contra qualquer pessoa no Lichess e resolva problemas usando apenas os olhos. Botões grandes de lances substituem as casas pequenas. Funciona com o Tobii PCEye e outros rastreadores que clicam onde você olha. Não precisa de conta."
    },
    {
        "en": "ChessVis is Verbal Chess played by touch: the same program, with the voice off.",
        "es": "ChessVis es Verbal Chess jugado con el tacto: el mismo programa, con la voz desactivada.",
        "fr": "ChessVis, c'est Verbal Chess joué au toucher : le même programme, sans la voix.",
        "de": "ChessVis ist Verbal Chess per Berührung gespielt: dasselbe Programm, ohne Sprache.",
        "it": "ChessVis è Verbal Chess giocato con il tocco: lo stesso programma, con la voce disattivata.",
        "pt": "O ChessVis é o Verbal Chess jogado por toque: o mesmo programa, com a voz desligada."
    },
    {
        "en": "Privacy",
        "es": "Privacidad",
        "fr": "Confidentialité",
        "de": "Datenschutz",
        "it": "Privacy",
        "pt": "Privacidade"
    },
    {
        "en": "Terms",
        "es": "Condiciones",
        "fr": "Conditions",
        "de": "Nutzungsbedingungen",
        "it": "Condizioni",
        "pt": "Termos"
    },
    {
        "en": "Source code (MIT license)",
        "es": "Código fuente (licencia MIT)",
        "fr": "Code source (licence MIT)",
        "de": "Quellcode (MIT-Lizenz)",
        "it": "Codice sorgente (licenza MIT)",
        "pt": "Código-fonte (licença MIT)"
    },
    {
        "en": "Also made by Henry Feldman:",
        "es": "También de Henry Feldman:",
        "fr": "Aussi de Henry Feldman :",
        "de": "Ebenfalls von Henry Feldman:",
        "it": "Sempre di Henry Feldman:",
        "pt": "Também de Henry Feldman:"
    },
    {
        "en": "Export Repertoires",
        "es": "Exportar repertorios",
        "fr": "Exporter les répertoires",
        "de": "Repertoires exportieren",
        "it": "Esporta repertori",
        "pt": "Exportar repertórios"
    },
    {
        "en": "Select For Export",
        "es": "Elegir para exportar",
        "fr": "Choisir pour l'export",
        "de": "Zum Export auswählen",
        "it": "Scegli da esportare",
        "pt": "Escolher para exportar"
    },
    {
        "en": "Select-All",
        "es": "Marcar todo",
        "fr": "Tout cocher",
        "de": "Alle auswählen",
        "it": "Seleziona tutto",
        "pt": "Marcar tudo"
    },
    {
        "en": "All ticked.",
        "es": "Todos marcados.",
        "fr": "Tous cochés.",
        "de": "Alle angehakt.",
        "it": "Tutti spuntati.",
        "pt": "Todos marcados."
    },
    {
        "en": "All unticked.",
        "es": "Todos desmarcados.",
        "fr": "Tous décochés.",
        "de": "Alle abgewählt.",
        "it": "Tutti deselezionati.",
        "pt": "Todos desmarcados."
    },
    {
        "en": "Nothing to download: tick a repertoire with moves.",
        "es": "Nada que descargar: marca un repertorio con jugadas.",
        "fr": "Rien à télécharger : cochez un répertoire avec des coups.",
        "de": "Nichts herunterzuladen: hake ein Repertoire mit Zügen an.",
        "it": "Niente da scaricare: spunta un repertorio con mosse.",
        "pt": "Nada para baixar: marque um repertório com lances."
    },
    {
        "en": "Tree Viewer",
        "es": "Visor del árbol",
        "fr": "Visionneuse d'arbre",
        "de": "Baumansicht",
        "it": "Visualizzatore dell'albero",
        "pt": "Visualizador da árvore"
    },
    {
        "en": "Hide Comments",
        "es": "Ocultar comentarios",
        "fr": "Masquer les commentaires",
        "de": "Kommentare ausblenden",
        "it": "Nascondi commenti",
        "pt": "Ocultar comentários"
    },
    {
        "en": "Show Comments",
        "es": "Mostrar comentarios",
        "fr": "Afficher les commentaires",
        "de": "Kommentare anzeigen",
        "it": "Mostra commenti",
        "pt": "Mostrar comentários"
    },
    {
        "en": "Trim",
        "es": "Recortar",
        "fr": "Élaguer",
        "de": "Kürzen",
        "it": "Pota",
        "pt": "Podar"
    },
    {
        "en": "Build Repertoire",
        "es": "Construir repertorio",
        "fr": "Construire le répertoire",
        "de": "Repertoire aufbauen",
        "it": "Costruisci repertorio",
        "pt": "Construir repertório"
    },
    {
        "en": "pick one in Repertoires",
        "es": "elige uno en Repertorios",
        "fr": "choisissez-en un dans Répertoires",
        "de": "wähle eines unter Repertoires",
        "it": "scegline uno in Repertori",
        "pt": "escolha um em Repertórios"
    },
    {
        "en": "Highlight a repertoire with moves in Repertoires first.",
        "es": "Primero marca en Repertorios un repertorio con jugadas.",
        "fr": "Sélectionnez d'abord un répertoire avec des coups dans Répertoires.",
        "de": "Markiere zuerst unter Repertoires ein Repertoire mit Zügen.",
        "it": "Prima evidenzia in Repertori un repertorio con mosse.",
        "pt": "Primeiro destaque em Repertórios um repertório com lances."
    },
    {
        "en": "Practice which repertoire?",
        "es": "¿Qué repertorio practicar?",
        "fr": "Quel répertoire travailler ?",
        "de": "Welches Repertoire üben?",
        "it": "Quale repertorio provare?",
        "pt": "Praticar qual repertório?"
    },
    {
        "en": "No repertoire has moves yet. Build one in Repertoires.",
        "es": "Ningún repertorio tiene jugadas aún. Construye uno en Repertorios.",
        "fr": "Aucun répertoire n'a encore de coups. Construisez-en un dans Répertoires.",
        "de": "Noch kein Repertoire hat Züge. Baue eines unter Repertoires.",
        "it": "Nessun repertorio ha ancora mosse. Costruiscine uno in Repertori.",
        "pt": "Nenhum repertório tem lances ainda. Construa um em Repertórios."
    },
    {
        "en": "Tap the move to start from.",
        "es": "Toca la jugada desde la que empezar.",
        "fr": "Touchez le coup d'où partir.",
        "de": "Tippe auf den Zug, ab dem es losgeht.",
        "it": "Tocca la mossa da cui partire.",
        "pt": "Toque no lance de onde começar."
    },
    {
        "en": "Your move, from the repertoire.",
        "es": "Tu jugada, del repertorio.",
        "fr": "À vous, coup du répertoire.",
        "de": "Dein Zug, aus dem Repertoire.",
        "it": "Tocca a te, mossa del repertorio.",
        "pt": "Sua vez, lance do repertório."
    },
    {
        "en": "Past the repertoire: your move.",
        "es": "Fuera del repertorio: tu jugada.",
        "fr": "Hors du répertoire : à vous.",
        "de": "Nach dem Repertoire: dein Zug.",
        "it": "Oltre il repertorio: tocca a te.",
        "pt": "Fora do repertório: sua vez."
    },
    {
        "en": "In the repertoire.",
        "es": "En el repertorio.",
        "fr": "Dans le répertoire.",
        "de": "Im Repertoire.",
        "it": "Nel repertorio.",
        "pt": "No repertório."
    },
    {
        "en": "Past the repertoire: the opponent plays what players at this rating play.",
        "es": "Fuera del repertorio: el rival juega lo que se juega a este nivel.",
        "fr": "Hors du répertoire : l'adversaire joue ce qu'on joue à ce niveau.",
        "de": "Nach dem Repertoire: der Gegner spielt, was auf diesem Niveau gespielt wird.",
        "it": "Oltre il repertorio: l'avversario gioca ciò che si gioca a questo livello.",
        "pt": "Fora do repertório: o adversário joga o que se joga neste nível."
    },
    {
        "en": "Past the opening data: Stockfish plays.",
        "es": "Fuera de los datos de apertura: juega Stockfish.",
        "fr": "Hors des données d'ouverture : Stockfish joue.",
        "de": "Nach den Eröffnungsdaten: Stockfish spielt.",
        "it": "Oltre i dati d'apertura: gioca Stockfish.",
        "pt": "Fora dos dados de abertura: o Stockfish joga."
    },
    {
        "en": "The opponent has no move here.",
        "es": "El rival no tiene jugada aquí.",
        "fr": "L'adversaire n'a pas de coup ici.",
        "de": "Der Gegner hat hier keinen Zug.",
        "it": "L'avversario non ha mosse qui.",
        "pt": "O adversário não tem lance aqui."
    },
    {
        "en": "Checkmate",
        "es": "Jaque mate",
        "fr": "Échec et mat",
        "de": "Schachmatt",
        "it": "Scacco matto",
        "pt": "Xeque-mate"
    },
    {
        "en": "Pick Begin",
        "es": "Elegir inicio",
        "fr": "Choisir le début",
        "de": "Anfang wählen",
        "it": "Scegli l'inizio",
        "pt": "Escolher início"
    },
    {
        "en": "All Done with Repertoire. Tap 'Next-Rep'",
        "es": "Repertorio terminado. Pulsa 'Siguiente rep.'",
        "fr": "Répertoire terminé. Touchez 'Rép. suivant'",
        "de": "Repertoire fertig. Tippe auf 'Nächstes Rep.'",
        "it": "Repertorio finito. Tocca 'Rep. successivo'",
        "pt": "Repertório concluído. Toque em 'Próximo rep.'"
    },
    {
        "en": "Just one more path!!",
        "es": "¡¡Solo una línea más!!",
        "fr": "Plus qu'une ligne !!",
        "de": "Nur noch eine Linie!!",
        "it": "Solo un'altra linea!!",
        "pt": "Só mais uma linha!!"
    },
    {
        "en": "All Done for the Day!",
        "es": "¡Todo hecho por hoy!",
        "fr": "Tout est fait pour aujourd'hui !",
        "de": "Alles erledigt für heute!",
        "it": "Tutto fatto per oggi!",
        "pt": "Tudo feito por hoje!"
    },
    {
        "en": "Daily Drill",
        "es": "Práctica diaria",
        "fr": "Entraînement du jour",
        "de": "Tägliches Training",
        "it": "Allenamento quotidiano",
        "pt": "Treino diário"
    },
    {
        "en": "Nothing to drill today.",
        "es": "Nada que practicar hoy.",
        "fr": "Rien à travailler aujourd'hui.",
        "de": "Heute nichts zu trainieren.",
        "it": "Niente da allenare oggi.",
        "pt": "Nada para treinar hoje."
    },
    {
        "en": "Tick Drill on a repertoire with moves, in Repertoires. New lines are due at once; the rest come back when they're due.",
        "es": "Marca Práctica en un repertorio con jugadas, en Repertorios. Las líneas nuevas tocan enseguida; las demás vuelven cuando les toca.",
        "fr": "Cochez Entraînement sur un répertoire avec des coups, dans Répertoires. Les nouvelles lignes sont à faire tout de suite ; les autres reviennent à leur date.",
        "de": "Hake Training bei einem Repertoire mit Zügen an, unter Repertoires. Neue Linien sind sofort dran, die anderen kommen wieder, wenn sie fällig sind.",
        "it": "Spunta Allenamento su un repertorio con mosse, in Repertori. Le linee nuove vanno fatte subito; le altre tornano alla loro data.",
        "pt": "Marque Treino num repertório com lances, em Repertórios. Linhas novas ficam para já; as outras voltam na data delas."
    },
    {
        "en": "path to learn",
        "es": "línea por aprender",
        "fr": "ligne à apprendre",
        "de": "Linie zu lernen",
        "it": "linea da imparare",
        "pt": "linha para aprender"
    },
    {
        "en": "paths to learn",
        "es": "líneas por aprender",
        "fr": "lignes à apprendre",
        "de": "Linien zu lernen",
        "it": "linee da imparare",
        "pt": "linhas para aprender"
    },
    {
        "en": "with",
        "es": "con",
        "fr": "avec",
        "de": "mit",
        "it": "con",
        "pt": "com"
    },
    {
        "en": "Not that piece. Try again.",
        "es": "Esa pieza no. Inténtalo de nuevo.",
        "fr": "Pas cette pièce. Réessayez.",
        "de": "Nicht diese Figur. Versuch es noch einmal.",
        "it": "Non quel pezzo. Riprova.",
        "pt": "Essa peça não. Tente de novo."
    },
    {
        "en": "Right piece, not that square. Try again.",
        "es": "Pieza correcta, casilla no. Inténtalo de nuevo.",
        "fr": "Bonne pièce, mauvaise case. Réessayez.",
        "de": "Richtige Figur, falsches Feld. Versuch es noch einmal.",
        "it": "Pezzo giusto, casa sbagliata. Riprova.",
        "pt": "Peça certa, casa errada. Tente de novo."
    },
    {
        "en": "Line done, with a mistake.",
        "es": "Línea terminada, con un error.",
        "fr": "Ligne terminée, avec une erreur.",
        "de": "Linie fertig, mit einem Fehler.",
        "it": "Linea finita, con un errore.",
        "pt": "Linha concluída, com um erro."
    },
    {
        "en": "Line done, no mistakes.",
        "es": "Línea terminada, sin errores.",
        "fr": "Ligne terminée, sans erreur.",
        "de": "Linie fertig, ohne Fehler.",
        "it": "Linea finita, senza errori.",
        "pt": "Linha concluída, sem erros."
    },
    {
        "en": "Again in",
        "es": "Otra vez en",
        "fr": "À revoir dans",
        "de": "Wieder in",
        "it": "Di nuovo tra",
        "pt": "De novo em"
    },
    {
        "en": "Drill done.",
        "es": "Práctica terminada.",
        "fr": "Entraînement terminé.",
        "de": "Training fertig.",
        "it": "Allenamento finito.",
        "pt": "Treino concluído."
    },
    {
        "en": "with no mistakes.",
        "es": "sin errores.",
        "fr": "sans erreur.",
        "de": "ohne Fehler.",
        "it": "senza errori.",
        "pt": "sem erros."
    },
    {
        "en": "Next-Rep",
        "es": "Siguiente rep.",
        "fr": "Rép. suivant",
        "de": "Nächstes Rep.",
        "it": "Rep. successivo",
        "pt": "Próximo rep."
    },
    {
        "en": "Coverage in Tree",
        "es": "Cobertura en el árbol",
        "fr": "Couverture dans l'arbre",
        "de": "Abdeckung im Baum",
        "it": "Copertura nell'albero",
        "pt": "Cobertura na árvore"
    },
    {
        "en": "Working out the coverage...",
        "es": "Calculando la cobertura...",
        "fr": "Calcul de la couverture...",
        "de": "Abdeckung wird berechnet...",
        "it": "Calcolo della copertura...",
        "pt": "Calculando a cobertura..."
    },
    {
        "en": "Change your move from",
        "es": "Cambiar tu jugada de",
        "fr": "Changer votre coup de",
        "de": "Deinen Zug ändern von",
        "it": "Cambiare la tua mossa da",
        "pt": "Mudar seu lance de"
    },
    {
        "en": "moves after it will be dropped. This can't be undone.",
        "es": "jugadas posteriores se eliminarán. No se puede deshacer.",
        "fr": "coups suivants seront supprimés. C'est irréversible.",
        "de": "Züge danach werden entfernt. Das lässt sich nicht rückgängig machen.",
        "it": "mosse successive saranno eliminate. Non si può annullare.",
        "pt": "lances seguintes serão removidos. Isso não pode ser desfeito."
    },
    {
        "en": "Remove",
        "es": "Quitar",
        "fr": "Retirer",
        "de": "Entfernen",
        "it": "Rimuovere",
        "pt": "Remover"
    },
    {
        "en": "Remove Move",
        "es": "Quitar jugada",
        "fr": "Retirer le coup",
        "de": "Zug entfernen",
        "it": "Rimuovi mossa",
        "pt": "Remover lance"
    },
    {
        "en": "The last move isn't in the repertoire.",
        "es": "La última jugada no está en el repertorio.",
        "fr": "Le dernier coup n'est pas dans le répertoire.",
        "de": "Der letzte Zug ist nicht im Repertoire.",
        "it": "L'ultima mossa non è nel repertorio.",
        "pt": "O último lance não está no repertório."
    },
    {
        "en": "A note on this move, then Done.",
        "es": "Una nota sobre esta jugada y luego Hecho.",
        "fr": "Une note sur ce coup, puis Terminé.",
        "de": "Eine Notiz zu diesem Zug, dann Fertig.",
        "it": "Una nota su questa mossa, poi Fatto.",
        "pt": "Uma nota sobre este lance e depois Concluído."
    },
    {
        "en": "No moves yet. Play a move on the board or from the list to add it.",
        "es": "Aún no hay jugadas. Juega una en el tablero o en la lista para añadirla.",
        "fr": "Pas encore de coups. Jouez un coup sur l'échiquier ou dans la liste pour l'ajouter.",
        "de": "Noch keine Züge. Spiele einen Zug auf dem Brett oder aus der Liste, um ihn hinzuzufügen.",
        "it": "Ancora nessuna mossa. Gioca una mossa sulla scacchiera o dall'elenco per aggiungerla.",
        "pt": "Ainda não há lances. Jogue um no tabuleiro ou na lista para adicioná-lo."
    },
    {
        "en": "transposition",
        "es": "transposición",
        "fr": "transposition",
        "de": "Zugumstellung",
        "it": "trasposizione",
        "pt": "transposição"
    },
    {
        "en": "Open branch",
        "es": "Abrir rama",
        "fr": "Ouvrir la branche",
        "de": "Zweig öffnen",
        "it": "Apri ramo",
        "pt": "Abrir ramo"
    },
    {
        "en": "Close branch",
        "es": "Cerrar rama",
        "fr": "Fermer la branche",
        "de": "Zweig schließen",
        "it": "Chiudi ramo",
        "pt": "Fechar ramo"
    },
    {
        "en": "Openings and Repertoires",
        "es": "Aperturas y repertorios",
        "fr": "Ouvertures et répertoires",
        "de": "Eröffnungen und Repertoires",
        "it": "Aperture e repertori",
        "pt": "Aberturas e repertórios"
    },
    {
        "en": "Percent Target",
        "es": "Porcentaje objetivo",
        "fr": "Pourcentage cible",
        "de": "Zielprozentsatz",
        "it": "Percentuale obiettivo",
        "pt": "Porcentagem alvo"
    },
    {
        "en": "Last Update",
        "es": "Última modificación",
        "fr": "Dernière modification",
        "de": "Zuletzt geändert",
        "it": "Ultima modifica",
        "pt": "Última alteração"
    },
    {
        "en": "1 game in",
        "es": "1 partida de cada",
        "fr": "1 partie sur",
        "de": "1 Partie von",
        "it": "1 partita su",
        "pt": "1 partida em"
    },
    {
        "en": "Type a name, then Done.",
        "es": "Escribe un nombre y pulsa Hecho.",
        "fr": "Tapez un nom, puis Terminé.",
        "de": "Gib einen Namen ein, dann Fertig.",
        "it": "Scrivi un nome, poi Fatto.",
        "pt": "Digite um nome e depois Concluído."
    },
    {
        "en": "No repertoires yet. Tap Add to make one.",
        "es": "Aún no hay repertorios. Pulsa Añadir para crear uno.",
        "fr": "Pas encore de répertoire. Touchez Ajouter pour en créer un.",
        "de": "Noch keine Repertoires. Tippe auf Hinzufügen, um eines anzulegen.",
        "it": "Ancora nessun repertorio. Tocca Aggiungi per crearne uno.",
        "pt": "Ainda não há repertórios. Toque em Adicionar para criar um."
    },
    {
        "en": "Locked: untick Lock to change it.",
        "es": "Bloqueado: desmarca Bloquear para cambiarlo.",
        "fr": "Verrouillé : décochez Verrouiller pour le modifier.",
        "de": "Gesperrt: Sperren abwählen, um es zu ändern.",
        "it": "Bloccato: togli la spunta a Blocca per modificarlo.",
        "pt": "Bloqueado: desmarque Bloquear para alterá-lo."
    },
    {
        "en": "% of games - Your Choice",
        "es": "% de partidas - Eliges tú",
        "fr": "% des parties - Votre choix",
        "de": "% der Partien - Deine Wahl",
        "it": "% delle partite - Scelta tua",
        "pt": "% das partidas - Sua escolha"
    },
    {
        "en": "% of games - Opponent's Choice",
        "es": "% de partidas - Elige el rival",
        "fr": "% des parties - Choix de l'adversaire",
        "de": "% der Partien - Wahl des Gegners",
        "it": "% delle partite - Scelta dell'avversario",
        "pt": "% das partidas - Escolha do adversário"
    },
    {
        "en": "Only the lowest or highest band can be unticked, so the bands stay next to each other.",
        "es": "Solo se puede desmarcar la franja más baja o la más alta, para que las franjas sigan juntas.",
        "fr": "Seule la tranche la plus basse ou la plus haute peut être décochée, pour que les tranches restent voisines.",
        "de": "Nur der niedrigste oder höchste Bereich kann abgewählt werden, damit die Bereiche nebeneinander bleiben.",
        "it": "Solo la fascia più bassa o più alta può essere deselezionata, così le fasce restano vicine.",
        "pt": "Só a faixa mais baixa ou a mais alta pode ser desmarcada, para que as faixas fiquem juntas."
    },
    {
        "en": "Rating Band",
        "es": "Franja de rating",
        "fr": "Tranche de classement",
        "de": "Wertungsbereich",
        "it": "Fascia di rating",
        "pt": "Faixa de rating"
    },
    {
        "en": "Persona",
        "es": "Personaje",
        "fr": "Personnage",
        "de": "Persona",
        "it": "Personaggio",
        "pt": "Persona"
    },
    {
        "en": "Board Position to Clipboard",
        "es": "Posición del tablero al portapapeles",
        "fr": "Position de l'échiquier dans le presse-papiers",
        "de": "Brettstellung in die Zwischenablage",
        "it": "Posizione della scacchiera negli appunti",
        "pt": "Posição do tabuleiro para a área de transferência"
    },
    {
        "en": "Game to Clipboard",
        "es": "Partida al portapapeles",
        "fr": "Partie dans le presse-papiers",
        "de": "Partie in die Zwischenablage",
        "it": "Partita negli appunti",
        "pt": "Partida para a área de transferência"
    },
    {
        "en": "Helpful Coach",
        "es": "Entrenador amable",
        "fr": "Entraîneur bienveillant",
        "de": "Hilfsbereiter Trainer",
        "it": "Allenatore gentile",
        "pt": "Treinador prestativo"
    },
    {
        "en": "Park Hustler",
        "es": "Buscavidas del parque",
        "fr": "Arnaqueur du parc",
        "de": "Park-Abzocker",
        "it": "Imbroglione del parco",
        "pt": "Malandro do parque"
    },
    {
        "en": "Kid Coach",
        "es": "Entrenador para niños",
        "fr": "Entraîneur pour enfants",
        "de": "Kindertrainer",
        "it": "Allenatore per bambini",
        "pt": "Treinador infantil"
    },
    {
        "en": "Stern Soviet School",
        "es": "Severa escuela soviética",
        "fr": "Sévère école soviétique",
        "de": "Strenge sowjetische Schule",
        "it": "Severa scuola sovietica",
        "pt": "Severa escola soviética"
    },
    {
        "en": "Swashbuckling",
        "es": "Espadachín",
        "fr": "Panache",
        "de": "Verwegen",
        "it": "Spavaldo",
        "pt": "Espadachim"
    },
    {
        "en": "Morphy",
        "es": "Morphy",
        "fr": "Morphy",
        "de": "Morphy",
        "it": "Morphy",
        "pt": "Morphy"
    },
    {
        "en": "Shakespeare's Coach",
        "es": "El entrenador de Shakespeare",
        "fr": "L'entraîneur de Shakespeare",
        "de": "Shakespeares Trainer",
        "it": "L'allenatore di Shakespeare",
        "pt": "O treinador de Shakespeare"
    },
    {
        "en": "Couldn't copy",
        "es": "No se pudo copiar",
        "fr": "Impossible de copier",
        "de": "Kopieren fehlgeschlagen",
        "it": "Impossibile copiare",
        "pt": "Não foi possível copiar"
    },
    {
        "en": "Couldn't copy the AI prompt.",
        "es": "No se pudo copiar la consulta para la IA.",
        "fr": "Impossible de copier la demande pour l'IA.",
        "de": "Die KI-Anfrage konnte nicht kopiert werden.",
        "it": "Impossibile copiare la richiesta per l'IA.",
        "pt": "Não foi possível copiar o pedido para a IA."
    },
    {
        "en": "Tick a move on the list to ask the AI about it.",
        "es": "Marca una jugada de la lista para preguntarle a la IA.",
        "fr": "Cochez un coup de la liste pour interroger l'IA.",
        "de": "Hake einen Zug in der Liste an, um die KI danach zu fragen.",
        "it": "Spunta una mossa dell'elenco per chiedere all'IA.",
        "pt": "Marque um lance da lista para perguntar à IA."
    },
    {
        "en": "AI prompt copied. Paste it into ChatGPT, Claude or another AI.",
        "es": "Consulta para la IA copiada. Pégala en ChatGPT, Claude u otra IA.",
        "fr": "Demande pour l'IA copiée. Collez-la dans ChatGPT, Claude ou une autre IA.",
        "de": "KI-Anfrage kopiert. Füge sie in ChatGPT, Claude oder eine andere KI ein.",
        "it": "Richiesta per l'IA copiata. Incollala in ChatGPT, Claude o un'altra IA.",
        "pt": "Pedido para a IA copiado. Cole-o no ChatGPT, Claude ou outra IA."
    },
    {
        "en": "Say: command accept, or command decline.",
        "es": "Di: comando aceptar, o comando rechazar.",
        "fr": "Dites : commande accepter, ou commande refuser.",
        "de": "Sag: Befehl akzeptieren, oder Befehl ablehnen.",
        "it": "Di': comando accetta, o comando rifiuta.",
        "pt": "Diga: comando aceitar, ou comando recusar."
    },
    {
        "en": "challenges you",
        "es": "te reta",
        "fr": "vous défie",
        "de": "fordert dich heraus",
        "it": "ti sfida",
        "pt": "desafia você"
    },
    {
        "en": "you play",
        "es": "juegas con",
        "fr": "vous jouez les",
        "de": "du spielst",
        "it": "giochi con il",
        "pt": "você joga de"
    },
    {
        "en": "Your move",
        "es": "Te toca",
        "fr": "À vous de jouer",
        "de": "Du bist am Zug",
        "it": "Tocca a te",
        "pt": "Sua vez"
    },
    {
        "en": "Friends can play you from this link:",
        "es": "Tus amigos pueden jugar contigo desde este enlace:",
        "fr": "Vos amis peuvent jouer contre vous avec ce lien :",
        "de": "Freunde können über diesen Link gegen dich spielen:",
        "it": "Gli amici possono giocare con te da questo link:",
        "pt": "Seus amigos podem jogar com você por este link:"
    },
    {
        "en": "Play me on Lichess with Verbal Chess:",
        "es": "Juega conmigo en Lichess con Verbal Chess:",
        "fr": "Joue contre moi sur Lichess avec Verbal Chess :",
        "de": "Spiel gegen mich auf Lichess mit Verbal Chess:",
        "it": "Gioca con me su Lichess con Verbal Chess:",
        "pt": "Jogue comigo no Lichess com o Verbal Chess:"
    },
    {
        "en": "Copy the link above to send it.",
        "es": "Copia el enlace de arriba para enviarlo.",
        "fr": "Copiez le lien ci-dessus pour l'envoyer.",
        "de": "Kopiere den Link oben, um ihn zu senden.",
        "it": "Copia il link qui sopra per inviarlo.",
        "pt": "Copie o link acima para enviá-lo."
    },
    {
        "en": "Missing",
        "es": "Falta",
        "fr": "Manquant",
        "de": "Fehlt",
        "it": "Manca",
        "pt": "Falta"
    },
    {
        "en": "Choose a piece, then tap a square",
        "es": "Elige una pieza y toca una casilla",
        "fr": "Choisissez une pièce, puis touchez une case",
        "de": "Wähle eine Figur, dann tippe auf ein Feld",
        "it": "Scegli un pezzo, poi tocca una casa",
        "pt": "Escolha uma peça e toque numa casa"
    },
    {
        "en": "Moves At Random Location",
        "es": "Jugadas desde un punto al azar",
        "fr": "Coups à partir d'un moment au hasard",
        "de": "Züge ab zufälliger Stelle",
        "it": "Mosse da un punto a caso",
        "pt": "Lances a partir de um ponto aleatório"
    },
    {
        "en": "Moves From Game Beginning",
        "es": "Jugadas desde el inicio de la partida",
        "fr": "Coups depuis le début de la partie",
        "de": "Züge vom Partiebeginn",
        "it": "Mosse dall'inizio della partita",
        "pt": "Lances desde o início da partida"
    },
    {
        "en": "Follow Specific Pieces",
        "es": "Seguir piezas específicas",
        "fr": "Suivre des pièces choisies",
        "de": "Bestimmte Figuren verfolgen",
        "it": "Segui pezzi specifici",
        "pt": "Seguir peças específicas"
    },
    {
        "en": "Pick up a real game in the middle, follow the moves in your head, then update the board.",
        "es": "Retoma una partida real a mitad, sigue las jugadas mentalmente y luego actualiza el tablero.",
        "fr": "Reprenez une vraie partie en cours, suivez les coups de tête, puis mettez l'échiquier à jour.",
        "de": "Steig mitten in eine echte Partie ein, verfolge die Züge im Kopf und bring dann das Brett auf den Stand.",
        "it": "Riprendi una partita vera a metà, segui le mosse a mente, poi aggiorna la scacchiera.",
        "pt": "Retome uma partida real a meio, siga os lances de cabeça e depois atualize o tabuleiro."
    },
    {
        "en": "Follow a real game from the first move, a few moves at a time.",
        "es": "Sigue una partida real desde la primera jugada, unas pocas jugadas cada vez.",
        "fr": "Suivez une vraie partie dès le premier coup, quelques coups à la fois.",
        "de": "Verfolge eine echte Partie ab dem ersten Zug, ein paar Züge auf einmal.",
        "it": "Segui una partita vera dalla prima mossa, poche mosse alla volta.",
        "pt": "Siga uma partida real desde o primeiro lance, alguns lances de cada vez."
    },
    {
        "en": "Made-up games with only the pieces you choose.",
        "es": "Partidas inventadas solo con las piezas que elijas.",
        "fr": "Des parties inventées avec seulement les pièces que vous choisissez.",
        "de": "Ausgedachte Partien nur mit den Figuren, die du wählst.",
        "it": "Partite inventate solo con i pezzi che scegli.",
        "pt": "Partidas inventadas só com as peças que escolher."
    },
    {
        "en": "Start when ready",
        "es": "Empieza cuando estés listo",
        "fr": "Commencez quand vous êtes prêt",
        "de": "Starte, wenn du bereit bist",
        "it": "Inizia quando sei pronto",
        "pt": "Comece quando estiver pronto"
    },
    {
        "en": "Say command start when ready.",
        "es": "Di command start cuando estés listo.",
        "fr": "Dites command start quand vous êtes prêt.",
        "de": "Sag command start, wenn du bereit bist.",
        "it": "Di' command start quando sei pronto.",
        "pt": "Diga command start quando estiver pronto."
    },
    {
        "en": "Say command next for a new game.",
        "es": "Di command next para una partida nueva.",
        "fr": "Dites command next pour une nouvelle partie.",
        "de": "Sag command next für eine neue Partie.",
        "it": "Di' command next per una nuova partita.",
        "pt": "Diga command next para uma nova partida."
    },
    {
        "en": "Game Beginning",
        "es": "Inicio de la partida",
        "fr": "Début de partie",
        "de": "Partiebeginn",
        "it": "Inizio partita",
        "pt": "Início da partida"
    },
    {
        "en": "Random Location",
        "es": "Punto al azar",
        "fr": "Moment au hasard",
        "de": "Zufällige Stelle",
        "it": "Punto a caso",
        "pt": "Ponto aleatório"
    },
    {
        "en": "Specific Pieces",
        "es": "Piezas específicas",
        "fr": "Pièces choisies",
        "de": "Bestimmte Figuren",
        "it": "Pezzi specifici",
        "pt": "Peças específicas"
    },
    {
        "en": "Board Shows Actual Answer",
        "es": "El tablero muestra la respuesta real",
        "fr": "L'échiquier montre la vraie réponse",
        "de": "Das Brett zeigt die richtige Lösung",
        "it": "La scacchiera mostra la risposta reale",
        "pt": "O tabuleiro mostra a resposta real"
    },
    {
        "en": "Board Shows Mine",
        "es": "El tablero muestra el mío",
        "fr": "L'échiquier montre le mien",
        "de": "Das Brett zeigt meins",
        "it": "La scacchiera mostra il mio",
        "pt": "O tabuleiro mostra o meu"
    },
    {
        "en": "Say command next for a new position.",
        "es": "Di command next para una posición nueva.",
        "fr": "Dites command next pour une nouvelle position.",
        "de": "Sag command next für eine neue Stellung.",
        "it": "Di' command next per una nuova posizione.",
        "pt": "Diga command next para uma nova posição."
    },
    {
        "en": "Puzzles",
        "es": "Problemas",
        "fr": "Problèmes",
        "de": "Taktikaufgaben",
        "it": "Problemi",
        "pt": "Problemas"
    },
    {
        "en": "All puzzles",
        "es": "Todos los problemas",
        "fr": "Tous les problèmes",
        "de": "Alle Aufgaben",
        "it": "Tutti i problemi",
        "pt": "Todos os problemas"
    },
    {
        "en": "Stay within",
        "es": "Mantener entre",
        "fr": "Rester entre",
        "de": "Bleib zwischen",
        "it": "Restare tra",
        "pt": "Manter entre"
    },
    {
        "en": "Your rating",
        "es": "Tu puntuación",
        "fr": "Votre classement",
        "de": "Deine Wertung",
        "it": "Il tuo punteggio",
        "pt": "A sua pontuação"
    },
    {
        "en": "drifting with success",
        "es": "cambia según tus aciertos",
        "fr": "évolue selon vos réussites",
        "de": "ändert sich mit deinen Erfolgen",
        "it": "cambia in base ai successi",
        "pt": "muda conforme os acertos"
    },
    {
        "en": "Loading",
        "es": "Cargando",
        "fr": "Chargement",
        "de": "Wird geladen",
        "it": "Caricamento",
        "pt": "A carregar"
    },
    {
        "en": "The puzzles could not be loaded.",
        "es": "No se pudieron cargar los problemas.",
        "fr": "Les problèmes n'ont pas pu être chargés.",
        "de": "Die Aufgaben konnten nicht geladen werden.",
        "it": "Impossibile caricare i problemi.",
        "pt": "Não foi possível carregar os problemas."
    },
    {
        "en": "No puzzles are left for these options.",
        "es": "No quedan problemas con estas opciones.",
        "fr": "Il ne reste aucun problème pour ces options.",
        "de": "Für diese Optionen sind keine Aufgaben mehr übrig.",
        "it": "Non restano problemi per queste opzioni.",
        "pt": "Não restam problemas para estas opções."
    },
    {
        "en": "Change the options to find more.",
        "es": "Cambia las opciones para encontrar más.",
        "fr": "Modifiez les options pour en trouver d'autres.",
        "de": "Ändere die Optionen, um weitere zu finden.",
        "it": "Cambia le opzioni per trovarne altri.",
        "pt": "Altere as opções para encontrar mais."
    },
    {
        "en": "Puzzle rating",
        "es": "Puntuación del problema",
        "fr": "Classement du problème",
        "de": "Wertung der Aufgabe",
        "it": "Punteggio del problema",
        "pt": "Pontuação do problema"
    },
    {
        "en": "You play",
        "es": "Juegas con",
        "fr": "Vous jouez les",
        "de": "Du spielst",
        "it": "Giochi con il",
        "pt": "Joga com as"
    },
    {
        "en": "Your move.",
        "es": "Tu jugada.",
        "fr": "À vous de jouer.",
        "de": "Dein Zug.",
        "it": "Tocca a te.",
        "pt": "A sua jogada."
    },
    {
        "en": "Good move!",
        "es": "¡Buena jugada!",
        "fr": "Bon coup !",
        "de": "Guter Zug!",
        "it": "Bella mossa!",
        "pt": "Boa jogada!"
    },
    {
        "en": "Not the move. Try again, or give up.",
        "es": "No es la jugada. Inténtalo de nuevo o ríndete.",
        "fr": "Ce n'est pas le coup. Réessayez ou abandonnez.",
        "de": "Nicht der Zug. Versuch es noch einmal oder gib auf.",
        "it": "Non è la mossa. Riprova o arrenditi.",
        "pt": "Não é a jogada. Tente de novo ou desista."
    },
    {
        "en": "Hint",
        "es": "Pista",
        "fr": "Indice",
        "de": "Tipp",
        "it": "Suggerimento",
        "pt": "Dica"
    },
    {
        "en": "The solution",
        "es": "La solución",
        "fr": "La solution",
        "de": "Die Lösung",
        "it": "La soluzione",
        "pt": "A solução"
    },
    {
        "en": "Solved!",
        "es": "¡Resuelto!",
        "fr": "Résolu !",
        "de": "Gelöst!",
        "it": "Risolto!",
        "pt": "Resolvido!"
    },
    {
        "en": "Not solved",
        "es": "No resuelto",
        "fr": "Non résolu",
        "de": "Nicht gelöst",
        "it": "Non risolto",
        "pt": "Não resolvido"
    },
    {
        "en": "Say command next for the next puzzle.",
        "es": "Di command next para el siguiente problema.",
        "fr": "Dites command next pour le problème suivant.",
        "de": "Sag command next für die nächste Aufgabe.",
        "it": "Di' command next per il problema successivo.",
        "pt": "Diga command next para o próximo problema."
    },
    {
        "en": "to move",
        "es": "juegan",
        "fr": "au trait",
        "de": "am Zug",
        "it": "al tratto",
        "pt": "a jogar"
    },
    {
        "en": "Stay within a range",
        "es": "Mantenerse en un rango",
        "fr": "Rester dans une plage",
        "de": "In einem Bereich bleiben",
        "it": "Restare in un intervallo",
        "pt": "Manter-se num intervalo"
    },
    {
        "en": "Start at a rating and drift",
        "es": "Empezar en una puntuación y variar",
        "fr": "Partir d'un classement et évoluer",
        "de": "Bei einer Wertung beginnen und wandern",
        "it": "Partire da un punteggio e variare",
        "pt": "Começar numa pontuação e variar"
    },
    {
        "en": "Clear selection",
        "es": "Borrar selección",
        "fr": "Effacer la sélection",
        "de": "Auswahl löschen",
        "it": "Cancella selezione",
        "pt": "Limpar seleção"
    },
    {
        "en": "Nothing here yet.",
        "es": "Aún no hay nada aquí.",
        "fr": "Rien ici pour l'instant.",
        "de": "Hier ist noch nichts.",
        "it": "Ancora niente qui.",
        "pt": "Ainda não há nada aqui."
    },
    {
        "en": "Every puzzle.",
        "es": "Todos los problemas.",
        "fr": "Tous les problèmes.",
        "de": "Alle Aufgaben.",
        "it": "Tutti i problemi.",
        "pt": "Todos os problemas."
    },
    {
        "en": "Positions with this many pieces on the board.",
        "es": "Posiciones con este número de piezas en el tablero.",
        "fr": "Positions avec ce nombre de pièces sur l'échiquier.",
        "de": "Stellungen mit so vielen Figuren auf dem Brett.",
        "it": "Posizioni con questo numero di pezzi sulla scacchiera.",
        "pt": "Posições com este número de peças no tabuleiro."
    },
    {
        "en": "Opening",
        "es": "Apertura",
        "fr": "Ouverture",
        "de": "Eröffnung",
        "it": "Apertura",
        "pt": "Abertura"
    },
    {
        "en": "Middlegame",
        "es": "Medio juego",
        "fr": "Milieu de partie",
        "de": "Mittelspiel",
        "it": "Mediogioco",
        "pt": "Meio-jogo"
    },
    {
        "en": "Endgame",
        "es": "Final",
        "fr": "Finale",
        "de": "Endspiel",
        "it": "Finale",
        "pt": "Final"
    },
    {
        "en": "Rook endgame",
        "es": "Final de torres",
        "fr": "Finale de tours",
        "de": "Turmendspiel",
        "it": "Finale di torri",
        "pt": "Final de torres"
    },
    {
        "en": "Bishop endgame",
        "es": "Final de alfiles",
        "fr": "Finale de fous",
        "de": "Läuferendspiel",
        "it": "Finale di alfieri",
        "pt": "Final de bispos"
    },
    {
        "en": "Pawn endgame",
        "es": "Final de peones",
        "fr": "Finale de pions",
        "de": "Bauernendspiel",
        "it": "Finale di pedoni",
        "pt": "Final de peões"
    },
    {
        "en": "Knight endgame",
        "es": "Final de caballos",
        "fr": "Finale de cavaliers",
        "de": "Springerendspiel",
        "it": "Finale di cavalli",
        "pt": "Final de cavalos"
    },
    {
        "en": "Queen endgame",
        "es": "Final de damas",
        "fr": "Finale de dames",
        "de": "Damenendspiel",
        "it": "Finale di donne",
        "pt": "Final de damas"
    },
    {
        "en": "Queen and rook endgame",
        "es": "Final de dama y torre",
        "fr": "Finale dame et tour",
        "de": "Damen- und Turmendspiel",
        "it": "Finale di donna e torre",
        "pt": "Final de dama e torre"
    },
    {
        "en": "Advanced pawn",
        "es": "Peón avanzado",
        "fr": "Pion avancé",
        "de": "Vorgerückter Bauer",
        "it": "Pedone avanzato",
        "pt": "Peão avançado"
    },
    {
        "en": "Attacking f2 or f7",
        "es": "Ataque a f2 o f7",
        "fr": "Attaque sur f2 ou f7",
        "de": "Angriff auf f2 oder f7",
        "it": "Attacco a f2 o f7",
        "pt": "Ataque a f2 ou f7"
    },
    {
        "en": "Capture the defender",
        "es": "Capturar al defensor",
        "fr": "Capturer le défenseur",
        "de": "Verteidiger schlagen",
        "it": "Cattura il difensore",
        "pt": "Capturar o defensor"
    },
    {
        "en": "Discovered attack",
        "es": "Ataque descubierto",
        "fr": "Attaque à la découverte",
        "de": "Abzugsangriff",
        "it": "Attacco di scoperta",
        "pt": "Ataque descoberto"
    },
    {
        "en": "Discovered check",
        "es": "Jaque descubierto",
        "fr": "Échec à la découverte",
        "de": "Abzugsschach",
        "it": "Scacco di scoperta",
        "pt": "Xeque descoberto"
    },
    {
        "en": "Double check",
        "es": "Jaque doble",
        "fr": "Échec double",
        "de": "Doppelschach",
        "it": "Scacco doppio",
        "pt": "Xeque duplo"
    },
    {
        "en": "Exposed king",
        "es": "Rey expuesto",
        "fr": "Roi exposé",
        "de": "Ungeschützter König",
        "it": "Re esposto",
        "pt": "Rei exposto"
    },
    {
        "en": "Fork",
        "es": "Ataque doble",
        "fr": "Fourchette",
        "de": "Gabel",
        "it": "Forchetta",
        "pt": "Garfo"
    },
    {
        "en": "Hanging piece",
        "es": "Pieza colgada",
        "fr": "Pièce en prise",
        "de": "Hängende Figur",
        "it": "Pezzo in presa",
        "pt": "Peça pendurada"
    },
    {
        "en": "1 move hanging piece",
        "es": "Pieza colgada en 1 jugada",
        "fr": "Pièce en prise en 1 coup",
        "de": "Hängende Figur in 1 Zug",
        "it": "Pezzo in presa in 1 mossa",
        "pt": "Peça pendurada em 1 lance"
    },
    {
        "en": "Kingside attack",
        "es": "Ataque en el flanco de rey",
        "fr": "Attaque à l'aile roi",
        "de": "Angriff am Königsflügel",
        "it": "Attacco sull'ala di re",
        "pt": "Ataque na ala do rei"
    },
    {
        "en": "Pin",
        "es": "Clavada",
        "fr": "Clouage",
        "de": "Fesselung",
        "it": "Inchiodatura",
        "pt": "Cravada"
    },
    {
        "en": "Queenside attack",
        "es": "Ataque en el flanco de dama",
        "fr": "Attaque à l'aile dame",
        "de": "Angriff am Damenflügel",
        "it": "Attacco sull'ala di donna",
        "pt": "Ataque na ala da dama"
    },
    {
        "en": "Sacrifice",
        "es": "Sacrificio",
        "fr": "Sacrifice",
        "de": "Opfer",
        "it": "Sacrificio",
        "pt": "Sacrifício"
    },
    {
        "en": "Skewer",
        "es": "Enfilada",
        "fr": "Enfilade",
        "de": "Spieß",
        "it": "Infilata",
        "pt": "Espeto"
    },
    {
        "en": "Trapped piece",
        "es": "Pieza atrapada",
        "fr": "Pièce piégée",
        "de": "Gefangene Figur",
        "it": "Pezzo intrappolato",
        "pt": "Peça presa"
    },
    {
        "en": "Attraction",
        "es": "Atracción",
        "fr": "Attraction",
        "de": "Hinlenkung",
        "it": "Attrazione",
        "pt": "Atração"
    },
    {
        "en": "Clearance",
        "es": "Despeje",
        "fr": "Dégagement",
        "de": "Räumung",
        "it": "Sgombero",
        "pt": "Desobstrução"
    },
    {
        "en": "Defensive move",
        "es": "Jugada defensiva",
        "fr": "Coup défensif",
        "de": "Verteidigungszug",
        "it": "Mossa difensiva",
        "pt": "Lance defensivo"
    },
    {
        "en": "Deflection",
        "es": "Desviación",
        "fr": "Déviation",
        "de": "Ablenkung",
        "it": "Deviazione",
        "pt": "Desvio"
    },
    {
        "en": "Interference",
        "es": "Interferencia",
        "fr": "Interception",
        "de": "Verstellung",
        "it": "Interferenza",
        "pt": "Interferência"
    },
    {
        "en": "Intermezzo",
        "es": "Jugada intermedia",
        "fr": "Coup intermédiaire",
        "de": "Zwischenzug",
        "it": "Mossa intermedia",
        "pt": "Lance intermediário"
    },
    {
        "en": "Quiet move",
        "es": "Jugada tranquila",
        "fr": "Coup tranquille",
        "de": "Stiller Zug",
        "it": "Mossa tranquilla",
        "pt": "Lance tranquilo"
    },
    {
        "en": "X-ray attack",
        "es": "Ataque de rayos X",
        "fr": "Attaque en rayons X",
        "de": "Röntgenangriff",
        "it": "Attacco a raggi X",
        "pt": "Ataque de raio X"
    },
    {
        "en": "Zugzwang",
        "es": "Zugzwang",
        "fr": "Zugzwang",
        "de": "Zugzwang",
        "it": "Zugzwang",
        "pt": "Zugzwang"
    },
    {
        "en": "Mate",
        "es": "Mate",
        "fr": "Mat",
        "de": "Matt",
        "it": "Matto",
        "pt": "Mate"
    },
    {
        "en": "Mate in 1",
        "es": "Mate en 1",
        "fr": "Mat en 1",
        "de": "Matt in 1",
        "it": "Matto in 1",
        "pt": "Mate em 1"
    },
    {
        "en": "Mate in 2",
        "es": "Mate en 2",
        "fr": "Mat en 2",
        "de": "Matt in 2",
        "it": "Matto in 2",
        "pt": "Mate em 2"
    },
    {
        "en": "Mate in 3",
        "es": "Mate en 3",
        "fr": "Mat en 3",
        "de": "Matt in 3",
        "it": "Matto in 3",
        "pt": "Mate em 3"
    },
    {
        "en": "Mate in 4",
        "es": "Mate en 4",
        "fr": "Mat en 4",
        "de": "Matt in 4",
        "it": "Matto in 4",
        "pt": "Mate em 4"
    },
    {
        "en": "Mate in 5 or more",
        "es": "Mate en 5 o más",
        "fr": "Mat en 5 ou plus",
        "de": "Matt in 5 oder mehr",
        "it": "Matto in 5 o più",
        "pt": "Mate em 5 ou mais"
    },
    {
        "en": "Anastasia's mate",
        "es": "Mate de Anastasia",
        "fr": "Mat d'Anastasia",
        "de": "Anastasias Matt",
        "it": "Matto di Anastasia",
        "pt": "Mate de Anastásia"
    },
    {
        "en": "Arabian mate",
        "es": "Mate árabe",
        "fr": "Mat arabe",
        "de": "Arabisches Matt",
        "it": "Matto arabo",
        "pt": "Mate árabe"
    },
    {
        "en": "Back rank mate",
        "es": "Mate del pasillo",
        "fr": "Mat du couloir",
        "de": "Grundreihenmatt",
        "it": "Matto del corridoio",
        "pt": "Mate do corredor"
    },
    {
        "en": "Balestra mate",
        "es": "Mate Balestra",
        "fr": "Mat Balestra",
        "de": "Balestra-Matt",
        "it": "Matto Balestra",
        "pt": "Mate Balestra"
    },
    {
        "en": "Blind swine mate",
        "es": "Mate de los cerdos ciegos",
        "fr": "Mat des cochons aveugles",
        "de": "Blinde-Schweine-Matt",
        "it": "Matto dei maiali ciechi",
        "pt": "Mate dos porcos cegos"
    },
    {
        "en": "Boden's mate",
        "es": "Mate de Boden",
        "fr": "Mat de Boden",
        "de": "Bodens Matt",
        "it": "Matto di Boden",
        "pt": "Mate de Boden"
    },
    {
        "en": "Corner mate",
        "es": "Mate en la esquina",
        "fr": "Mat dans le coin",
        "de": "Eckmatt",
        "it": "Matto nell'angolo",
        "pt": "Mate no canto"
    },
    {
        "en": "Double bishop mate",
        "es": "Mate de dos alfiles",
        "fr": "Mat des deux fous",
        "de": "Läuferpaarmatt",
        "it": "Matto dei due alfieri",
        "pt": "Mate de dois bispos"
    },
    {
        "en": "Dovetail mate",
        "es": "Mate de la cola de golondrina",
        "fr": "Mat en queue d'aronde",
        "de": "Schwalbenschwanzmatt",
        "it": "Matto a coda di rondine",
        "pt": "Mate cauda de andorinha"
    },
    {
        "en": "Epaulette mate",
        "es": "Mate de las charreteras",
        "fr": "Mat des épaulettes",
        "de": "Epaulettenmatt",
        "it": "Matto delle spalline",
        "pt": "Mate das dragonas"
    },
    {
        "en": "Hook mate",
        "es": "Mate del gancho",
        "fr": "Mat du crochet",
        "de": "Hakenmatt",
        "it": "Matto a uncino",
        "pt": "Mate do gancho"
    },
    {
        "en": "Kill box mate",
        "es": "Mate de la caja",
        "fr": "Mat de la boîte",
        "de": "Kastenmatt",
        "it": "Matto della scatola",
        "pt": "Mate da caixa"
    },
    {
        "en": "Morphy's mate",
        "es": "Mate de Morphy",
        "fr": "Mat de Morphy",
        "de": "Morphys Matt",
        "it": "Matto di Morphy",
        "pt": "Mate de Morphy"
    },
    {
        "en": "Opera mate",
        "es": "Mate de la ópera",
        "fr": "Mat de l'opéra",
        "de": "Opernmatt",
        "it": "Matto dell'opera",
        "pt": "Mate da ópera"
    },
    {
        "en": "Pillsbury's mate",
        "es": "Mate de Pillsbury",
        "fr": "Mat de Pillsbury",
        "de": "Pillsburys Matt",
        "it": "Matto di Pillsbury",
        "pt": "Mate de Pillsbury"
    },
    {
        "en": "Smothered mate",
        "es": "Mate de la coz",
        "fr": "Mat à l'étouffée",
        "de": "Ersticktes Matt",
        "it": "Matto affogato",
        "pt": "Mate sufocado"
    },
    {
        "en": "Swallow's tail mate",
        "es": "Mate de la cola de golondrina invertida",
        "fr": "Mat de la queue d'hirondelle",
        "de": "Schwalbenschwanz-Matt",
        "it": "Matto a coda di rondine inversa",
        "pt": "Mate da cauda de andorinha"
    },
    {
        "en": "Triangle mate",
        "es": "Mate del triángulo",
        "fr": "Mat du triangle",
        "de": "Dreiecksmatt",
        "it": "Matto del triangolo",
        "pt": "Mate do triângulo"
    },
    {
        "en": "Vukovic mate",
        "es": "Mate de Vukovic",
        "fr": "Mat de Vukovic",
        "de": "Vukovic-Matt",
        "it": "Matto di Vukovic",
        "pt": "Mate de Vukovic"
    },
    {
        "en": "Castling",
        "es": "Enroque",
        "fr": "Roque",
        "de": "Rochade",
        "it": "Arrocco",
        "pt": "Roque"
    },
    {
        "en": "En passant",
        "es": "Al paso",
        "fr": "En passant",
        "de": "En passant",
        "it": "En passant",
        "pt": "En passant"
    },
    {
        "en": "Promotion",
        "es": "Coronación",
        "fr": "Promotion",
        "de": "Umwandlung",
        "it": "Promozione",
        "pt": "Promoção"
    },
    {
        "en": "Underpromotion",
        "es": "Subpromoción",
        "fr": "Sous-promotion",
        "de": "Unterverwandlung",
        "it": "Sottopromozione",
        "pt": "Subpromoção"
    },
    {
        "en": "Equality",
        "es": "Igualdad",
        "fr": "Égalité",
        "de": "Ausgleich",
        "it": "Parità",
        "pt": "Igualdade"
    },
    {
        "en": "Advantage",
        "es": "Ventaja",
        "fr": "Avantage",
        "de": "Vorteil",
        "it": "Vantaggio",
        "pt": "Vantagem"
    },
    {
        "en": "Crushing",
        "es": "Aplastante",
        "fr": "Écrasant",
        "de": "Vernichtend",
        "it": "Schiacciante",
        "pt": "Esmagador"
    },
    {
        "en": "1 move puzzle",
        "es": "Problema de 1 jugada",
        "fr": "Problème en 1 coup",
        "de": "Aufgabe mit 1 Zug",
        "it": "Problema di 1 mossa",
        "pt": "Problema de 1 lance"
    },
    {
        "en": "2 move puzzle",
        "es": "Problema de 2 jugadas",
        "fr": "Problème en 2 coups",
        "de": "Aufgabe mit 2 Zügen",
        "it": "Problema di 2 mosse",
        "pt": "Problema de 2 lances"
    },
    {
        "en": "3 move puzzle",
        "es": "Problema de 3 jugadas",
        "fr": "Problème en 3 coups",
        "de": "Aufgabe mit 3 Zügen",
        "it": "Problema di 3 mosse",
        "pt": "Problema de 3 lances"
    },
    {
        "en": "4+ move puzzle",
        "es": "Problema de 4+ jugadas",
        "fr": "Problème en 4 coups ou plus",
        "de": "Aufgabe mit 4+ Zügen",
        "it": "Problema di 4+ mosse",
        "pt": "Problema de 4+ lances"
    },
    {
        "en": "Master games",
        "es": "Partidas de maestros",
        "fr": "Parties de maîtres",
        "de": "Meisterpartien",
        "it": "Partite di maestri",
        "pt": "Partidas de mestres"
    },
    {
        "en": "Master vs master",
        "es": "Maestro contra maestro",
        "fr": "Maître contre maître",
        "de": "Meister gegen Meister",
        "it": "Maestro contro maestro",
        "pt": "Mestre contra mestre"
    },
    {
        "en": "Super GM games",
        "es": "Partidas de súper GM",
        "fr": "Parties de super GM",
        "de": "Super-GM-Partien",
        "it": "Partite di super GM",
        "pt": "Partidas de super GM"
    },
    {
        "en": "A tactic in the first phase of the game.",
        "es": "Una táctica en la primera fase de la partida.",
        "fr": "Une tactique dans la première phase de la partie.",
        "de": "Eine Taktik in der ersten Phase der Partie.",
        "it": "Una tattica nella prima fase della partita.",
        "pt": "Uma tática na primeira fase da partida."
    },
    {
        "en": "A tactic in the middle of the game.",
        "es": "Una táctica en el medio juego.",
        "fr": "Une tactique en milieu de partie.",
        "de": "Eine Taktik im Mittelspiel.",
        "it": "Una tattica a metà partita.",
        "pt": "Uma tática no meio da partida."
    },
    {
        "en": "A tactic in the last phase of the game.",
        "es": "Una táctica en la última fase de la partida.",
        "fr": "Une tactique dans la dernière phase de la partie.",
        "de": "Eine Taktik in der letzten Phase der Partie.",
        "it": "Una tattica nell'ultima fase della partita.",
        "pt": "Uma tática na última fase da partida."
    },
    {
        "en": "Only rooks and pawns are left.",
        "es": "Solo quedan torres y peones.",
        "fr": "Il ne reste que des tours et des pions.",
        "de": "Nur Türme und Bauern sind übrig.",
        "it": "Restano solo torri e pedoni.",
        "pt": "Restam apenas torres e peões."
    },
    {
        "en": "Only bishops and pawns are left.",
        "es": "Solo quedan alfiles y peones.",
        "fr": "Il ne reste que des fous et des pions.",
        "de": "Nur Läufer und Bauern sind übrig.",
        "it": "Restano solo alfieri e pedoni.",
        "pt": "Restam apenas bispos e peões."
    },
    {
        "en": "Only kings and pawns are left.",
        "es": "Solo quedan reyes y peones.",
        "fr": "Il ne reste que les rois et des pions.",
        "de": "Nur Könige und Bauern sind übrig.",
        "it": "Restano solo re e pedoni.",
        "pt": "Restam apenas reis e peões."
    },
    {
        "en": "Only knights and pawns are left.",
        "es": "Solo quedan caballos y peones.",
        "fr": "Il ne reste que des cavaliers et des pions.",
        "de": "Nur Springer und Bauern sind übrig.",
        "it": "Restano solo cavalli e pedoni.",
        "pt": "Restam apenas cavalos e peões."
    },
    {
        "en": "Only queens and pawns are left.",
        "es": "Solo quedan damas y peones.",
        "fr": "Il ne reste que des dames et des pions.",
        "de": "Nur Damen und Bauern sind übrig.",
        "it": "Restano solo donne e pedoni.",
        "pt": "Restam apenas damas e peões."
    },
    {
        "en": "Only queens, rooks and pawns are left.",
        "es": "Solo quedan damas, torres y peones.",
        "fr": "Il ne reste que des dames, des tours et des pions.",
        "de": "Nur Damen, Türme und Bauern sind übrig.",
        "it": "Restano solo donne, torri e pedoni.",
        "pt": "Restam apenas damas, torres e peões."
    },
    {
        "en": "A pawn far up the board, often close to promoting.",
        "es": "Un peón muy avanzado, a menudo cerca de coronar.",
        "fr": "Un pion très avancé, souvent près de la promotion.",
        "de": "Ein weit vorgerückter Bauer, oft kurz vor der Umwandlung.",
        "it": "Un pedone molto avanzato, spesso vicino alla promozione.",
        "pt": "Um peão muito avançado, muitas vezes perto de promover."
    },
    {
        "en": "An attack on the weak pawn beside the king.",
        "es": "Un ataque al peón débil junto al rey.",
        "fr": "Une attaque sur le pion faible à côté du roi.",
        "de": "Ein Angriff auf den schwachen Bauern neben dem König.",
        "it": "Un attacco al pedone debole accanto al re.",
        "pt": "Um ataque ao peão fraco ao lado do rei."
    },
    {
        "en": "Take the piece that guards another, then win that one.",
        "es": "Captura la pieza que defiende a otra y después gana esa.",
        "fr": "Prenez la pièce qui en protège une autre, puis gagnez celle-ci.",
        "de": "Schlag die Figur, die eine andere deckt, und gewinne dann diese.",
        "it": "Cattura il pezzo che ne difende un altro, poi vinci quello.",
        "pt": "Capture a peça que defende outra e depois ganhe essa."
    },
    {
        "en": "Moving one piece uncovers an attack by another.",
        "es": "Mover una pieza destapa el ataque de otra.",
        "fr": "Déplacer une pièce démasque l'attaque d'une autre.",
        "de": "Der Zug einer Figur gibt den Angriff einer anderen frei.",
        "it": "Muovere un pezzo scopre l'attacco di un altro.",
        "pt": "Mover uma peça revela o ataque de outra."
    },
    {
        "en": "Moving one piece uncovers a check by another.",
        "es": "Mover una pieza destapa el jaque de otra.",
        "fr": "Déplacer une pièce démasque l'échec d'une autre.",
        "de": "Der Zug einer Figur gibt das Schach einer anderen frei.",
        "it": "Muovere un pezzo scopre lo scacco di un altro.",
        "pt": "Mover uma peça revela o xeque de outra."
    },
    {
        "en": "Check from two pieces at once.",
        "es": "Jaque de dos piezas a la vez.",
        "fr": "Échec de deux pièces à la fois.",
        "de": "Schach von zwei Figuren gleichzeitig.",
        "it": "Scacco da due pezzi insieme.",
        "pt": "Xeque de duas peças ao mesmo tempo."
    },
    {
        "en": "A king with few defenders, often heading for mate.",
        "es": "Un rey con pocos defensores, a menudo camino del mate.",
        "fr": "Un roi peu défendu, souvent en route vers le mat.",
        "de": "Ein König mit wenigen Verteidigern, oft auf dem Weg ins Matt.",
        "it": "Un re con pochi difensori, spesso verso il matto.",
        "pt": "Um rei com poucos defensores, muitas vezes a caminho do mate."
    },
    {
        "en": "One piece attacks two at once.",
        "es": "Una pieza ataca a dos a la vez.",
        "fr": "Une pièce en attaque deux à la fois.",
        "de": "Eine Figur greift zwei gleichzeitig an.",
        "it": "Un pezzo ne attacca due insieme.",
        "pt": "Uma peça ataca duas ao mesmo tempo."
    },
    {
        "en": "A piece left unguarded, free to take.",
        "es": "Una pieza sin defensa, gratis para capturar.",
        "fr": "Une pièce sans défense, à prendre gratuitement.",
        "de": "Eine ungedeckte Figur, die man gratis schlagen kann.",
        "it": "Un pezzo indifeso, da prendere gratis.",
        "pt": "Uma peça sem defesa, livre para capturar."
    },
    {
        "en": "An attack on a king that castled short.",
        "es": "Un ataque a un rey enrocado en corto.",
        "fr": "Une attaque contre un roi qui a fait le petit roque.",
        "de": "Ein Angriff auf einen kurz rochierten König.",
        "it": "Un attacco a un re arroccato corto.",
        "pt": "Um ataque a um rei que fez o roque pequeno."
    },
    {
        "en": "A piece can't move without exposing a more valuable one behind it.",
        "es": "Una pieza no puede moverse sin dejar expuesta otra más valiosa detrás.",
        "fr": "Une pièce ne peut bouger sans exposer une pièce plus précieuse derrière elle.",
        "de": "Eine Figur kann nicht ziehen, ohne eine wertvollere dahinter preiszugeben.",
        "it": "Un pezzo non può muoversi senza esporre uno più prezioso dietro.",
        "pt": "Uma peça não pode mover-se sem expor outra mais valiosa atrás dela."
    },
    {
        "en": "An attack on a king that castled long.",
        "es": "Un ataque a un rey enrocado en largo.",
        "fr": "Une attaque contre un roi qui a fait le grand roque.",
        "de": "Ein Angriff auf einen lang rochierten König.",
        "it": "Un attacco a un re arroccato lungo.",
        "pt": "Um ataque a um rei que fez o roque grande."
    },
    {
        "en": "Give up material to win more a few moves later.",
        "es": "Entrega material para ganar más unas jugadas después.",
        "fr": "Donnez du matériel pour en gagner davantage quelques coups plus tard.",
        "de": "Gib Material her, um ein paar Züge später mehr zu gewinnen.",
        "it": "Cedi materiale per vincerne di più qualche mossa dopo.",
        "pt": "Entregue material para ganhar mais alguns lances depois."
    },
    {
        "en": "A valuable piece is attacked and moves, exposing the one behind it.",
        "es": "Se ataca una pieza valiosa; al moverse, deja expuesta la de detrás.",
        "fr": "Une pièce précieuse est attaquée et bouge, exposant celle de derrière.",
        "de": "Eine wertvolle Figur wird angegriffen und zieht weg; die dahinter ist dann frei.",
        "it": "Un pezzo prezioso è attaccato e si sposta, esponendo quello dietro.",
        "pt": "Uma peça valiosa é atacada e move-se, expondo a que está atrás."
    },
    {
        "en": "A piece with nowhere safe to go.",
        "es": "Una pieza sin ninguna casilla segura.",
        "fr": "Une pièce sans case sûre où aller.",
        "de": "Eine Figur ohne sicheres Feld.",
        "it": "Un pezzo senza case sicure.",
        "pt": "Uma peça sem casa segura para onde ir."
    },
    {
        "en": "Lure an enemy piece onto a square where a tactic works.",
        "es": "Atrae una pieza rival a una casilla donde funciona una táctica.",
        "fr": "Attirez une pièce adverse sur une case où une tactique fonctionne.",
        "de": "Lock eine gegnerische Figur auf ein Feld, auf dem eine Taktik funktioniert.",
        "it": "Attira un pezzo avversario su una casa dove funziona una tattica.",
        "pt": "Atraia uma peça adversária para uma casa onde uma tática funciona."
    },
    {
        "en": "Move a piece out of the way to open a line or a square.",
        "es": "Aparta una pieza para abrir una línea o una casilla.",
        "fr": "Écartez une pièce pour ouvrir une ligne ou une case.",
        "de": "Zieh eine Figur weg, um eine Linie oder ein Feld freizumachen.",
        "it": "Sposta un pezzo per aprire una linea o una casa.",
        "pt": "Afaste uma peça para abrir uma linha ou uma casa."
    },
    {
        "en": "The one move that holds the position.",
        "es": "La única jugada que mantiene la posición.",
        "fr": "Le seul coup qui tient la position.",
        "de": "Der einzige Zug, der die Stellung hält.",
        "it": "L'unica mossa che tiene la posizione.",
        "pt": "O único lance que mantém a posição."
    },
    {
        "en": "Pull a defender away from what it guards.",
        "es": "Aleja a un defensor de lo que protege.",
        "fr": "Éloignez un défenseur de ce qu'il protège.",
        "de": "Lenk einen Verteidiger von dem ab, was er deckt.",
        "it": "Allontana un difensore da ciò che protegge.",
        "pt": "Afaste um defensor daquilo que protege."
    },
    {
        "en": "Put a piece between two enemy pieces to cut them off.",
        "es": "Coloca una pieza entre dos rivales para cortar su conexión.",
        "fr": "Placez une pièce entre deux pièces adverses pour les séparer.",
        "de": "Stell eine Figur zwischen zwei gegnerische, um ihre Verbindung zu kappen.",
        "it": "Metti un pezzo tra due avversari per separarli.",
        "pt": "Coloque uma peça entre duas adversárias para as separar."
    },
    {
        "en": "An in-between move with a threat, before the expected one.",
        "es": "Una jugada intermedia con amenaza, antes de la esperada.",
        "fr": "Un coup intermédiaire avec une menace, avant celui attendu.",
        "de": "Ein Zwischenzug mit Drohung vor dem erwarteten Zug.",
        "it": "Una mossa intermedia con minaccia, prima di quella attesa.",
        "pt": "Um lance intermediário com ameaça, antes do esperado."
    },
    {
        "en": "No check or capture, but a threat that can't be stopped.",
        "es": "Sin jaque ni captura, pero con una amenaza imparable.",
        "fr": "Ni échec ni prise, mais une menace imparable.",
        "de": "Kein Schach, kein Schlagen, aber eine Drohung, die nicht zu stoppen ist.",
        "it": "Né scacco né cattura, ma una minaccia inarrestabile.",
        "pt": "Sem xeque nem captura, mas com uma ameaça imparável."
    },
    {
        "en": "A piece attacks or defends through an enemy piece.",
        "es": "Una pieza ataca o defiende a través de una pieza rival.",
        "fr": "Une pièce attaque ou défend à travers une pièce adverse.",
        "de": "Eine Figur greift durch eine gegnerische Figur hindurch an oder deckt.",
        "it": "Un pezzo attacca o difende attraverso un pezzo avversario.",
        "pt": "Uma peça ataca ou defende através de uma peça adversária."
    },
    {
        "en": "Every move the opponent has makes things worse.",
        "es": "Cualquier jugada del rival empeora su posición.",
        "fr": "Chaque coup de l'adversaire aggrave sa position.",
        "de": "Jeder Zug des Gegners verschlechtert seine Lage.",
        "it": "Ogni mossa dell'avversario peggiora la sua posizione.",
        "pt": "Qualquer lance do adversário piora a posição dele."
    },
    {
        "en": "Every checkmate puzzle.",
        "es": "Todos los problemas de mate.",
        "fr": "Tous les problèmes de mat.",
        "de": "Alle Mattaufgaben.",
        "it": "Tutti i problemi di matto.",
        "pt": "Todos os problemas de mate."
    },
    {
        "en": "Checkmate in one move.",
        "es": "Jaque mate en una jugada.",
        "fr": "Échec et mat en un coup.",
        "de": "Matt in einem Zug.",
        "it": "Scacco matto in una mossa.",
        "pt": "Xeque-mate num lance."
    },
    {
        "en": "Checkmate in two moves.",
        "es": "Jaque mate en dos jugadas.",
        "fr": "Échec et mat en deux coups.",
        "de": "Matt in zwei Zügen.",
        "it": "Scacco matto in due mosse.",
        "pt": "Xeque-mate em dois lances."
    },
    {
        "en": "Checkmate in three moves.",
        "es": "Jaque mate en tres jugadas.",
        "fr": "Échec et mat en trois coups.",
        "de": "Matt in drei Zügen.",
        "it": "Scacco matto in tre mosse.",
        "pt": "Xeque-mate em três lances."
    },
    {
        "en": "Checkmate in four moves.",
        "es": "Jaque mate en cuatro jugadas.",
        "fr": "Échec et mat en quatre coups.",
        "de": "Matt in vier Zügen.",
        "it": "Scacco matto in quattro mosse.",
        "pt": "Xeque-mate em quatro lances."
    },
    {
        "en": "Checkmate in five moves or more.",
        "es": "Jaque mate en cinco jugadas o más.",
        "fr": "Échec et mat en cinq coups ou plus.",
        "de": "Matt in fünf oder mehr Zügen.",
        "it": "Scacco matto in cinque mosse o più.",
        "pt": "Xeque-mate em cinco lances ou mais."
    },
    {
        "en": "Knight and rook or queen trap the king on the edge.",
        "es": "Caballo y torre o dama atrapan al rey en el borde.",
        "fr": "Cavalier et tour ou dame piègent le roi au bord.",
        "de": "Springer und Turm oder Dame fangen den König am Rand.",
        "it": "Cavallo e torre o donna intrappolano il re sul bordo.",
        "pt": "Cavalo e torre ou dama prendem o rei na borda."
    },
    {
        "en": "Knight and rook mate the king in a corner.",
        "es": "Caballo y torre dan mate al rey en una esquina.",
        "fr": "Cavalier et tour matent le roi dans un coin.",
        "de": "Springer und Turm setzen den König in der Ecke matt.",
        "it": "Cavallo e torre danno matto al re in un angolo.",
        "pt": "Cavalo e torre dão mate ao rei num canto."
    },
    {
        "en": "Mate on the back rank, the king boxed in by its own pieces.",
        "es": "Mate en la primera fila, con el rey encerrado por sus piezas.",
        "fr": "Mat sur la dernière rangée, le roi enfermé par ses propres pièces.",
        "de": "Matt auf der Grundreihe, der König von eigenen Figuren eingesperrt.",
        "it": "Matto sull'ultima traversa, il re chiuso dai propri pezzi.",
        "pt": "Mate na última fila, com o rei fechado pelas suas peças."
    },
    {
        "en": "A bishop mates while the queen covers the escape squares.",
        "es": "Un alfil da mate mientras la dama cubre las casillas de escape.",
        "fr": "Un fou mate pendant que la dame couvre les cases de fuite.",
        "de": "Ein Läufer setzt matt, die Dame deckt die Fluchtfelder.",
        "it": "Un alfiere dà matto mentre la donna copre le case di fuga.",
        "pt": "Um bispo dá mate enquanto a dama cobre as casas de fuga."
    },
    {
        "en": "Two rooks on the seventh rank mate together.",
        "es": "Dos torres en la séptima fila dan mate juntas.",
        "fr": "Deux tours sur la septième rangée matent ensemble.",
        "de": "Zwei Türme auf der siebten Reihe setzen gemeinsam matt.",
        "it": "Due torri in settima traversa danno matto insieme.",
        "pt": "Duas torres na sétima fila dão mate juntas."
    },
    {
        "en": "Two bishops on crossing diagonals mate.",
        "es": "Dos alfiles en diagonales cruzadas dan mate.",
        "fr": "Deux fous sur des diagonales croisées matent.",
        "de": "Zwei Läufer auf sich kreuzenden Diagonalen setzen matt.",
        "it": "Due alfieri su diagonali incrociate danno matto.",
        "pt": "Dois bispos em diagonais cruzadas dão mate."
    },
    {
        "en": "A rook or queen and a knight mate a cornered king.",
        "es": "Una torre o dama y un caballo dan mate a un rey arrinconado.",
        "fr": "Une tour ou une dame et un cavalier matent un roi acculé.",
        "de": "Turm oder Dame und Springer setzen einen König in der Ecke matt.",
        "it": "Torre o donna e cavallo danno matto a un re nell'angolo.",
        "pt": "Torre ou dama e cavalo dão mate a um rei encurralado."
    },
    {
        "en": "Two bishops on neighbouring diagonals mate.",
        "es": "Dos alfiles en diagonales vecinas dan mate.",
        "fr": "Deux fous sur des diagonales voisines matent.",
        "de": "Zwei Läufer auf benachbarten Diagonalen setzen matt.",
        "it": "Due alfieri su diagonali vicine danno matto.",
        "pt": "Dois bispos em diagonais vizinhas dão mate."
    },
    {
        "en": "A queen beside the king mates; its own pieces block the way out.",
        "es": "Una dama junto al rey da mate; sus propias piezas le cierran la salida.",
        "fr": "Une dame à côté du roi mate ; ses propres pièces bloquent la sortie.",
        "de": "Eine Dame neben dem König setzt matt; seine eigenen Figuren versperren den Ausweg.",
        "it": "Una donna accanto al re dà matto; i suoi pezzi gli bloccano l'uscita.",
        "pt": "Uma dama ao lado do rei dá mate; as próprias peças bloqueiam a saída."
    },
    {
        "en": "A king hemmed in on both sides by its own pieces.",
        "es": "Un rey encerrado a ambos lados por sus propias piezas.",
        "fr": "Un roi coincé des deux côtés par ses propres pièces.",
        "de": "Ein König, auf beiden Seiten von eigenen Figuren eingeklemmt.",
        "it": "Un re chiuso ai due lati dai propri pezzi.",
        "pt": "Um rei preso dos dois lados pelas suas peças."
    },
    {
        "en": "Rook, knight and pawn work together to mate.",
        "es": "Torre, caballo y peón colaboran para dar mate.",
        "fr": "Tour, cavalier et pion collaborent pour mater.",
        "de": "Turm, Springer und Bauer setzen gemeinsam matt.",
        "it": "Torre, cavallo e pedone collaborano per dare matto.",
        "pt": "Torre, cavalo e peão colaboram para dar mate."
    },
    {
        "en": "Rook and queen box the king into three by three squares.",
        "es": "Torre y dama encierran al rey en tres por tres casillas.",
        "fr": "Tour et dame enferment le roi dans trois cases sur trois.",
        "de": "Turm und Dame sperren den König in drei mal drei Felder.",
        "it": "Torre e donna chiudono il re in tre per tre case.",
        "pt": "Torre e dama fecham o rei em três por três casas."
    },
    {
        "en": "A bishop mates a cornered king, helped by a rook.",
        "es": "Un alfil da mate a un rey arrinconado con ayuda de una torre.",
        "fr": "Un fou mate un roi acculé, aidé d'une tour.",
        "de": "Ein Läufer setzt einen König in der Ecke matt, mit Hilfe eines Turms.",
        "it": "Un alfiere dà matto a un re nell'angolo, aiutato da una torre.",
        "pt": "Um bispo dá mate a um rei encurralado, com a ajuda de uma torre."
    },
    {
        "en": "A rook mates on the back rank, guarded by a bishop.",
        "es": "Una torre da mate en la última fila, protegida por un alfil.",
        "fr": "Une tour mate sur la dernière rangée, protégée par un fou.",
        "de": "Ein Turm setzt auf der Grundreihe matt, gedeckt von einem Läufer.",
        "it": "Una torre dà matto sull'ultima traversa, protetta da un alfiere.",
        "pt": "Uma torre dá mate na última fila, protegida por um bispo."
    },
    {
        "en": "Rook and bishop mate a castled king.",
        "es": "Torre y alfil dan mate a un rey enrocado.",
        "fr": "Tour et fou matent un roi roqué.",
        "de": "Turm und Läufer setzen einen rochierten König matt.",
        "it": "Torre e alfiere danno matto a un re arroccato.",
        "pt": "Torre e bispo dão mate a um rei rocado."
    },
    {
        "en": "A knight mates a king surrounded by its own pieces.",
        "es": "Un caballo da mate a un rey rodeado por sus propias piezas.",
        "fr": "Un cavalier mate un roi entouré de ses propres pièces.",
        "de": "Ein Springer setzt einen König matt, der von eigenen Figuren umgeben ist.",
        "it": "Un cavallo dà matto a un re circondato dai propri pezzi.",
        "pt": "Um cavalo dá mate a um rei cercado pelas suas peças."
    },
    {
        "en": "A queen mates, the king's retreat blocked on both sides.",
        "es": "Una dama da mate, con la retirada del rey bloqueada a ambos lados.",
        "fr": "Une dame mate, la retraite du roi bloquée des deux côtés.",
        "de": "Eine Dame setzt matt; der Rückzug des Königs ist auf beiden Seiten versperrt.",
        "it": "Una donna dà matto, la ritirata del re bloccata ai due lati.",
        "pt": "Uma dama dá mate, com a retirada do rei bloqueada dos dois lados."
    },
    {
        "en": "Queen and rook form a triangle around the king.",
        "es": "Dama y torre forman un triángulo alrededor del rey.",
        "fr": "Dame et tour forment un triangle autour du roi.",
        "de": "Dame und Turm bilden ein Dreieck um den König.",
        "it": "Donna e torre formano un triangolo intorno al re.",
        "pt": "Dama e torre formam um triângulo à volta do rei."
    },
    {
        "en": "Rook and knight mate, the knight guarding the rook.",
        "es": "Torre y caballo dan mate; el caballo protege a la torre.",
        "fr": "Tour et cavalier matent, le cavalier protégeant la tour.",
        "de": "Turm und Springer setzen matt, der Springer deckt den Turm.",
        "it": "Torre e cavallo danno matto, il cavallo protegge la torre.",
        "pt": "Torre e cavalo dão mate, com o cavalo a proteger a torre."
    },
    {
        "en": "Castle to safety, or to bring a rook into play.",
        "es": "Enroca para ponerte a salvo o para activar una torre.",
        "fr": "Roquez pour vous mettre à l'abri ou activer une tour.",
        "de": "Rochiere in Sicherheit oder um einen Turm ins Spiel zu bringen.",
        "it": "Arrocca per metterti al sicuro o per attivare una torre.",
        "pt": "Faça o roque para se proteger ou para ativar uma torre."
    },
    {
        "en": "Capture a pawn that just moved two squares.",
        "es": "Captura un peón que acaba de avanzar dos casillas.",
        "fr": "Prenez un pion qui vient d'avancer de deux cases.",
        "de": "Schlag einen Bauern, der gerade zwei Felder gezogen ist.",
        "it": "Cattura un pedone che ha appena avanzato di due case.",
        "pt": "Capture um peão que acabou de avançar duas casas."
    },
    {
        "en": "Promote a pawn.",
        "es": "Corona un peón.",
        "fr": "Promouvez un pion.",
        "de": "Wandle einen Bauern um.",
        "it": "Promuovi un pedone.",
        "pt": "Promova um peão."
    },
    {
        "en": "Promote to a knight, bishop or rook.",
        "es": "Corona en caballo, alfil o torre.",
        "fr": "Promouvez en cavalier, fou ou tour.",
        "de": "Wandle in einen Springer, Läufer oder Turm um.",
        "it": "Promuovi a cavallo, alfiere o torre.",
        "pt": "Promova a cavalo, bispo ou torre."
    },
    {
        "en": "Save a lost position: hold the draw or the balance.",
        "es": "Salva una posición perdida: consigue tablas o el equilibrio.",
        "fr": "Sauvez une position perdue : tenez la nulle ou l'équilibre.",
        "de": "Rette eine verlorene Stellung: halte Remis oder Ausgleich.",
        "it": "Salva una posizione persa: tieni la patta o l'equilibrio.",
        "pt": "Salve uma posição perdida: segure o empate ou o equilíbrio."
    },
    {
        "en": "Win a clear advantage.",
        "es": "Consigue una ventaja clara.",
        "fr": "Obtenez un net avantage.",
        "de": "Erziele einen klaren Vorteil.",
        "it": "Ottieni un chiaro vantaggio.",
        "pt": "Obtenha uma vantagem clara."
    },
    {
        "en": "Punish a blunder for a crushing advantage.",
        "es": "Castiga un error grave para lograr una ventaja aplastante.",
        "fr": "Punissez une gaffe pour un avantage écrasant.",
        "de": "Bestrafe einen groben Fehler für einen vernichtenden Vorteil.",
        "it": "Punisci un grave errore per un vantaggio schiacciante.",
        "pt": "Castigue um erro grave para obter uma vantagem esmagadora."
    },
    {
        "en": "Just one move to find.",
        "es": "Solo una jugada que encontrar.",
        "fr": "Un seul coup à trouver.",
        "de": "Nur ein Zug ist zu finden.",
        "it": "Una sola mossa da trovare.",
        "pt": "Apenas um lance para encontrar."
    },
    {
        "en": "One move: take the piece left free (no mates).",
        "es": "Una jugada: captura la pieza que quedó libre (sin mates).",
        "fr": "Un coup : prenez la pièce laissée en prise (sans mats).",
        "de": "Ein Zug: Schlage die frei gelassene Figur (ohne Matts).",
        "it": "Una mossa: cattura il pezzo lasciato libero (niente matti).",
        "pt": "Um lance: capture a peça deixada livre (sem mates)."
    },
    {
        "en": "Two moves to find.",
        "es": "Dos jugadas que encontrar.",
        "fr": "Deux coups à trouver.",
        "de": "Zwei Züge sind zu finden.",
        "it": "Due mosse da trovare.",
        "pt": "Dois lances para encontrar."
    },
    {
        "en": "Three moves to find.",
        "es": "Tres jugadas que encontrar.",
        "fr": "Trois coups à trouver.",
        "de": "Drei Züge sind zu finden.",
        "it": "Tre mosse da trovare.",
        "pt": "Três lances para encontrar."
    },
    {
        "en": "Four or more moves to find.",
        "es": "Cuatro jugadas o más que encontrar.",
        "fr": "Quatre coups ou plus à trouver.",
        "de": "Vier oder mehr Züge sind zu finden.",
        "it": "Quattro o più mosse da trovare.",
        "pt": "Quatro ou mais lances para encontrar."
    },
    {
        "en": "From games played by titled players.",
        "es": "De partidas jugadas por jugadores titulados.",
        "fr": "Tirés de parties de joueurs titrés.",
        "de": "Aus Partien von Titelträgern.",
        "it": "Da partite di giocatori titolati.",
        "pt": "De partidas de jogadores titulados."
    },
    {
        "en": "From games between two titled players.",
        "es": "De partidas entre dos jugadores titulados.",
        "fr": "Tirés de parties entre deux joueurs titrés.",
        "de": "Aus Partien zwischen zwei Titelträgern.",
        "it": "Da partite tra due giocatori titolati.",
        "pt": "De partidas entre dois jogadores titulados."
    },
    {
        "en": "From games by the world's best players.",
        "es": "De partidas de los mejores jugadores del mundo.",
        "fr": "Tirés de parties des meilleurs joueurs du monde.",
        "de": "Aus Partien der besten Spieler der Welt.",
        "it": "Da partite dei migliori giocatori del mondo.",
        "pt": "De partidas dos melhores jogadores do mundo."
    },
    {
        "en": "Puzzle History",
        "es": "Historial de problemas",
        "fr": "Historique des problèmes",
        "de": "Aufgabenverlauf",
        "it": "Cronologia dei problemi",
        "pt": "Histórico de problemas"
    },
    {
        "en": "Do over",
        "es": "Repetir",
        "fr": "À refaire",
        "de": "Wiederholen",
        "it": "Da rifare",
        "pt": "Repetir"
    },
    {
        "en": "Done over",
        "es": "Repetido",
        "fr": "Refait",
        "de": "Wiederholt",
        "it": "Rifatto",
        "pt": "Repetido"
    },
    {
        "en": "Show more",
        "es": "Mostrar más",
        "fr": "Afficher plus",
        "de": "Mehr anzeigen",
        "it": "Mostra altri",
        "pt": "Mostrar mais"
    },
    {
        "en": "No puzzles yet.",
        "es": "Aún no hay problemas.",
        "fr": "Aucun problème pour l'instant.",
        "de": "Noch keine Aufgaben.",
        "it": "Ancora nessun problema.",
        "pt": "Ainda não há problemas."
    },
    {
        "en": "Downloaded",
        "es": "Descargado",
        "fr": "Téléchargé",
        "de": "Heruntergeladen",
        "it": "Scaricato",
        "pt": "Descarregado"
    },
    {
        "en": "That is all.",
        "es": "Eso es todo.",
        "fr": "C'est tout.",
        "de": "Das ist alles.",
        "it": "È tutto.",
        "pt": "É tudo."
    },
    {
        "en": "Time Period",
        "es": "Periodo",
        "fr": "Période",
        "de": "Zeitraum",
        "it": "Periodo",
        "pt": "Período"
    },
    {
        "en": "Puzzle Type",
        "es": "Tipo de problema",
        "fr": "Type de problème",
        "de": "Aufgabenart",
        "it": "Tipo di problema",
        "pt": "Tipo de problema"
    },
    {
        "en": "Say command read to hear the puzzles.",
        "es": "Di command read para escuchar los problemas.",
        "fr": "Dites command read pour entendre les problèmes.",
        "de": "Sag command read, um die Aufgaben zu hören.",
        "it": "Di' command read per ascoltare i problemi.",
        "pt": "Diga command read para ouvir os problemas."
    },
    {
        "en": "Find the best move in positions from real games.",
        "es": "Encuentra la mejor jugada en posiciones de partidas reales.",
        "fr": "Trouvez le meilleur coup dans des positions de vraies parties.",
        "de": "Finde den besten Zug in Stellungen aus echten Partien.",
        "it": "Trova la mossa migliore in posizioni di partite vere.",
        "pt": "Encontre o melhor lance em posições de partidas reais."
    },
    {
        "en": "Every puzzle you've tried: filter, download, or do one over.",
        "es": "Todos los problemas que has intentado: filtra, descarga o repite uno.",
        "fr": "Tous les problèmes tentés : filtrez, téléchargez ou refaites-en un.",
        "de": "Jede versuchte Aufgabe: filtern, herunterladen oder eine wiederholen.",
        "it": "Ogni problema provato: filtra, scarica o rifanne uno.",
        "pt": "Todos os problemas que tentou: filtre, descarregue ou repita um."
    },
    {
        "en": "All puzzle types",
        "es": "Todos los tipos",
        "fr": "Tous les types",
        "de": "Alle Arten",
        "it": "Tutti i tipi",
        "pt": "Todos os tipos"
    },
    {
        "en": "Today",
        "es": "Hoy",
        "fr": "Aujourd'hui",
        "de": "Heute",
        "it": "Oggi",
        "pt": "Hoje"
    },
    {
        "en": "Last 7 days",
        "es": "Últimos 7 días",
        "fr": "7 derniers jours",
        "de": "Letzte 7 Tage",
        "it": "Ultimi 7 giorni",
        "pt": "Últimos 7 dias"
    },
    {
        "en": "Last 30 days",
        "es": "Últimos 30 días",
        "fr": "30 derniers jours",
        "de": "Letzte 30 Tage",
        "it": "Ultimi 30 giorni",
        "pt": "Últimos 30 dias"
    },
    {
        "en": "Last year",
        "es": "Último año",
        "fr": "Dernière année",
        "de": "Letztes Jahr",
        "it": "Ultimo anno",
        "pt": "Último ano"
    },
    {
        "en": "Lifetime",
        "es": "Desde siempre",
        "fr": "Depuis le début",
        "de": "Seit Beginn",
        "it": "Da sempre",
        "pt": "Desde sempre"
    },
    {
        "en": "All results",
        "es": "Todos los resultados",
        "fr": "Tous les résultats",
        "de": "Alle Ergebnisse",
        "it": "Tutti i risultati",
        "pt": "Todos os resultados"
    },
    {
        "en": "Solved",
        "es": "Resueltos",
        "fr": "Résolus",
        "de": "Gelöst",
        "it": "Risolti",
        "pt": "Resolvidos"
    },
    {
        "en": "unchanged (done over)",
        "es": "sin cambios (repetido)",
        "fr": "inchangé (refait)",
        "de": "unverändert (wiederholt)",
        "it": "invariato (rifatto)",
        "pt": "sem alteração (repetido)"
    },
    {
        "en": "Say command reveal to see it again, or command give up for the next puzzle.",
        "es": "Di command reveal para verlo otra vez, o command give up para el siguiente problema.",
        "fr": "Dites command reveal pour le revoir, ou command give up pour le problème suivant.",
        "de": "Sag command reveal, um sie noch einmal zu sehen, oder command give up für die nächste Aufgabe.",
        "it": "Di' command reveal per rivederla, o command give up per il problema successivo.",
        "pt": "Diga command reveal para a ver outra vez, ou command give up para o próximo problema."
    },
    {
        "en": "Explore",
        "es": "Explorar",
        "fr": "Explorer",
        "de": "Erkunden",
        "it": "Esplora",
        "pt": "Explorar"
    },
    {
        "en": "Checkmate.",
        "es": "Jaque mate.",
        "fr": "Échec et mat.",
        "de": "Schachmatt.",
        "it": "Scacco matto.",
        "pt": "Xeque-mate."
    },
    {
        "en": "The game is over.",
        "es": "La partida ha terminado.",
        "fr": "La partie est terminée.",
        "de": "Die Partie ist beendet.",
        "it": "La partita è finita.",
        "pt": "A partida terminou."
    },
    {
        "en": "Thinking",
        "es": "Pensando",
        "fr": "Réflexion",
        "de": "Denkt nach",
        "it": "Sto pensando",
        "pt": "A pensar"
    },
    {
        "en": "Stockfish is not available.",
        "es": "Stockfish no está disponible.",
        "fr": "Stockfish n'est pas disponible.",
        "de": "Stockfish ist nicht verfügbar.",
        "it": "Stockfish non è disponibile.",
        "pt": "O Stockfish não está disponível."
    },
    {
        "en": "mates in",
        "es": "da mate en",
        "fr": "mate en",
        "de": "setzt matt in",
        "it": "dà matto in",
        "pt": "dá mate em"
    },
    {
        "en": "is ahead by",
        "es": "va ganando por",
        "fr": "mène de",
        "de": "führt mit",
        "it": "è avanti di",
        "pt": "está à frente por"
    },
    {
        "en": "Timed Puzzles",
        "es": "Problemas contrarreloj",
        "fr": "Problèmes chronométrés",
        "de": "Aufgaben auf Zeit",
        "it": "Problemi a tempo",
        "pt": "Problemas cronometrados"
    },
    {
        "en": "The same, against the clock.",
        "es": "Lo mismo, contra el reloj.",
        "fr": "La même chose, contre la montre.",
        "de": "Dasselbe, gegen die Uhr.",
        "it": "Lo stesso, contro il tempo.",
        "pt": "O mesmo, contra o relógio."
    },
    {
        "en": "Time Control",
        "es": "Control de tiempo",
        "fr": "Cadence",
        "de": "Bedenkzeit",
        "it": "Controllo del tempo",
        "pt": "Controlo de tempo"
    },
    {
        "en": "When Timer Starts",
        "es": "Cuándo empieza el reloj",
        "fr": "Quand le chrono démarre",
        "de": "Wann die Uhr startet",
        "it": "Quando parte il timer",
        "pt": "Quando o relógio começa"
    },
    {
        "en": "Immediately When Puzzle Shown",
        "es": "En cuanto se muestra el problema",
        "fr": "Dès que le problème s'affiche",
        "de": "Sobald die Aufgabe erscheint",
        "it": "Appena appare il problema",
        "pt": "Assim que o problema aparece"
    },
    {
        "en": "After First Move",
        "es": "Tras la primera jugada",
        "fr": "Après le premier coup",
        "de": "Nach dem ersten Zug",
        "it": "Dopo la prima mossa",
        "pt": "Depois do primeiro lance"
    },
    {
        "en": "Ten seconds left.",
        "es": "Quedan diez segundos.",
        "fr": "Plus que dix secondes.",
        "de": "Noch zehn Sekunden.",
        "it": "Restano dieci secondi.",
        "pt": "Faltam dez segundos."
    },
    {
        "en": "Time is up.",
        "es": "Se acabó el tiempo.",
        "fr": "Le temps est écoulé.",
        "de": "Die Zeit ist um.",
        "it": "Il tempo è scaduto.",
        "pt": "O tempo acabou."
    },
    {
        "en": "Timed Speed",
        "es": "Velocidad",
        "fr": "Cadence",
        "de": "Tempo",
        "it": "Velocità",
        "pt": "Velocidade"
    },
    {
        "en": "All speeds",
        "es": "Todas las velocidades",
        "fr": "Toutes les cadences",
        "de": "Alle Tempi",
        "it": "Tutte le velocità",
        "pt": "Todas as velocidades"
    },
    {
        "en": "Category Groups",
        "es": "Grupos de categorías",
        "fr": "Groupes de catégories",
        "de": "Kategoriegruppen",
        "it": "Gruppi di categorie",
        "pt": "Grupos de categorias"
    },
    {
        "en": "Blindfold Puzzles",
        "es": "Problemas a ciegas",
        "fr": "Problèmes à l'aveugle",
        "de": "Blindaufgaben",
        "it": "Problemi alla cieca",
        "pt": "Problemas às cegas"
    },
    {
        "en": "Blindfold Level",
        "es": "Nivel a ciegas",
        "fr": "Niveau à l'aveugle",
        "de": "Blindstufe",
        "it": "Livello alla cieca",
        "pt": "Nível às cegas"
    },
    {
        "en": "No Blindfold",
        "es": "No a ciegas",
        "fr": "Pas à l'aveugle",
        "de": "Nicht blind",
        "it": "Non alla cieca",
        "pt": "Não às cegas"
    },
    {
        "en": "Your puzzles, repertoires and games stay on your device, not on our servers. Nothing about you is collected to sell or to show you ads.",
        "es": "Tus problemas, repertorios y partidas se quedan en tu dispositivo, no en nuestros servidores. No se recoge nada sobre ti para venderlo ni para mostrarte anuncios.",
        "fr": "Vos problèmes, répertoires et parties restent sur votre appareil, pas sur nos serveurs. Rien n'est collecté sur vous pour être vendu ou pour vous montrer de la publicité.",
        "de": "Ihre Aufgaben, Repertoires und Partien bleiben auf Ihrem Gerät, nicht auf unseren Servern. Über Sie wird nichts gesammelt, um es zu verkaufen oder Ihnen Werbung zu zeigen.",
        "it": "I tuoi problemi, repertori e partite restano sul tuo dispositivo, non sui nostri server. Non viene raccolto nulla su di te da vendere o per mostrarti pubblicità.",
        "pt": "Os seus problemas, repertórios e partidas ficam no seu aparelho, não nos nossos servidores. Nada sobre você é coletado para vender ou para mostrar anúncios."
    },
    {
        "en": "ChessVis is in English, Spanish, French, German, Italian and Portuguese.",
        "es": "ChessVis está en inglés, español, francés, alemán, italiano y portugués.",
        "fr": "ChessVis existe en anglais, espagnol, français, allemand, italien et portugais.",
        "de": "ChessVis gibt es auf Englisch, Spanisch, Französisch, Deutsch, Italienisch und Portugiesisch.",
        "it": "ChessVis è in inglese, spagnolo, francese, tedesco, italiano e portoghese.",
        "pt": "O ChessVis está em inglês, espanhol, francês, alemão, italiano e português."
    },
    {
        "en": "ChessVis is the same program as Verbal Chess, which is played by voice. ChessVis is the part you use by touch.",
        "es": "ChessVis es el mismo programa que Verbal Chess, que se juega con la voz. ChessVis es la parte que se usa con el dedo.",
        "fr": "ChessVis est le même programme que Verbal Chess, qui se joue à la voix. ChessVis en est la partie qui s'utilise au toucher.",
        "de": "ChessVis ist dasselbe Programm wie Verbal Chess, das per Stimme gespielt wird. ChessVis ist der Teil, den man per Berührung bedient.",
        "it": "ChessVis è lo stesso programma di Verbal Chess, che si gioca con la voce. ChessVis è la parte che si usa con il tocco.",
        "pt": "O ChessVis é o mesmo programa que o Verbal Chess, que se joga com a voz. O ChessVis é a parte que se usa com o toque."
    },
    {
        "en": "And more · Learn & Endgames",
        "es": "Y más · Aprender y finales",
        "fr": "Et plus · Apprendre et finales",
        "de": "Und mehr · Lernen & Endspiele",
        "it": "E altro · Imparare e finali",
        "pt": "E mais · Aprender e finais"
    },
    {
        "en": "Learn from the first move, or from the classics",
        "es": "Aprende desde la primera jugada, o de los clásicos",
        "fr": "Apprenez dès le premier coup, ou avec les classiques",
        "de": "Lernen Sie vom ersten Zug an oder von den Klassikern",
        "it": "Impara dalla prima mossa, o dai classici",
        "pt": "Aprenda desde o primeiro lance, ou com os clássicos"
    },
    {
        "en": "New to chess? First Steps shows you the board, the pieces and how moves are written. Further on, play through two classic books by World Champions, and win or hold endgames taken from real games.",
        "es": "¿Nuevo en el ajedrez? Primeros pasos te muestra el tablero, las piezas y cómo se escriben las jugadas. Más adelante, juega dos libros clásicos de campeones del mundo, y gana o salva finales tomados de partidas reales.",
        "fr": "Vous débutez aux échecs ? Premiers pas vous montre l'échiquier, les pièces et la notation des coups. Ensuite, jouez deux livres classiques de champions du monde, et gagnez ou tenez des finales tirées de vraies parties.",
        "de": "Neu beim Schach? Erste Schritte zeigt Ihnen das Brett, die Figuren und wie Züge geschrieben werden. Später spielen Sie zwei klassische Bücher von Weltmeistern durch und gewinnen oder halten Endspiele aus echten Partien.",
        "it": "Nuovo agli scacchi? Primi passi ti mostra la scacchiera, i pezzi e come si scrivono le mosse. Più avanti, gioca due libri classici di campioni del mondo, e vinci o tieni finali presi da partite vere.",
        "pt": "Novo no xadrez? Primeiros passos mostra o tabuleiro, as peças e como os lances são escritos. Mais adiante, jogue dois livros clássicos de campeões mundiais, e ganhe ou segure finais tirados de partidas reais."
    },
    {
        "en": "First Steps, short lessons and five first openings",
        "es": "Primeros pasos, lecciones cortas y cinco primeras aperturas",
        "fr": "Premiers pas, courtes leçons et cinq premières ouvertures",
        "de": "Erste Schritte, kurze Lektionen und fünf erste Eröffnungen",
        "it": "Primi passi, brevi lezioni e cinque prime aperture",
        "pt": "Primeiros passos, lições curtas e cinco primeiras aberturas"
    },
    {
        "en": "Capablanca and Lasker, as 128 lessons you play",
        "es": "Capablanca y Lasker, en 128 lecciones que se juegan",
        "fr": "Capablanca et Lasker, en 128 leçons à jouer",
        "de": "Capablanca und Lasker, als 128 Lektionen zum Spielen",
        "it": "Capablanca e Lasker, in 128 lezioni da giocare",
        "pt": "Capablanca e Lasker, em 128 lições para jogar"
    },
    {
        "en": "Endgames from real games, blindfold if you like",
        "es": "Finales de partidas reales, a ciegas si quieres",
        "fr": "Des finales de vraies parties, à l'aveugle si vous voulez",
        "de": "Endspiele aus echten Partien, auf Wunsch blind",
        "it": "Finali di partite vere, alla cieca se vuoi",
        "pt": "Finais de partidas reais, às cegas se quiser"
    },
    {
        "en": "Exercises on real positions",
        "es": "Ejercicios con posiciones reales",
        "fr": "Des exercices sur des positions réelles",
        "de": "Übungen mit echten Stellungen",
        "it": "Esercizi su posizioni reali",
        "pt": "Exercícios com posições reais"
    },
    {
        "en": "Why Is It Free?",
        "es": "¿Por qué es gratis?",
        "fr": "Pourquoi est-ce gratuit ?",
        "de": "Warum ist es kostenlos?",
        "it": "Perché è gratis?",
        "pt": "Por que é grátis?"
    },
    {
        "en": "I got tired of trying to work out how to make money writing chess programs. I enjoy writing them far more than designing a freemium plan that makes sense.",
        "es": "Me cansé de intentar averiguar cómo ganar dinero escribiendo programas de ajedrez. Disfruto mucho más escribiéndolos que diseñando un plan freemium que tenga sentido.",
        "fr": "J'en ai eu assez de chercher comment gagner de l'argent en écrivant des programmes d'échecs. J'ai bien plus de plaisir à les écrire qu'à concevoir une formule freemium qui tienne debout.",
        "de": "Ich war es leid, herauszufinden, wie man mit dem Schreiben von Schachprogrammen Geld verdient. Mir macht das Schreiben viel mehr Freude als das Austüfteln eines Freemium-Modells, das Sinn ergibt.",
        "it": "Mi sono stancato di cercare di capire come guadagnare scrivendo programmi di scacchi. Mi piace molto di più scriverli che progettare un piano freemium che abbia senso.",
        "pt": "Cansei de tentar descobrir como ganhar dinheiro escrevendo programas de xadrez. Gosto muito mais de escrevê-los do que de desenhar um plano freemium que faça sentido."
    },
    {
        "en": "For some people, Verbal Chess is the only way they can play chess. I don't want them cut off from the game if the day comes when I can no longer work on it. That is why the code is public, under the MIT license.",
        "es": "Para algunas personas, Verbal Chess es la única forma de jugar al ajedrez. No quiero que se queden sin el juego si llega el día en que yo ya no pueda trabajar en él. Por eso el código es público, con licencia MIT.",
        "fr": "Pour certaines personnes, Verbal Chess est la seule façon de jouer aux échecs. Je ne veux pas qu'elles soient privées du jeu le jour où je ne pourrai plus y travailler. C'est pourquoi le code est public, sous licence MIT.",
        "de": "Für manche Menschen ist Verbal Chess die einzige Möglichkeit, Schach zu spielen. Ich möchte nicht, dass sie vom Spiel abgeschnitten werden, wenn ich eines Tages nicht mehr daran arbeiten kann. Deshalb ist der Code öffentlich, unter der MIT-Lizenz.",
        "it": "Per alcune persone, Verbal Chess è l'unico modo per giocare a scacchi. Non voglio che restino senza il gioco se arriverà il giorno in cui non potrò più lavorarci. Per questo il codice è pubblico, con licenza MIT.",
        "pt": "Para algumas pessoas, o Verbal Chess é a única forma de jogar xadrez. Não quero que fiquem sem o jogo se chegar o dia em que eu não puder mais trabalhar nele. Por isso o código é público, com licença MIT."
    },
    {
        "en": "And frankly, if being free and open gets these programs the community of players they deserve, I will be very happy.",
        "es": "Y, sinceramente, si ser gratis y abierto les da a estos programas la comunidad de jugadores que merecen, seré muy feliz.",
        "fr": "Et franchement, si le fait d'être gratuits et ouverts donne à ces programmes la communauté de joueurs qu'ils méritent, j'en serai très heureux.",
        "de": "Und ehrlich gesagt: Wenn kostenlos und offen diesen Programmen die Spielergemeinschaft bringt, die sie verdienen, bin ich sehr glücklich.",
        "it": "E francamente, se essere gratuiti e aperti darà a questi programmi la comunità di giocatori che meritano, ne sarò molto felice.",
        "pt": "E, francamente, se ser grátis e aberto der a estes programas a comunidade de jogadores que merecem, ficarei muito feliz."
    },
    {
        "en": "Free. No ads. No registration. Open source (MIT license).",
        "es": "Gratis. Sin anuncios. Sin registro. Código abierto (licencia MIT).",
        "fr": "Gratuit. Sans publicité. Sans inscription. Code source ouvert (licence MIT).",
        "de": "Kostenlos. Keine Werbung. Keine Registrierung. Quelloffen (MIT-Lizenz).",
        "it": "Gratis. Senza pubblicità. Senza registrazione. Open source (licenza MIT).",
        "pt": "Grátis. Sem anúncios. Sem cadastro. Código aberto (licença MIT)."
    },
    {
        "en": "Free. No Ads. No Registration. Open Source.",
        "es": "Gratis. Sin anuncios. Sin registro. Código abierto.",
        "fr": "Gratuit. Sans publicité. Sans inscription. Code ouvert.",
        "de": "Kostenlos. Keine Werbung. Keine Registrierung. Quelloffen.",
        "it": "Gratis. Senza pubblicità. Senza registrazione. Open source.",
        "pt": "Grátis. Sem anúncios. Sem cadastro. Código aberto."
    },
    {
        "en": "All of it. Nothing to buy, no subscription, and no daily limit on puzzles, endgames or openings.",
        "es": "Todo. Nada que comprar, sin suscripción y sin límite diario de problemas, finales o aperturas.",
        "fr": "Tout. Rien à acheter, pas d'abonnement et aucune limite quotidienne de problèmes, de finales ou d'ouvertures.",
        "de": "Alles. Nichts zu kaufen, kein Abo und kein Tageslimit für Aufgaben, Endspiele oder Eröffnungen.",
        "it": "Tutto. Niente da comprare, nessun abbonamento e nessun limite giornaliero di problemi, finali o aperture.",
        "pt": "Tudo. Nada para comprar, sem assinatura e sem limite diário de problemas, finais ou aberturas."
    },
    {
        "en": "No Ads",
        "es": "Sin anuncios",
        "fr": "Sans publicité",
        "de": "Keine Werbung",
        "it": "Senza pubblicità",
        "pt": "Sem anúncios"
    },
    {
        "en": "None, anywhere. Nothing between you and the board.",
        "es": "Ninguno, en ningún sitio. Nada entre tú y el tablero.",
        "fr": "Aucune, nulle part. Rien entre vous et l'échiquier.",
        "de": "Keine, nirgends. Nichts zwischen Ihnen und dem Brett.",
        "it": "Nessuna, da nessuna parte. Niente tra te e la scacchiera.",
        "pt": "Nenhum, em lugar nenhum. Nada entre você e o tabuleiro."
    },
    {
        "en": "No Registration",
        "es": "Sin registro",
        "fr": "Sans inscription",
        "de": "Keine Registrierung",
        "it": "Senza registrazione",
        "pt": "Sem cadastro"
    },
    {
        "en": "No account, no email and no password. Open it and play.",
        "es": "Sin cuenta, sin correo y sin contraseña. Ábrelo y juega.",
        "fr": "Pas de compte, pas d'e-mail, pas de mot de passe. Ouvrez et jouez.",
        "de": "Kein Konto, keine E-Mail, kein Passwort. Öffnen und spielen.",
        "it": "Nessun account, nessuna email, nessuna password. Apri e gioca.",
        "pt": "Sem conta, sem e-mail e sem senha. Abra e jogue."
    },
    {
        "en": "And It Has All of This",
        "es": "Y tiene todo esto",
        "fr": "Et il y a tout cela",
        "de": "Und das alles ist drin",
        "it": "E ha tutto questo",
        "pt": "E tem tudo isto"
    },
    {
        "en": "Verbal Chess isn't just voice-controlled. It's a complete chess program: play, learn and train, by voice, by touch, or both.",
        "es": "Verbal Chess no es solo control por voz. Es un programa de ajedrez completo: juega, aprende y entrena, con la voz, con el dedo o con ambos.",
        "fr": "Verbal Chess n'est pas seulement commandé par la voix. C'est un programme d'échecs complet : jouez, apprenez et entraînez-vous, à la voix, au toucher ou les deux.",
        "de": "Verbal Chess ist nicht nur sprachgesteuert. Es ist ein vollständiges Schachprogramm: spielen, lernen und trainieren, per Stimme, per Berührung oder beides.",
        "it": "Verbal Chess non è solo controllo vocale. È un programma di scacchi completo: gioca, impara e allenati, con la voce, con il tocco o con entrambi.",
        "pt": "O Verbal Chess não é só controle por voz. É um programa de xadrez completo: jogue, aprenda e treine, com a voz, com o toque ou com os dois."
    },
    {
        "en": "Play Stockfish at the strength you choose, or Maia, which plays the way people do at your level.",
        "es": "Juega contra Stockfish con la fuerza que elijas, o contra Maia, que juega como la gente de tu nivel.",
        "fr": "Jouez contre Stockfish à la force que vous choisissez, ou contre Maia, qui joue comme les gens de votre niveau.",
        "de": "Spielen Sie gegen Stockfish in der Stärke Ihrer Wahl oder gegen Maia, die so spielt wie Menschen auf Ihrem Niveau.",
        "it": "Gioca contro Stockfish alla forza che scegli, o contro Maia, che gioca come le persone del tuo livello.",
        "pt": "Jogue contra o Stockfish com a força que escolher, ou contra a Maia, que joga como as pessoas do seu nível."
    },
    {
        "en": "Learn from the Very Beginning",
        "es": "Aprende desde el principio",
        "fr": "Apprenez depuis le tout début",
        "de": "Lernen Sie von Anfang an",
        "it": "Impara dall'inizio",
        "pt": "Aprenda desde o começo"
    },
    {
        "en": "First Steps shows you the board, how each piece moves and how moves are written. Then come short lessons, your first whole game and five first openings.",
        "es": "Primeros pasos te muestra el tablero, cómo se mueve cada pieza y cómo se escriben las jugadas. Después vienen lecciones cortas, tu primera partida completa y cinco primeras aperturas.",
        "fr": "Premiers pas vous montre l'échiquier, le déplacement de chaque pièce et la notation des coups. Viennent ensuite de courtes leçons, votre première partie entière et cinq premières ouvertures.",
        "de": "Erste Schritte zeigt Ihnen das Brett, wie jede Figur zieht und wie Züge geschrieben werden. Dann folgen kurze Lektionen, Ihre erste ganze Partie und fünf erste Eröffnungen.",
        "it": "Primi passi ti mostra la scacchiera, come si muove ogni pezzo e come si scrivono le mosse. Poi arrivano brevi lezioni, la tua prima partita intera e cinque prime aperture.",
        "pt": "Primeiros passos mostra o tabuleiro, como cada peça se move e como os lances são escritos. Depois vêm lições curtas, a sua primeira partida inteira e cinco primeiras aberturas."
    },
    {
        "en": "Books You Play Through",
        "es": "Libros que se juegan",
        "fr": "Des livres que l'on joue",
        "de": "Bücher zum Durchspielen",
        "it": "Libri da giocare",
        "pt": "Livros que se jogam"
    },
    {
        "en": "Two classics by World Champions: Capablanca's Chess Fundamentals and Lasker's Common Sense in Chess. You find the moves on the board, and you see why they work.",
        "es": "Dos clásicos de campeones del mundo: Fundamentos del ajedrez, de Capablanca, y Sentido común en ajedrez, de Lasker. Encuentras las jugadas en el tablero y ves por qué funcionan.",
        "fr": "Deux classiques de champions du monde : Les fondements des échecs de Capablanca et Le bon sens aux échecs de Lasker. Vous trouvez les coups sur l'échiquier et vous voyez pourquoi ils marchent.",
        "de": "Zwei Klassiker von Weltmeistern: Capablancas Grundzüge der Schachstrategie und Laskers Gesunder Menschenverstand im Schach. Sie finden die Züge auf dem Brett und sehen, warum sie funktionieren.",
        "it": "Due classici di campioni del mondo: I fondamenti degli scacchi di Capablanca e Il buon senso negli scacchi di Lasker. Trovi le mosse sulla scacchiera e vedi perché funzionano.",
        "pt": "Dois clássicos de campeões mundiais: Fundamentos do xadrez, de Capablanca, e Senso comum no xadrez, de Lasker. Você encontra os lances no tabuleiro e vê por que funcionam."
    },
    {
        "en": "Over 5 Million Puzzles",
        "es": "Más de 5 millones de problemas",
        "fr": "Plus de 5 millions de problèmes",
        "de": "Über 5 Millionen Aufgaben",
        "it": "Oltre 5 milioni di problemi",
        "pt": "Mais de 5 milhões de problemas"
    },
    {
        "en": "From Lichess, matched to your rating and never repeated. Solve them at your own pace, against the clock, visualized or blindfold.",
        "es": "De Lichess, ajustados a tu puntuación y nunca repetidos. Resuélvelos a tu ritmo, contra el reloj, visualizados o a ciegas.",
        "fr": "Venus de Lichess, adaptés à votre classement et jamais répétés. Résolvez-les à votre rythme, contre la montre, en visualisation ou à l'aveugle.",
        "de": "Von Lichess, passend zu Ihrer Wertung und nie wiederholt. Lösen Sie sie in Ihrem Tempo, gegen die Uhr, visualisiert oder blind.",
        "it": "Da Lichess, adatti al tuo punteggio e mai ripetuti. Risolvili al tuo ritmo, contro il tempo, visualizzati o alla cieca.",
        "pt": "Do Lichess, ajustados à sua pontuação e nunca repetidos. Resolva-os no seu ritmo, contra o relógio, visualizados ou às cegas."
    },
    {
        "en": "Train Your Board Vision",
        "es": "Entrena tu visión del tablero",
        "fr": "Entraînez votre vision de l'échiquier",
        "de": "Trainieren Sie Ihren Blick fürs Brett",
        "it": "Allena la tua visione della scacchiera",
        "pt": "Treine a sua visão do tabuleiro"
    },
    {
        "en": "Visualization training to see the board without looking at it, exercises on real positions, and endgames from real games to win or hold.",
        "es": "Entrenamiento de visualización para ver el tablero sin mirarlo, ejercicios con posiciones reales y finales de partidas reales para ganar o salvar.",
        "fr": "Un entraînement à la visualisation pour voir l'échiquier sans le regarder, des exercices sur des positions réelles et des finales de vraies parties à gagner ou à tenir.",
        "de": "Visualisierungstraining, um das Brett zu sehen, ohne hinzuschauen, Übungen mit echten Stellungen und Endspiele aus echten Partien, die Sie gewinnen oder halten.",
        "it": "Allenamento di visualizzazione per vedere la scacchiera senza guardarla, esercizi su posizioni reali e finali di partite vere da vincere o da tenere.",
        "pt": "Treino de visualização para ver o tabuleiro sem olhar para ele, exercícios com posições reais e finais de partidas reais para ganhar ou segurar."
    },
    {
        "en": "Build Your Openings",
        "es": "Construye tus aperturas",
        "fr": "Construisez vos ouvertures",
        "de": "Bauen Sie Ihre Eröffnungen auf",
        "it": "Costruisci le tue aperture",
        "pt": "Construa as suas aberturas"
    },
    {
        "en": "See what players at your level really play, build your own repertoire, and keep it fresh with a daily drill. Then check your real games against it and see where you left it.",
        "es": "Mira lo que juegan de verdad los jugadores de tu nivel, construye tu propio repertorio y mantenlo fresco con un repaso diario. Después, compara tus partidas reales con él y mira dónde te saliste.",
        "fr": "Voyez ce que jouent vraiment les joueurs de votre niveau, construisez votre propre répertoire et entretenez-le par un exercice quotidien. Puis comparez-y vos vraies parties et voyez où vous en êtes sorti.",
        "de": "Sehen Sie, was Spieler auf Ihrem Niveau wirklich spielen, bauen Sie Ihr eigenes Repertoire auf und halten Sie es mit einer täglichen Übung frisch. Prüfen Sie dann Ihre echten Partien dagegen und sehen Sie, wo Sie es verlassen haben.",
        "it": "Guarda cosa giocano davvero i giocatori del tuo livello, costruisci il tuo repertorio e tienilo fresco con un ripasso quotidiano. Poi confronta le tue partite reali con il repertorio e vedi dove ne sei uscito.",
        "pt": "Veja o que os jogadores do seu nível realmente jogam, construa o seu próprio repertório e mantenha-o em dia com um treino diário. Depois, compare as suas partidas reais com ele e veja onde saiu dele."
    },
    {
        "en": "Learn from Your Own Games",
        "es": "Aprende de tus propias partidas",
        "fr": "Apprenez de vos propres parties",
        "de": "Lernen Sie aus Ihren eigenen Partien",
        "it": "Impara dalle tue partite",
        "pt": "Aprenda com as suas próprias partidas"
    },
    {
        "en": "Bring in your games from Lichess and Chess.com and see where each one turned. Or share a board with your coach and talk as you play.",
        "es": "Trae tus partidas de Lichess y Chess.com y mira dónde cambió cada una. O comparte un tablero con tu entrenador y hablad mientras jugáis.",
        "fr": "Importez vos parties de Lichess et de Chess.com et voyez où chacune a basculé. Ou partagez un échiquier avec votre entraîneur et parlez en jouant.",
        "de": "Holen Sie Ihre Partien von Lichess und Chess.com und sehen Sie, wo jede einzelne gekippt ist. Oder teilen Sie ein Brett mit Ihrem Trainer und sprechen Sie beim Spielen.",
        "it": "Importa le tue partite da Lichess e Chess.com e guarda dove ognuna è cambiata. Oppure condividi una scacchiera con il tuo allenatore e parlate mentre giocate.",
        "pt": "Traga as suas partidas do Lichess e do Chess.com e veja onde cada uma virou. Ou compartilhe um tabuleiro com o seu treinador e conversem enquanto jogam."
    },
    {
        "en": "Free",
        "es": "Gratis",
        "fr": "Gratuit",
        "de": "Kostenlos",
        "it": "Gratis",
        "pt": "Grátis"
    },
    {
        "en": "Private",
        "es": "Privado",
        "fr": "Privé",
        "de": "Privat",
        "it": "Privato",
        "pt": "Privado"
    },
    {
        "en": "What you say to play is understood on your device. It isn't recorded or sent to us. Your games and progress stay on your device too.",
        "es": "Lo que dices para jugar se entiende en tu dispositivo. No se graba ni se nos envía. Tus partidas y tu progreso también se quedan en tu dispositivo.",
        "fr": "Ce que vous dites pour jouer est compris sur votre appareil. Ce n'est ni enregistré ni envoyé. Vos parties et vos progrès restent aussi sur votre appareil.",
        "de": "Was Sie zum Spielen sagen, wird auf Ihrem Gerät verstanden. Es wird weder aufgezeichnet noch an uns gesendet. Auch Ihre Partien und Ihr Fortschritt bleiben auf Ihrem Gerät.",
        "it": "Quello che dici per giocare viene capito sul tuo dispositivo. Non viene registrato né inviato a noi. Anche le tue partite e i tuoi progressi restano sul tuo dispositivo.",
        "pt": "O que você diz para jogar é entendido no seu aparelho. Não é gravado nem enviado para nós. As suas partidas e o seu progresso também ficam no seu aparelho."
    },
    {
        "en": "Six Languages",
        "es": "Seis idiomas",
        "fr": "Six langues",
        "de": "Sechs Sprachen",
        "it": "Sei lingue",
        "pt": "Seis idiomas"
    },
    {
        "en": "Verbal Chess listens and speaks in English, Spanish, French, German, Italian and Portuguese.",
        "es": "Verbal Chess escucha y habla en inglés, español, francés, alemán, italiano y portugués.",
        "fr": "Verbal Chess écoute et parle en anglais, espagnol, français, allemand, italien et portugais.",
        "de": "Verbal Chess hört und spricht Englisch, Spanisch, Französisch, Deutsch, Italienisch und Portugiesisch.",
        "it": "Verbal Chess ascolta e parla in inglese, spagnolo, francese, tedesco, italiano e portoghese.",
        "pt": "O Verbal Chess ouve e fala em inglês, espanhol, francês, alemão, italiano e português."
    },
    {
        "en": "Open Source",
        "es": "Código abierto",
        "fr": "Code source ouvert",
        "de": "Quelloffen",
        "it": "Open source",
        "pt": "Código aberto"
    },
    {
        "en": "The code is public under the MIT license. Anyone can read it, check it or build on it.",
        "es": "El código es público, con licencia MIT. Cualquiera puede leerlo, revisarlo o construir sobre él.",
        "fr": "Le code est public, sous licence MIT. Chacun peut le lire, le vérifier ou s'en servir.",
        "de": "Der Code ist öffentlich, unter der MIT-Lizenz. Jeder kann ihn lesen, prüfen oder darauf aufbauen.",
        "it": "Il codice è pubblico, con licenza MIT. Chiunque può leggerlo, controllarlo o partire da lì.",
        "pt": "O código é público, com licença MIT. Qualquer pessoa pode ler, conferir ou construir a partir dele."
    },
    {
        "en": "Show Board",
        "es": "Mostrar el tablero",
        "fr": "Montrer l'échiquier",
        "de": "Brett zeigen",
        "it": "Mostra la scacchiera",
        "pt": "Mostrar o tabuleiro"
    },
    {
        "en": "Hide Board",
        "es": "Ocultar el tablero",
        "fr": "Cacher l'échiquier",
        "de": "Brett verbergen",
        "it": "Nascondi la scacchiera",
        "pt": "Ocultar o tabuleiro"
    },
    {
        "en": "The pieces are shown as discs, or not at all, with their squares listed.",
        "es": "Las piezas se muestran como discos, o no se muestran, con sus casillas en una lista.",
        "fr": "Les pièces sont montrées comme des disques, ou pas du tout, avec la liste de leurs cases.",
        "de": "Die Figuren werden als Scheiben oder gar nicht gezeigt, ihre Felder werden aufgelistet.",
        "it": "I pezzi sono mostrati come dischi, o per niente, con l'elenco delle loro case.",
        "pt": "As peças são mostradas como discos, ou não são mostradas, com a lista das suas casas."
    },
    {
        "en": "Puzzle Visualization",
        "es": "Problemas de visualización",
        "fr": "Problèmes de visualisation",
        "de": "Visualisierungsaufgaben",
        "it": "Problemi di visualizzazione",
        "pt": "Problemas de visualização"
    },
    {
        "en": "The board is shown some moves earlier: follow them in your head, then solve.",
        "es": "El tablero se muestra unas jugadas antes: síguelas mentalmente y luego resuelve.",
        "fr": "L'échiquier est montré quelques coups plus tôt : suivez-les de tête, puis résolvez.",
        "de": "Das Brett wird einige Züge früher gezeigt: verfolge sie im Kopf und löse dann.",
        "it": "La scacchiera è mostrata qualche mossa prima: seguile a mente, poi risolvi.",
        "pt": "O tabuleiro é mostrado alguns lances antes: siga-os de cabeça e depois resolva."
    },
    {
        "en": "Visualize",
        "es": "Visualizar",
        "fr": "Visualiser",
        "de": "Visualisieren",
        "it": "Visualizza",
        "pt": "Visualizar"
    },
    {
        "en": "Visualize # Moves",
        "es": "Jugadas a visualizar",
        "fr": "Coups à visualiser",
        "de": "Züge zum Visualisieren",
        "it": "Mosse da visualizzare",
        "pt": "Lances a visualizar"
    },
    {
        "en": "No Visualized Moves",
        "es": "Sin jugadas que visualizar",
        "fr": "Aucun coup à visualiser",
        "de": "Keine Züge zum Visualisieren",
        "it": "Nessuna mossa da visualizzare",
        "pt": "Sem lances para visualizar"
    },
    {
        "en": "Half Move - 1 Opponent Move",
        "es": "Media jugada - 1 jugada del rival",
        "fr": "Demi-coup - 1 coup de l'adversaire",
        "de": "Halbzug - 1 Zug des Gegners",
        "it": "Mezza mossa - 1 mossa dell'avversario",
        "pt": "Meio lance - 1 lance do adversário"
    },
    {
        "en": "Half Move",
        "es": "Media jugada",
        "fr": "Demi-coup",
        "de": "Halbzug",
        "it": "Mezza mossa",
        "pt": "Meio lance"
    },
    {
        "en": "Full Move",
        "es": "jugada completa",
        "fr": "coup complet",
        "de": "ganzer Zug",
        "it": "mossa completa",
        "pt": "lance completo"
    },
    {
        "en": "Full Moves",
        "es": "jugadas completas",
        "fr": "coups complets",
        "de": "ganze Züge",
        "it": "mosse complete",
        "pt": "lances completos"
    },
    {
        "en": "tap the from and to squares",
        "es": "toca la casilla de origen y la de destino",
        "fr": "touchez la case de départ puis celle d'arrivée",
        "de": "tippe auf Start- und Zielfeld",
        "it": "tocca la casa di partenza e quella di arrivo",
        "pt": "toque na casa de origem e na de destino"
    },
    {
        "en": "That move isn't possible in the puzzle position.",
        "es": "Esa jugada no es posible en la posición del problema.",
        "fr": "Ce coup n'est pas possible dans la position du problème.",
        "de": "Dieser Zug ist in der Stellung der Aufgabe nicht möglich.",
        "it": "Quella mossa non è possibile nella posizione del problema.",
        "pt": "Esse lance não é possível na posição do problema."
    },
    {
        "en": "Lichess couldn't be reached, so only the opponent's move is shown.",
        "es": "No se pudo conectar con Lichess, así que solo se muestra la jugada del rival.",
        "fr": "Lichess est injoignable : seul le coup de l'adversaire est montré.",
        "de": "Lichess war nicht erreichbar, daher wird nur der Zug des Gegners gezeigt.",
        "it": "Lichess non è raggiungibile, quindi è mostrata solo la mossa dell'avversario.",
        "pt": "Não foi possível ligar ao Lichess, por isso só é mostrado o lance do adversário."
    },
    {
        "en": "Move Following",
        "es": "Seguir jugadas",
        "fr": "Suivre les coups",
        "de": "Züge verfolgen",
        "it": "Seguire le mosse",
        "pt": "Seguir lances"
    },
    {
        "en": "From the beginning",
        "es": "Desde el principio",
        "fr": "Depuis le début",
        "de": "Von Anfang an",
        "it": "Dall'inizio",
        "pt": "Desde o início"
    },
    {
        "en": "Random place",
        "es": "Punto al azar",
        "fr": "Moment au hasard",
        "de": "Zufällige Stelle",
        "it": "Punto a caso",
        "pt": "Ponto aleatório"
    },
    {
        "en": "Specific pieces",
        "es": "Piezas específicas",
        "fr": "Pièces spécifiques",
        "de": "Bestimmte Figuren",
        "it": "Pezzi specifici",
        "pt": "Peças específicas"
    },
    {
        "en": "Moves at a time",
        "es": "Jugadas cada vez",
        "fr": "Coups à la fois",
        "de": "Züge auf einmal",
        "it": "Mosse alla volta",
        "pt": "Lances de cada vez"
    },
    {
        "en": "The games could not be loaded.",
        "es": "No se pudieron cargar las partidas.",
        "fr": "Les parties n'ont pas pu être chargées.",
        "de": "Die Partien konnten nicht geladen werden.",
        "it": "Impossibile caricare le partite.",
        "pt": "Não foi possível carregar as partidas."
    },
    {
        "en": "Follow the moves",
        "es": "Sigue las jugadas",
        "fr": "Suivez les coups",
        "de": "Folge den Zügen",
        "it": "Segui le mosse",
        "pt": "Siga os lances"
    },
    {
        "en": "The starting position.",
        "es": "La posición inicial.",
        "fr": "La position de départ.",
        "de": "Die Ausgangsstellung.",
        "it": "La posizione iniziale.",
        "pt": "A posição inicial."
    },
    {
        "en": "Say command update when ready.",
        "es": "Di command update cuando estés listo.",
        "fr": "Dites command update quand vous êtes prêt.",
        "de": "Sag command update, wenn du bereit bist.",
        "it": "Di' command update quando sei pronto.",
        "pt": "Diga command update quando estiver pronto."
    },
    {
        "en": "Update the board",
        "es": "Actualiza el tablero",
        "fr": "Mettez l'échiquier à jour",
        "de": "Aktualisiere das Brett",
        "it": "Aggiorna la scacchiera",
        "pt": "Atualize o tabuleiro"
    },
    {
        "en": "Update the board to match the moves, for example g one to f three. Say command check when done.",
        "es": "Actualiza el tablero según las jugadas, por ejemplo g uno a f tres. Di command check al terminar.",
        "fr": "Mettez l'échiquier à jour selon les coups, par exemple g un à f trois. Dites command check quand c'est fait.",
        "de": "Bring das Brett auf den Stand nach den Zügen, zum Beispiel g eins nach f drei. Sag command check, wenn du fertig bist.",
        "it": "Aggiorna la scacchiera secondo le mosse, per esempio g uno a f tre. Di' command check quando hai finito.",
        "pt": "Atualize o tabuleiro de acordo com os lances, por exemplo g um para f três. Diga command check quando terminar."
    },
    {
        "en": "Back to the position before the moves.",
        "es": "De vuelta a la posición antes de las jugadas.",
        "fr": "Retour à la position avant les coups.",
        "de": "Zurück zur Stellung vor den Zügen.",
        "it": "Di nuovo la posizione prima delle mosse.",
        "pt": "De volta à posição antes dos lances."
    },
    {
        "en": "After the moves",
        "es": "Después de las jugadas",
        "fr": "Après les coups",
        "de": "Nach den Zügen",
        "it": "Dopo le mosse",
        "pt": "Depois dos lances"
    },
    {
        "en": "That is the end of the game.",
        "es": "Ese es el final de la partida.",
        "fr": "C'est la fin de la partie.",
        "de": "Das ist das Ende der Partie.",
        "it": "Questa è la fine della partita.",
        "pt": "Esse é o fim da partida."
    },
    {
        "en": "Say command next for the next moves.",
        "es": "Di command next para las siguientes jugadas.",
        "fr": "Dites command next pour les coups suivants.",
        "de": "Sag command next für die nächsten Züge.",
        "it": "Di' command next per le mosse successive.",
        "pt": "Diga command next para os próximos lances."
    },
    {
        "en": "Nothing on",
        "es": "Nada en",
        "fr": "Rien sur",
        "de": "Nichts auf",
        "it": "Niente su",
        "pt": "Nada em"
    },
    {
        "en": "Follow moves in your head, then update the board to match.",
        "es": "Sigue jugadas mentalmente y luego actualiza el tablero.",
        "fr": "Suivez des coups de tête, puis mettez l'échiquier à jour.",
        "de": "Verfolge Züge im Kopf und bring dann das Brett auf den Stand.",
        "it": "Segui le mosse a mente, poi aggiorna la scacchiera.",
        "pt": "Siga lances de cabeça e depois atualize o tabuleiro."
    },
    {
        "en": "Static Board",
        "es": "Tablero estático",
        "fr": "Échiquier statique",
        "de": "Statisches Brett",
        "it": "Scacchiera statica",
        "pt": "Tabuleiro estático"
    },
    {
        "en": "The positions could not be loaded.",
        "es": "No se pudieron cargar las posiciones.",
        "fr": "Les positions n'ont pas pu être chargées.",
        "de": "Die Stellungen konnten nicht geladen werden.",
        "it": "Impossibile caricare le posizioni.",
        "pt": "Não foi possível carregar as posições."
    },
    {
        "en": "Positions available",
        "es": "Posiciones disponibles",
        "fr": "Positions disponibles",
        "de": "Verfügbare Stellungen",
        "it": "Posizioni disponibili",
        "pt": "Posições disponíveis"
    },
    {
        "en": "Visualize the Board",
        "es": "Visualiza el tablero",
        "fr": "Visualisez l'échiquier",
        "de": "Stell dir das Brett vor",
        "it": "Visualizza la scacchiera",
        "pt": "Visualize o tabuleiro"
    },
    {
        "en": "Say command replicate when ready.",
        "es": "Di comando replicar cuando estés listo.",
        "fr": "Dites commande reproduire quand vous êtes prêt.",
        "de": "Sag Befehl nachbauen, wenn du bereit bist.",
        "it": "Di comando replica quando sei pronto.",
        "pt": "Diga comando replicar quando estiver pronto."
    },
    {
        "en": "Put the pieces back",
        "es": "Vuelve a colocar las piezas",
        "fr": "Replacez les pièces",
        "de": "Stell die Figuren zurück",
        "it": "Rimetti i pezzi",
        "pt": "Recoloque as peças"
    },
    {
        "en": "Board cleared. Put the pieces back, for example white rook f one. Say command check when done.",
        "es": "Tablero borrado. Vuelve a colocar las piezas, por ejemplo torre blanca f uno. Di comando comprobar al terminar.",
        "fr": "Échiquier effacé. Replacez les pièces, par exemple tour blanche f un. Dites commande vérifier quand vous avez fini.",
        "de": "Brett geleert. Stell die Figuren zurück, zum Beispiel weißer Turm f eins. Sag Befehl prüfen, wenn du fertig bist.",
        "it": "Scacchiera svuotata. Rimetti i pezzi, per esempio torre bianca f uno. Di comando controlla quando hai finito.",
        "pt": "Tabuleiro limpo. Recoloque as peças, por exemplo torre branca f um. Diga comando verificar ao terminar."
    },
    {
        "en": "Board cleared.",
        "es": "Tablero borrado.",
        "fr": "Échiquier effacé.",
        "de": "Brett geleert.",
        "it": "Scacchiera svuotata.",
        "pt": "Tabuleiro limpo."
    },
    {
        "en": "Your board",
        "es": "Tu tablero",
        "fr": "Votre échiquier",
        "de": "Dein Brett",
        "it": "La tua scacchiera",
        "pt": "O seu tabuleiro"
    },
    {
        "en": "Result",
        "es": "Resultado",
        "fr": "Résultat",
        "de": "Ergebnis",
        "it": "Risultato",
        "pt": "Resultado"
    },
    {
        "en": "All pieces are right.",
        "es": "Todas las piezas están bien.",
        "fr": "Toutes les pièces sont justes.",
        "de": "Alle Figuren stimmen.",
        "it": "Tutti i pezzi sono giusti.",
        "pt": "Todas as peças estão certas."
    },
    {
        "en": "Wrong piece",
        "es": "Pieza equivocada",
        "fr": "Mauvaise pièce",
        "de": "Falsche Figur",
        "it": "Pezzo sbagliato",
        "pt": "Peça errada"
    },
    {
        "en": "should be",
        "es": "debería ser",
        "fr": "devrait être",
        "de": "sollte sein",
        "it": "dovrebbe essere",
        "pt": "deveria ser"
    },
    {
        "en": "Not there",
        "es": "No estaba ahí",
        "fr": "Pas là",
        "de": "War nicht dort",
        "it": "Non era lì",
        "pt": "Não estava lá"
    },
    {
        "en": "The correct board",
        "es": "El tablero correcto",
        "fr": "L'échiquier correct",
        "de": "Das richtige Brett",
        "it": "La scacchiera corretta",
        "pt": "O tabuleiro correto"
    },
    {
        "en": "Look at a real position, then put the pieces back from memory.",
        "es": "Mira una posición real y luego coloca las piezas de memoria.",
        "fr": "Regardez une position réelle, puis replacez les pièces de mémoire.",
        "de": "Sieh dir eine echte Stellung an und stell die Figuren dann aus dem Gedächtnis zurück.",
        "it": "Guarda una posizione reale, poi rimetti i pezzi a memoria.",
        "pt": "Veja uma posição real e depois recoloque as peças de memória."
    },
    {
        "en": "Who's Guarding Whom",
        "es": "Quién protege a quién",
        "fr": "Qui protège qui",
        "de": "Wer deckt wen",
        "it": "Chi protegge chi",
        "pt": "Quem protege quem"
    },
    {
        "en": "Four pieces, then moves you follow in your head: which pieces guard which?",
        "es": "Cuatro piezas, luego jugadas que sigues mentalmente: ¿qué piezas protegen a cuáles?",
        "fr": "Quatre pièces, puis des coups à suivre de tête : quelles pièces protègent lesquelles ?",
        "de": "Vier Figuren, dann Züge, die du im Kopf verfolgst: Welche Figur deckt welche?",
        "it": "Quattro pezzi, poi mosse da seguire a mente: quali pezzi proteggono quali?",
        "pt": "Quatro peças, depois lances que segue de cabeça: que peças protegem quais?"
    },
    {
        "en": "Last time",
        "es": "La última vez",
        "fr": "La dernière fois",
        "de": "Letztes Mal",
        "it": "L'ultima volta",
        "pt": "Da última vez"
    },
    {
        "en": "Positions checked",
        "es": "Posiciones comprobadas",
        "fr": "Positions vérifiées",
        "de": "Geprüfte Stellungen",
        "it": "Posizioni controllate",
        "pt": "Posições verificadas"
    },
    {
        "en": "Errors",
        "es": "Errores",
        "fr": "Erreurs",
        "de": "Fehler",
        "it": "Errori",
        "pt": "Erros"
    },
    {
        "en": "Find Initial Guardings",
        "es": "Encuentra las protecciones iniciales",
        "fr": "Trouvez les protections initiales",
        "de": "Finde die anfänglichen Deckungen",
        "it": "Trova le protezioni iniziali",
        "pt": "Encontre as proteções iniciais"
    },
    {
        "en": "Find Guardings After Move",
        "es": "Encuentra las protecciones tras la jugada",
        "fr": "Trouvez les protections après le coup",
        "de": "Finde die Deckungen nach Zug",
        "it": "Trova le protezioni dopo la mossa",
        "pt": "Encontre as proteções após o lance"
    },
    {
        "en": "Starting position",
        "es": "Posición inicial",
        "fr": "Position de départ",
        "de": "Ausgangsstellung",
        "it": "Posizione iniziale",
        "pt": "Posição inicial"
    },
    {
        "en": "Which pieces guard which?",
        "es": "¿Qué piezas protegen a cuáles?",
        "fr": "Quelles pièces protègent lesquelles ?",
        "de": "Welche Figur deckt welche?",
        "it": "Quali pezzi proteggono quali?",
        "pt": "Que peças protegem quais?"
    },
    {
        "en": "Correct!",
        "es": "¡Correcto!",
        "fr": "Correct !",
        "de": "Richtig!",
        "it": "Corretto!",
        "pt": "Correto!"
    },
    {
        "en": "Missed",
        "es": "Faltó",
        "fr": "Oublié",
        "de": "Übersehen",
        "it": "Mancato",
        "pt": "Faltou"
    },
    {
        "en": "Not a guard",
        "es": "No protege",
        "fr": "Ne protège pas",
        "de": "Deckt nicht",
        "it": "Non protegge",
        "pt": "Não protege"
    },
    {
        "en": "Say next move when ready.",
        "es": "Di siguiente jugada cuando estés listo.",
        "fr": "Dites coup suivant quand vous êtes prêt.",
        "de": "Sag nächster Zug, wenn du bereit bist.",
        "it": "Di mossa successiva quando sei pronto.",
        "pt": "Diga próximo lance quando estiver pronto."
    },
    {
        "en": "No moves yet.",
        "es": "Aún no hay jugadas.",
        "fr": "Pas encore de coups.",
        "de": "Noch keine Züge.",
        "it": "Ancora nessuna mossa.",
        "pt": "Ainda não há lances."
    },
    {
        "en": "Current position",
        "es": "Posición actual",
        "fr": "Position actuelle",
        "de": "Aktuelle Stellung",
        "it": "Posizione attuale",
        "pt": "Posição atual"
    },
    {
        "en": "New position",
        "es": "Nueva posición",
        "fr": "Nouvelle position",
        "de": "Neue Stellung",
        "it": "Nuova posizione",
        "pt": "Nova posição"
    },
    {
        "en": "Welcome to Verbal Chess",
        "es": "Bienvenido a Verbal Chess",
        "fr": "Bienvenue sur Verbal Chess",
        "de": "Willkommen bei Verbal Chess",
        "it": "Benvenuto a Verbal Chess",
        "pt": "Bem-vindo ao Verbal Chess"
    },
    {
        "en": "Say",
        "es": "Di",
        "fr": "Dis",
        "de": "Sag",
        "it": "Di'",
        "pt": "Diga"
    },
    {
        "en": "Command Explain",
        "es": "Explica Comando",
        "fr": "Explique la commande",
        "de": "Befehl erklären",
        "it": "Spiega comando",
        "pt": "Explicação do comando"
    },
    {
        "en": "for help on any screen",
        "es": "para ayuda en cualquier pantalla",
        "fr": "pour de l'aide sur n'importe quel écran",
        "de": "für Hilfe auf jedem Bildschirm",
        "it": "per aiuto su qualsiasi schermata",
        "pt": "para ajuda em qualquer tela"
    },
    {
        "en": "Engines Menu",
        "es": "Menú de Motores",
        "fr": "Menu des moteurs",
        "de": "Motoren-Menü",
        "it": "Menu motori",
        "pt": "Menu de motores"
    },
    {
        "en": "Continue Game",
        "es": "Continuar Partida",
        "fr": "Continuer la partie",
        "de": "Spiel fortsetzen",
        "it": "Continua partita",
        "pt": "Continuar partida"
    },
    {
        "en": "Play Computer",
        "es": "Jugar contra la Computadora",
        "fr": "Jouer contre l'ordinateur",
        "de": "Gegen Computer spielen",
        "it": "Gioca contro il computer",
        "pt": "Jogar contra o computador"
    },
    {
        "en": "Play Blindfold",
        "es": "Jugar a Ciegas",
        "fr": "Jouer à l'aveugle",
        "de": "Blind spielen",
        "it": "Gioca a occhi chiusi",
        "pt": "Jogar às cegas"
    },
    {
        "en": "Make Move",
        "es": "Mueve",
        "fr": "Faire un coup",
        "de": "Zug machen",
        "it": "Fai mossa",
        "pt": "Fazer jogada"
    },
    {
        "en": "No Play Keyword Required",
        "es": "No se necesita palabra clave para jugar",
        "fr": "Pas besoin de mot-clé pour jouer",
        "de": "Kein Spiel-Schlüsselwort nötig",
        "it": "Non serve parola chiave per giocare",
        "pt": "Não é preciso dizer a palavra 'play'"
    },
    {
        "en": "Just say e4 or echo 4",
        "es": "Solo di e4 o eco 4",
        "fr": "Dites juste e4 ou écho 4",
        "de": "Sag einfach e4 oder Echo 4",
        "it": "Di' solo e4 o eco 4",
        "pt": "Apenas diga e4 ou 'echo 4'"
    },
    {
        "en": "Say piece name even if pawn",
        "es": "Di el nombre de la pieza incluso si es peén",
        "fr": "Dites le nom de la pièce même si c'est un pion",
        "de": "Sag den Figurenname, auch wenn Bauer",
        "it": "Di' il nome del pezzo anche se è pedone",
        "pt": "Diga o nome da peça, mesmo se for um peão"
    },
    {
        "en": "Pawn e4 or Pawn echo 4",
        "es": "Peén e4 o Peén eco 4",
        "fr": "Pion e4 ou Pion écho 4",
        "de": "Bauer e4 oder Bauer Echo 4",
        "it": "Pedone e4 o Pedone eco 4",
        "pt": "Peão e4 ou Peão echo 4"
    },
    {
        "en": "Play Keyword Required",
        "es": "Se necesita palabra clave para jugar",
        "fr": "Mot-clé requis pour jouer",
        "de": "Spiel-Schlüsselwort erforderlich",
        "it": "Serve parola chiave per giocare",
        "pt": "É preciso usar a palavra 'play'"
    },
    {
        "en": "Say 'play e4' or 'play echo 4'",
        "es": "Di 'juega e4' o 'juega eco 4'",
        "fr": "Dites 'joue e4' ou 'joue écho 4'",
        "de": "Sag 'spiele e4' oder 'spiele Echo 4'",
        "it": "Di' 'gioca e4' o 'gioca eco 4'",
        "pt": "Diga 'play e4' ou 'play echo 4'"
    },
    {
        "en": "Play as White",
        "es": "Jugar como Blancas",
        "fr": "Jouer avec les Blancs",
        "de": "Als Weiß spielen",
        "it": "Gioca con i Bianchi",
        "pt": "Jogar de branco"
    },
    {
        "en": "Play as Black",
        "es": "Jugar como Negras",
        "fr": "Jouer avec les Noirs",
        "de": "Als Schwarz spielen",
        "it": "Gioca con i Neri",
        "pt": "Jogar de preto"
    },
    {
        "en": "Komodo (Best To Start) Engine",
        "es": "Motor Komodo (Mejor para empezar)",
        "fr": "Moteur Komodo (meilleur pour commencer)",
        "de": "Komodo-Motor (Am besten zum Starten)",
        "it": "Motore Komodo (Migliore per iniziare)",
        "pt": "Motor Komodo (melhor para começar)"
    },
    {
        "en": "Stockfish Engine",
        "es": "Motor Stockfish",
        "fr": "Moteur Stockfish",
        "de": "Stockfish-Motor",
        "it": "Motore Stockfish",
        "pt": "Motor Stockfish"
    },
    {
        "en": "Using",
        "es": "Usando",
        "fr": "Utilisation de",
        "de": "Verwendet",
        "it": "Usando",
        "pt": "Usando"
    },
    {
        "en": "Skill",
        "es": "Habilidad",
        "fr": "Compétence",
        "de": "Fähigkeit",
        "it": "Abilità",
        "pt": "Nível"
    },
    {
        "en": "Maximum",
        "es": "Máximo",
        "fr": "Maximum",
        "de": "Maximum",
        "it": "Massimo",
        "pt": "Máximo"
    },
    {
        "en": "Rating Equivalent",
        "es": "Equivalente de ELO",
        "fr": "équivalent de classement",
        "de": "Bewertungsäquivalent",
        "it": "Equivalente di ELO",
        "pt": "Equivalente de rating"
    },
    {
        "en": "Loading Tour Explanation Pages",
        "es": "Cargando páginas de explicación del tour",
        "fr": "Chargement des pages d'explication du tutoriel",
        "de": "Lade Tour-Erklärungsseiten",
        "it": "Caricamento pagine spiegazione tour",
        "pt": "Carregando páginas de explicação do tour"
    },
    {
        "en": "Game Review",
        "es": "Revisión de Partida",
        "fr": "Revue de la partie",
        "de": "Partie-überprüfung",
        "it": "Revisione partita",
        "pt": "Revisão da partida"
    },
    {
        "en": "Regular Pieces",
        "es": "Piezas normales",
        "fr": "Pièces normales",
        "de": "Normale Figuren",
        "it": "Pezzi normali",
        "pt": "Peças normais"
    },
    {
        "en": "One Color Pieces",
        "es": "Piezas de un solo color",
        "fr": "Pièces d'une seule couleur",
        "de": "Einfarbige Figuren",
        "it": "Pezzi di un solo colore",
        "pt": "Peças de uma cor"
    },
    {
        "en": "Two Color Discs",
        "es": "Fichas de dos colores",
        "fr": "Pions de deux couleurs",
        "de": "Zweifarbige Steine",
        "it": "Pedine di due colori",
        "pt": "Discos de duas cores"
    },
    {
        "en": "One Color Disc",
        "es": "Ficha de un solo color",
        "fr": "Pion d'une seule couleur",
        "de": "Einfarbiger Stein",
        "it": "Pedina di un solo colore",
        "pt": "Disco de uma cor"
    },
    {
        "en": "Empty Board",
        "es": "Tablero vacío",
        "fr": "Plateau vide",
        "de": "Leeres Brett",
        "it": "Scacchiera vuota",
        "pt": "Tabuleiro vazio"
    },
    {
        "en": "1 : Komodo - Best To Start",
        "es": "1 : Komodo - Mejor para empezar",
        "fr": "1 : Komodo - Meilleur pour commencer",
        "de": "1 : Komodo - Am besten zum Starten",
        "it": "1 : Komodo - Migliore per iniziare",
        "pt": "1 : Komodo - Melhor para começar"
    },
    {
        "en": "2 : Stockfish",
        "es": "2 : Stockfish",
        "fr": "2 : Stockfish",
        "de": "2 : Stockfish",
        "it": "2 : Stockfish",
        "pt": "2 : Stockfish"
    },
    {
        "en": "Not Blind",
        "es": "No es a ciegas",
        "fr": "Pas à l'aveugle",
        "de": "Nicht blind",
        "it": "Non a occhi chiusi",
        "pt": "Não às cegas"
    },
    {
        "en": "Shared Piece",
        "es": "Pieza compartida",
        "fr": "Pièce partagée",
        "de": "Geteilte Figur",
        "it": "Pezzo condiviso",
        "pt": "Peça compartilhada"
    },
    {
        "en": "Two Discs",
        "es": "Dos fichas",
        "fr": "Deux pions",
        "de": "Zwei Steine",
        "it": "Due pedine",
        "pt": "Dois discos"
    },
    {
        "en": "Shared Disc",
        "es": "Ficha compartida",
        "fr": "Pion partagé",
        "de": "Geteilter Stein",
        "it": "Pedina condivisa",
        "pt": "Disco compartilhado"
    },
    {
        "en": "Shall we play a game?",
        "es": "¿Jugamos una partida?",
        "fr": "On joue une partie ?",
        "de": "Wollen wir eine Partie spielen?",
        "it": "Giochiamo una partita?",
        "pt": "Vamos jogar uma partida?"
    },
    {
        "en": "Black's Move",
        "es": "Turno de las negras",
        "fr": "Coup des Noirs",
        "de": "Zug der Schwarzen",
        "it": "Mossa dei Neri",
        "pt": "Vez das pretas"
    },
    {
        "en": "White's Move",
        "es": "Turno de las blancas",
        "fr": "Coup des Blancs",
        "de": "Zug der Weißen",
        "it": "Mossa dei Bianchi",
        "pt": "Vez das brancas"
    },
    {
        "en": "End Game?",
        "es": "¿Terminar partida?",
        "fr": "Terminer la partie ?",
        "de": "Partie beenden?",
        "it": "Terminare la partita?",
        "pt": "Encerrar partida?"
    },
    {
        "en": "locate needs color",
        "es": "buscar necesita color",
        "fr": "recherche nécessite couleur",
        "de": "Suche benötigt Farbe",
        "it": "cerca ha bisogno di colore",
        "pt": "o comando 'locate' precisa da cor"
    },
    {
        "en": "locate needs piece name",
        "es": "buscar necesita nombre de pieza",
        "fr": "recherche nécessite nom de pièce",
        "de": "Suche benötigt Figurenname",
        "it": "cerca ha bisogno del nome del pezzo",
        "pt": "o comando 'locate' precisa do nome da peça"
    },
    {
        "en": "rank not understood",
        "es": "rango no entendido",
        "fr": "rang non compris",
        "de": "Reihe nicht verstanden",
        "it": "rango non capito",
        "pt": "rank não entendido"
    },
    {
        "en": "file not understood",
        "es": "columna no entendida",
        "fr": "colonne non comprise",
        "de": "Spalte nicht verstanden",
        "it": "colonna non capita",
        "pt": "coluna (file) não entendida"
    },
    {
        "en": "is empty",
        "es": "está vacío",
        "fr": "est vide",
        "de": "ist leer",
        "it": "è vuoto",
        "pt": "está vazia"
    },
    {
        "en": "not on board",
        "es": "no está en el tablero",
        "fr": "pas sur le plateau",
        "de": "nicht auf dem Brett",
        "it": "non sulla scacchiera",
        "pt": "não está no tabuleiro"
    },
    {
        "en": "Loading Game History",
        "es": "Cargando historial de partidas",
        "fr": "Chargement de l'historique des parties",
        "de": "Lade Partieverlauf",
        "it": "Caricamento cronologia partite",
        "pt": "Carregando histórico de partidas"
    },
    {
        "en": "Initializing Speech Recognizer",
        "es": "Inicializando reconocimiento de voz",
        "fr": "Initialisation de la reconnaissance vocale",
        "de": "Spracherkennung initialisieren",
        "it": "Inizializzazione riconoscimento vocale",
        "pt": "Inicializando reconhecedor de voz"
    },
    {
        "en": "Downloading Language Model",
        "es": "Descargando modelo de lenguaje",
        "fr": "Téléchargement du modèle de langue",
        "de": "Sprachmodell herunterladen",
        "it": "Download modello linguistico",
        "pt": "Baixando modelo de linguagem"
    },
    {
        "en": "Waiting on Microphone Access",
        "es": "Esperando acceso al micrófono",
        "fr": "En attente d'accès au micro",
        "de": "Warte auf Mikrofonzugriff",
        "it": "In attesa accesso microfono",
        "pt": "Aguardando acesso ao microfone"
    },
    {
        "en": "Got Microphone Access",
        "es": "Acceso al micréfono concedido",
        "fr": "Accès au micro obtenu",
        "de": "Mikrofonzugriff erhalten",
        "it": "Accesso microfono ottenuto",
        "pt": "Acesso ao microfone concedido"
    },
    {
        "en": "No Microphone Access. Click & Tap still works.",
        "es": "Sin acceso al micréfono. Hacer clic o tocar todavía funciona.",
        "fr": "Pas d'accès au micro. Cliquer ou toucher fonctionne toujours.",
        "de": "Kein Mikrofonzugriff. Klick & Tippen funktioniert weiterhin.",
        "it": "Nessun accesso al microfono. Clic e tocco funzionano comunque.",
        "pt": "Sem acesso ao microfone. Clique e toque ainda funcionam."
    },
    {
        "en": "For IOS & Android, Click Button to Initialize the Audio System",
        "es": "Para iOS y Android, pulsa el botén para iniciar el sistema de audio",
        "fr": "Pour iOS et Android, cliquez sur le bouton pour lancer le système audio",
        "de": "Für iOS & Android, klicke auf den Button, um das Audiosystem zu starten",
        "it": "Per iOS e Android, clicca il pulsante per inizializzare l'audio",
        "pt": "Para iOS e Android, clique no botão para inicializar o sistema de áudio"
    },
    {
        "en": "For this browser, you must click this button to allow program to speak",
        "es": "Para este navegador, debes hacer clic en este botón para permitir que el programa hable",
        "fr": "Pour ce navigateur, vous devez cliquer sur ce bouton pour permettre au programme de parler",
        "de": "Für diesen Browser musst du auf diese Schaltfläche klicken, damit das Programm sprechen darf",
        "it": "Per questo browser devi fare clic su questo pulsante per consentire al programma di parlare",
        "pt": "Para este navegador, você deve clicar neste botão para permitir que o programa fale"
    },
    {
        "en": "Note: speech recognition needs access to the microphone. Nothing is recorded or saved.",
        "es": "Nota: el reconocimiento de voz necesita acceso al micréfono. Nada se graba ni se guarda.",
        "fr": "Remarque : la reconnaissance vocale a besoin du micro. Rien n'est enregistré ou sauvegardé.",
        "de": "Hinweis: Spracherkennung benötigt Mikrofonzugriff. Nichts wird aufgezeichnet oder gespeichert.",
        "it": "Nota: il riconoscimento vocale ha bisogno del microfono. Nulla viene registrato o salvato.",
        "pt": "Obs.: o reconhecimento de voz precisa de acesso ao microfone. Nada é gravado ou salvo."
    },
    {
        "en": "Note: the speech recognition language model is 41 megabytes.",
        "es": "Nota: el modelo de lenguaje del reconocimiento de voz ocupa 41 megabytes.",
        "fr": "Remarque : le modèle de langage fait 41 mégaoctets.",
        "de": "Hinweis: Das Sprachmodell ist 41 Megabyte groß.",
        "it": "Nota: il modello linguistico è di 41 megabyte.",
        "pt": "Obs.: o modelo de linguagem do reconhecimento de voz tem 41 megabytes."
    },
    {
        "en": "Downloading could take a few seconds, possibly up to 30 seconds. Once downloaded, it will be available instantly in the future.",
        "es": "La descarga puede tardar unos segundos, hasta 30 segundos. Una vez descargado, estará disponible al instante en el futuro.",
        "fr": "Le téléchargement peut prendre quelques secondes, jusqu'à 30 s. Une fois téléchargé, il sera disponible instantanément à l'avenir.",
        "de": "Der Download kann ein paar Sekunden dauern, eventuell bis zu 30 Sekunden. Nach dem Herunterladen ist es zukünftig sofort verfügbar.",
        "it": "Il download potrebbe richiedere pochi secondi, fino a 30. Una volta scaricato, sarà disponibile subito in futuro.",
        "pt": "O download pode levar alguns segundos, possivelmente até 30 segundos. Depois de baixado, ficará disponível instantaneamente no futuro."
    },
    {
        "en": "Time downloading",
        "es": "Tiempo de descarga",
        "fr": "Temps de téléchargement",
        "de": "Download-Zeit",
        "it": "Tempo di download",
        "pt": "Tempo de download"
    },
    {
        "en": "To Lichess - (Access expired)",
        "es": "A Lichess - (Acceso expirado)",
        "fr": "Vers Lichess - (Accès expiré)",
        "de": "Zu Lichess - (Zugriff abgelaufen)",
        "it": "Verso Lichess - (Accesso scaduto)",
        "pt": "Para Lichess - (Acesso expirado)"
    },
    {
        "en": "Loading Lichess Friends List",
        "es": "Cargando lista de amigos de Lichess",
        "fr": "Chargement de la liste d'amis Lichess",
        "de": "Lade Lichess-Freundesliste",
        "it": "Caricamento lista amici Lichess",
        "pt": "Carregando lista de amigos do Lichess"
    },
    {
        "en": "Loading Lichess Arena Tournaments",
        "es": "Cargando torneos Arena de Lichess",
        "fr": "Chargement des tournois Arena Lichess",
        "de": "Lade Lichess Arena-Turniere",
        "it": "Caricamento tornei Arena Lichess",
        "pt": "Carregando Torneios Arena do Lichess"
    },
    {
        "en": "Tournaments Starting Soon",
        "es": "Torneos empezando pronto",
        "fr": "Tournois bientôt disponibles",
        "de": "Turniere starten bald",
        "it": "Tornei in partenza presto",
        "pt": "Torneios começando em breve"
    },
    {
        "en": "Tournaments On Right Now",
        "es": "Torneos en curso ahora",
        "fr": "Tournois en cours",
        "de": "Turniere die gerade laufen",
        "it": "Tornei in corso ora",
        "pt": "Torneios acontecendo agora"
    },
    {
        "en": "Piece Name Required - Including Pawn",
        "es": "Se necesita nombre de pieza - incluye peén",
        "fr": "Nom de la pièce requis - y compris le pion",
        "de": "Figurenname erforderlich - inklusive Bauer",
        "it": "Nome pezzo richiesto - include pedone",
        "pt": "Nome da peça obrigatório — inclusive peão"
    },
    {
        "en": "When Challenge Accepted, it will be in your 'Open Games' list",
        "es": "Cuando se acepte el reto, aparecerá en tu lista de 'Partidas abiertas'",
        "fr": "Quand le défi est accepté, il apparaîtra dans votre liste 'Parties ouvertes'",
        "de": "Wenn die Herausforderung angenommen wird, erscheint sie in deiner 'Offene Partien'-Liste",
        "it": "Quando la sfida è accettata, apparirà nella tua lista 'Partite aperte'",
        "pt": "Quando o desafio for aceito, ele ficará na sua lista 'Jogos Abertos'"
    },
    {
        "en": "File Words - instead of letters",
        "es": "Palabras de columna - en lugar de letras",
        "fr": "Mots de colonne - au lieu des lettres",
        "de": "Spalten-Wörter - statt Buchstaben",
        "it": "Parole di colonna - invece delle lettere",
        "pt": "Palavras para colunas — em vez de letras"
    },
    {
        "en": "Terms of Service",
        "es": "Términos de servicio",
        "fr": "Conditions d'utilisation",
        "de": "Nutzungsbedingungen",
        "it": "Termini di servizio",
        "pt": "Termos de Serviço"
    },
    {
        "en": "When you ' Update ' the language, the program will restart!",
        "es": "Cuando 'actualices' el idioma, el programa se reiniciará!",
        "fr": "Quand vous 'mettez à jour' la langue, le programme redémarrera !",
        "de": "Wenn du die Sprache 'aktualisierst', wird das Programm neu gestartet!",
        "it": "Quando 'aggiorni' la lingua, il programma si riavvierà!",
        "pt": "Quando você 'Atualizar' o idioma, o programa será reiniciado!"
    },
    {
        "en": "Verbal Chess is available in your language.",
        "es": "Verbal Chess está disponible en español.",
        "fr": "Verbal Chess est disponible en français.",
        "de": "Verbal Chess gibt es auch auf Deutsch.",
        "it": "Verbal Chess è disponibile in italiano.",
        "pt": "O Verbal Chess está disponível em português."
    },
    {
        "en": "Download your language",
        "es": "Descargar español",
        "fr": "Télécharger le français",
        "de": "Deutsch herunterladen",
        "it": "Scarica l’italiano",
        "pt": "Baixar português"
    },
    {
        "en": "Continue in English",
        "es": "Continuar en inglés",
        "fr": "Continuer en anglais",
        "de": "Auf Englisch fortfahren",
        "it": "Continua in inglese",
        "pt": "Continuar em inglês"
    },
    {
        "en": "You are using mobile data.",
        "es": "Estás usando datos móviles.",
        "fr": "Vous utilisez les données mobiles.",
        "de": "Du verwendest mobile Daten.",
        "it": "Stai usando i dati mobili.",
        "pt": "Você está usando dados móveis."
    },
    {
        "en": "Download",
        "es": "Descargar",
        "fr": "Télécharger",
        "de": "Herunterladen",
        "it": "Scarica",
        "pt": "Baixar"
    },
    {
        "en": "Downloading the language",
        "es": "Descargando el idioma",
        "fr": "Téléchargement de la langue",
        "de": "Die Sprache wird heruntergeladen",
        "it": "Download della lingua in corso",
        "pt": "Baixando o idioma"
    },
    {
        "en": "The download did not finish. Check your internet connection and try again.",
        "es": "La descarga no terminó. Comprueba tu conexión a internet e inténtalo de nuevo.",
        "fr": "Le téléchargement n’a pas abouti. Vérifiez votre connexion internet et réessayez.",
        "de": "Der Download wurde nicht abgeschlossen. Prüfe deine Internetverbindung und versuche es noch einmal.",
        "it": "Il download non è stato completato. Controlla la connessione a internet e riprova.",
        "pt": "O download não foi concluído. Verifique sua conexão com a internet e tente de novo."
    },
    {
        "en": "There is not enough free space on this phone for the language.",
        "es": "No hay suficiente espacio libre en este teléfono para el idioma.",
        "fr": "Il n’y a pas assez d’espace libre sur ce téléphone pour la langue.",
        "de": "Auf diesem Handy ist nicht genug Speicherplatz für die Sprache frei.",
        "it": "Non c’è abbastanza spazio libero su questo telefono per la lingua.",
        "pt": "Não há espaço livre suficiente neste telefone para o idioma."
    },
    {
        "en": "The language could not be loaded. Please try again.",
        "es": "No se pudo cargar el idioma. Inténtalo de nuevo.",
        "fr": "La langue n’a pas pu être chargée. Veuillez réessayer.",
        "de": "Die Sprache konnte nicht geladen werden. Bitte versuche es noch einmal.",
        "it": "Non è stato possibile caricare la lingua. Riprova.",
        "pt": "Não foi possível carregar o idioma. Tente de novo."
    },
    {
        "en": "Please Sign In -- (Note: Email\/Password same as Chessvis)",
        "es": "Por favor inicia sesión -- (Nota: Email\/contraseña igual que Chessvis)",
        "fr": "Veuillez vous connecter -- (Remarque : email\/mot de passe identiques à Chessvis)",
        "de": "Bitte anmelden -- (Hinweis: E-Mail\/Passwort wie bei Chessvis)",
        "it": "Accedi per favore -- (Nota: Email\/password uguali a Chessvis)",
        "pt": "Por favor, faça login — (Obs.: Email\/Senha igual ao Chessvis)"
    },
    {
        "en": "Password Reset Email Sent",
        "es": "Correo de restablecimiento de contraseña enviado",
        "fr": "Email de réinitialisation du mot de passe envoyé",
        "de": "Passwort-Zurücksetzungs-Mail gesendet",
        "it": "Email per reset password inviata",
        "pt": "Email de redefinição de senha enviado"
    },
    {
        "en": "Please enter your password",
        "es": "Por favor ingresa tu contraseña",
        "fr": "Veuillez entrer votre mot de passe",
        "de": "Bitte Passwort eingeben",
        "it": "Inserisci la tua password",
        "pt": "Por favor, insira sua senha"
    },
    {
        "en": "Passwords don't match",
        "es": "Las contraseñas no coinciden",
        "fr": "Les mots de passe ne correspondent pas",
        "de": "Passwörter stimmen nicht überein",
        "it": "Le password non coincidono",
        "pt": "As senhas não coincidem"
    },
    {
        "en": "Sending Verification Email",
        "es": "Enviando correo de verificación",
        "fr": "Envoi de l'email de vérification",
        "de": "Verifizierungsmail wird gesendet",
        "it": "Invio email di verifica",
        "pt": "Enviando email de verificação"
    },
    {
        "en": "When you're done with that page, you should automatically be back in Verbal Chess.",
        "es": "Cuando termines con esa página, deberías volver automáticamente a Verbal Chess.",
        "fr": "Quand vous aurez fini cette page, vous reviendrez automatiquement sur Verbal Chess.",
        "de": "Wenn du mit dieser Seite fertig bist, solltest du automatisch wieder in Verbal Chess sein.",
        "it": "Quando finisci quella pagina, tornerai automaticamente su Verbal Chess.",
        "pt": "Quando terminar nessa página, você voltará automaticamente para o Verbal Chess."
    },
    {
        "en": "After clicking one of the following buttons, or saying",
        "es": "Después de hacer clic en uno de los siguientes botones, o decir",
        "fr": "Après avoir cliqué sur l'un des boutons suivants ou dit",
        "de": "Nachdem du auf einen der folgenden Buttons geklickt hast oder gesagt hast",
        "it": "Dopo aver cliccato uno dei seguenti pulsanti o detto",
        "pt": "Depois de clicar em um dos botões abaixo, ou dizer"
    },
    {
        "en": "Cancel any open sessions on other devices. (Not needed if you only forgot your password)",
        "es": "Cancelar cualquier sesión abierta en otros dispositivos. (No es necesario si solo olvidaste tu contraseña)",
        "fr": "Annuler toutes les sessions ouvertes sur d'autres appareils. (Non nécessaire si vous avez seulement oublié votre mot de passe)",
        "de": "Alle offenen Sitzungen auf anderen Geräten abbrechen. (Nicht erforderlich, wenn Sie nur Ihr Passwort vergessen haben)",
        "it": "Annulla eventuali sessioni aperte su altri dispositivi. (Non necessario se hai solo dimenticato la password)",
        "pt": "Cancele quaisquer sessões abertas em outros dispositivos. (Não é necessário se você apenas esqueceu a senha)"
    },
    {
        "en": "resetting password",
        "es": "restableciendo contraseña",
        "fr": "réinitialisation du mot de passe",
        "de": "Passwort wird zurückgesetzt",
        "it": "reimpostazione della password",
        "pt": "redefinindo senha"
    },
    {
        "en": "Password Reset. Please use the 'Login' screen with the new password.",
        "es": "Contraseña restablecida. Por favor, usa la pantalla de 'Iniciar sesión' con la nueva contraseña.",
        "fr": "Mot de passe réinitialisé. Veuillez utiliser l'écran de 'Connexion' avec le nouveau mot de passe.",
        "de": "Passwort zurückgesetzt. Bitte verwenden Sie den 'Login'-Bildschirm mit dem neuen Passwort.",
        "it": "Password reimpostata. Per favore usa la schermata di 'Login' con la nuova password.",
        "pt": "Senha redefinida. Por favor, use a tela 'Login' com a nova senha."
    },
    {
        "en": "To verify your email address with the Verbal Chess website, either click on the link below or copy it into your browser. It will bring up a webpage that will register your verification.",
        "es": "Para verificar tu correo electrónico en el sitio Verbal Chess, haz clic en el enlace de abajo o cópialo en tu navegador. Se abrirá una página web que registrará tu verificación.",
        "fr": "Pour vérifier votre adresse e-mail sur le site Verbal Chess, cliquez sur le lien ci-dessous ou copiez-le dans votre navigateur. Une page web s'ouvrira pour enregistrer votre vérification.",
        "de": "Um Ihre E-Mail-Adresse auf der Verbal Chess-Website zu verifizieren, klicken Sie auf den untenstehenden Link oder kopieren Sie ihn in Ihren Browser. Eine Webseite wird geöffnet, um Ihre Verifizierung zu registrieren.",
        "it": "Per verificare il tuo indirizzo email sul sito Verbal Chess, clicca sul link qui sotto o copialo nel browser. Si aprirà una pagina web che registrerà la tua verifica.",
        "pt": "Para verificar seu email no site Verbal Chess, clique no link abaixo ou copie-o no navegador. Isso abrirá uma página que registrará sua verificação."
    },
    {
        "en": "no email associated with account",
        "es": "ningún correo asociado con la cuenta",
        "fr": "aucun e-mail associé au compte",
        "de": "kein E-Mail-Konto verbunden",
        "it": "nessuna email associata all'account",
        "pt": "nenhum email associado à conta"
    },
    {
        "en": "verification email sent",
        "es": "correo de verificación enviado",
        "fr": "e-mail de vérification envoyé",
        "de": "Verifizierungs-E-Mail gesendet",
        "it": "email di verifica inviata",
        "pt": "email de verificação enviado"
    },
    {
        "en": "Email Verification Request",
        "es": "Solicitud de verificación de correo",
        "fr": "Demande de vérification de l'e-mail",
        "de": "Anfrage zur E-Mail-Verifizierung",
        "it": "Richiesta di verifica dell'email",
        "pt": "Solicitação de verificação de email"
    },
    {
        "en": "processing email verification",
        "es": "procesando verificación de correo",
        "fr": "traitement de la vérification de l'e-mail",
        "de": "E-Mail-Verifizierung wird bearbeitet",
        "it": "elaborazione della verifica email",
        "pt": "processando verificação de email"
    },
    {
        "en": "Email Verified",
        "es": "Correo verificado",
        "fr": "E-mail vérifié",
        "de": "E-Mail verifiziert",
        "it": "Email verificata",
        "pt": "Email verificado"
    },
    {
        "en": "Email Verification Check",
        "es": "Comprobación de verificación de correo",
        "fr": "Vérification de l'e-mail",
        "de": "Überprüfung der E-Mail-Verifizierung",
        "it": "Controllo verifica email",
        "pt": "Verificação de email"
    },
    {
        "en": "Email Verification",
        "es": "Verificación de correo",
        "fr": "Vérification de l'e-mail",
        "de": "E-Mail-Verifizierung",
        "it": "Verifica dell'email",
        "pt": "Verificação de email"
    },
    {
        "en": "You are back in Verbal Chess",
        "es": "Has vuelto a Verbal Chess",
        "fr": "Vous êtes de retour dans Verbal Chess",
        "de": "Du bist zurück in Verbal Chess",
        "it": "Sei tornato in Verbal Chess",
        "pt": "Você voltou para o Verbal Chess"
    },
    {
        "en": "This should be reflected on the main menu",
        "es": "Esto debería reflejarse en el menú principal",
        "fr": "Cela devrait se refléter dans le menu principal",
        "de": "Dies sollte im Hauptmenü angezeigt werden",
        "it": "Questo dovrebbe essere visibile nel menu principale",
        "pt": "Isso deve aparecer no menu principal"
    },
    {
        "en": "no engine move to repeat",
        "es": "ningún movimiento del motor para repetir",
        "fr": "aucun coup du moteur à répéter",
        "de": "kein Engine-Zug zum Wiederholen",
        "it": "nessuna mossa del motore da ripetere",
        "pt": "nenhuma jogada do motor para repetir"
    },
    {
        "en": "Loading Open Game List",
        "es": "Cargando la lista de partidas abiertas",
        "fr": "Chargement de la liste des parties ouvertes",
        "de": "Offene Spiel-Liste wird geladen",
        "it": "Caricamento della lista delle partite aperte",
        "pt": "Carregando lista de jogos abertos"
    },
    {
        "en": "No Open Games",
        "es": "No hay partidas abiertas",
        "fr": "Aucune partie ouverte",
        "de": "Keine offenen Spiele",
        "it": "Nessuna partita aperta",
        "pt": "Nenhum jogo aberto"
    },
    {
        "en": "Waiting for Lichess Stream to Finish",
        "es": "Esperando a que termine la transmisión de Lichess",
        "fr": "En attente de la fin du flux Lichess",
        "de": "Warten, bis der Lichess-Stream beendet ist",
        "it": "In attesa che lo streaming di Lichess finisca",
        "pt": "Aguardando o fim da transmissão do Lichess"
    },
    {
        "en": "Can Take Up to Six Seconds",
        "es": "Puede tardar hasta seis segundos",
        "fr": "Cela peut prendre jusqu'à six secondes",
        "de": "Kann bis zu sechs Sekunden dauern",
        "it": "Può richiedere fino a sei secondi",
        "pt": "Pode levar até seis segundos"
    },
    {
        "en": "no opponent move to repeat",
        "es": "ningún movimiento del oponente para repetir",
        "fr": "aucun coup de l'adversaire à répéter",
        "de": "kein Zug des Gegners zum Wiederholen",
        "it": "nessuna mossa dell'avversario da ripetere",
        "pt": "nenhuma jogada do oponente para repetir"
    },
    {
        "en": "Loading Lichess Challenge Options",
        "es": "Cargando opciones de desafío de Lichess",
        "fr": "Chargement des options de défi Lichess",
        "de": "Lichess-Herausforderungsoptionen werden geladen",
        "it": "Caricamento delle opzioni di sfida Lichess",
        "pt": "Carregando opções de desafio do Lichess"
    },
    {
        "en": "Learn what the speech recognizer hears",
        "es": "Aprende lo que escucha el reconocedor de voz",
        "fr": "Découvrez ce que reconnaît le reconnaisseur vocal",
        "de": "Erfahre, was der Spracherkenner hört",
        "it": "Scopri cosa sente il riconoscitore vocale",
        "pt": "Saiba o que o reconhecedor de voz ouve"
    },
    {
        "en": "Say the words from ' play the computer '",
        "es": "Di las palabras de 'jugar contra la computadora'",
        "fr": "Prononce les mots de 'jouer contre l'ordinateur'",
        "de": "Sprich die Worte 'gegen den Computer spielen'",
        "it": "Pronuncia le parole di 'giocare contro il computer'",
        "pt": "Diga as palavras de 'play the computer'"
    },
    {
        "en": "on file",
        "es": "en la columna",
        "fr": "sur la colonne",
        "de": "auf der Linie",
        "it": "sulla colonna",
        "pt": "na coluna"
    },
    {
        "en": "on rank",
        "es": "en la fila",
        "fr": "sur la rangée",
        "de": "auf der Reihe",
        "it": "sulla traversa",
        "pt": "na fileira"
    },
    {
        "en": "and on rank",
        "es": "y en la fila",
        "fr": "et sur la rangée",
        "de": "und auf der Reihe",
        "it": "e sulla traversa",
        "pt": "e na fileira"
    },
    {
        "en": "Your browser has blocked Verbal Chess from using the microphone",
        "es": "Tu navegador ha bloqueado a Verbal Chess para que no use el micrófono",
        "fr": "Votre navigateur a bloqué Verbal Chess pour l'utilisation du microphone",
        "de": "Dein Browser hat Verbal Chess daran gehindert, das Mikrofon zu benutzen",
        "it": "Il tuo browser ha bloccato Verbal Chess dall'uso del microfono",
        "pt": "Seu navegador bloqueou o Verbal Chess de usar o microfone"
    },
    {
        "en": "Your browser does not support getUserMedia API",
        "es": "Tu navegador no admite la API getUserMedia",
        "fr": "Votre navigateur ne prend pas en charge l'API getUserMedia",
        "de": "Dein Browser unterstützt die getUserMedia-API nicht",
        "it": "Il tuo browser non supporta l'API getUserMedia",
        "pt": "Seu navegador não suporta a API getUserMedia"
    },
  {
    "en": "Home",
    "es": "Inicio",
    "fr": "Accueil",
    "de": "Startseite",
    "it": "Home",
    "pt": "Início"
  },
  {
    "en": "Features",
    "es": "Funciones",
    "fr": "Fonctionnalités",
    "de": "Funktionen",
    "it": "Funzioni",
    "pt": "Recursos"
  },
  {
    "en": "Videos",
    "es": "Videos",
    "fr": "Vidéos",
    "de": "Videos",
    "it": "Video",
    "pt": "Vídeos"
  },
  {
    "en": "The World's Only Fully Voice-Controlled Chess App",
    "es": "La única aplicación de ajedrez totalmente controlada por voz del mundo",
    "fr": "La seule application d’échecs entièrement contrôlée par la voix au monde",
    "de": "Die einzige komplett sprachgesteuerte Schach-App der Welt",
    "it": "L’unica app di scacchi al mondo completamente controllata con la voce",
    "pt": "O único aplicativo de xadrez totalmente controlado por voz do mundo"
  },
  {
    "en": "Experience chess like never before - with your voice!",
    "es": "Vive el ajedrez como nunca antes, ¡con tu voz!",
    "fr": "Découvrez les échecs comme jamais auparavant — avec votre voix !",
    "de": "Erlebe Schach wie nie zuvor – mit deiner Stimme!",
    "it": "Vivi gli scacchi come mai prima d’ora, con la tua voce!",
    "pt": "Experimente o xadrez como nunca antes — com a sua voz!"
  },
  {
    "en": "Download For Android",
    "es": "Descargar para Android",
    "fr": "Télécharger pour Android",
    "de": "Für Android herunterladen",
    "it": "Scarica per Android",
    "pt": "Baixar para Android"
  },
  {
    "en": "Download For IOS",
    "es": "Descargar para iOS",
    "fr": "Télécharger pour iOS",
    "de": "Für iOS herunterladen",
    "it": "Scarica per iOS",
    "pt": "Baixar para iOS"
  },
  {
    "en": "Play on the Web - Now",
    "es": "Juega en la web - ahora",
    "fr": "Jouez sur le web - dès maintenant",
    "de": "Spiele im Web – jetzt",
    "it": "Gioca sul web - ora",
    "pt": "Jogue na web - agora"
  },
  {
    "en": "Start Playing Now",
    "es": "Empieza a jugar ya",
    "fr": "Commencez à jouer dès maintenant",
    "de": "Starte jetzt dein Spiel",
    "it": "Inizia subito a giocare",
    "pt": "Comece a jogar agora mesmo"
  },
  {
    "en": "Play While You Do Other Things!",
    "es": "¡Juega mientras haces lo que te gusta!",
    "fr": "Jouez tout en faisant ce que vous aimez !",
    "de": "Spiel, während du dein Ding machst!",
    "it": "Gioca mentre fai altro!",
    "pt": "Jogue enquanto faz o que quiser!"
  },
  {
    "en": "Why stop life to play chess? With Verbal Chess, your moves flow naturally through voice commands. Cook dinner, go for a walk, or relax on the beach -- all while staying fully engaged in your match. Chess becomes part of your lifestyle, not a disruption.",
    "es": "¿Por qué detener tu vida para jugar ajedrez? Con Verbal Chess, tus movimientos fluyen naturalmente con la voz. Cocina, sal a caminar o relájate en la playa, todo mientras sigues en la partida. El ajedrez se integra a tu vida, no la interrumpe.",
    "fr": "Pourquoi mettre votre vie en pause pour jouer aux échecs ? Avec Verbal Chess, vos coups s’enchaînent naturellement grâce à la voix. Cuisinez, promenez-vous ou détendez-vous sur la plage tout en restant dans la partie. Les échecs s’intègrent à votre quotidien.",
    "de": "Warum das Leben anhalten, um Schach zu spielen? Mit Verbal Chess fließen deine Züge natürlich per Sprachbefehl. Koch, geh spazieren oder entspann dich am Strand – und bleib trotzdem mitten im Spiel. Schach wird Teil deines Lebens, nicht eine Pause davon.",
    "it": "Perché fermarti per giocare a scacchi? Con Verbal Chess le mosse scorrono naturalmente con la voce. Prepara la cena, fai una passeggiata o rilassati in spiaggia, restando sempre nel gioco. Gli scacchi entrano nel tuo stile di vita.",
    "pt": "Por que parar a vida para jogar xadrez? Com o Verbal Chess, seus lances fluem naturalmente com a voz. Cozinhe, caminhe ou relaxe na praia — tudo sem sair da partida. O xadrez vira parte do seu dia a dia, não uma pausa dele."
  },
  {
    "en": "Cook dinner and call your moves hand-free",
    "es": "Prepara la cena y haz tus jugadas sin usar las manos",
    "fr": "Préparez le dîner et jouez sans les mains",
    "de": "Koche dein Abendessen und spiel freihändig",
    "it": "Prepara la cena e gioca senza usare le mani",
    "pt": "Prepare o jantar e jogue sem usar as mãos"
  },
  {
    "en": "Stay active while keeping your mind sharp",
    "es": "Mantente activo y tu mente despierta",
    "fr": "Restez actif tout en gardant l’esprit vif",
    "de": "Bleib in Bewegung und halte deinen Geist scharf",
    "it": "Resta attivo e tieni la mente allenata",
    "pt": "Mantenha-se ativo e com a mente afiada"
  },
  {
    "en": "Relax anywhere -- no screen tapping required",
    "es": "Relájate donde quieras — sin tocar la pantalla",
    "fr": "Détendez-vous où que vous soyez — sans toucher l’écran",
    "de": "Entspann dich überall – ganz ohne Bildschirmtippen",
    "it": "Rilassati ovunque — senza toccare lo schermo",
    "pt": "Relaxe em qualquer lugar — sem precisar tocar na tela"
  },
  {
    "en": "Sneak in a match during a break at work",
    "es": "Aprovecha un descanso y juega una partida rápida",
    "fr": "Glissez une petite partie pendant votre pause au travail",
    "de": "Spiel eine schnelle Partie in deiner Arbeitspause",
    "it": "Fai una partita veloce durante la pausa in ufficio",
    "pt": "Aproveite o intervalo no trabalho para jogar uma partida rápida"
  },
   {
    "en": "See Verbal Chess in Action",
    "es": "Mira Verbal Chess en acción",
    "fr": "Découvrez Verbal Chess en action",
    "de": "Erlebe Verbal Chess in Aktion",
    "it": "Guarda Verbal Chess in azione",
    "pt": "Veja o Verbal Chess em ação"
  },
  {
    "en": "Want to see how Verbal Chess works in real-time? Watch these quick 30-second demos showcasing the power of voice control in action. Experience how playing chess can be easier, more fun, and more accessible.",
    "es": "¿Quieres ver cómo funciona Verbal Chess en tiempo real? Mira estas demos rápidas de 30 segundos que muestran el poder del control por voz. Descubre cómo jugar ajedrez puede ser más fácil, divertido y accesible.",
    "fr": "Envie de voir comment Verbal Chess fonctionne en temps réel ? Regardez ces démos de 30 secondes qui montrent toute la puissance du contrôle vocal. Découvrez à quel point jouer aux échecs peut être plus simple, amusant et accessible.",
    "de": "Willst du sehen, wie Verbal Chess in Echtzeit funktioniert? Schau dir diese kurzen 30-Sekunden-Demos an und erlebe die Kraft der Sprachsteuerung. Entdecke, wie Schach einfacher, spannender und zugänglicher wird.",
    "it": "Vuoi vedere come funziona Verbal Chess in tempo reale? Guarda queste brevi demo di 30 secondi che mostrano la potenza del controllo vocale. Scopri come giocare a scacchi può essere più facile, divertente e accessibile.",
    "pt": "Quer ver como o Verbal Chess funciona em tempo real? Assista a esses vídeos curtos de 30 segundos que mostram o poder do controle por voz. Descubra como jogar xadrez pode ser mais fácil, divertido e acessível."
  },
  {
    "en": "Demonstrate how everything in the app is voice-controlled, not just the moves like navigating menus and settings",
    "es": "Muestra cómo todo en la app se controla por voz, no solo las jugadas, también los menús y ajustes",
    "fr": "Montrez que tout dans l’application est contrôlé par la voix, pas seulement les coups mais aussi la navigation dans les menus et les réglages",
    "de": "Zeige, dass in der App alles sprachgesteuert ist – nicht nur die Züge, sondern auch Menüs und Einstellungen",
    "it": "Mostra come tutto nell’app è controllato con la voce — non solo le mosse, ma anche i menu e le impostazioni",
    "pt": "Mostre como tudo no app é controlado por voz — não apenas os lances, mas também os menus e configurações"
  },
  {
    "en": "Navigate the Menus",
    "es": "Navega por los menús",
    "fr": "Naviguez dans les menus",
    "de": "Navigiere durch die Menüs",
    "it": "Naviga nei menu",
    "pt": "Navegue pelos menus"
  },
  {
    "en": "Play a Few Moves",
    "es": "Haz unas cuantas jugadas",
    "fr": "Jouez quelques coups",
    "de": "Mach ein paar Züge",
    "it": "Fai qualche mossa",
    "pt": "Faça algumas jogadas"
  },
  {
    "en": "Show how the player can issue voice commands to make moves on the chessboard.",
    "es": "Muestra cómo el jugador puede usar comandos de voz para mover las piezas en el tablero.",
    "fr": "Montrez comment le joueur peut donner des commandes vocales pour jouer ses coups sur l’échiquier.",
    "de": "Zeige, wie der Spieler per Sprachbefehl seine Züge auf dem Schachbrett ausführen kann.",
    "it": "Mostra come il giocatore può usare i comandi vocali per muovere i pezzi sulla scacchiera.",
    "pt": "Mostre como o jogador pode usar comandos de voz para mover as peças no tabuleiro."
  },
  {
    "en": "Play Around the World",
    "es": "Juega con personas de todo el mundo",
    "fr": "Jouez contre le monde entier",
    "de": "Spiel gegen Gegner auf der ganzen Welt",
    "it": "Gioca con persone da tutto il mondo",
    "pt": "Jogue com pessoas do mundo todo"
  },
  {
    "en": "In addition to playing the computer, play on Lichess.org against anyone around the world.",
    "es": "Además de jugar contra la computadora, juega en Lichess.org contra cualquier persona del mundo.",
    "fr": "En plus de jouer contre l’ordinateur, affrontez des joueurs du monde entier sur Lichess.org.",
    "de": "Neben dem Computer kannst du auf Lichess.org gegen Spieler aus aller Welt antreten.",
    "it": "Oltre a sfidare il computer, gioca su Lichess.org contro chiunque nel mondo.",
    "pt": "Além de jogar contra o computador, jogue no Lichess.org contra pessoas do mundo todo."
  },
  {
    "en": "Everyone Can Play Blindfold Chess",
    "es": "Todos pueden jugar ajedrez a ciegas",
    "fr": "Tout le monde peut jouer aux échecs à l’aveugle",
    "de": "Jeder kann Blindschach spielen",
    "it": "Tutti possono giocare a scacchi alla cieca",
    "pt": "Todos podem jogar xadrez às cegas"
  },
  {
    "en": "Showcase the Blindfold Chess feature. The player calls out the moves, while the board remains visualized mentally.",
    "es": "Muestra la función de ajedrez a ciegas. El jugador anuncia las jugadas mientras visualiza el tablero en su mente.",
    "fr": "Mettez en avant la fonction d’échecs à l’aveugle. Le joueur annonce ses coups tout en visualisant le plateau mentalement.",
    "de": "Präsentiere das Blindschach-Feature. Der Spieler sagt seine Züge an, während er das Brett im Kopf visualisiert.",
    "it": "Mostra la funzione di scacchi alla cieca. Il giocatore annuncia le mosse mentre visualizza la scacchiera mentalmente.",
    "pt": "Destaque o modo de xadrez às cegas. O jogador anuncia os lances enquanto visualiza o tabuleiro mentalmente."
  },
  {
    "en": "Chess for Everyone, Hands-Free!",
    "es": "¡Ajedrez para todos, sin usar las manos!",
    "fr": "Les échecs pour tous, sans les mains !",
    "de": "Schach für alle – ganz ohne Hände!",
    "it": "Scacchi per tutti, senza usare le mani!",
    "pt": "Xadrez para todos, sem usar as mãos!"
  },
  {
    "en": "Verbal Chess was built with inclusivity in mind. Whether you live with limited mobility, visual impairments, or simply prefer a hands-free experience, this app makes the timeless game of chess accessible to all. Every move, every option, and every feature is voice-enabled -- so no one is left behind.",
    "es": "Verbal Chess fue creado pensando en la inclusión. Ya sea que tengas movilidad reducida, dificultades visuales o simplemente prefieras una experiencia sin manos, esta app hace que el ajedrez sea accesible para todos. Cada movimiento, opción y función se controla por voz — para que nadie quede fuera.",
    "fr": "Verbal Chess a été conçu dans un esprit d’inclusion. Que vous ayez une mobilité réduite, une déficience visuelle ou que vous préfériez simplement jouer sans les mains, cette application rend les échecs accessibles à tous. Chaque coup, chaque option et chaque fonction est activé par la voix — personne n’est laissé de côté.",
    "de": "Verbal Chess wurde mit Inklusion im Sinn entwickelt. Egal ob du eingeschränkte Mobilität, Sehbeeinträchtigungen hast oder einfach freihändig spielen möchtest – diese App macht das Schachspiel für alle zugänglich. Jeder Zug, jede Option und jede Funktion ist sprachgesteuert – niemand bleibt außen vor.",
    "it": "Verbal Chess è stato creato con l’inclusività al centro. Che tu abbia mobilità ridotta, problemi di vista o semplicemente preferisca giocare senza usare le mani, questa app rende il gioco degli scacchi accessibile a tutti. Ogni mossa, ogni opzione e ogni funzione si controlla con la voce — nessuno resta indietro.",
    "pt": "O Verbal Chess foi desenvolvido com inclusão em mente. Seja você uma pessoa com mobilidade reduzida, deficiência visual ou que apenas prefira jogar sem usar as mãos, este app torna o xadrez acessível a todos. Cada lance, cada opção e cada recurso é controlado por voz — ninguém fica de fora."
  },
  {
    "en": "Designed with accessibility first",
    "es": "Diseñado con la accesibilidad como prioridad",
    "fr": "Conçu avec l’accessibilité avant tout",
    "de": "Mit Fokus auf Barrierefreiheit entwickelt",
    "it": "Progettato mettendo l’accessibilità al primo posto",
    "pt": "Projetado com foco na acessibilidade"
  },
  {
    "en": "Voice commands work across every game function",
    "es": "Los comandos de voz funcionan en todas las funciones del juego",
    "fr": "Les commandes vocales fonctionnent sur toutes les fonctions du jeu",
    "de": "Sprachbefehle funktionieren in allen Spielbereichen",
    "it": "I comandi vocali funzionano in tutte le funzioni del gioco",
    "pt": "Os comandos de voz funcionam em todas as funções do jogo"
  },
  {
    "en": "Bring chess to players who previously couldn't enjoy it",
    "es": "Lleva el ajedrez a quienes antes no podían disfrutarlo",
    "fr": "Apportez les échecs à ceux qui ne pouvaient pas en profiter auparavant",
    "de": "Bringe Schach zu Spielern, die es bisher nicht genießen konnten",
    "it": "Porta gli scacchi a chi prima non poteva goderne",
    "pt": "Leve o xadrez a quem antes não podia aproveitá-lo"
  },
  {
    "en": "Sneak in a match during a break at work",
    "es": "Aprovecha un descanso en el trabajo para una partida rápida",
    "fr": "Glissez une petite partie pendant votre pause au travail",
    "de": "Spiel eine schnelle Partie in deiner Arbeitspause",
    "it": "Fai una partita veloce durante la pausa al lavoro",
    "pt": "Aproveite o intervalo no trabalho para jogar uma partida rápida"
  },
  {
    "en": "Play Against the Computer",
    "es": "Juega contra la computadora",
    "fr": "Jouez contre l’ordinateur",
    "de": "Spiel gegen den Computer",
    "it": "Gioca contro il computer",
    "pt": "Jogue contra o computador"
  },
  {
    "en": "Play Online with the World",
    "es": "Juega en línea con el mundo",
    "fr": "Jouez en ligne avec le monde entier",
    "de": "Spiel online mit der ganzen Welt",
    "it": "Gioca online con il mondo",
    "pt": "Jogue online com o mundo inteiro"
  },
  {
    "en": "Integrated with Lichess.org for 24/7 games. Find opponents worldwide, play fast or slow games, join tournaments or challenge friends.",
    "es": "Integrado con Lichess.org para jugar las 24 horas. Encuentra oponentes de todo el mundo, juega partidas rápidas o lentas, únete a torneos o reta a tus amigos.",
    "fr": "Intégré à Lichess.org pour jouer 24h/24. Trouvez des adversaires dans le monde entier, jouez des parties rapides ou lentes, rejoignez des tournois ou défiez vos amis.",
    "de": "Integriert mit Lichess.org für Spiele rund um die Uhr. Finde Gegner weltweit, spiele schnelle oder langsame Partien, tritt Turnieren bei oder fordere Freunde heraus.",
    "it": "Integrato con Lichess.org per partite 24 ore su 24. Trova avversari in tutto il mondo, gioca partite veloci o lente, partecipa a tornei o sfida gli amici.",
    "pt": "Integrado com o Lichess.org para partidas 24 horas por dia. Encontre adversários do mundo todo, jogue partidas rápidas ou lentas, participe de torneios ou desafie amigos."
  },
  {
    "en": "Play Blindfold Chess",
    "es": "Juega ajedrez a ciegas",
    "fr": "Jouez aux échecs à l’aveugle",
    "de": "Spiel Blindschach",
    "it": "Gioca a scacchi alla cieca",
    "pt": "Jogue xadrez às cegas"
  },
  {
    "en": "Learn to Play Without Seeing the Board",
    "es": "Aprende a jugar sin ver el tablero",
    "fr": "Apprenez à jouer sans voir l'échiquier",
    "de": "Lerne zu spielen, ohne das Brett zu sehen",
    "it": "Impara a giocare senza vedere la scacchiera",
    "pt": "Aprenda a jogar sem ver o tabuleiro"
  },
  {
    "en": "Blindfold chess isn't a trick for masters. It's a skill you build a step at a time, and it helps you see further in every game you play.",
    "es": "El ajedrez a ciegas no es un truco de maestros. Es una habilidad que se construye paso a paso, y te ayuda a ver más lejos en cada partida que juegas.",
    "fr": "Les échecs à l'aveugle ne sont pas un tour de maître. C'est une compétence qui se construit pas à pas, et qui vous aide à voir plus loin dans chacune de vos parties.",
    "de": "Blindschach ist kein Kunststück für Meister. Es ist eine Fähigkeit, die du Schritt für Schritt aufbaust, und sie hilft dir, in jeder Partie weiter zu sehen.",
    "it": "Gli scacchi alla cieca non sono un trucco da maestri. Sono un'abilità che si costruisce un passo alla volta, e ti aiuta a vedere più lontano in ogni partita.",
    "pt": "O xadrez às cegas não é um truque de mestres. É uma capacidade que se constrói passo a passo, e ajuda a ver mais longe em cada partida."
  },
  {
    "en": "Five steps, at your own pace",
    "es": "Cinco pasos, a tu ritmo",
    "fr": "Cinq étapes, à votre rythme",
    "de": "Fünf Schritte, in deinem Tempo",
    "it": "Cinque passi, al tuo ritmo",
    "pt": "Cinco passos, ao seu ritmo"
  },
  {
    "en": "The board as usual.",
    "es": "El tablero de siempre.",
    "fr": "L'échiquier habituel.",
    "de": "Das Brett wie immer.",
    "it": "La scacchiera di sempre.",
    "pt": "O tabuleiro de sempre."
  },
  {
    "en": "Every piece the same color. You remember whose is whose.",
    "es": "Todas las piezas del mismo color. Tú recuerdas de quién es cada una.",
    "fr": "Toutes les pièces de la même couleur. À vous de retenir à qui elles sont.",
    "de": "Alle Figuren in derselben Farbe. Du merkst dir, wem welche gehört.",
    "it": "Tutti i pezzi dello stesso colore. Sei tu a ricordare di chi sono.",
    "pt": "Todas as peças da mesma cor. Cabe-lhe lembrar de quem é cada uma."
  },
  {
    "en": "A disc for each piece. You remember what each one is.",
    "es": "Una ficha por cada pieza. Tú recuerdas qué es cada una.",
    "fr": "Un pion pour chaque pièce. À vous de retenir ce qu'est chacune.",
    "de": "Ein Stein für jede Figur. Du merkst dir, welche es ist.",
    "it": "Una pedina per ogni pezzo. Sei tu a ricordare che cos'è.",
    "pt": "Um disco por cada peça. Cabe-lhe lembrar o que é cada uma."
  },
  {
    "en": "You see which squares are taken, and nothing more.",
    "es": "Ves qué casillas están ocupadas, y nada más.",
    "fr": "Vous voyez quelles cases sont occupées, et rien de plus.",
    "de": "Du siehst, welche Felder besetzt sind, und sonst nichts.",
    "it": "Vedi quali case sono occupate, e nient'altro.",
    "pt": "Vê quais as casas ocupadas, e nada mais."
  },
  {
    "en": "Only the squares.",
    "es": "Solo las casillas.",
    "fr": "Seulement les cases.",
    "de": "Nur die Felder.",
    "it": "Solo le case.",
    "pt": "Só as casas."
  },
  {
    "en": "Four ways to train",
    "es": "Cuatro formas de entrenar",
    "fr": "Quatre façons de s'entraîner",
    "de": "Vier Arten zu trainieren",
    "it": "Quattro modi di allenarsi",
    "pt": "Quatro formas de treinar"
  },
  {
    "en": "Puzzles, with a blindfold rating of their own",
    "es": "Problemas, con su propia puntuación a ciegas",
    "fr": "Des problèmes, avec leur propre classement à l'aveugle",
    "de": "Taktikaufgaben mit eigener Blindwertung",
    "it": "Problemi, con un punteggio alla cieca tutto loro",
    "pt": "Problemas, com a sua própria pontuação às cegas"
  },
  {
    "en": "Endgames from real games, played all the way out",
    "es": "Finales de partidas reales, jugados hasta el final",
    "fr": "Des finales de vraies parties, jouées jusqu'au bout",
    "de": "Endspiele aus echten Partien, bis zum Ende gespielt",
    "it": "Finali da partite vere, giocati fino in fondo",
    "pt": "Finais de partidas reais, jogados até ao fim"
  },
  {
    "en": "Your openings, drilled from memory",
    "es": "Tus aperturas, practicadas de memoria",
    "fr": "Vos ouvertures, répétées de mémoire",
    "de": "Deine Eröffnungen, aus dem Gedächtnis geübt",
    "it": "Le tue aperture, ripassate a memoria",
    "pt": "As suas aberturas, praticadas de memória"
  },
  {
    "en": "Whole games against Stockfish, Maia or a friend",
    "es": "Partidas enteras contra Stockfish, Maia o un amigo",
    "fr": "Des parties entières contre Stockfish, Maia ou un ami",
    "de": "Ganze Partien gegen Stockfish, Maia oder einen Freund",
    "it": "Partite intere contro Stockfish, Maia o un amico",
    "pt": "Partidas inteiras contra o Stockfish, o Maia ou um amigo"
  },
  {
    "en": "Lost the position? The pieces' squares are listed beside the board.",
    "es": "¿Has perdido la posición? Las casillas de las piezas aparecen junto al tablero.",
    "fr": "Vous avez perdu la position ? Les cases des pièces sont indiquées à côté de l'échiquier.",
    "de": "Die Stellung verloren? Die Felder der Figuren stehen neben dem Brett.",
    "it": "Hai perso la posizione? Le case dei pezzi sono elencate accanto alla scacchiera.",
    "pt": "Perdeu a posição? As casas das peças aparecem ao lado do tabuleiro."
  },
  {
    "en": "Say your moves and hear the replies. At the last step you don't need the screen at all.",
    "es": "Di tus jugadas y escucha las respuestas. En el último paso no necesitas la pantalla.",
    "fr": "Dites vos coups et écoutez les réponses. À la dernière étape, vous n'avez plus besoin de l'écran.",
    "de": "Sag deine Züge und hör die Antworten. Beim letzten Schritt brauchst du den Bildschirm gar nicht mehr.",
    "it": "Di' le tue mosse e ascolta le risposte. All'ultimo passo lo schermo non serve più.",
    "pt": "Diga as suas jogadas e ouça as respostas. No último passo já não precisa do ecrã."
  },
  {
    "en": "Blindfold training in five steps",
    "es": "Entrenamiento a ciegas en cinco pasos",
    "fr": "L'entraînement à l'aveugle en cinq étapes",
    "de": "Blindtraining in fünf Schritten",
    "it": "Allenamento alla cieca in cinque passi",
    "pt": "Treino às cegas em cinco passos"
  },
  {
    "en": "Blindfold chess is a skill you build a step at a time: every piece the same color, then plain discs, then an empty board. Use the same steps for puzzles, endgames, your openings and whole games.",
    "es": "El ajedrez a ciegas es una habilidad que se construye paso a paso: todas las piezas del mismo color, luego fichas lisas, luego un tablero vacío. Usa los mismos pasos en problemas, finales, tus aperturas y partidas enteras.",
    "fr": "Les échecs à l'aveugle sont une compétence qui se construit pas à pas : toutes les pièces de la même couleur, puis de simples pions, puis un échiquier vide. Utilisez les mêmes étapes pour les problèmes, les finales, vos ouvertures et des parties entières.",
    "de": "Blindschach ist eine Fähigkeit, die du Schritt für Schritt aufbaust: alle Figuren in derselben Farbe, dann einfache Steine, dann ein leeres Brett. Nutze dieselben Schritte für Taktikaufgaben, Endspiele, deine Eröffnungen und ganze Partien.",
    "it": "Gli scacchi alla cieca sono un'abilità che si costruisce un passo alla volta: tutti i pezzi dello stesso colore, poi semplici pedine, poi una scacchiera vuota. Usa gli stessi passi per problemi, finali, le tue aperture e partite intere.",
    "pt": "O xadrez às cegas é uma capacidade que se constrói passo a passo: todas as peças da mesma cor, depois discos simples, depois um tabuleiro vazio. Use os mesmos passos em problemas, finais, nas suas aberturas e em partidas inteiras."
  },
  {
    "en": "Train Without Seeing the Board",
    "es": "Entrena sin ver el tablero",
    "fr": "Entraînez-vous sans voir l'échiquier",
    "de": "Trainiere, ohne das Brett zu sehen",
    "it": "Allenati senza vedere la scacchiera",
    "pt": "Treine sem ver o tabuleiro"
  },
  {
    "en": "Endgames from real games can be played with the pieces hidden, a step at a time: every piece the same color, then plain discs, then an empty board.",
    "es": "Los finales de partidas reales se pueden jugar con las piezas ocultas, paso a paso: todas las piezas del mismo color, luego fichas lisas, luego un tablero vacío.",
    "fr": "Les finales de vraies parties peuvent se jouer avec les pièces cachées, pas à pas : toutes les pièces de la même couleur, puis de simples pions, puis un échiquier vide.",
    "de": "Endspiele aus echten Partien lassen sich mit verborgenen Figuren spielen, Schritt für Schritt: alle Figuren in derselben Farbe, dann einfache Steine, dann ein leeres Brett.",
    "it": "I finali da partite vere si possono giocare con i pezzi nascosti, un passo alla volta: tutti i pezzi dello stesso colore, poi semplici pedine, poi una scacchiera vuota.",
    "pt": "Os finais de partidas reais podem ser jogados com as peças escondidas, passo a passo: todas as peças da mesma cor, depois discos simples, depois um tabuleiro vazio."
  },
  {
    "en": "The original idea behind Verbal Chess. Close your eyes, say your move, and hear your opponent's response. Step-by-step training makes it achievable for everyone.",
    "es": "La idea original detrás de Verbal Chess. Cierra los ojos, di tu jugada y escucha la respuesta del rival. El entrenamiento paso a paso lo hace posible para todos.",
    "fr": "L’idée originale derrière Verbal Chess. Fermez les yeux, dites votre coup et écoutez la réponse de votre adversaire. Un entraînement progressif le rend accessible à tous.",
    "de": "Die ursprüngliche Idee hinter Verbal Chess. Schließe die Augen, sag deinen Zug und höre die Antwort deines Gegners. Schritt-für-Schritt-Training macht es für jeden machbar.",
    "it": "L’idea originale alla base di Verbal Chess. Chiudi gli occhi, annuncia la tua mossa e ascolta la risposta dell’avversario. L’allenamento graduale lo rende possibile per tutti.",
    "pt": "A ideia original por trás do Verbal Chess. Feche os olhos, diga sua jogada e ouça a resposta do oponente. O treino passo a passo torna isso acessível a todos."
  },
  {
    "en": "Why Verbal Chess is Unique",
    "es": "Por qué Verbal Chess es único",
    "fr": "Pourquoi Verbal Chess est unique",
    "de": "Warum Verbal Chess einzigartig ist",
    "it": "Perché Verbal Chess è unico",
    "pt": "Por que o Verbal Chess é único"
  },
  {
    "en": "Voice control allows you to focus on your game without being distracted by touching the screen. Perfect for multitaskers, users with disabilities, and anyone looking for a more immersive chess experience.",
    "es": "El control por voz te permite concentrarte en tu partida sin distraerte tocando la pantalla. Perfecto para multitareas, personas con discapacidades y cualquiera que busque una experiencia de ajedrez más inmersiva.",
    "fr": "Le contrôle vocal vous permet de vous concentrer sur votre partie sans être distrait par l’écran. Parfait pour les multitâches, les personnes en situation de handicap et tous ceux qui recherchent une expérience d’échecs plus immersive.",
    "de": "Die Sprachsteuerung ermöglicht es dir, dich voll auf dein Spiel zu konzentrieren, ohne vom Tippen auf den Bildschirm abgelenkt zu werden. Ideal für Multitasker, Menschen mit Behinderungen und alle, die ein intensiveres Schacherlebnis suchen.",
    "it": "Il controllo vocale ti consente di concentrarti sulla partita senza distrarti toccando lo schermo. Perfetto per chi fa più cose insieme, per persone con disabilità o chi vuole un’esperienza di scacchi più immersiva.",
    "pt": "O controle por voz permite que você se concentre no jogo sem se distrair tocando na tela. Perfeito para multitarefas, pessoas com deficiência e quem busca uma experiência de xadrez mais envolvente."
  },
  {
    "en": "Experience Verbal Chess Anywhere, Anytime",
    "es": "Disfruta de Verbal Chess en cualquier lugar y momento",
    "fr": "Découvrez Verbal Chess partout et à tout moment",
    "de": "Erlebe Verbal Chess überall und jederzeit",
    "it": "Vivi Verbal Chess ovunque e in qualsiasi momento",
    "pt": "Experimente o Verbal Chess em qualquer lugar e a qualquer hora"
  },
  {
    "en": "We are dedicated to broadening and developing chess as art, recreation, and as a significant element of culture.",
    "es": "Nos dedicamos a ampliar y desarrollar el ajedrez como arte, recreación y parte importante de la cultura.",
    "fr": "Nous nous engageons à promouvoir et développer les échecs comme art, loisir et élément essentiel de la culture.",
    "de": "Wir setzen uns dafür ein, Schach als Kunst, Freizeitbeschäftigung und wichtigen Teil der Kultur weiterzuentwickeln.",
    "it": "Ci impegniamo a diffondere e sviluppare gli scacchi come arte, svago e parte importante della cultura.",
    "pt": "Nos dedicamos a ampliar e desenvolver o xadrez como arte, lazer e parte importante da cultura."
  },
  {
    "en": "Ready to Play? Download Verbal Chess Now!",
    "es": "¿Listo para jugar? ¡Descarga Verbal Chess ahora!",
    "fr": "Prêt à jouer ? Téléchargez Verbal Chess dès maintenant !",
    "de": "Bereit zu spielen? Lade Verbal Chess jetzt herunter!",
    "it": "Pronto a giocare? Scarica subito Verbal Chess!",
    "pt": "Pronto para jogar? Baixe o Verbal Chess agora!"
  },
  {
    "en": "Contact us",
    "es": "Contáctanos",
    "fr": "Contactez-nous",
    "de": "Kontaktiere uns",
    "it": "Contattaci",
    "pt": "Fale conosco"
  },
  {
    "en": "Audio Context error. If you're using the 'Chrome' browser on Android, please try another browser. 'Verbal Chess' won't respond to voice commands but you can still tap and click.",
    "es": "Error de Audio Context. Si estás usando el navegador 'Chrome' en Android, prueba con otro navegador. 'Verbal Chess' no responderá a los comandos de voz, pero aún puedes tocar y hacer clic.",
    "fr": "Erreur Audio Context. Si vous utilisez le navigateur 'Chrome' sur Android, essayez un autre navigateur. 'Verbal Chess' ne répondra pas aux commandes vocales, mais vous pouvez toujours appuyer et cliquer.",
    "de": "Audio Context-Fehler. Wenn du den Browser 'Chrome' auf Android verwendest, probiere bitte einen anderen Browser. 'Verbal Chess' reagiert nicht auf Sprachbefehle, aber du kannst weiterhin tippen und klicken.",
    "it": "Errore di Audio Context. Se stai usando il browser 'Chrome' su Android, prova con un altro browser. 'Verbal Chess' non risponderà ai comandi vocali, ma puoi comunque toccare e fare clic.",
    "pt": "Erro de Audio Context. Se você estiver usando o navegador 'Chrome' no Android, tente outro navegador. O 'Verbal Chess' não responderá aos comandos de voz, mas você ainda pode tocar e clicar."
  },
   {
    "en": "not on move list",
    "es": "no está en la lista de movimientos",
    "fr": "pas dans la liste des coups",
    "de": "nicht in der Zugliste",
    "it": "non è nella lista delle mosse",
    "pt": "não está na lista de lances"
  },
   {
    "en": "castle is ambiguous",
    "es": "el enroque es ambiguo",
    "fr": "le roque est ambigu",
    "de": "die Rochade ist mehrdeutig",
    "it": "l’arrocco è ambiguo",
    "pt": "o roque é ambíguo"
  },
  {
    "en": "Game Started",
    "es": "Partida iniciada",
    "fr": "Partie commencée",
    "de": "Partie gestartet",
    "it": "Partita iniziata",
    "pt": "Partida iniciada"
  },
  {
    "en": "Claim Win in",
    "es": "Reclamar la victoria en",
    "fr": "Réclamer la victoire dans",
    "de": "Sieg reklamieren in",
    "it": "Reclamare la vittoria tra",
    "pt": "Reclamar a vitória em"
  },
  {
    "en": "You can Claim Win Now",
    "es": "Puedes reclamar la victoria ahora",
    "fr": "Vous pouvez réclamer la victoire maintenant",
    "de": "Du kannst den Sieg jetzt reklamieren",
    "it": "Puoi reclamare la vittoria adesso",
    "pt": "Você pode reclamar a vitória agora"
  },
  {
    "en": "You can Claim Win - AFTER making move",
    "es": "Puedes reclamar la victoria DESPUÉS de hacer tu jugada",
    "fr": "Vous pouvez réclamer la victoire APRÈS avoir joué votre coup",
    "de": "Du kannst den Sieg reklamieren, NACHDEM du deinen Zug gemacht hast",
    "it": "Puoi reclamare la vittoria DOPO aver effettuato la mossa",
    "pt": "Você pode reclamar a vitória DEPOIS de fazer o seu lance"
  },
  {
    "en": "Game Started, You Play White",
    "es": "Partida iniciada, juegas con blancas",
    "fr": "Partie commencée, vous jouez les blancs",
    "de": "Spiel gestartet, du spielst Weiß",
    "it": "Partita iniziata, giochi con i bianchi",
    "pt": "Jogo iniciado, você joga com as brancas"
  },
  {
    "en": "Game Started, You Play Black",
    "es": "Partida iniciada, juegas con negras",
    "fr": "Partie commencée, vous jouez les noirs",
    "de": "Spiel gestartet, du spielst Schwarz",
    "it": "Partita iniziata, giochi con i neri",
    "pt": "Jogo iniciado, você joga com as pretas"
  },
  {
    "en": "Challenge Accepted",
    "es": "Desafío aceptado",
    "fr": "Défi accepté",
    "de": "Herausforderung angenommen",
    "it": "Sfida accettata",
    "pt": "Desafio aceito"
  },
  {
    "en": "Challenge Declined",
    "es": "Desafío rechazado",
    "fr": "Défi refusé",
    "de": "Herausforderung abgelehnt",
    "it": "Sfida rifiutata",
    "pt": "Desafio recusado"
  },
  {
    "en": "Opponent Gone",
    "es": "Oponente ausente",
    "fr": "Adversaire parti",
    "de": "Gegner weg",
    "it": "Avversario assente",
    "pt": "Oponente ausente"
  },
  {
    "en": "Opponent Returned",
    "es": "Oponente ha vuelto",
    "fr": "Adversaire revenu",
    "de": "Gegner zurück",
    "it": "Avversario tornato",
    "pt": "Oponente voltou"
  },
  {
    "en": "Return To Android Version",
    "es": "Volver a la versión de Android",
    "fr": "Revenir à la version Android",
    "de": "Zur Android-Version zurückkehren",
    "it": "Torna alla versione Android",
    "pt": "Voltar para a versão Android"
  },
   {
    "en": "Return To IOS Version",
    "es": "Volver a la versión de iOS",
    "fr": "Revenir à la version iOS",
    "de": "Zur iOS-Version zurückkehren",
    "it": "Torna alla versione iOS",
    "pt": "Voltar para a versão iOS"
  },
   {
    "en": "Welcome to the Web",
    "es": "Bienvenido a la web",
    "fr": "Bienvenue sur le web",
    "de": "Willkommen im Web",
    "it": "Benvenuto sul web",
    "pt": "Bem-vindo à web"
  },
  {
    "en": "Note: no voice recognition will be available",
    "es": "Nota: el reconocimiento de voz no estará disponible.",
    "fr": "Remarque : la reconnaissance vocale ne sera pas disponible.",
    "de": "Hinweis: Spracherkennung wird nicht verfügbar sein.",
    "it": "Nota: il riconoscimento vocale non sarà disponibile.",
    "pt": "Observação: o reconhecimento de voz não estará disponível."
  },
  {
    "en": "If you are having problems, please contact me",
    "es": "Si tienes problemas, ponte en contacto conmigo.",
    "fr": "Si vous rencontrez des problèmes, contactez-moi.",
    "de": "Wenn du Probleme hast, kontaktiere mich bitte.",
    "it": "Se riscontri problemi, contattami.",
    "pt": "Se estiver tendo problemas, entre em contato comigo."
  },
  {
    "en": "To verify your email, click the send button below. You'll receive a 6 digit code to enter on the next line",
    "es": "Para verificar tu correo electrónico, pulsa el botón de envío de abajo. Recibirás un código de 6 dígitos que deberás introducir en la siguiente línea.",
    "fr": "Pour vérifier votre adresse e-mail, cliquez sur le bouton d’envoi ci-dessous. Vous recevrez un code à 6 chiffres à saisir à la ligne suivante.",
    "de": "Um deine E-Mail-Adresse zu bestätigen, klicke auf die Schaltfläche unten. Du erhältst einen 6-stelligen Code, den du in der nächsten Zeile eingeben musst.",
    "it": "Per verificare la tua e-mail, premi il pulsante di invio qui sotto. Riceverai un codice di 6 cifre da inserire nella riga successiva.",
    "pt": "Para verificar seu e-mail, clique no botão de envio abaixo. Você receberá um código de 6 dígitos para inserir na próxima linha."
  },
  {
    "en": "Send Verification Email",
    "es": "Enviar correo de verificación",
    "fr": "Envoyer l’e-mail de vérification",
    "de": "Bestätigungs-E-Mail senden",
    "it": "Invia e-mail di verifica",
    "pt": "Enviar e-mail de verificação"
  },
  {
    "en": "Code doesn't match. Please try again",
    "es": "El código no coincide. Inténtalo de nuevo.",
    "fr": "Le code ne correspond pas. Veuillez réessayer.",
    "de": "Der Code stimmt nicht überein. Bitte versuche es erneut.",
    "it": "Il codice non corrisponde. Riprova.",
    "pt": "O código não confere. Tente novamente."
  },
  {
    "en": "Play Now on the Web (Best Experience)",
    "es": "Juega ahora en la web (mejor experiencia)",
    "fr": "Jouez maintenant sur le Web (meilleure expérience)",
    "de": "Jetzt im Web spielen (beste Erfahrung)",
    "it": "Gioca ora sul Web (esperienza migliore)",
    "pt": "Jogue agora na Web (melhor experiência)"
  },
  {
    "en": "For this device, you must click this button to allow program to speak",
    "es": "En este dispositivo, debes pulsar este botón para permitir que la aplicación hable",
    "fr": "Sur cet appareil, vous devez appuyer sur ce bouton pour autoriser l’application à parler",
    "de": "Auf diesem Gerät musst du auf diese Schaltfläche tippen, damit die App sprechen darf",
    "it": "Su questo dispositivo, devi premere questo pulsante per consentire all’app di parlare",
    "pt": "Neste dispositivo, toque neste botão para permitir que o aplicativo fale"
  },
  {
    "en": "Play chess anywhere your hands are busy",
    "es": "Juega al ajedrez cuando tengas las manos ocupadas",
    "fr": "Jouez aux échecs même quand vos mains sont occupées",
    "de": "Spiele Schach, auch wenn deine Hände beschäftigt sind",
    "it": "Gioca a scacchi anche quando hai le mani occupate",
    "pt": "Jogue xadrez mesmo quando suas mãos estiverem ocupadas"
  },
  {
    "en": "Every menu, every setting, every option — all controlled by voice, hands completely free.",
    "es": "Todos los menús, ajustes y opciones: todo se controla por voz, sin usar las manos.",
    "fr": "Tous les menus, réglages et options : tout se contrôle à la voix, les mains totalement libres.",
    "de": "Alle Menüs, Einstellungen und Optionen – alles per Sprache gesteuert, ganz ohne Hände.",
    "it": "Tutti i menu, le impostazioni e le opzioni: tutto si controlla con la voce, a mani libere.",
    "pt": "Todos os menus, configurações e opções — tudo controlado por voz, com as mãos totalmente livres."
  },
  {
    "en": "Call out your moves while the board stays in your mind. Blindfold chess, made achievable for everyone.",
    "es": "Di tus jugadas en voz alta mientras visualizas el tablero en tu mente. Ajedrez a ciegas al alcance de todos.",
    "fr": "Annoncez vos coups à voix haute tout en gardant l’échiquier en tête. Les échecs à l’aveugle accessibles à tous.",
    "de": "Sage deine Züge laut an, während du das Brett im Kopf behältst. Blindschach für alle zugänglich gemacht.",
    "it": "Pronuncia le tue mosse mentre tieni la scacchiera nella tua mente. Gli scacchi alla cieca, alla portata di tutti.",
    "pt": "Diga suas jogadas em voz alta enquanto mantém o tabuleiro na mente. Xadrez às cegas ao alcance de todos."
  },
  {
    "en": "Ready to Play?",
    "es": "¿Listo para jugar?",
    "fr": "Prêt à jouer ?",
    "de": "Bereit zu spielen?",
    "it": "Pronto a giocare?",
    "pt": "Pronto para jogar?"
  },
  {
    "en": "Play with Voice",
    "es": "Jugar con voz",
    "fr": "Jouer avec la voix",
    "de": "Mit Stimme spielen",
    "it": "Gioca con la voce",
    "pt": "Jogar com voz"
  },
  {
    "en": "Touch Only - Like ChessVis",
    "es": "Solo táctil - como ChessVis",
    "fr": "Tactile seulement - comme ChessVis",
    "de": "Nur Berührung - wie ChessVis",
    "it": "Solo tocco - come ChessVis",
    "pt": "Só toque - como o ChessVis"
  },
  {
    "en": "You can switch any time: Use Voice, under Preferences.",
    "es": "Puedes cambiarlo cuando quieras: Usar voz, en Preferencias.",
    "fr": "Vous pouvez changer à tout moment : Utiliser la voix, dans les Préférences.",
    "de": "Du kannst jederzeit wechseln: Stimme verwenden, unter Einstellungen.",
    "it": "Puoi cambiare quando vuoi: Usa la voce, nelle Preferenze.",
    "pt": "Pode mudar a qualquer momento: Usar voz, nas Preferências."
  },
  {
    "en": "Go Back",
    "es": "Volver",
    "fr": "Retour",
    "de": "Zurück",
    "it": "Torna indietro",
    "pt": "Voltar"
  },
  {
    "en": "Still using the Android or iOS app?",
    "es": "¿Sigues usando la app de Android o iOS?",
    "fr": "Vous utilisez encore l'app Android ou iOS ?",
    "de": "Nutzt du noch die Android- oder iOS-App?",
    "it": "Usi ancora l'app Android o iOS?",
    "pt": "Ainda usa a app Android ou iOS?"
  },
  {
    "en": "Verbal Chess is open source (MIT license):",
    "es": "Verbal Chess es de código abierto (licencia MIT):",
    "fr": "Verbal Chess est open source (licence MIT) :",
    "de": "Verbal Chess ist Open Source (MIT-Lizenz):",
    "it": "Verbal Chess è open source (licenza MIT):",
    "pt": "O Verbal Chess é de código aberto (licença MIT):"
  },
  {
    "en": "Turn on Use Voice to use this",
    "es": "Activa Usar voz para usar esto",
    "fr": "Activez Utiliser la voix pour l'utiliser",
    "de": "Schalte Stimme verwenden ein, um dies zu nutzen",
    "it": "Attiva Usa la voce per usarlo",
    "pt": "Ative Usar voz para usar isto"
  },
  {
    "en": "These puzzles aren't on this device yet. Connect to the internet to download them, or choose a rating range you have played before.",
    "es": "Estos problemas aún no están en este dispositivo. Conéctate a internet para descargarlos, o elige un rango de puntuación que ya hayas jugado.",
    "fr": "Ces problèmes ne sont pas encore sur cet appareil. Connectez-vous à internet pour les télécharger, ou choisissez une plage de classement déjà jouée.",
    "de": "Diese Aufgaben sind noch nicht auf diesem Gerät. Verbinde dich mit dem Internet, um sie zu laden, oder wähle einen Wertungsbereich, den du schon gespielt hast.",
    "it": "Questi problemi non sono ancora su questo dispositivo. Connettiti a internet per scaricarli, o scegli una fascia di punteggio già giocata.",
    "pt": "Estes problemas ainda não estão neste dispositivo. Ligue-se à internet para os descarregar, ou escolha uma faixa de pontuação que já jogou."
  },
  {
    "en": "Say the rating again, for example: command rating seventeen twenty four.",
    "es": "Di la puntuación otra vez, por ejemplo: command rating diecisiete veinticuatro.",
    "fr": "Redites le classement, par exemple : command rating dix-sept vingt-quatre.",
    "de": "Sag die Wertung noch einmal, zum Beispiel: command rating siebzehn vierundzwanzig.",
    "it": "Ripeti il punteggio, per esempio: command rating diciassette ventiquattro.",
    "pt": "Diga a pontuação de novo, por exemplo: command rating dezessete vinte e quatro."
  },
  {
    "en": "Move the slider, or say the rating: command seventeen twenty four.",
    "es": "Mueve el deslizador o di la puntuación: command diecisiete veinticuatro.",
    "fr": "Déplacez le curseur ou dites le classement : command dix-sept vingt-quatre.",
    "de": "Verschiebe den Regler oder sag die Wertung: command siebzehn vierundzwanzig.",
    "it": "Sposta il cursore o di' il punteggio: command diciassette ventiquattro.",
    "pt": "Mova o controle ou diga a pontuação: command dezessete vinte e quatro."
  },
  {
    "en": "Use Voice",
    "es": "Usar voz",
    "fr": "Utiliser la voix",
    "de": "Stimme verwenden",
    "it": "Usa la voce",
    "pt": "Usar voz"
  },
  {
    "en": "Yes - speech recognition and speaking",
    "es": "Sí - reconocimiento de voz y habla",
    "fr": "Oui - reconnaissance vocale et parole",
    "de": "Ja - Spracherkennung und Sprechen",
    "it": "Sì - riconoscimento vocale e parlato",
    "pt": "Sim - reconhecimento de voz e fala"
  },
  {
    "en": "No - touch only, like ChessVis",
    "es": "No - solo táctil, como ChessVis",
    "fr": "Non - tactile seulement, comme ChessVis",
    "de": "Nein - nur Berührung, wie ChessVis",
    "it": "No - solo tocco, come ChessVis",
    "pt": "Não - só toque, como o ChessVis"
  },
  {
    "en": "Installs to your home screen — works just like an app",
    "es": "Se instala en tu pantalla de inicio y funciona como una app",
    "fr": "S’installe sur votre écran d’accueil et fonctionne comme une application",
    "de": "Lässt sich zum Startbildschirm hinzufügen und funktioniert wie eine App",
    "it": "Si installa nella schermata iniziale e funziona come un'app",
    "pt": "Instala na tela inicial e funciona como um aplicativo"
  },
  {
    "en": "Manual Flip",
    "es": "Girar tablero manualmente",
    "fr": "Retourner l’échiquier manuellement",
    "de": "Brett manuell drehen",
    "it": "Ruota la scacchiera manualmente",
    "pt": "Girar tabuleiro manualmente"
  },
  {
    "en": "Flip Board Automatically - Pass & Play",
    "es": "Girar tablero automáticamente - Pasar y jugar",
    "fr": "Retourner l’échiquier automatiquement - Chacun son tour",
    "de": "Brett automatisch drehen – Weitergeben & spielen",
    "it": "Ruota la scacchiera automaticamente - Passa e gioca",
    "pt": "Girar tabuleiro automaticamente - Passe e jogue"
  },
  {
    "en": "Rotate Pieces - Playing Friend across table",
    "es": "Girar piezas - Jugar con un amigo frente a ti",
    "fr": "Faire pivoter les pièces - Jouer avec un ami en face de vous",
    "de": "Figuren drehen – Gegenüber sitzenden Freund spielen",
    "it": "Ruota i pezzi - Gioca con un amico seduto di fronte",
    "pt": "Girar peças - Jogar com um amigo sentado à sua frente"
  },
   {
    "en": "Play Now on the Web (Where New Features Live)",
    "es": "Juega ahora en la web (donde aparecen primero las nuevas funciones)",
    "fr": "Jouez maintenant sur le Web (là où arrivent les nouvelles fonctionnalités)",
    "de": "Jetzt im Web spielen (hier gibt es die neuesten Funktionen zuerst)",
    "it": "Gioca ora sul web (qui arrivano per prime le nuove funzionalità)",
    "pt": "Jogue agora na web (onde os novos recursos chegam primeiro)"
  },
  {
    "en": "Maia - Tuned to Lichess Ratings",
    "es": "Maia - Ajustado a los ratings de Lichess",
    "fr": "Maia - Adapté aux classements Lichess",
    "de": "Maia – Auf Lichess-Wertungen abgestimmt",
    "it": "Maia - Ottimizzato per i rating di Lichess",
    "pt": "Maia - Ajustado aos ratings do Lichess",
    "sv": "Maia – Anpassad till Lichess-ratingar"
  },
  {
    "en": "3 : Maia - Tuned to Lichess Ratings",
    "es": "3: Maia - Ajustado a los ratings de Lichess",
    "fr": "3 : Maia - Adapté aux classements Lichess",
    "de": "3: Maia - Auf Lichess-Wertungen abgestimmt",
    "it": "3: Maia - Ottimizzato per i rating di Lichess",
    "pt": "3: Maia - Ajustado aos ratings do Lichess",
    "sv": "3: Maia - Anpassat till Lichess-ratingar"
  },
    {
        "en": "Verbal Chess Web Edition",
        "es": "Verbal Chess, edición web",
        "fr": "Verbal Chess, édition web",
        "de": "Verbal Chess Web-Edition",
        "it": "Verbal Chess, edizione web",
        "pt": "Verbal Chess, edição web"
    },
    {
        "en": "Castle is ambiguous",
        "es": "El enroque es ambiguo",
        "fr": "Le roque est ambigu",
        "de": "Rochade ist mehrdeutig",
        "it": "L'arrocco è ambiguo",
        "pt": "O roque é ambíguo"
    },
    {
        "en": "Shared Pieces",
        "es": "Piezas compartidas",
        "fr": "Pièces partagées",
        "de": "Gemeinsame Figuren",
        "it": "Pezzi condivisi",
        "pt": "Peças compartilhadas"
    },
    {
        "en": "Speak Words for File?",
        "es": "¿Decir palabras para las columnas?",
        "fr": "Prononcer des mots pour les colonnes ?",
        "de": "Wörter für die Spalten sprechen?",
        "it": "Pronunciare parole per le colonne?",
        "pt": "Falar palavras para as colunas?"
    },
    {
        "en": "My Games",
        "es": "Mis partidas",
        "fr": "Mes parties",
        "de": "Meine Partien",
        "it": "Le mie partite",
        "pt": "Minhas partidas"
    },
    {
        "en": "downloading...",
        "es": "descargando...",
        "fr": "téléchargement...",
        "de": "wird heruntergeladen...",
        "it": "download in corso...",
        "pt": "a descarregar..."
    },
    {
        "en": "new games",
        "es": "partidas nuevas",
        "fr": "nouvelles parties",
        "de": "neue Partien",
        "it": "nuove partite",
        "pt": "partidas novas"
    },
    {
        "en": "Lichess can't be reached.",
        "es": "No se puede conectar con Lichess.",
        "fr": "Lichess est injoignable.",
        "de": "Lichess ist nicht erreichbar.",
        "it": "Lichess non è raggiungibile.",
        "pt": "Não é possível aceder ao Lichess."
    },
    {
        "en": "Chess.com can't be reached.",
        "es": "No se puede conectar con Chess.com.",
        "fr": "Chess.com est injoignable.",
        "de": "Chess.com ist nicht erreichbar.",
        "it": "Chess.com non è raggiungibile.",
        "pt": "Não é possível aceder ao Chess.com."
    },
    {
        "en": "Lichess asks us to wait a minute; try again then.",
        "es": "Lichess pide esperar un minuto; inténtalo de nuevo entonces.",
        "fr": "Lichess demande d'attendre une minute ; réessayez ensuite.",
        "de": "Lichess bittet, eine Minute zu warten; versuche es dann erneut.",
        "it": "Lichess chiede di attendere un minuto; riprova poi.",
        "pt": "O Lichess pede para esperar um minuto; tente novamente depois."
    },
    {
        "en": "No username.",
        "es": "Sin nombre de usuario.",
        "fr": "Pas de nom d'utilisateur.",
        "de": "Kein Benutzername.",
        "it": "Nessun nome utente.",
        "pt": "Sem nome de usuário."
    },
    {
        "en": "Analyzing Your Downloaded Games",
        "es": "Analizando tus partidas descargadas",
        "fr": "Analyse de vos parties téléchargées",
        "de": "Analyse deiner heruntergeladenen Partien",
        "it": "Analisi delle tue partite scaricate",
        "pt": "Analisando suas partidas descarregadas"
    },
    {
        "en": "Your Choice",
        "es": "Tu elección",
        "fr": "Votre choix",
        "de": "Deine Wahl",
        "it": "La tua scelta",
        "pt": "Sua escolha"
    },
    {
        "en": "Opponent's Choice",
        "es": "Elección del rival",
        "fr": "Choix de l'adversaire",
        "de": "Wahl des Gegners",
        "it": "Scelta dell'avversario",
        "pt": "Escolha do adversário"
    },
    {
        "en": "None of your games reached this position as",
        "es": "Ninguna de tus partidas llegó a esta posición con",
        "fr": "Aucune de vos parties n'a atteint cette position avec les",
        "de": "Keine deiner Partien erreichte diese Stellung als",
        "it": "Nessuna delle tue partite ha raggiunto questa posizione con il",
        "pt": "Nenhuma das suas partidas chegou a esta posição com"
    },
    {
        "en": "No games yet: pull them in My Games.",
        "es": "Aún no hay partidas: descárgalas en Mis partidas.",
        "fr": "Pas encore de parties : récupérez-les dans Mes parties.",
        "de": "Noch keine Partien: hole sie in Meine Partien.",
        "it": "Ancora nessuna partita: scaricale in Le mie partite.",
        "pt": "Ainda não há partidas: descarregue-as em Minhas partidas."
    },
    {
        "en": "of your games as",
        "es": "de tus partidas con",
        "fr": "de vos parties avec les",
        "de": "deiner Partien als",
        "it": "delle tue partite con il",
        "pt": "das suas partidas com"
    },
    {
        "en": "not scored by Stockfish yet.",
        "es": "aún sin evaluar por Stockfish.",
        "fr": "pas encore évaluées par Stockfish.",
        "de": "noch nicht von Stockfish bewertet.",
        "it": "non ancora valutate da Stockfish.",
        "pt": "ainda não avaliadas pelo Stockfish."
    },
    {
        "en": "User Name",
        "es": "Nombre de usuario",
        "fr": "Nom d'utilisateur",
        "de": "Benutzername",
        "it": "Nome utente",
        "pt": "Nome de usuário"
    },
    {
        "en": "Games waiting for a Stockfish score",
        "es": "Partidas esperando la evaluación de Stockfish",
        "fr": "Parties en attente d'une évaluation Stockfish",
        "de": "Partien, die auf eine Stockfish-Bewertung warten",
        "it": "Partite in attesa di una valutazione di Stockfish",
        "pt": "Partidas aguardando avaliação do Stockfish"
    },
    {
        "en": "not pulled yet",
        "es": "aún no descargado",
        "fr": "pas encore récupéré",
        "de": "noch nicht geholt",
        "it": "non ancora scaricato",
        "pt": "ainda não descarregado"
    },
    {
        "en": "pulled through",
        "es": "descargado hasta",
        "fr": "récupéré jusqu'au",
        "de": "geholt bis",
        "it": "scaricato fino al",
        "pt": "descarregado até"
    },
    {
        "en": "Type your Lichess user name first.",
        "es": "Escribe primero tu nombre de usuario de Lichess.",
        "fr": "Tapez d'abord votre nom d'utilisateur Lichess.",
        "de": "Gib zuerst deinen Lichess-Benutzernamen ein.",
        "it": "Scrivi prima il tuo nome utente Lichess.",
        "pt": "Digite primeiro seu nome de usuário do Lichess."
    },
    {
        "en": "Type your Chess.com user name first.",
        "es": "Escribe primero tu nombre de usuario de Chess.com.",
        "fr": "Tapez d'abord votre nom d'utilisateur Chess.com.",
        "de": "Gib zuerst deinen Chess.com-Benutzernamen ein.",
        "it": "Scrivi prima il tuo nome utente Chess.com.",
        "pt": "Digite primeiro seu nome de usuário do Chess.com."
    },
    {
        "en": "Pull Lichess Games",
        "es": "Descargar partidas de Lichess",
        "fr": "Récupérer les parties Lichess",
        "de": "Lichess-Partien holen",
        "it": "Scarica partite Lichess",
        "pt": "Descarregar partidas do Lichess"
    },
    {
        "en": "Pull Chess.com Games",
        "es": "Descargar partidas de Chess.com",
        "fr": "Récupérer les parties Chess.com",
        "de": "Chess.com-Partien holen",
        "it": "Scarica partite Chess.com",
        "pt": "Descarregar partidas do Chess.com"
    },
    {
        "en": "under a minute",
        "es": "menos de un minuto",
        "fr": "moins d'une minute",
        "de": "unter einer Minute",
        "it": "meno di un minuto",
        "pt": "menos de um minuto"
    },
    {
        "en": "games of the old user name removed.",
        "es": "partidas del nombre de usuario anterior eliminadas.",
        "fr": "parties de l'ancien nom d'utilisateur supprimées.",
        "de": "Partien des alten Benutzernamens entfernt.",
        "it": "partite del vecchio nome utente rimosse.",
        "pt": "partidas do nome de usuário anterior removidas."
    },
    {
        "en": "Learn With Coach",
        "es": "Aprender con el entrenador",
        "fr": "Apprendre avec un entraîneur",
        "de": "Mit dem Trainer lernen",
        "it": "Impara con l'allenatore",
        "pt": "Aprender com o treinador"
    },
    {
        "en": "Let's Start Learning!",
        "es": "¡Empecemos a aprender!",
        "fr": "Commençons à apprendre !",
        "de": "Lass uns anfangen zu lernen!",
        "it": "Iniziamo a imparare!",
        "pt": "Vamos começar a aprender!"
    },
    {
        "en": "Coach Email",
        "es": "Correo del entrenador",
        "fr": "E-mail de l'entraîneur",
        "de": "E-Mail des Trainers",
        "it": "Email dell'allenatore",
        "pt": "E-mail do treinador"
    },
    {
        "en": "Room Name",
        "es": "Nombre de la sala",
        "fr": "Nom de la salle",
        "de": "Raumname",
        "it": "Nome della stanza",
        "pt": "Nome da sala"
    },
    {
        "en": "Your Name",
        "es": "Tu nombre",
        "fr": "Votre nom",
        "de": "Dein Name",
        "it": "Il tuo nome",
        "pt": "Seu nome"
    },
    {
        "en": "Enter Chat Message",
        "es": "Escribe un mensaje",
        "fr": "Saisissez un message",
        "de": "Nachricht eingeben",
        "it": "Scrivi un messaggio",
        "pt": "Digite uma mensagem"
    },
    {
        "en": "Enter Room As Student",
        "es": "Entrar como alumno",
        "fr": "Entrer comme élève",
        "de": "Als Schüler eintreten",
        "it": "Entra come studente",
        "pt": "Entrar como aluno"
    },
    {
        "en": "Enter Room As Coach",
        "es": "Entrar como entrenador",
        "fr": "Entrer comme entraîneur",
        "de": "Als Trainer eintreten",
        "it": "Entra come allenatore",
        "pt": "Entrar como treinador"
    },
    {
        "en": "This room is already open with this coach email, on another device.",
        "es": "Esta sala ya está abierta con este correo de entrenador en otro dispositivo.",
        "fr": "Cette salle est déjà ouverte avec cet e-mail d'entraîneur, sur un autre appareil.",
        "de": "Dieser Raum ist mit dieser Trainer-E-Mail bereits auf einem anderen Gerät geöffnet.",
        "it": "Questa stanza è già aperta con questa email dell'allenatore, su un altro dispositivo.",
        "pt": "Esta sala já está aberta com este e-mail de treinador, noutro dispositivo."
    },
    {
        "en": "Waiting for Coach to enter room",
        "es": "Esperando a que el entrenador entre en la sala",
        "fr": "En attente de l'entraîneur",
        "de": "Warten, bis der Trainer den Raum betritt",
        "it": "In attesa che l'allenatore entri nella stanza",
        "pt": "Aguardando o treinador entrar na sala"
    },
    {
        "en": "The coach has left. Waiting for the coach to come back...",
        "es": "El entrenador se ha ido. Esperando a que vuelva...",
        "fr": "L'entraîneur est parti. En attente de son retour...",
        "de": "Der Trainer ist gegangen. Warten auf seine Rückkehr...",
        "it": "L'allenatore è uscito. In attesa che torni...",
        "pt": "O treinador saiu. Aguardando o seu regresso..."
    },
    {
        "en": "Can't connect.",
        "es": "No se puede conectar.",
        "fr": "Connexion impossible.",
        "de": "Keine Verbindung möglich.",
        "it": "Impossibile connettersi.",
        "pt": "Não é possível ligar."
    },
    {
        "en": "The connection service can't be reached.",
        "es": "No se puede acceder al servicio de conexión.",
        "fr": "Le service de connexion est injoignable.",
        "de": "Der Verbindungsdienst ist nicht erreichbar.",
        "it": "Il servizio di connessione non è raggiungibile.",
        "pt": "Não é possível aceder ao serviço de ligação."
    },
    {
        "en": "Welcome to",
        "es": "Bienvenido a",
        "fr": "Bienvenue dans",
        "de": "Willkommen in",
        "it": "Benvenuto in",
        "pt": "Bem-vindo a"
    },
    {
        "en": "Connecting...",
        "es": "Conectando...",
        "fr": "Connexion...",
        "de": "Verbinden...",
        "it": "Connessione...",
        "pt": "A ligar..."
    },
    {
        "en": "joined the room as coach",
        "es": "entró en la sala como entrenador",
        "fr": "est entré comme entraîneur",
        "de": "hat den Raum als Trainer betreten",
        "it": "è entrato come allenatore",
        "pt": "entrou na sala como treinador"
    },
    {
        "en": "joined the room as student",
        "es": "entró en la sala como alumno",
        "fr": "est entré comme élève",
        "de": "hat den Raum als Schüler betreten",
        "it": "è entrato come studente",
        "pt": "entrou na sala como aluno"
    },
    {
        "en": "left the room",
        "es": "salió de la sala",
        "fr": "a quitté la salle",
        "de": "hat den Raum verlassen",
        "it": "ha lasciato la stanza",
        "pt": "saiu da sala"
    },
    {
        "en": "Mark-Up",
        "es": "Marcar",
        "fr": "Annoter",
        "de": "Markieren",
        "it": "Evidenzia",
        "pt": "Marcar"
    },
    {
        "en": "Moves",
        "es": "Jugadas",
        "fr": "Coups",
        "de": "Züge",
        "it": "Mosse",
        "pt": "Lances"
    },
    {
        "en": "a new position",
        "es": "una nueva posición",
        "fr": "une nouvelle position",
        "de": "eine neue Stellung",
        "it": "una nuova posizione",
        "pt": "uma nova posição"
    },
    {
        "en": "the starting position",
        "es": "la posición inicial",
        "fr": "la position de départ",
        "de": "die Ausgangsstellung",
        "it": "la posizione iniziale",
        "pt": "a posição inicial"
    },
    {
        "en": "Calculating...",
        "es": "Calculando...",
        "fr": "Calcul...",
        "de": "Berechnung...",
        "it": "Calcolo...",
        "pt": "A calcular..."
    },
    {
        "en": "White to move.",
        "es": "Juegan blancas.",
        "fr": "Les blancs jouent.",
        "de": "Weiß am Zug.",
        "it": "Muove il bianco.",
        "pt": "Jogam as brancas."
    },
    {
        "en": "Black to move.",
        "es": "Juegan negras.",
        "fr": "Les noirs jouent.",
        "de": "Schwarz am Zug.",
        "it": "Muove il nero.",
        "pt": "Jogam as pretas."
    },
    {
        "en": "White to Move",
        "es": "Juegan blancas",
        "fr": "Trait aux blancs",
        "de": "Weiß am Zug",
        "it": "Muove il bianco",
        "pt": "Jogam as brancas"
    },
    {
        "en": "Black to Move",
        "es": "Juegan negras",
        "fr": "Trait aux noirs",
        "de": "Schwarz am Zug",
        "it": "Muove il nero",
        "pt": "Jogam as pretas"
    },
    {
        "en": "Not a legal position yet.",
        "es": "Aún no es una posición legal.",
        "fr": "Ce n'est pas encore une position légale.",
        "de": "Noch keine gültige Stellung.",
        "it": "Non è ancora una posizione legale.",
        "pt": "Ainda não é uma posição legal."
    },
    {
        "en": "The clipboard doesn't have a position (FEN).",
        "es": "El portapapeles no tiene una posición (FEN).",
        "fr": "Le presse-papiers ne contient pas de position (FEN).",
        "de": "Die Zwischenablage enthält keine Stellung (FEN).",
        "it": "Gli appunti non contengono una posizione (FEN).",
        "pt": "A área de transferência não tem uma posição (FEN)."
    },
    {
        "en": "The clipboard doesn't have a game (PGN).",
        "es": "El portapapeles no tiene una partida (PGN).",
        "fr": "Le presse-papiers ne contient pas de partie (PGN).",
        "de": "Die Zwischenablage enthält keine Partie (PGN).",
        "it": "Gli appunti non contengono una partita (PGN).",
        "pt": "A área de transferência não tem uma partida (PGN)."
    },
    {
        "en": "Board Source",
        "es": "Origen del tablero",
        "fr": "Source de l'échiquier",
        "de": "Brettquelle",
        "it": "Origine della scacchiera",
        "pt": "Origem do tabuleiro"
    },
    {
        "en": "Paste Game",
        "es": "Pegar partida",
        "fr": "Coller une partie",
        "de": "Partie einfügen",
        "it": "Incolla partita",
        "pt": "Colar partida"
    },
    {
        "en": "Start Session Timer",
        "es": "Iniciar el temporizador",
        "fr": "Démarrer le minuteur",
        "de": "Sitzungstimer starten",
        "it": "Avvia il timer",
        "pt": "Iniciar o cronómetro"
    },
    {
        "en": "Stop Session Timer",
        "es": "Detener el temporizador",
        "fr": "Arrêter le minuteur",
        "de": "Sitzungstimer stoppen",
        "it": "Ferma il timer",
        "pt": "Parar o cronómetro"
    },
    {
        "en": "Start Engine Score Display",
        "es": "Mostrar las evaluaciones del motor",
        "fr": "Afficher les évaluations du moteur",
        "de": "Engine-Bewertungen anzeigen",
        "it": "Mostra le valutazioni del motore",
        "pt": "Mostrar as avaliações do motor"
    },
    {
        "en": "Stop Engine Score Display",
        "es": "Ocultar las evaluaciones del motor",
        "fr": "Masquer les évaluations du moteur",
        "de": "Engine-Bewertungen ausblenden",
        "it": "Nascondi le valutazioni del motore",
        "pt": "Ocultar as avaliações do motor"
    },
    {
        "en": "Set Up Board",
        "es": "Preparar el tablero",
        "fr": "Préparer l'échiquier",
        "de": "Brett aufstellen",
        "it": "Prepara la scacchiera",
        "pt": "Preparar o tabuleiro"
    },
    {
        "en": "Copy to Clipboard",
        "es": "Copiar al portapapeles",
        "fr": "Copier dans le presse-papiers",
        "de": "In die Zwischenablage kopieren",
        "it": "Copia negli appunti",
        "pt": "Copiar para a área de transferência"
    },
    {
        "en": "Flip Board",
        "es": "Girar el tablero",
        "fr": "Retourner l'échiquier",
        "de": "Brett drehen",
        "it": "Gira la scacchiera",
        "pt": "Virar o tabuleiro"
    },
    {
        "en": "Speak Chat",
        "es": "Leer el chat en voz alta",
        "fr": "Lire le chat à voix haute",
        "de": "Chat vorlesen",
        "it": "Leggi la chat ad alta voce",
        "pt": "Ler o chat em voz alta"
    },
    {
        "en": "Leave Room",
        "es": "Salir de la sala",
        "fr": "Quitter la salle",
        "de": "Raum verlassen",
        "it": "Esci dalla stanza",
        "pt": "Sair da sala"
    },
    {
        "en": "Initial Board",
        "es": "Posición inicial",
        "fr": "Position initiale",
        "de": "Ausgangsstellung",
        "it": "Posizione iniziale",
        "pt": "Posição inicial"
    },
    {
        "en": "Paste FEN from Clipboard",
        "es": "Pegar FEN del portapapeles",
        "fr": "Coller le FEN du presse-papiers",
        "de": "FEN aus der Zwischenablage einfügen",
        "it": "Incolla FEN dagli appunti",
        "pt": "Colar FEN da área de transferência"
    },
    {
        "en": "Explain",
        "es": "Explicar",
        "fr": "Expliquer",
        "de": "Erklären",
        "it": "Spiega",
        "pt": "Explicar"
    },
    {
        "en": "Voice Relay",
        "es": "Relé de voz",
        "fr": "Relais vocal",
        "de": "Sprach-Relay",
        "it": "Relay vocale",
        "pt": "Relé de voz"
    },
    {
        "en": "Enable Voice Chat",
        "es": "Activar el chat de voz",
        "fr": "Activer le chat vocal",
        "de": "Sprachchat aktivieren",
        "it": "Attiva la chat vocale",
        "pt": "Ativar o chat de voz"
    },
    {
        "en": "With voice chat on, the app doesn't listen for moves or commands in the room: tap, and Done to leave.",
        "es": "Con el chat de voz activado, la aplicación no escucha jugadas ni órdenes en la sala: toca la pantalla, y Hecho para salir.",
        "fr": "Avec le chat vocal, l'application n'écoute ni coups ni commandes dans la salle : touchez l'écran, et Terminé pour sortir.",
        "de": "Mit Sprachchat hört die App im Raum nicht auf Züge oder Befehle: tippen, und Fertig zum Verlassen.",
        "it": "Con la chat vocale attiva, l'app non ascolta mosse né comandi nella stanza: tocca, e Fatto per uscire.",
        "pt": "Com o chat de voz ativado, a aplicação não ouve lances nem comandos na sala: toque, e Concluído para sair."
    },
    {
        "en": "Mic On",
        "es": "Micro activado",
        "fr": "Micro activé",
        "de": "Mikro an",
        "it": "Microfono attivo",
        "pt": "Microfone ligado"
    },
    {
        "en": "Mic Off",
        "es": "Micro desactivado",
        "fr": "Micro coupé",
        "de": "Mikro aus",
        "it": "Microfono spento",
        "pt": "Microfone desligado"
    },
    {
        "en": "The microphone can't be used, so voice chat is off.",
        "es": "No se puede usar el micrófono, así que el chat de voz está desactivado.",
        "fr": "Le micro ne peut pas être utilisé, le chat vocal est donc coupé.",
        "de": "Das Mikrofon kann nicht verwendet werden, daher ist der Sprachchat aus.",
        "it": "Il microfono non può essere usato, quindi la chat vocale è spenta.",
        "pt": "O microfone não pode ser usado, por isso o chat de voz está desligado."
    },
    {
        "en": "Voice chat",
        "es": "Chat de voz",
        "fr": "Chat vocal",
        "de": "Sprachchat",
        "it": "Chat vocale",
        "pt": "Chat de voz"
    },
    {
        "en": "your microphone is off",
        "es": "tu micrófono está apagado",
        "fr": "votre micro est coupé",
        "de": "dein Mikrofon ist aus",
        "it": "il tuo microfono è spento",
        "pt": "o seu microfone está desligado"
    },
    {
        "en": "waiting for the others' voices",
        "es": "esperando las voces de los demás",
        "fr": "en attente des voix des autres",
        "de": "warten auf die Stimmen der anderen",
        "it": "in attesa delle voci degli altri",
        "pt": "aguardando as vozes dos outros"
    },
    {
        "en": "talking with the coach",
        "es": "hablando con el entrenador",
        "fr": "en conversation avec l'entraîneur",
        "de": "im Gespräch mit dem Trainer",
        "it": "in conversazione con l'allenatore",
        "pt": "a falar com o treinador"
    },
    {
        "en": "TURN server",
        "es": "Servidor TURN",
        "fr": "Serveur TURN",
        "de": "TURN-Server",
        "it": "Server TURN",
        "pt": "Servidor TURN"
    },
    {
        "en": "A relay carries the voice chat and the board between networks that can't reach each other directly (some school, office and mobile networks). Only the coach needs one.",
        "es": "Un relé lleva el chat de voz y el tablero entre redes que no pueden conectarse directamente (algunas redes de escuelas, oficinas y móviles). Solo lo necesita el entrenador.",
        "fr": "Un relais transmet le chat vocal et l'échiquier entre des réseaux qui ne peuvent pas se joindre directement (certains réseaux d'école, de bureau ou mobiles). Seul l'entraîneur en a besoin.",
        "de": "Ein Relay überträgt Sprachchat und Brett zwischen Netzen, die sich nicht direkt erreichen (manche Schul-, Büro- und Mobilfunknetze). Nur der Trainer braucht eines.",
        "it": "Un relay trasporta la chat vocale e la scacchiera tra reti che non si raggiungono direttamente (alcune reti di scuole, uffici e mobili). Serve solo all'allenatore.",
        "pt": "Um relé leva o chat de voz e o tabuleiro entre redes que não se alcançam diretamente (algumas redes de escolas, escritórios e móveis). Só o treinador precisa de um."
    },
    {
        "en": "From your Twilio console: the Account SID, and an API key's SID and secret (or leave API Key SID empty and use the Auth Token).",
        "es": "De tu consola de Twilio: el Account SID y el SID y el secreto de una clave API (o deja vacío API Key SID y usa el Auth Token).",
        "fr": "Depuis votre console Twilio : l'Account SID, et le SID et le secret d'une clé API (ou laissez API Key SID vide et utilisez l'Auth Token).",
        "de": "Aus deiner Twilio-Konsole: die Account SID sowie SID und Secret eines API-Schlüssels (oder API Key SID leer lassen und das Auth Token verwenden).",
        "it": "Dalla tua console Twilio: l'Account SID, e SID e segreto di una chiave API (oppure lascia vuoto API Key SID e usa l'Auth Token).",
        "pt": "Da sua consola Twilio: o Account SID, e o SID e o segredo de uma chave API (ou deixe API Key SID vazio e use o Auth Token)."
    },
    {
        "en": "These stay on this device only.",
        "es": "Esto se queda solo en este dispositivo.",
        "fr": "Ces informations restent sur cet appareil uniquement.",
        "de": "Diese bleiben nur auf diesem Gerät.",
        "it": "Questi restano solo su questo dispositivo.",
        "pt": "Isto fica apenas neste dispositivo."
    },
    {
        "en": "Secret or Auth Token",
        "es": "Secreto o Auth Token",
        "fr": "Secret ou Auth Token",
        "de": "Secret oder Auth Token",
        "it": "Segreto o Auth Token",
        "pt": "Segredo ou Auth Token"
    },
    {
        "en": "Checking...",
        "es": "Comprobando...",
        "fr": "Vérification...",
        "de": "Wird geprüft...",
        "it": "Verifica...",
        "pt": "A verificar..."
    },
    {
        "en": "Relay servers",
        "es": "Servidores de relé",
        "fr": "Serveurs relais",
        "de": "Relay-Server",
        "it": "Server relay",
        "pt": "Servidores de relé"
    },
    {
        "en": "No relay: the devices connect directly.",
        "es": "Sin relé: los dispositivos se conectan directamente.",
        "fr": "Pas de relais : les appareils se connectent directement.",
        "de": "Kein Relay: die Geräte verbinden sich direkt.",
        "it": "Nessun relay: i dispositivi si collegano direttamente.",
        "pt": "Sem relé: os dispositivos ligam-se diretamente."
    },
    {
        "en": "Twilio can't be reached from here.",
        "es": "No se puede acceder a Twilio desde aquí.",
        "fr": "Twilio est injoignable d'ici.",
        "de": "Twilio ist von hier aus nicht erreichbar.",
        "it": "Twilio non è raggiungibile da qui.",
        "pt": "Não é possível aceder ao Twilio a partir daqui."
    },
    {
        "en": "Twilio didn't accept the details.",
        "es": "Twilio no aceptó los datos.",
        "fr": "Twilio n'a pas accepté les informations.",
        "de": "Twilio hat die Angaben nicht akzeptiert.",
        "it": "Twilio non ha accettato i dati.",
        "pt": "O Twilio não aceitou os dados."
    },
    {
        "en": "The Twilio details aren't complete.",
        "es": "Los datos de Twilio no están completos.",
        "fr": "Les informations Twilio sont incomplètes.",
        "de": "Die Twilio-Angaben sind unvollständig.",
        "it": "I dati di Twilio non sono completi.",
        "pt": "Os dados do Twilio não estão completos."
    },
    {
        "en": "No TURN server address.",
        "es": "No hay dirección de servidor TURN.",
        "fr": "Pas d'adresse de serveur TURN.",
        "de": "Keine TURN-Serveradresse.",
        "it": "Nessun indirizzo del server TURN.",
        "pt": "Sem endereço de servidor TURN."
    },
    {
        "en": "Friends, open games, arena",
        "es": "Amigos, partidas abiertas, arena",
        "fr": "Amis, parties ouvertes, arène",
        "de": "Freunde, offene Partien, Arena",
        "it": "Amici, partite aperte, arena",
        "pt": "Amigos, partidas abertas, arena"
    },
    {
        "en": "Static board, guarding, moves",
        "es": "Tablero fijo, defensas, jugadas",
        "fr": "Échiquier fixe, protections, coups",
        "de": "Festes Brett, Deckungen, Züge",
        "it": "Scacchiera fissa, difese, mosse",
        "pt": "Tabuleiro fixo, defesas, lances"
    },
    {
        "en": "Timed, blindfold, visualized",
        "es": "Cronometrados, a ciegas, visualizados",
        "fr": "Chronométrés, à l'aveugle, visualisés",
        "de": "Auf Zeit, blind, visualisiert",
        "it": "A tempo, alla cieca, visualizzati",
        "pt": "Cronometrados, às cegas, visualizados"
    },
    {
        "en": "Explorer, repertoires, drill",
        "es": "Explorador, repertorios, práctica",
        "fr": "Explorateur, répertoires, entraînement",
        "de": "Explorer, Repertoires, Training",
        "it": "Esploratore, repertori, allenamento",
        "pt": "Explorador, repertórios, treino"
    },
    {
        "en": "A shared board with your coach",
        "es": "Un tablero compartido con tu entrenador",
        "fr": "Un échiquier partagé avec votre entraîneur",
        "de": "Ein gemeinsames Brett mit deinem Trainer",
        "it": "Una scacchiera condivisa con il tuo allenatore",
        "pt": "Um tabuleiro partilhado com o seu treinador"
    },
    {
        "en": "Lichess Play",
        "es": "Jugar en Lichess",
        "fr": "Jouer sur Lichess",
        "de": "Auf Lichess spielen",
        "it": "Gioca su Lichess",
        "pt": "Jogar no Lichess"
    },
    {
        "en": "Challenge Player Everywhere",
        "es": "Desafía a jugadores de todo el mundo",
        "fr": "Défiez des joueurs du monde entier",
        "de": "Fordere Spieler überall heraus",
        "it": "Sfida giocatori ovunque",
        "pt": "Desafie jogadores de todo o mundo"
    },
    {
        "en": "Play Computer & Blindfold",
        "es": "Jugar contra el ordenador y a ciegas",
        "fr": "Jouer contre l'ordinateur et à l'aveugle",
        "de": "Gegen den Computer und blind spielen",
        "it": "Gioca contro il computer e alla cieca",
        "pt": "Jogar contra o computador e às cegas"
    },
    {
        "en": "Play Stockfish - even or with odds",
        "es": "Juega contra Stockfish, igualado o con ventaja",
        "fr": "Jouez contre Stockfish, à égalité ou avec avantage",
        "de": "Spiele gegen Stockfish, ausgeglichen oder mit Vorgabe",
        "it": "Gioca contro Stockfish, alla pari o con vantaggio",
        "pt": "Jogue contra o Stockfish, igualado ou com vantagem"
    },
    {
        "en": "5M Puzzles From Lichess",
        "es": "5 millones de problemas de Lichess",
        "fr": "5 millions de problèmes de Lichess",
        "de": "5 Millionen Aufgaben von Lichess",
        "it": "5 milioni di problemi da Lichess",
        "pt": "5 milhões de problemas do Lichess"
    },
    {
        "en": "Openings & Repertoires",
        "es": "Aperturas y repertorios",
        "fr": "Ouvertures et répertoires",
        "de": "Eröffnungen & Repertoires",
        "it": "Aperture e repertori",
        "pt": "Aberturas e repertórios"
    },
    {
        "en": "Board & Pieces",
        "es": "Tablero y piezas",
        "fr": "Échiquier et pièces",
        "de": "Brett & Figuren",
        "it": "Scacchiera e pezzi",
        "pt": "Tabuleiro e peças"
    },
    {
        "en": "Language & Toggle Speech Recognition",
        "es": "Idioma y activar o desactivar el reconocimiento de voz",
        "fr": "Langue et activer ou désactiver la reconnaissance vocale",
        "de": "Sprache & Spracherkennung ein- oder ausschalten",
        "it": "Lingua e attiva o disattiva il riconoscimento vocale",
        "pt": "Idioma e ativar ou desativar o reconhecimento de voz"
    },
    {
        "en": "The Stockfish and Maia engines run on this device. Both can give piece odds when needed.",
        "es": "Los motores Stockfish y Maia funcionan en este dispositivo. Ambos pueden dar ventaja de piezas cuando haga falta.",
        "fr": "Les moteurs Stockfish et Maia fonctionnent sur cet appareil. Les deux peuvent rendre des pièces si nécessaire.",
        "de": "Die Engines Stockfish und Maia laufen auf diesem Gerät. Beide können bei Bedarf Figuren vorgeben.",
        "it": "I motori Stockfish e Maia funzionano su questo dispositivo. Entrambi possono concedere pezzi di vantaggio quando serve.",
        "pt": "Os motores Stockfish e Maia funcionam neste dispositivo. Ambos podem dar vantagem de peças quando necessário."
    },
    {
        "en": "Repertoire Manager",
        "es": "Gestor de repertorios",
        "fr": "Gestionnaire de répertoires",
        "de": "Repertoire-Verwaltung",
        "it": "Gestione repertori",
        "pt": "Gestor de repertórios"
    },
    {
        "en": "pick one in Repertoire Manager",
        "es": "elige uno en el Gestor de repertorios",
        "fr": "choisissez-en un dans le Gestionnaire de répertoires",
        "de": "wähle eines in der Repertoire-Verwaltung",
        "it": "scegline uno in Gestione repertori",
        "pt": "escolha um no Gestor de repertórios"
    },
    {
        "en": "Analyze My Games",
        "es": "Analizar mis partidas",
        "fr": "Analyser mes parties",
        "de": "Meine Partien analysieren",
        "it": "Analizza le mie partite",
        "pt": "Analisar as minhas partidas"
    },
    {
        "en": "Get my ChessVis data",
        "es": "Obtener mis datos de ChessVis",
        "fr": "Récupérer mes données ChessVis",
        "de": "Meine ChessVis-Daten holen",
        "it": "Prendi i miei dati di ChessVis",
        "pt": "Obter os meus dados do ChessVis"
    },
    {
        "en": "Your repertoires from ChessVis.com and Verbal Chess Classic, as \"Name (ChessVis)\". Do it again any time for their latest changes. A copy you edit here becomes your own.",
        "es": "Tus repertorios de ChessVis.com y Verbal Chess Classic, como \"Nombre (ChessVis)\". Hazlo de nuevo cuando quieras para tener sus últimos cambios. Una copia que edites aquí pasa a ser tuya.",
        "fr": "Vos répertoires de ChessVis.com et de Verbal Chess Classic, sous le nom « Nom (ChessVis) ». Recommencez quand vous voulez pour avoir leurs dernières modifications. Une copie que vous modifiez ici devient la vôtre.",
        "de": "Deine Repertoires von ChessVis.com und Verbal Chess Classic, als „Name (ChessVis)“. Wiederhole es jederzeit für die neuesten Änderungen. Eine Kopie, die du hier bearbeitest, gehört dann dir.",
        "it": "I tuoi repertori da ChessVis.com e Verbal Chess Classic, come \"Nome (ChessVis)\". Ripeti quando vuoi per avere le ultime modifiche. Una copia che modifichi qui diventa tua.",
        "pt": "Os seus repertórios do ChessVis.com e do Verbal Chess Classic, como \"Nome (ChessVis)\". Repita quando quiser para ter as últimas alterações. Uma cópia que editar aqui passa a ser sua."
    },
    {
        "en": "Signed in as",
        "es": "Sesión iniciada como",
        "fr": "Connecté en tant que",
        "de": "Angemeldet als",
        "it": "Accesso effettuato come",
        "pt": "Sessão iniciada como"
    },
    {
        "en": "Sign out",
        "es": "Cerrar sesión",
        "fr": "Se déconnecter",
        "de": "Abmelden",
        "it": "Esci",
        "pt": "Terminar sessão"
    },
    {
        "en": "ChessVis email",
        "es": "Correo de ChessVis",
        "fr": "E-mail ChessVis",
        "de": "ChessVis-E-Mail",
        "it": "Email di ChessVis",
        "pt": "Email do ChessVis"
    },
    {
        "en": "Password",
        "es": "Contraseña",
        "fr": "Mot de passe",
        "de": "Passwort",
        "it": "Password",
        "pt": "Palavra-passe"
    },
    {
        "en": "Sign in",
        "es": "Iniciar sesión",
        "fr": "Se connecter",
        "de": "Anmelden",
        "it": "Accedi",
        "pt": "Iniciar sessão"
    },
    {
        "en": "Sign in with your ChessVis or Verbal Chess Classic account.",
        "es": "Inicia sesión con tu cuenta de ChessVis o de Verbal Chess Classic.",
        "fr": "Connectez-vous avec votre compte ChessVis ou Verbal Chess Classic.",
        "de": "Melde dich mit deinem Konto bei ChessVis oder Verbal Chess Classic an.",
        "it": "Accedi con il tuo account di ChessVis o di Verbal Chess Classic.",
        "pt": "Inicie sessão com a sua conta do ChessVis ou do Verbal Chess Classic."
    },
    {
        "en": "Signing in",
        "es": "Iniciando sesión",
        "fr": "Connexion",
        "de": "Anmeldung läuft",
        "it": "Accesso in corso",
        "pt": "A iniciar sessão"
    },
    {
        "en": "There's no ChessVis account with that email.",
        "es": "No hay ninguna cuenta de ChessVis con ese correo.",
        "fr": "Aucun compte ChessVis n'a cet e-mail.",
        "de": "Es gibt kein ChessVis-Konto mit dieser E-Mail.",
        "it": "Non c'è nessun account ChessVis con questa email.",
        "pt": "Não existe nenhuma conta ChessVis com esse email."
    },
    {
        "en": "That password isn't right.",
        "es": "Esa contraseña no es correcta.",
        "fr": "Ce mot de passe n'est pas le bon.",
        "de": "Das Passwort stimmt nicht.",
        "it": "La password non è corretta.",
        "pt": "Essa palavra-passe não está correta."
    },
    {
        "en": "ChessVis can't be reached right now. Try again later.",
        "es": "No se puede conectar con ChessVis ahora. Inténtalo más tarde.",
        "fr": "ChessVis est injoignable pour le moment. Réessayez plus tard.",
        "de": "ChessVis ist gerade nicht erreichbar. Versuche es später noch einmal.",
        "it": "ChessVis non è raggiungibile ora. Riprova più tardi.",
        "pt": "Não é possível contactar o ChessVis agora. Tente mais tarde."
    },
    {
        "en": "Signed out of ChessVis on this device. What you got from it stays here.",
        "es": "Sesión de ChessVis cerrada en este dispositivo. Lo que obtuviste se queda aquí.",
        "fr": "Déconnecté de ChessVis sur cet appareil. Ce que vous en avez récupéré reste ici.",
        "de": "Auf diesem Gerät von ChessVis abgemeldet. Was du von dort geholt hast, bleibt hier.",
        "it": "Uscito da ChessVis su questo dispositivo. Quello che hai preso resta qui.",
        "pt": "Sessão do ChessVis terminada neste dispositivo. O que obteve fica aqui."
    },
    {
        "en": "Getting your ChessVis data",
        "es": "Obteniendo tus datos de ChessVis",
        "fr": "Récupération de vos données ChessVis",
        "de": "Deine ChessVis-Daten werden geholt",
        "it": "Recupero dei tuoi dati di ChessVis",
        "pt": "A obter os seus dados do ChessVis"
    },
    {
        "en": "Please sign in to ChessVis again.",
        "es": "Vuelve a iniciar sesión en ChessVis.",
        "fr": "Veuillez vous reconnecter à ChessVis.",
        "de": "Bitte melde dich erneut bei ChessVis an.",
        "it": "Accedi di nuovo a ChessVis.",
        "pt": "Inicie sessão no ChessVis novamente."
    },
    {
        "en": "Your repertoires here are up to date with ChessVis.",
        "es": "Tus repertorios aquí están al día con ChessVis.",
        "fr": "Vos répertoires ici sont à jour avec ChessVis.",
        "de": "Deine Repertoires hier sind auf dem Stand von ChessVis.",
        "it": "I tuoi repertori qui sono aggiornati con ChessVis.",
        "pt": "Os seus repertórios aqui estão atualizados com o ChessVis."
    },
    {
        "en": "Repertoires from ChessVis",
        "es": "Repertorios de ChessVis",
        "fr": "Répertoires de ChessVis",
        "de": "Repertoires von ChessVis",
        "it": "Repertori da ChessVis",
        "pt": "Repertórios do ChessVis"
    },
    {
        "en": "updated",
        "es": "actualizados",
        "fr": "mis à jour",
        "de": "aktualisiert",
        "it": "aggiornati",
        "pt": "atualizados"
    },
    {
        "en": "They're with your other repertoires.",
        "es": "Están con tus otros repertorios.",
        "fr": "Ils sont avec vos autres répertoires.",
        "de": "Sie sind bei deinen anderen Repertoires.",
        "it": "Sono con gli altri tuoi repertori.",
        "pt": "Estão com os seus outros repertórios."
    },
    {
        "en": "2 : Maia - Tuned to Lichess Ratings",
        "es": "2: Maia - Ajustado a los ratings de Lichess",
        "fr": "2 : Maia - Adapté aux classements Lichess",
        "de": "2: Maia - Auf Lichess-Wertungen abgestimmt",
        "it": "2: Maia - Ottimizzato per i rating di Lichess",
        "pt": "2: Maia - Ajustado aos ratings do Lichess"
    },
    {
        "en": "Downloading Maia, the first time only",
        "es": "Descargando Maia, solo la primera vez",
        "fr": "Téléchargement de Maia, la première fois seulement",
        "de": "Maia wird heruntergeladen, nur beim ersten Mal",
        "it": "Download di Maia, solo la prima volta",
        "pt": "A transferir o Maia, só da primeira vez"
    },
    {
        "en": "You Checkmated",
        "es": "Diste jaque mate",
        "fr": "Vous avez fait échec et mat",
        "de": "Du hast Schachmatt gesetzt",
        "it": "Hai dato scacco matto",
        "pt": "Você deu xeque-mate"
    },
    {
        "en": "You Got Checkmated",
        "es": "Te dieron jaque mate",
        "fr": "Vous êtes échec et mat",
        "de": "Du wurdest schachmatt gesetzt",
        "it": "Hai subito scacco matto",
        "pt": "Você levou xeque-mate"
    },
    {
        "en": "Stalemate",
        "es": "Ahogado",
        "fr": "Pat",
        "de": "Patt",
        "it": "Stallo",
        "pt": "Afogamento"
    },
    {
        "en": "Draw",
        "es": "Tablas",
        "fr": "Nulle",
        "de": "Remis",
        "it": "Patta",
        "pt": "Empate"
    },
    {
        "en": "the same position three times",
        "es": "la misma posición tres veces",
        "fr": "la même position trois fois",
        "de": "dreimal dieselbe Stellung",
        "it": "la stessa posizione tre volte",
        "pt": "a mesma posição três vezes"
    },
    {
        "en": "not enough pieces to checkmate",
        "es": "no quedan piezas suficientes para dar mate",
        "fr": "pas assez de pièces pour mater",
        "de": "nicht genug Figuren zum Mattsetzen",
        "it": "pezzi insufficienti per dare matto",
        "pt": "peças insuficientes para dar xeque-mate"
    },
    {
        "en": "fifty moves without a capture or a pawn move",
        "es": "cincuenta jugadas sin captura ni movimiento de peón",
        "fr": "cinquante coups sans prise ni coup de pion",
        "de": "fünfzig Züge ohne Schlagen oder Bauernzug",
        "it": "cinquanta mosse senza catture né mosse di pedone",
        "pt": "cinquenta lances sem captura nem movimento de peão"
    },
    {
        "en": "What's New",
        "es": "Novedades",
        "fr": "Nouveautés",
        "de": "Neuigkeiten",
        "it": "Novità",
        "pt": "Novidades"
    },
    {
        "en": "No news right now.",
        "es": "No hay novedades por ahora.",
        "fr": "Pas de nouvelles pour le moment.",
        "de": "Gerade keine Neuigkeiten.",
        "it": "Nessuna novità per ora.",
        "pt": "Sem novidades por agora."
    },
    {
        "en": "Henry Feldman on Substack: news about Verbal Chess",
        "es": "Henry Feldman en Substack: novedades de Verbal Chess",
        "fr": "Henry Feldman sur Substack : les nouvelles de Verbal Chess",
        "de": "Henry Feldman auf Substack: Neuigkeiten zu Verbal Chess",
        "it": "Henry Feldman su Substack: novità su Verbal Chess",
        "pt": "Henry Feldman no Substack: novidades do Verbal Chess"
    },
    {
        "en": "Puzzles & Visualization",
        "es": "Problemas y visualización",
        "fr": "Problèmes et visualisation",
        "de": "Aufgaben & Visualisierung",
        "it": "Problemi e visualizzazione",
        "pt": "Problemas e visualização"
    },
    {
        "en": "Play Lichess",
        "es": "Jugar en Lichess",
        "fr": "Jouer sur Lichess",
        "de": "Auf Lichess spielen",
        "it": "Gioca su Lichess",
        "pt": "Jogar no Lichess"
    },
    {
        "en": "Play Stockfish and Maia",
        "es": "Juega contra Stockfish y Maia",
        "fr": "Jouez contre Stockfish et Maia",
        "de": "Spiele gegen Stockfish und Maia",
        "it": "Gioca contro Stockfish e Maia",
        "pt": "Jogue contra o Stockfish e o Maia"
    },
    {
        "en": "This puzzle is from before puzzles were kept in the history, so it can't be done over.",
        "es": "Este problema es de antes de que se guardaran en el historial, así que no se puede repetir.",
        "fr": "Ce problème date d'avant leur enregistrement dans l'historique : il ne peut pas être refait.",
        "de": "Diese Aufgabe stammt aus der Zeit, bevor Aufgaben im Verlauf gespeichert wurden, und kann nicht wiederholt werden.",
        "it": "Questo problema è di prima che venissero salvati nella cronologia, quindi non si può rifare.",
        "pt": "Este problema é de antes de serem guardados no histórico, por isso não pode ser repetido."
    },
    {
        "en": "Added to Do over: it comes first the next time you start puzzles, or tap Do Over Now.",
        "es": "Añadido a Repetir: saldrá primero la próxima vez que empieces problemas, o toca Repetir ahora.",
        "fr": "Ajouté à Refaire : il viendra en premier la prochaine fois que vous commencerez des problèmes, ou touchez Refaire maintenant.",
        "de": "Zu Wiederholen hinzugefügt: Sie kommt beim nächsten Start der Aufgaben zuerst, oder tippe auf Jetzt wiederholen.",
        "it": "Aggiunto a Rifai: verrà per primo la prossima volta che inizi i problemi, oppure tocca Rifai ora.",
        "pt": "Adicionado a Repetir: aparece primeiro da próxima vez que começar problemas, ou toque em Repetir agora."
    },
    {
        "en": "Taken off Do over.",
        "es": "Quitado de Repetir.",
        "fr": "Retiré de Refaire.",
        "de": "Aus Wiederholen entfernt.",
        "it": "Tolto da Rifai.",
        "pt": "Retirado de Repetir."
    },
    {
        "en": "Waiting",
        "es": "En espera",
        "fr": "En attente",
        "de": "Wartend",
        "it": "In attesa",
        "pt": "Em espera"
    },
    {
        "en": "Do Over Now",
        "es": "Repetir ahora",
        "fr": "Refaire maintenant",
        "de": "Jetzt wiederholen",
        "it": "Rifai ora",
        "pt": "Repetir agora"
    },
    {
        "en": "Challenge Players Everywhere",
        "es": "Desafía a jugadores de todo el mundo",
        "fr": "Défiez des joueurs du monde entier",
        "de": "Fordere Spieler überall heraus",
        "it": "Sfida giocatori ovunque",
        "pt": "Desafie jogadores de todo o mundo"
    },
    {
        "en": "Explore and Build Repertoires",
        "es": "Explora y crea repertorios",
        "fr": "Explorez et construisez des répertoires",
        "de": "Erkunde und baue Repertoires",
        "it": "Esplora e costruisci repertori",
        "pt": "Explore e construa repertórios"
    },
    {
        "en": "AI Persona",
        "es": "Personaje de la IA",
        "fr": "Persona de l'IA",
        "de": "KI-Persona",
        "it": "Persona dell'IA",
        "pt": "Persona da IA"
    },
    {
        "en": "Novice",
        "es": "Novato",
        "fr": "Novice",
        "de": "Neuling",
        "it": "Novizio",
        "pt": "Novato"
    },
    {
        "en": "Beginner",
        "es": "Principiante",
        "fr": "Débutant",
        "de": "Anfänger",
        "it": "Principiante",
        "pt": "Iniciante"
    },
    {
        "en": "Puzzle Rating",
        "es": "Rating de los problemas",
        "fr": "Classement des problèmes",
        "de": "Aufgabenwertung",
        "it": "Rating dei problemi",
        "pt": "Rating dos problemas"
    },
    {
        "en": "Puzzles will be randomly selected from this rating range",
        "es": "Los problemas se elegirán al azar dentro de este rango de rating",
        "fr": "Les problèmes seront choisis au hasard dans cette plage de classement",
        "de": "Aufgaben werden zufällig aus diesem Wertungsbereich gewählt",
        "it": "I problemi saranno scelti a caso in questo intervallo di rating",
        "pt": "Os problemas serão escolhidos ao acaso nesta faixa de rating"
    },
    {
        "en": "Starting Rating",
        "es": "Rating inicial",
        "fr": "Classement de départ",
        "de": "Startwertung",
        "it": "Rating iniziale",
        "pt": "Rating inicial"
    },
    {
        "en": "White's Pieces",
        "es": "Piezas blancas",
        "fr": "Pièces blanches",
        "de": "Weiße Figuren",
        "it": "Pezzi bianchi",
        "pt": "Peças brancas"
    },
    {
        "en": "Black's Pieces",
        "es": "Piezas negras",
        "fr": "Pièces noires",
        "de": "Schwarze Figuren",
        "it": "Pezzi neri",
        "pt": "Peças pretas"
    },
    {
        "en": "Yes - show all moves above the cutoff percentage",
        "es": "Sí: mostrar todas las jugadas por encima del porcentaje mínimo",
        "fr": "Oui : montrer tous les coups au-dessus du pourcentage minimum",
        "de": "Ja – alle Züge über dem Mindestprozentsatz zeigen",
        "it": "Sì: mostra tutte le mosse sopra la percentuale minima",
        "pt": "Sim: mostrar todos os lances acima da percentagem mínima"
    },
    {
        "en": "No - show only the moves in the tree",
        "es": "No: mostrar solo las jugadas del árbol",
        "fr": "Non : montrer seulement les coups de l'arbre",
        "de": "Nein – nur die Züge im Baum zeigen",
        "it": "No: mostra solo le mosse nell'albero",
        "pt": "Não: mostrar só os lances da árvore"
    },
    {
        "en": "Save/Load User Data File",
        "es": "Guardar/cargar archivo de datos de usuario",
        "fr": "Enregistrer/charger le fichier de données",
        "de": "Benutzerdaten-Datei speichern/laden",
        "it": "Salva/carica file dei dati utente",
        "pt": "Guardar/carregar ficheiro de dados do utilizador"
    },
    {
        "en": "Dropbox Sync",
        "es": "Sincronización con Dropbox",
        "fr": "Synchronisation Dropbox",
        "de": "Dropbox-Synchronisierung",
        "it": "Sincronizzazione Dropbox",
        "pt": "Sincronização com o Dropbox"
    },
    {
        "en": "Sign in and get my data",
        "es": "Iniciar sesión y obtener mis datos",
        "fr": "Se connecter et récupérer mes données",
        "de": "Anmelden und meine Daten holen",
        "it": "Accedi e prendi i miei dati",
        "pt": "Iniciar sessão e obter os meus dados"
    },
    {
        "en": "Make a backup or manually move results to another device",
        "es": "Haz una copia de seguridad o pasa tus resultados a otro dispositivo a mano",
        "fr": "Faites une sauvegarde ou déplacez vos résultats vers un autre appareil à la main",
        "de": "Mach eine Sicherung oder übertrage deine Ergebnisse von Hand auf ein anderes Gerät",
        "it": "Fai un backup o sposta a mano i risultati su un altro dispositivo",
        "pt": "Faça uma cópia de segurança ou passe os resultados para outro dispositivo à mão"
    },
    {
        "en": "Keeps your devices up to date",
        "es": "Mantiene tus dispositivos al día",
        "fr": "Garde vos appareils à jour",
        "de": "Hält deine Geräte auf dem neuesten Stand",
        "it": "Tiene aggiornati i tuoi dispositivi",
        "pt": "Mantém os seus dispositivos atualizados"
    },
    {
        "en": "Your repertoires from ChessVis",
        "es": "Tus repertorios de ChessVis",
        "fr": "Vos répertoires de ChessVis",
        "de": "Deine Repertoires von ChessVis",
        "it": "I tuoi repertori da ChessVis",
        "pt": "Os seus repertórios do ChessVis"
    },
    {
        "en": "This device",
        "es": "Este dispositivo",
        "fr": "Cet appareil",
        "de": "Dieses Gerät",
        "it": "Questo dispositivo",
        "pt": "Este dispositivo"
    },
    {
        "en": "Connected to Dropbox",
        "es": "Conectado a Dropbox",
        "fr": "Connecté à Dropbox",
        "de": "Mit Dropbox verbunden",
        "it": "Connesso a Dropbox",
        "pt": "Ligado ao Dropbox"
    },
    {
        "en": "Take Back",
        "es": "Deshacer",
        "fr": "Reprendre",
        "de": "Zurücknehmen",
        "it": "Annulla",
        "pt": "Desfazer"
    },
    {
        "en": "Exploring from",
        "es": "Explorando desde",
        "fr": "Exploration depuis",
        "de": "Erkunden ab",
        "it": "Esplorazione da",
        "pt": "A explorar a partir de"
    },
    {
        "en": "the start",
        "es": "el inicio",
        "fr": "le début",
        "de": "dem Anfang",
        "it": "l'inizio",
        "pt": "o início"
    },
    {
        "en": "Make a move on the board, or tap one of Stockfish's.",
        "es": "Haz una jugada en el tablero o toca una de las de Stockfish.",
        "fr": "Jouez un coup sur l'échiquier, ou touchez un de ceux de Stockfish.",
        "de": "Mach einen Zug auf dem Brett oder tippe auf einen von Stockfish.",
        "it": "Fai una mossa sulla scacchiera o tocca una di quelle di Stockfish.",
        "pt": "Faça um lance no tabuleiro ou toque num dos do Stockfish."
    },
    {
        "en": "Stockfish is thinking",
        "es": "Stockfish está pensando",
        "fr": "Stockfish réfléchit",
        "de": "Stockfish denkt nach",
        "it": "Stockfish sta pensando",
        "pt": "O Stockfish está a pensar"
    },
    {
        "en": "Scores are for White: + White is better, - Black is better.",
        "es": "Las valoraciones son para las blancas: + mejor para las blancas, - mejor para las negras.",
        "fr": "Les évaluations sont pour les Blancs : + les Blancs sont mieux, - les Noirs sont mieux.",
        "de": "Bewertungen aus Sicht von Weiß: + Weiß steht besser, - Schwarz steht besser.",
        "it": "I punteggi sono per il Bianco: + meglio il Bianco, - meglio il Nero.",
        "pt": "As avaliações são para as brancas: + melhor para as brancas, - melhor para as pretas."
    },
    {
        "en": "Your repertoires, puzzle history, games and Visualization history from ChessVis.com and Verbal Chess Classic. Repertoires come in as \"Name (ChessVis)\"; a copy you edit here becomes your own. Do it again any time: only what's new comes in. Your settings here stay as they are.",
        "es": "Tus repertorios, historial de problemas, partidas e historial de visualización de ChessVis.com y Verbal Chess Classic. Los repertorios llegan como \"Nombre (ChessVis)\"; una copia que edites aquí pasa a ser tuya. Hazlo de nuevo cuando quieras: solo llega lo nuevo. Tus ajustes de aquí no cambian.",
        "fr": "Vos répertoires, historique de problèmes, parties et historique de visualisation de ChessVis.com et Verbal Chess Classic. Les répertoires arrivent sous le nom « Nom (ChessVis) » ; une copie que vous modifiez ici devient la vôtre. Recommencez quand vous voulez : seules les nouveautés arrivent. Vos réglages ici ne changent pas.",
        "de": "Deine Repertoires, dein Aufgabenverlauf, deine Partien und dein Visualisierungsverlauf von ChessVis.com und Verbal Chess Classic. Repertoires kommen als „Name (ChessVis)“; eine Kopie, die du hier bearbeitest, gehört dann dir. Wiederhole es jederzeit: Nur Neues kommt dazu. Deine Einstellungen hier bleiben, wie sie sind.",
        "it": "I tuoi repertori, la cronologia dei problemi, le partite e la cronologia della visualizzazione da ChessVis.com e Verbal Chess Classic. I repertori arrivano come \"Nome (ChessVis)\"; una copia che modifichi qui diventa tua. Ripeti quando vuoi: arriva solo ciò che è nuovo. Le tue impostazioni qui restano come sono.",
        "pt": "Os seus repertórios, histórico de problemas, partidas e histórico de visualização do ChessVis.com e do Verbal Chess Classic. Os repertórios chegam como \"Nome (ChessVis)\"; uma cópia que editar aqui passa a ser sua. Repita quando quiser: só chega o que é novo. As suas definições aqui ficam como estão."
    },
    {
        "en": "Import repertoires and history files",
        "es": "Importar repertorios e historiales",
        "fr": "Importer les répertoires et les historiques",
        "de": "Repertoires und Verläufe importieren",
        "it": "Importa repertori e cronologie",
        "pt": "Importar repertórios e históricos"
    },
    {
        "en": "Everything here is up to date with ChessVis.",
        "es": "Todo aquí está al día con ChessVis.",
        "fr": "Tout ici est à jour avec ChessVis.",
        "de": "Hier ist alles auf dem Stand von ChessVis.",
        "it": "Qui è tutto aggiornato con ChessVis.",
        "pt": "Aqui está tudo atualizado com o ChessVis."
    },
    {
        "en": "Puzzles tried",
        "es": "Problemas intentados",
        "fr": "Problèmes essayés",
        "de": "Versuchte Aufgaben",
        "it": "Problemi provati",
        "pt": "Problemas tentados"
    },
    {
        "en": "in Puzzle History",
        "es": "en el historial de problemas",
        "fr": "dans l'historique des problèmes",
        "de": "im Aufgabenverlauf",
        "it": "nella cronologia dei problemi",
        "pt": "no histórico de problemas"
    },
    {
        "en": "in Game History",
        "es": "en el historial de partidas",
        "fr": "dans l'historique des parties",
        "de": "im Partienverlauf",
        "it": "nella cronologia delle partite",
        "pt": "no histórico de partidas"
    },
    {
        "en": "Visualization runs",
        "es": "Sesiones de visualización",
        "fr": "Séances de visualisation",
        "de": "Visualisierungsdurchgänge",
        "it": "Sessioni di visualizzazione",
        "pt": "Sessões de visualização"
    },
    {
        "en": "Games",
        "es": "Partidas",
        "fr": "Parties",
        "de": "Partien",
        "it": "Partite",
        "pt": "Partidas"
    },
    {
        "en": "Timed Puzzle Visualization",
        "es": "Visualización de problemas cronometrada",
        "fr": "Visualisation de problèmes chronométrée",
        "de": "Aufgaben-Visualisierung auf Zeit",
        "it": "Visualizzazione dei problemi a tempo",
        "pt": "Visualização de problemas cronometrada"
    },
    {
        "en": "Audio Context error. If you're using the 'Chrome' browser on Android, please try another browser. 'Verbal Chess' won't respond to voice commands but you can still tap and click",
        "es": "Error de contexto de audio. Si usas el navegador 'Chrome' en Android, prueba otro navegador. 'Verbal Chess' no responderá a los comandos de voz, pero puedes seguir tocando y haciendo clic",
        "fr": "Erreur de contexte audio. Si vous utilisez le navigateur 'Chrome' sur Android, essayez un autre navigateur. 'Verbal Chess' ne répondra pas aux commandes vocales, mais vous pouvez toujours toucher et cliquer",
        "de": "Audio-Kontext-Fehler. Wenn du den Browser 'Chrome' auf Android verwendest, probiere bitte einen anderen Browser. 'Verbal Chess' reagiert nicht auf Sprachbefehle, aber du kannst weiterhin tippen und klicken",
        "it": "Errore del contesto audio. Se usi il browser 'Chrome' su Android, prova un altro browser. 'Verbal Chess' non risponderà ai comandi vocali, ma puoi comunque toccare e fare clic",
        "pt": "Erro de contexto de áudio. Se estiver a usar o navegador 'Chrome' no Android, experimente outro navegador. O 'Verbal Chess' não responderá a comandos de voz, mas pode continuar a tocar e clicar"
    },
    {
        "en": "Your Data, Sync & Connections",
        "es": "Tus datos, sincronización y conexiones",
        "fr": "Vos données, synchronisation et connexions",
        "de": "Deine Daten, Sync & Verbindungen",
        "it": "I tuoi dati, sincronizzazione e connessioni",
        "pt": "Os seus dados, sincronização e ligações"
    },
    {
        "en": "The name your other devices will see.",
        "es": "El nombre que verán tus otros dispositivos.",
        "fr": "Le nom que verront vos autres appareils.",
        "de": "Der Name, den deine anderen Geräte sehen.",
        "it": "Il nome che vedranno i tuoi altri dispositivi.",
        "pt": "O nome que os seus outros dispositivos vão ver."
    },
    {
        "en": "Save my data to a file",
        "es": "Guardar mis datos en un archivo",
        "fr": "Enregistrer mes données dans un fichier",
        "de": "Meine Daten in einer Datei speichern",
        "it": "Salva i miei dati in un file",
        "pt": "Guardar os meus dados num ficheiro"
    },
    {
        "en": "A backup, or to move your data to another device.",
        "es": "Una copia de seguridad, o para pasar tus datos a otro dispositivo.",
        "fr": "Une sauvegarde, ou pour déplacer vos données vers un autre appareil.",
        "de": "Eine Sicherung oder um deine Daten auf ein anderes Gerät zu bringen.",
        "it": "Un backup, o per spostare i tuoi dati su un altro dispositivo.",
        "pt": "Uma cópia de segurança, ou para passar os seus dados para outro dispositivo."
    },
    {
        "en": "Usage & Error Reports",
        "es": "Informes de uso y de errores",
        "fr": "Rapports d'utilisation et d'erreurs",
        "de": "Nutzungs- & Fehlerberichte",
        "it": "Dati di utilizzo e segnalazioni di errori",
        "pt": "Relatórios de utilização e de erros"
    },
    {
        "en": "Send anonymous usage and error reports",
        "es": "Enviar informes anónimos de uso y de errores",
        "fr": "Envoyer des rapports anonymes d'utilisation et d'erreurs",
        "de": "Anonyme Nutzungs- und Fehlerberichte senden",
        "it": "Invia dati di utilizzo anonimi e segnalazioni di errori",
        "pt": "Enviar relatórios anónimos de utilização e de erros"
    },
    {
        "en": "Anonymous usage reports show me which parts of the program are used most, so I can spend my time there. They have no name and nothing that says which device. Error reports help me find the last obscure problems. You can turn both off here at any time.",
        "es": "Los informes anónimos de uso me muestran qué partes del programa se usan más, para dedicarles mi tiempo. No llevan ningún nombre ni nada que indique qué dispositivo es. Los informes de errores me ayudan a encontrar los últimos problemas poco frecuentes. Puedes desactivar ambos aquí en cualquier momento.",
        "fr": "Les rapports anonymes d'utilisation me montrent quelles parties du programme sont les plus utilisées, pour que j'y consacre mon temps. Ils ne contiennent aucun nom ni rien qui indique de quel appareil il s'agit. Les rapports d'erreurs m'aident à trouver les derniers problèmes rares. Vous pouvez désactiver les deux ici à tout moment.",
        "de": "Anonyme Nutzungsberichte zeigen mir, welche Teile des Programms am meisten benutzt werden, damit ich meine Zeit dort einsetzen kann. Sie enthalten keinen Namen und keinen Hinweis darauf, welches Gerät es ist. Fehlerberichte helfen mir, die letzten seltenen Probleme zu finden. Du kannst beides hier jederzeit ausschalten.",
        "it": "I dati di utilizzo anonimi mi mostrano quali parti del programma sono le più usate, così posso dedicarvi il mio tempo. Non contengono alcun nome né nulla che indichi quale dispositivo sia. Le segnalazioni di errori mi aiutano a trovare gli ultimi problemi rari. Puoi disattivare entrambi qui in qualsiasi momento.",
        "pt": "Os relatórios anónimos de utilização mostram-me quais as partes do programa mais usadas, para que eu lhes dedique o meu tempo. Não têm nome nem nada que indique qual é o dispositivo. Os relatórios de erros ajudam-me a encontrar os últimos problemas raros. Pode desativar ambos aqui em qualquer altura."
    },
    {
        "en": "Stop sending them",
        "es": "Dejar de enviarlos",
        "fr": "Ne plus les envoyer",
        "de": "Nicht mehr senden",
        "it": "Non inviarli più",
        "pt": "Deixar de os enviar"
    },
    {
        "en": "Send them again",
        "es": "Volver a enviarlos",
        "fr": "Les envoyer à nouveau",
        "de": "Wieder senden",
        "it": "Inviarli di nuovo",
        "pt": "Voltar a enviá-los"
    },
    {
        "en": "Verify Move ?",
        "es": "¿Verificar la jugada?",
        "fr": "Vérifier le coup ?",
        "de": "Zug bestätigen?",
        "it": "Verificare la mossa?",
        "pt": "Verificar a jogada?"
    },
    {
        "en": "Verify Move",
        "es": "Verificar la jugada",
        "fr": "Vérifier le coup",
        "de": "Zug bestätigen",
        "it": "Verificare la mossa",
        "pt": "Verificar a jogada"
    },
    {
        "en": "Not sent",
        "es": "No enviada",
        "fr": "Non envoyé",
        "de": "Nicht gesendet",
        "it": "Non inviata",
        "pt": "Não enviada"
    },
    // draw offers on the Lichess play screen (LichessPlayView.vue). The first word of the three
    // button labels is the word that is said: "command draw"
    {
        "en": "Draw - Offer?",
        "es": "Tablas - ¿Ofrecer?",
        "fr": "Nul - Proposer ?",
        "de": "Remis - Anbieten?",
        "it": "Patta - Offrire?",
        "pt": "Empate - Oferecer?"
    },
    {
        "en": "Draw - Sent",
        "es": "Tablas - Ofrecidas",
        "fr": "Nul - Proposé",
        "de": "Remis - Angeboten",
        "it": "Patta - Offerta",
        "pt": "Empate - Oferecido"
    },
    {
        "en": "Draw - Accept?",
        "es": "Tablas - ¿Aceptar?",
        "fr": "Nul - Accepter ?",
        "de": "Remis - Annehmen?",
        "it": "Patta - Accettare?",
        "pt": "Empate - Aceitar?"
    },
    {
        "en": "Offer Draw?",
        "es": "¿Ofrecer tablas?",
        "fr": "Proposer la nulle ?",
        "de": "Remis anbieten?",
        "it": "Offrire la patta?",
        "pt": "Oferecer empate?"
    },
    {
        "en": "Accept Draw?",
        "es": "¿Aceptar las tablas?",
        "fr": "Accepter la nulle ?",
        "de": "Remis annehmen?",
        "it": "Accettare la patta?",
        "pt": "Aceitar o empate?"
    },
    {
        "en": "Your opponent offers a draw",
        "es": "Tu oponente ofrece tablas",
        "fr": "Votre adversaire propose la nulle",
        "de": "Dein Gegner bietet Remis an",
        "it": "Il tuo avversario offre la patta",
        "pt": "Seu oponente oferece empate"
    },
    {
        "en": "Draw offer sent",
        "es": "Oferta de tablas enviada",
        "fr": "Proposition de nulle envoyée",
        "de": "Remisangebot gesendet",
        "it": "Offerta di patta inviata",
        "pt": "Oferta de empate enviada"
    },
    {
        "en": "Your draw offer was declined",
        "es": "Tu oferta de tablas fue rechazada",
        "fr": "Votre proposition de nulle a été refusée",
        "de": "Dein Remisangebot wurde abgelehnt",
        "it": "La tua offerta di patta è stata rifiutata",
        "pt": "Sua oferta de empate foi recusada"
    },
    {
        "en": "Draw declined",
        "es": "Tablas rechazadas",
        "fr": "Nulle refusée",
        "de": "Remis abgelehnt",
        "it": "Patta rifiutata",
        "pt": "Empate recusado"
    },
    {
        "en": "The draw offer was not sent. It may be too soon: 10 moves by each side are needed between offers.",
        "es": "La oferta de tablas no se envió. Puede ser demasiado pronto: hacen falta 10 jugadas de cada bando entre ofertas.",
        "fr": "La proposition de nulle n'a pas été envoyée. C'est peut-être trop tôt : il faut 10 coups de chaque côté entre deux propositions.",
        "de": "Das Remisangebot wurde nicht gesendet. Vielleicht ist es zu früh: Zwischen zwei Angeboten sind 10 Züge von jeder Seite nötig.",
        "it": "L'offerta di patta non è stata inviata. Forse è troppo presto: servono 10 mosse per parte tra un'offerta e l'altra.",
        "pt": "A oferta de empate não foi enviada. Pode ser cedo demais: são necessários 10 lances de cada lado entre ofertas."
    },
    {
        "en": "The draw request was refused",
        "es": "La solicitud de tablas fue rechazada",
        "fr": "La demande de nulle a été refusée",
        "de": "Die Remisanfrage wurde abgelehnt",
        "it": "La richiesta di patta è stata rifiutata",
        "pt": "O pedido de empate foi recusado"
    },
    {
        "en": "Usage and error reports are sent from this device again.",
        "es": "Los informes de uso y de errores vuelven a enviarse desde este dispositivo.",
        "fr": "Les rapports d'utilisation et d'erreurs sont de nouveau envoyés depuis cet appareil.",
        "de": "Die Nutzungs- und Fehlerberichte werden von diesem Gerät wieder gesendet.",
        "it": "I dati di utilizzo e le segnalazioni di errori vengono di nuovo inviati da questo dispositivo.",
        "pt": "Os relatórios de utilização e de erros voltam a ser enviados a partir deste dispositivo."
    },
    {
        "en": "Usage and error reports are no longer sent from this device.",
        "es": "Los informes de uso y de errores ya no se envían desde este dispositivo.",
        "fr": "Les rapports d'utilisation et d'erreurs ne sont plus envoyés depuis cet appareil.",
        "de": "Die Nutzungs- und Fehlerberichte werden von diesem Gerät nicht mehr gesendet.",
        "it": "I dati di utilizzo e le segnalazioni di errori non vengono più inviati da questo dispositivo.",
        "pt": "Os relatórios de utilização e de erros já não são enviados a partir deste dispositivo."
    },
    {
        "en": "Load data from a file",
        "es": "Cargar datos desde un archivo",
        "fr": "Charger des données depuis un fichier",
        "de": "Daten aus einer Datei laden",
        "it": "Carica dati da un file",
        "pt": "Carregar dados de um ficheiro"
    },
    {
        "en": "Adds the puzzles, games and history from a file saved on another device. For settings, the more recent change wins.",
        "es": "Añade los problemas, partidas e historial de un archivo guardado en otro dispositivo. En los ajustes, gana el cambio más reciente.",
        "fr": "Ajoute les problèmes, parties et historiques d'un fichier enregistré sur un autre appareil. Pour les réglages, la modification la plus récente l'emporte.",
        "de": "Fügt die Aufgaben, Partien und Verläufe aus einer auf einem anderen Gerät gespeicherten Datei hinzu. Bei Einstellungen gilt die neuere Änderung.",
        "it": "Aggiunge problemi, partite e cronologia da un file salvato su un altro dispositivo. Per le impostazioni vale la modifica più recente.",
        "pt": "Adiciona os problemas, partidas e histórico de um ficheiro guardado noutro dispositivo. Nas definições, prevalece a alteração mais recente."
    },
    {
        "en": "Sync with Dropbox",
        "es": "Sincronizar con Dropbox",
        "fr": "Synchroniser avec Dropbox",
        "de": "Mit Dropbox synchronisieren",
        "it": "Sincronizza con Dropbox",
        "pt": "Sincronizar com o Dropbox"
    },
    {
        "en": "Keeps your data in Apps/Verbal Chess in your own Dropbox, so every device you connect stays up to date by itself.",
        "es": "Guarda tus datos en Apps/Verbal Chess de tu propio Dropbox, para que cada dispositivo que conectes se mantenga al día por sí solo.",
        "fr": "Garde vos données dans Apps/Verbal Chess de votre propre Dropbox, pour que chaque appareil connecté reste à jour tout seul.",
        "de": "Speichert deine Daten unter Apps/Verbal Chess in deiner eigenen Dropbox, damit jedes verbundene Gerät von selbst aktuell bleibt.",
        "it": "Conserva i tuoi dati in Apps/Verbal Chess nel tuo Dropbox, così ogni dispositivo collegato resta aggiornato da solo.",
        "pt": "Guarda os seus dados em Apps/Verbal Chess no seu próprio Dropbox, para que cada dispositivo ligado se mantenha atualizado sozinho."
    },
    {
        "en": "Sync now",
        "es": "Sincronizar ahora",
        "fr": "Synchroniser maintenant",
        "de": "Jetzt synchronisieren",
        "it": "Sincronizza ora",
        "pt": "Sincronizar agora"
    },
    {
        "en": "Disconnect Dropbox",
        "es": "Desconectar Dropbox",
        "fr": "Déconnecter Dropbox",
        "de": "Dropbox trennen",
        "it": "Disconnetti Dropbox",
        "pt": "Desligar o Dropbox"
    },
    {
        "en": "Stops syncing on this device. Your data stays here and in your Dropbox.",
        "es": "Deja de sincronizar en este dispositivo. Tus datos se quedan aquí y en tu Dropbox.",
        "fr": "Arrête la synchronisation sur cet appareil. Vos données restent ici et dans votre Dropbox.",
        "de": "Beendet die Synchronisierung auf diesem Gerät. Deine Daten bleiben hier und in deiner Dropbox.",
        "it": "Interrompe la sincronizzazione su questo dispositivo. I tuoi dati restano qui e nel tuo Dropbox.",
        "pt": "Deixa de sincronizar neste dispositivo. Os seus dados ficam aqui e no seu Dropbox."
    },
    {
        "en": "Last synced",
        "es": "Última sincronización",
        "fr": "Dernière synchronisation",
        "de": "Zuletzt synchronisiert",
        "it": "Ultima sincronizzazione",
        "pt": "Última sincronização"
    },
    {
        "en": "Devices",
        "es": "Dispositivos",
        "fr": "Appareils",
        "de": "Geräte",
        "it": "Dispositivi",
        "pt": "Dispositivos"
    },
    {
        "en": "Connecting to Dropbox",
        "es": "Conectando con Dropbox",
        "fr": "Connexion à Dropbox",
        "de": "Verbindung mit Dropbox",
        "it": "Connessione a Dropbox",
        "pt": "A ligar ao Dropbox"
    },
    {
        "en": "Syncing with Dropbox",
        "es": "Sincronizando con Dropbox",
        "fr": "Synchronisation avec Dropbox",
        "de": "Synchronisierung mit Dropbox",
        "it": "Sincronizzazione con Dropbox",
        "pt": "A sincronizar com o Dropbox"
    },
    {
        "en": "Connected to Dropbox.",
        "es": "Conectado a Dropbox.",
        "fr": "Connecté à Dropbox.",
        "de": "Mit Dropbox verbunden.",
        "it": "Connesso a Dropbox.",
        "pt": "Ligado ao Dropbox."
    },
    {
        "en": "Synced",
        "es": "Sincronizado",
        "fr": "Synchronisé",
        "de": "Synchronisiert",
        "it": "Sincronizzato",
        "pt": "Sincronizado"
    },
    {
        "en": "changes from your other devices",
        "es": "cambios de tus otros dispositivos",
        "fr": "modifications de vos autres appareils",
        "de": "Änderungen von deinen anderen Geräten",
        "it": "modifiche dagli altri dispositivi",
        "pt": "alterações dos seus outros dispositivos"
    },
    {
        "en": "sent from this one",
        "es": "enviados desde este",
        "fr": "envoyées depuis celui-ci",
        "de": "von diesem gesendet",
        "it": "inviate da questo",
        "pt": "enviadas deste"
    },
    {
        "en": "Restarting to use the new settings",
        "es": "Reiniciando para usar los nuevos ajustes",
        "fr": "Redémarrage pour utiliser les nouveaux réglages",
        "de": "Neustart, um die neuen Einstellungen zu verwenden",
        "it": "Riavvio per usare le nuove impostazioni",
        "pt": "A reiniciar para usar as novas definições"
    },
    {
        "en": "On this device",
        "es": "En este dispositivo",
        "fr": "Sur cet appareil",
        "de": "Auf diesem Gerät",
        "it": "Su questo dispositivo",
        "pt": "Neste dispositivo"
    },
    {
        "en": "data from",
        "es": "datos de",
        "fr": "données de",
        "de": "Daten von",
        "it": "dati da",
        "pt": "dados de"
    },
    {
        "en": "Opening Dropbox",
        "es": "Abriendo Dropbox",
        "fr": "Ouverture de Dropbox",
        "de": "Dropbox wird geöffnet",
        "it": "Apertura di Dropbox",
        "pt": "A abrir o Dropbox"
    },
    {
        "en": "Dropbox is disconnected on this device. Your data is still here and in your Dropbox.",
        "es": "Dropbox está desconectado en este dispositivo. Tus datos siguen aquí y en tu Dropbox.",
        "fr": "Dropbox est déconnecté sur cet appareil. Vos données sont toujours ici et dans votre Dropbox.",
        "de": "Dropbox ist auf diesem Gerät getrennt. Deine Daten sind weiterhin hier und in deiner Dropbox.",
        "it": "Dropbox è disconnesso su questo dispositivo. I tuoi dati sono ancora qui e nel tuo Dropbox.",
        "pt": "O Dropbox está desligado neste dispositivo. Os seus dados continuam aqui e no seu Dropbox."
    },
    {
        "en": "This device is now called",
        "es": "Este dispositivo ahora se llama",
        "fr": "Cet appareil s'appelle maintenant",
        "de": "Dieses Gerät heißt jetzt",
        "it": "Questo dispositivo ora si chiama",
        "pt": "Este dispositivo chama-se agora"
    },
    {
        "en": "Saved",
        "es": "Guardado",
        "fr": "Enregistré",
        "de": "Gespeichert",
        "it": "Salvato",
        "pt": "Guardado"
    },
    {
        "en": "Not saved.",
        "es": "No guardado.",
        "fr": "Non enregistré.",
        "de": "Nicht gespeichert.",
        "it": "Non salvato.",
        "pt": "Não guardado."
    },
    {
        "en": "The file could not be saved.",
        "es": "No se pudo guardar el archivo.",
        "fr": "Le fichier n'a pas pu être enregistré.",
        "de": "Die Datei konnte nicht gespeichert werden.",
        "it": "Impossibile salvare il file.",
        "pt": "Não foi possível guardar o ficheiro."
    },
    {
        "en": "Saved to your downloads",
        "es": "Guardado en tus descargas",
        "fr": "Enregistré dans vos téléchargements",
        "de": "In deinen Downloads gespeichert",
        "it": "Salvato nei tuoi download",
        "pt": "Guardado nas suas transferências"
    },
    {
        "en": "Everything in that file is already on this device.",
        "es": "Todo lo de ese archivo ya está en este dispositivo.",
        "fr": "Tout le contenu de ce fichier est déjà sur cet appareil.",
        "de": "Alles aus dieser Datei ist bereits auf diesem Gerät.",
        "it": "Tutto il contenuto di quel file è già su questo dispositivo.",
        "pt": "Tudo o que está nesse ficheiro já está neste dispositivo."
    },
    {
        "en": "Added",
        "es": "Añadidos",
        "fr": "Ajouté",
        "de": "Hinzugefügt",
        "it": "Aggiunte",
        "pt": "Adicionadas"
    },
    {
        "en": "changes from",
        "es": "cambios de",
        "fr": "modifications de",
        "de": "Änderungen von",
        "it": "modifiche da",
        "pt": "alterações de"
    },
    {
        "en": "another device",
        "es": "otro dispositivo",
        "fr": "un autre appareil",
        "de": "einem anderen Gerät",
        "it": "un altro dispositivo",
        "pt": "outro dispositivo"
    },
    {
        "en": "Restarting to use them",
        "es": "Reiniciando para usarlos",
        "fr": "Redémarrage pour les utiliser",
        "de": "Neustart, um sie zu verwenden",
        "it": "Riavvio per usarle",
        "pt": "A reiniciar para as usar"
    },
    {
        "en": "That isn't a Verbal Chess data file.",
        "es": "Ese no es un archivo de datos de Verbal Chess.",
        "fr": "Ce n'est pas un fichier de données Verbal Chess.",
        "de": "Das ist keine Verbal-Chess-Datendatei.",
        "it": "Non è un file di dati di Verbal Chess.",
        "pt": "Esse não é um ficheiro de dados do Verbal Chess."
    },
    {
        "en": "The file could not be loaded.",
        "es": "No se pudo cargar el archivo.",
        "fr": "Le fichier n'a pas pu être chargé.",
        "de": "Die Datei konnte nicht geladen werden.",
        "it": "Impossibile caricare il file.",
        "pt": "Não foi possível carregar o ficheiro."
    },
    {
        "en": "Type the new name, then Save.",
        "es": "Escribe el nuevo nombre y luego Guardar.",
        "fr": "Tapez le nouveau nom, puis Enregistrer.",
        "de": "Gib den neuen Namen ein, dann Speichern.",
        "it": "Scrivi il nuovo nome, poi Salva.",
        "pt": "Escreva o novo nome e depois Guardar."
    },
    {
        "en": "Tap Load data from a file, then choose the file.",
        "es": "Toca Cargar datos desde un archivo y elige el archivo.",
        "fr": "Touchez Charger des données depuis un fichier, puis choisissez le fichier.",
        "de": "Tippe auf Daten aus einer Datei laden und wähle dann die Datei.",
        "it": "Tocca Carica dati da un file, poi scegli il file.",
        "pt": "Toque em Carregar dados de um ficheiro e escolha o ficheiro."
    },
    {
        "en": "Lichess didn't take that. The challenge may have been withdrawn.",
        "es": "Lichess no lo aceptó. Puede que el desafío se haya retirado.",
        "fr": "Lichess ne l'a pas accepté. Le défi a peut-être été retiré.",
        "de": "Lichess hat das nicht angenommen. Die Herausforderung wurde vielleicht zurückgezogen.",
        "it": "Lichess non l'ha accettato. La sfida potrebbe essere stata ritirata.",
        "pt": "O Lichess não aceitou. O desafio pode ter sido retirado."
    },
    {
        "en": "For the best experience on iPhone and iPad, open verbalchess.github.io in Safari and add it to your Home Screen.",
        "es": "Para la mejor experiencia en iPhone y iPad, abre verbalchess.github.io en Safari y añádelo a tu pantalla de inicio.",
        "fr": "Pour une meilleure expérience sur iPhone et iPad, ouvrez verbalchess.github.io dans Safari et ajoutez-le à votre écran d'accueil.",
        "de": "Für die beste Erfahrung auf iPhone und iPad öffne verbalchess.github.io in Safari und füge es zu deinem Home-Bildschirm hinzu.",
        "it": "Per la migliore esperienza su iPhone e iPad, apri verbalchess.github.io in Safari e aggiungilo alla schermata Home.",
        "pt": "Para a melhor experiência no iPhone e iPad, abra verbalchess.github.io no Safari e adicione-o ao ecrã principal."
    },
    {
        "en": "Use it where you want: Android, iOS, web",
        "es": "Úsalo donde quieras: Android, iOS, web",
        "fr": "Utilisez-le où vous voulez : Android, iOS, web",
        "de": "Nutze es, wo du willst: Android, iOS, Web",
        "it": "Usalo dove vuoi: Android, iOS, web",
        "pt": "Use onde quiser: Android, iOS, web"
    },
    {
        "en": "Free, by voice or touch, in six languages",
        "es": "Gratis, con la voz o tocando, en seis idiomas",
        "fr": "Gratuit, à la voix ou au toucher, en six langues",
        "de": "Kostenlos, per Stimme oder Tippen, in sechs Sprachen",
        "it": "Gratis, con la voce o toccando, in sei lingue",
        "pt": "Grátis, por voz ou toque, em seis línguas"
    },
    {
        "en": "On the web, start right here:",
        "es": "En la web, empieza aquí mismo:",
        "fr": "Sur le web, commencez ici :",
        "de": "Im Web gleich hier starten:",
        "it": "Sul web, inizia da qui:",
        "pt": "Na web, comece aqui:"
    },
    {
        "en": "We recommend this web version: it gets the newest features first.",
        "es": "Recomendamos esta versión web: recibe primero las novedades.",
        "fr": "Nous recommandons cette version web : elle reçoit les nouveautés en premier.",
        "de": "Wir empfehlen diese Webversion: Sie bekommt neue Funktionen zuerst.",
        "it": "Consigliamo questa versione web: riceve per prima le novità.",
        "pt": "Recomendamos esta versão web: recebe primeiro as novidades."
    },
    {
        "en": "The opening explorer's data isn't published yet.",
        "es": "Los datos del explorador de aperturas aún no están publicados.",
        "fr": "Les données de l'explorateur d'ouvertures ne sont pas encore publiées.",
        "de": "Die Daten des Eröffnungsexplorers sind noch nicht veröffentlicht.",
        "it": "I dati dell'esploratore di aperture non sono ancora pubblicati.",
        "pt": "Os dados do explorador de aberturas ainda não foram publicados."
    },
    {
        "en": "The opening explorer needs the internet the first time you look at a position.",
        "es": "El explorador de aperturas necesita internet la primera vez que miras una posición.",
        "fr": "L'explorateur d'ouvertures a besoin d'internet la première fois que vous regardez une position.",
        "de": "Der Eröffnungsexplorer braucht beim ersten Ansehen einer Stellung Internet.",
        "it": "L'esploratore di aperture ha bisogno di internet la prima volta che guardi una posizione.",
        "pt": "O explorador de aberturas precisa de internet na primeira vez que vê uma posição."
    },
    {
        "en": "This position isn't on the device yet. It needs the internet once.",
        "es": "Esta posición aún no está en el dispositivo. Necesita internet una vez.",
        "fr": "Cette position n'est pas encore sur l'appareil. Il faut internet une fois.",
        "de": "Diese Stellung ist noch nicht auf dem Gerät. Sie braucht einmal Internet.",
        "it": "Questa posizione non è ancora sul dispositivo. Serve internet una volta.",
        "pt": "Esta posição ainda não está no dispositivo. Precisa de internet uma vez."
    },
    {
        "en": "No games at this level",
        "es": "No hay partidas en este nivel",
        "fr": "Aucune partie à ce niveau",
        "de": "Keine Partien auf dieser Stufe",
        "it": "Nessuna partita a questo livello",
        "pt": "Sem partidas neste nível"
    },
    {
        "en": "No games reached this position.",
        "es": "Ninguna partida llegó a esta posición.",
        "fr": "Aucune partie n'a atteint cette position.",
        "de": "Keine Partie hat diese Stellung erreicht.",
        "it": "Nessuna partita ha raggiunto questa posizione.",
        "pt": "Nenhuma partida chegou a esta posição."
    },
    {
        "en": "Opening Explorer",
        "es": "Explorador de aperturas",
        "fr": "Explorateur d'ouvertures",
        "de": "Eröffnungsexplorer",
        "it": "Esploratore di aperture",
        "pt": "Explorador de aberturas"
    },
    {
        "en": "wins",
        "es": "gana",
        "fr": "gagne",
        "de": "gewinnt",
        "it": "vince",
        "pt": "ganha"
    },
    {
        "en": "Save",
        "es": "Guardar",
        "fr": "Enregistrer",
        "de": "Speichern",
        "it": "Salva",
        "pt": "Guardar"
    },
    {
        "en": "Saving",
        "es": "Guardando",
        "fr": "Enregistrement",
        "de": "Speichern",
        "it": "Salvataggio",
        "pt": "A guardar"
    },
    {
        "en": "Connected",
        "es": "Conectado",
        "fr": "Connecté",
        "de": "Verbunden",
        "it": "Connesso",
        "pt": "Ligado"
    },
    {
        "en": "Until",
        "es": "Hasta",
        "fr": "Jusqu'au",
        "de": "Bis",
        "it": "Fino al",
        "pt": "Até"
    },
    {
        "en": "Disconnect then Connect to renew",
        "es": "Desconecta y vuelve a conectar para renovar",
        "fr": "Déconnectez puis reconnectez pour renouveler",
        "de": "Trennen und erneut verbinden, um zu verlängern",
        "it": "Disconnetti e riconnetti per rinnovare",
        "pt": "Desligue e volte a ligar para renovar"
    },
    {
        "en": "Lichess AI",
        "es": "IA de Lichess",
        "fr": "IA de Lichess",
        "de": "Lichess-KI",
        "it": "IA di Lichess",
        "pt": "IA do Lichess"
    },
    {
        "en": "OK",
        "es": "OK",
        "fr": "OK",
        "de": "OK",
        "it": "OK",
        "pt": "OK"
    },
    {
        "en": "Compare",
        "es": "Comparar",
        "fr": "Comparer",
        "de": "Vergleichen",
        "it": "Confronta",
        "pt": "Comparar"
    },
    {
        "en": "Ambiguous",
        "es": "Ambiguo",
        "fr": "Ambigu",
        "de": "Mehrdeutig",
        "it": "Ambiguo",
        "pt": "Ambíguo"
    },
    {
        "en": "Not possible.",
        "es": "No es posible.",
        "fr": "Pas possible.",
        "de": "Nicht möglich.",
        "it": "Non è possibile.",
        "pt": "Não é possível."
    },
    {
        "en": "Wrong, try again.",
        "es": "Incorrecto, inténtalo de nuevo.",
        "fr": "Faux, réessayez.",
        "de": "Falsch, versuch es noch einmal.",
        "it": "Sbagliato, riprova.",
        "pt": "Errado, tente de novo."
    },
    {
        "en": "Revealing puzzle.",
        "es": "Mostrando la solución.",
        "fr": "Voici la solution.",
        "de": "Die Lösung wird gezeigt.",
        "it": "Ecco la soluzione.",
        "pt": "A mostrar a solução."
    },
    {
        "en": "Shall we solve a puzzle?",
        "es": "¿Resolvemos un problema?",
        "fr": "On résout un problème ?",
        "de": "Sollen wir eine Aufgabe lösen?",
        "it": "Risolviamo un problema?",
        "pt": "Vamos resolver um problema?"
    },
    {
        "en": "Shall we solve a visualization puzzle?",
        "es": "¿Resolvemos un problema de visualización?",
        "fr": "On résout un problème de visualisation ?",
        "de": "Sollen wir eine Visualisierungsaufgabe lösen?",
        "it": "Risolviamo un problema di visualizzazione?",
        "pt": "Vamos resolver um problema de visualização?"
    },
    {
        "en": "Shall we solve a timed puzzle?",
        "es": "¿Resolvemos un problema contrarreloj?",
        "fr": "On résout un problème chronométré ?",
        "de": "Sollen wir eine Aufgabe auf Zeit lösen?",
        "it": "Risolviamo un problema a tempo?",
        "pt": "Vamos resolver um problema cronometrado?"
    },
    {
        "en": "Shall we solve a blindfold puzzle?",
        "es": "¿Resolvemos un problema a ciegas?",
        "fr": "On résout un problème à l'aveugle ?",
        "de": "Sollen wir eine Blindaufgabe lösen?",
        "it": "Risolviamo un problema alla cieca?",
        "pt": "Vamos resolver um problema às cegas?"
    },
    {
        "en": "Visualization Puzzles",
        "es": "Problemas de visualización",
        "fr": "Problèmes de visualisation",
        "de": "Visualisierungsaufgaben",
        "it": "Problemi di visualizzazione",
        "pt": "Problemas de visualização"
    },
    {
        "en": "Timed Visualization Puzzles",
        "es": "Problemas de visualización contrarreloj",
        "fr": "Problèmes de visualisation chronométrés",
        "de": "Visualisierungsaufgaben auf Zeit",
        "it": "Problemi di visualizzazione a tempo",
        "pt": "Problemas de visualização cronometrados"
    },
    {
        "en": "Puzzle done.",
        "es": "Problema terminado.",
        "fr": "Problème terminé.",
        "de": "Aufgabe beendet.",
        "it": "Problema finito.",
        "pt": "Problema concluído."
    },
    {
        "en": "say or tap the from and to squares, as in: a3 b4",
        "es": "di o toca la casilla de origen y la de destino, por ejemplo: a3 b4",
        "fr": "dites ou touchez la case de départ puis celle d'arrivée, par exemple : a3 b4",
        "de": "sag oder tippe Start- und Zielfeld, zum Beispiel: a3 b4",
        "it": "di' o tocca la casa di partenza e quella di arrivo, per esempio: a3 b4",
        "pt": "diga ou toque na casa de origem e na de destino, por exemplo: a3 b4"
    },
    {
        "en": "Say the from square, then the to square.",
        "es": "Di la casilla de origen, luego la de destino.",
        "fr": "Dites la case de départ, puis la case d'arrivée.",
        "de": "Sag das Startfeld, dann das Zielfeld.",
        "it": "Di' la casa di partenza, poi quella di arrivo.",
        "pt": "Diga a casa de origem, depois a de destino."
    },
    {
        "en": "Random Location Moves",
        "es": "Jugadas desde un punto al azar",
        "fr": "Coups à partir d'un point au hasard",
        "de": "Züge ab zufälliger Stelle",
        "it": "Mosse da un punto a caso",
        "pt": "Lances a partir de um ponto aleatório"
    },
    {
        "en": "Game Beginning Moves",
        "es": "Jugadas desde el inicio de la partida",
        "fr": "Coups depuis le début de la partie",
        "de": "Züge ab Partiebeginn",
        "it": "Mosse dall'inizio della partita",
        "pt": "Lances desde o início da partida"
    },
    {
        "en": "wrong",
        "es": "incorrectas",
        "fr": "erreurs",
        "de": "falsch",
        "it": "sbagliate",
        "pt": "erradas"
    },
    {
        "en": "Say piece guards pieces.",
        "es": "Di: pieza protege piezas.",
        "fr": "Dites : pièce protège pièces.",
        "de": "Sag: Figur deckt Figuren.",
        "it": "Di': pezzo protegge pezzi.",
        "pt": "Diga: peça protege peças."
    },
    {
        "en": "Let's work on memorizing.",
        "es": "Trabajemos la memoria.",
        "fr": "Travaillons la mémorisation.",
        "de": "Lass uns das Einprägen üben.",
        "it": "Alleniamo la memoria.",
        "pt": "Vamos treinar a memorização."
    },
    {
        "en": "not in the list.",
        "es": "no está en la lista.",
        "fr": "n'est pas dans la liste.",
        "de": "nicht in der Liste.",
        "it": "non è nella lista.",
        "pt": "não está na lista."
    },
    {
        "en": "not in the repertoire.",
        "es": "no está en el repertorio.",
        "fr": "n'est pas dans le répertoire.",
        "de": "nicht im Repertoire.",
        "it": "non è nel repertorio.",
        "pt": "não está no repertório."
    },
    {
        "en": "Or say the moves, then command begin.",
        "es": "O di las jugadas y luego command begin.",
        "fr": "Ou dites les coups, puis command begin.",
        "de": "Oder sag die Züge, dann command begin.",
        "it": "Oppure di' le mosse, poi command begin.",
        "pt": "Ou diga os lances e depois command begin."
    },
    {
        "en": "Start line",
        "es": "Empieza la línea",
        "fr": "Début de la ligne",
        "de": "Start Linie",
        "it": "Inizio linea",
        "pt": "Início da linha"
    },
    {
        "en": "Your repertoires, puzzle history, games and Visualization history from ChessVis.com and Verbal Chess Classic. Repertoires come in as \"Name (ChessVis)\"; a copy you edit here becomes your own. Do it again any time: only what's new comes in. Your settings here stay as they are.",
        "es": "Tus repertorios, historial de problemas, partidas e historial de Visualización de ChessVis.com y Verbal Chess Classic. Los repertorios llegan como \"Nombre (ChessVis)\"; una copia que edites aquí pasa a ser tuya. Hazlo de nuevo cuando quieras: solo llega lo nuevo. Tus ajustes aquí no cambian.",
        "fr": "Vos répertoires, historique de problèmes, parties et historique de Visualisation depuis ChessVis.com et Verbal Chess Classic. Les répertoires arrivent sous le nom \"Nom (ChessVis)\" ; une copie modifiée ici devient la vôtre. Recommencez quand vous voulez : seul le nouveau arrive. Vos réglages ici restent tels quels.",
        "de": "Deine Repertoires, Aufgabenverlauf, Partien und Visualisierungsverlauf von ChessVis.com und Verbal Chess Classic. Repertoires kommen als \"Name (ChessVis)\"; eine hier bearbeitete Kopie wird deine eigene. Jederzeit wiederholbar: nur Neues kommt hinzu. Deine Einstellungen hier bleiben, wie sie sind.",
        "it": "I tuoi repertori, la cronologia dei problemi, le partite e la cronologia di Visualizzazione da ChessVis.com e Verbal Chess Classic. I repertori arrivano come \"Nome (ChessVis)\"; una copia modificata qui diventa tua. Rifallo quando vuoi: arriva solo ciò che è nuovo. Le tue impostazioni qui restano come sono.",
        "pt": "Os teus repertórios, histórico de problemas, partidas e histórico de Visualização do ChessVis.com e do Verbal Chess Classic. Os repertórios chegam como \"Nome (ChessVis)\"; uma cópia que edites aqui passa a ser tua. Faz de novo quando quiseres: só chega o que é novo. As tuas definições aqui ficam como estão."
    },
    {
        "en": "Your Data",
        "es": "Tus datos",
        "fr": "Vos données",
        "de": "Deine Daten",
        "it": "I tuoi dati",
        "pt": "Os teus dados"
    },
    {
        "en": "Disconnect Dropbox on this device?",
        "es": "¿Desconectar Dropbox en este dispositivo?",
        "fr": "Déconnecter Dropbox sur cet appareil ?",
        "de": "Dropbox auf diesem Gerät trennen?",
        "it": "Disconnettere Dropbox su questo dispositivo?",
        "pt": "Desligar o Dropbox neste dispositivo?"
    },
    {
        "en": "Cloud Voices",
        "es": "Voces en la nube",
        "fr": "Voix du nuage",
        "de": "Cloud-Stimmen",
        "it": "Voci cloud",
        "pt": "Vozes na nuvem"
    },
    {
        "en": "System Voices",
        "es": "Voces del sistema",
        "fr": "Voix du système",
        "de": "Systemstimmen",
        "it": "Voci di sistema",
        "pt": "Vozes do sistema"
    },
    {
        "en": "If a cloud voice has no recording, the system voice says it.",
        "es": "Si una voz en la nube no tiene grabación, la dice la voz del sistema.",
        "fr": "Si une voix du nuage n'a pas d'enregistrement, la voix du système le dit.",
        "de": "Fehlt einer Cloud-Stimme eine Aufnahme, spricht die Systemstimme.",
        "it": "Se una voce cloud non ha la registrazione, la dice la voce di sistema.",
        "pt": "Se uma voz na nuvem não tiver gravação, a voz do sistema diz."
    },
    {
        "en": "Default",
        "es": "Predeterminada",
        "fr": "Par défaut",
        "de": "Standard",
        "it": "Predefinita",
        "pt": "Predefinida"
    },
    {
        "en": "Opens in your browser",
        "es": "Se abre en el navegador",
        "fr": "S'ouvre dans le navigateur",
        "de": "Öffnet sich im Browser",
        "it": "Si apre nel browser",
        "pt": "Abre no navegador"
    },
    {
        "en": "Any move played here goes into the repertoire.",
        "es": "Cualquier jugada que hagas aquí entra en el repertorio.",
        "fr": "Tout coup joué ici entre dans le répertoire.",
        "de": "Jeder Zug, der hier gespielt wird, kommt ins Repertoire.",
        "it": "Ogni mossa giocata qui entra nel repertorio.",
        "pt": "Qualquer lance jogado aqui entra no repertório."
    },
    {
        "en": "Played only at other levels",
        "es": "Jugadas solo en otros niveles",
        "fr": "Joués seulement à d'autres niveaux",
        "de": "Nur auf anderen Stufen gespielt",
        "it": "Giocate solo ad altri livelli",
        "pt": "Jogados só noutros níveis"
    },
    {
        "en": "Import Repertoires",
        "es": "Importar repertorios",
        "fr": "Importer des répertoires",
        "de": "Repertoires importieren",
        "it": "Importa repertori",
        "pt": "Importar repertórios"
    },
    {
        "en": "White Repertoires",
        "es": "Repertorios de blancas",
        "fr": "Répertoires avec les Blancs",
        "de": "Repertoires mit Weiß",
        "it": "Repertori con il Bianco",
        "pt": "Repertórios de brancas"
    },
    {
        "en": "Black Repertoires",
        "es": "Repertorios de negras",
        "fr": "Répertoires avec les Noirs",
        "de": "Repertoires mit Schwarz",
        "it": "Repertori con il Nero",
        "pt": "Repertórios de pretas"
    },
    {
        "en": "Unknown Color - set White or Black",
        "es": "Color desconocido: elige blancas o negras",
        "fr": "Couleur inconnue : choisissez Blancs ou Noirs",
        "de": "Farbe unbekannt: Weiß oder Schwarz wählen",
        "it": "Colore sconosciuto: scegli Bianco o Nero",
        "pt": "Cor desconhecida: escolha brancas ou pretas"
    },
    {
        "en": "Played Games (only their first 12 moves come in)",
        "es": "Partidas jugadas (solo entran sus 12 primeras jugadas)",
        "fr": "Parties jouées (seuls leurs 12 premiers coups sont importés)",
        "de": "Gespielte Partien (nur ihre ersten 12 Züge kommen hinein)",
        "it": "Partite giocate (entrano solo le prime 12 mosse)",
        "pt": "Partidas jogadas (só entram os primeiros 12 lances)"
    },
    {
        "en": "up to move",
        "es": "hasta la jugada",
        "fr": "jusqu'au coup",
        "de": "bis Zug",
        "it": "fino alla mossa",
        "pt": "até ao lance"
    },
    {
        "en": "moves left out: one move of yours per position is kept, the main line's.",
        "es": "jugadas omitidas: se guarda una jugada tuya por posición, la de la línea principal.",
        "fr": "coups laissés de côté : un seul de vos coups par position est gardé, celui de la ligne principale.",
        "de": "Züge weggelassen: pro Stellung bleibt ein eigener Zug, der der Hauptvariante.",
        "it": "mosse tralasciate: si tiene una tua mossa per posizione, quella della linea principale.",
        "pt": "lances deixados de fora: fica um lance seu por posição, o da linha principal."
    },
    {
        "en": "not a PGN file this can read.",
        "es": "no es un archivo PGN que se pueda leer.",
        "fr": "ce n'est pas un fichier PGN lisible.",
        "de": "keine lesbare PGN-Datei.",
        "it": "non è un file PGN leggibile.",
        "pt": "não é um ficheiro PGN legível."
    },
    {
        "en": "played games",
        "es": "partidas jugadas",
        "fr": "parties jouées",
        "de": "gespielte Partien",
        "it": "partite giocate",
        "pt": "partidas jogadas"
    },
    {
        "en": "games start from another position and were left out",
        "es": "partidas empiezan en otra posición y se omitieron",
        "fr": "parties commencent dans une autre position et ont été laissées de côté",
        "de": "Partien beginnen in einer anderen Stellung und wurden weggelassen",
        "it": "partite iniziano da un'altra posizione e sono state tralasciate",
        "pt": "partidas começam noutra posição e foram deixadas de fora"
    },
    {
        "en": "moves couldn't be played and were left out, with the moves after them",
        "es": "jugadas no se pudieron hacer y se omitieron, con las que las siguen",
        "fr": "coups n'ont pas pu être joués et ont été laissés de côté, avec les suivants",
        "de": "Züge waren nicht spielbar und wurden weggelassen, mit den Zügen danach",
        "it": "mosse non si potevano giocare e sono state tralasciate, con quelle successive",
        "pt": "lances não puderam ser jogados e foram deixados de fora, com os seguintes"
    },
    {
        "en": "Set White or Black for the ticked ones first.",
        "es": "Primero elige blancas o negras para los marcados.",
        "fr": "Choisissez d'abord Blancs ou Noirs pour ceux qui sont cochés.",
        "de": "Zuerst für die angehakten Weiß oder Schwarz wählen.",
        "it": "Prima scegli Bianco o Nero per quelli spuntati.",
        "pt": "Primeiro escolha brancas ou pretas para os marcados."
    },
    {
        "en": "Nothing to import: tick a repertoire first.",
        "es": "Nada que importar: primero marca un repertorio.",
        "fr": "Rien à importer : cochez d'abord un répertoire.",
        "de": "Nichts zu importieren: zuerst ein Repertoire anhaken.",
        "it": "Niente da importare: prima spunta un repertorio.",
        "pt": "Nada para importar: primeiro marque um repertório."
    },
    {
        "en": "Imported",
        "es": "Importados",
        "fr": "Importés",
        "de": "Importiert",
        "it": "Importati",
        "pt": "Importados"
    },
    {
        "en": "They're in Repertoire Manager.",
        "es": "Están en el Gestor de repertorios.",
        "fr": "Ils sont dans le Gestionnaire de répertoires.",
        "de": "Sie sind in der Repertoire-Verwaltung.",
        "it": "Sono in Gestione repertori.",
        "pt": "Estão no Gestor de repertórios."
    },
    {
        "en": "Choose File",
        "es": "Elegir archivo",
        "fr": "Choisir un fichier",
        "de": "Datei wählen",
        "it": "Scegli file",
        "pt": "Escolher ficheiro"
    },
    {
        "en": "Choose a PGN file of repertoires: from ChessVis (its legacy repertoires' export), Lichess studies, Chessable or another program.",
        "es": "Elige un archivo PGN de repertorios: de ChessVis (la exportación de sus repertorios antiguos), estudios de Lichess, Chessable u otro programa.",
        "fr": "Choisissez un fichier PGN de répertoires : de ChessVis (l'export de ses anciens répertoires), d'études Lichess, de Chessable ou d'un autre programme.",
        "de": "Wähle eine PGN-Datei mit Repertoires: aus ChessVis (Export der alten Repertoires), Lichess-Studien, Chessable oder einem anderen Programm.",
        "it": "Scegli un file PGN di repertori: da ChessVis (l'esportazione dei suoi vecchi repertori), studi di Lichess, Chessable o un altro programma.",
        "pt": "Escolha um ficheiro PGN de repertórios: do ChessVis (a exportação dos seus repertórios antigos), estudos do Lichess, Chessable ou outro programa."
    },
    {
        "en": "You can also drag PGN files here, or paste PGN text.",
        "es": "También puedes arrastrar archivos PGN aquí o pegar texto PGN.",
        "fr": "Vous pouvez aussi glisser des fichiers PGN ici, ou coller du texte PGN.",
        "de": "Du kannst auch PGN-Dateien hierher ziehen oder PGN-Text einfügen.",
        "it": "Puoi anche trascinare qui file PGN o incollare testo PGN.",
        "pt": "Também pode arrastar ficheiros PGN para aqui ou colar texto PGN."
    },
    {
        "en": "Paste PGN",
        "es": "Pegar PGN",
        "fr": "Coller du PGN",
        "de": "PGN einfügen",
        "it": "Incolla PGN",
        "pt": "Colar PGN"
    },
    {
        "en": "Paste the PGN text here:",
        "es": "Pega aquí el texto PGN:",
        "fr": "Collez le texte PGN ici :",
        "de": "Füge den PGN-Text hier ein:",
        "it": "Incolla qui il testo PGN:",
        "pt": "Cole aqui o texto PGN:"
    },
    {
        "en": "Pasted text",
        "es": "Texto pegado",
        "fr": "Texte collé",
        "de": "Eingefügter Text",
        "it": "Testo incollato",
        "pt": "Texto colado"
    },
    {
        "en": "Last Used",
        "es": "Último uso",
        "fr": "Dernière utilisation",
        "de": "Zuletzt benutzt",
        "it": "Ultimo uso",
        "pt": "Última utilização"
    },
    {
        "en": "Show Outcomes As",
        "es": "Mostrar resultados como",
        "fr": "Afficher les résultats en",
        "de": "Ergebnisse zeigen als",
        "it": "Mostra i risultati come",
        "pt": "Mostrar resultados como"
    },
    {
        "en": "Standing at Move 15",
        "es": "Situación en la jugada 15",
        "fr": "Situation au coup 15",
        "de": "Stand bei Zug 15",
        "it": "Situazione alla mossa 15",
        "pt": "Situação no lance 15"
    },
    {
        "en": "Win / Loss Bars",
        "es": "Barras de victorias / derrotas",
        "fr": "Barres victoires / défaites",
        "de": "Balken Siege / Niederlagen",
        "it": "Barre vittorie / sconfitte",
        "pt": "Barras de vitórias / derrotas"
    },
  {"en": "Kids' Version", "es": "Versión para niños", "fr": "Version enfants", "de": "Kinderversion", "it": "Versione per bambini", "pt": "Versão para crianças"},
  {"en": "Fun Text", "es": "Textos divertidos", "fr": "Textes amusants", "de": "Lustige Texte", "it": "Testi divertenti", "pt": "Textos divertidos"},
  {"en": "Fun Screen", "es": "Pantalla divertida", "fr": "Écran amusant", "de": "Lustiger Bildschirm", "it": "Schermata divertente", "pt": "Ecrã divertido"},
  {"en": "the same screens, with kids' words (First Steps, First Lessons, First Openings, Chess Fundamentals and Exercises, for now)", "es": "las mismas pantallas, con palabras para niños (por ahora, Primeros pasos, Primeras lecciones, Primeras aperturas, Chess Fundamentals y Ejercicios)", "fr": "les mêmes écrans, avec des mots pour enfants (pour l'instant, Premiers pas, Premières leçons, Premières ouvertures, Chess Fundamentals et Exercices)", "de": "dieselben Seiten in Kindersprache (vorerst Erste Schritte, Erste Lektionen, Erste Eröffnungen, Chess Fundamentals und Übungen)", "it": "le stesse schermate, con parole per bambini (per ora, Primi passi, Prime lezioni, Prime aperture, Chess Fundamentals ed Esercizi)", "pt": "os mesmos ecrãs, com palavras para crianças (por agora, Primeiros passos, Primeiras lições, Primeiras aberturas, Chess Fundamentals e Exercícios)"},
  {"en": "Hop's pond, for ages 6 to 9", "es": "el estanque de Hop, de 6 a 9 años", "fr": "l'étang de Hop, de 6 à 9 ans", "de": "Hops Teich, für 6- bis 9-Jährige", "it": "lo stagno di Hop, dai 6 ai 9 anni", "pt": "o lago do Hop, dos 6 aos 9 anos"},
  {"en": "Original", "es": "Original", "fr": "Original", "de": "Original", "it": "Originale", "pt": "Original"},
  {"en": "Player Profiles", "es": "Perfiles de jugador", "fr": "Profils de joueur", "de": "Spielerprofile", "it": "Profili giocatore", "pt": "Perfis de jogador"},
  {"en": "Read-Only", "es": "Solo lectura", "fr": "Lecture seule", "de": "Nur ansehen", "it": "Sola lettura", "pt": "Só leitura"},
  {"en": "Read-Only: Switch opens the profile to look at, and nothing is saved.", "es": "Solo lectura: Cambiar abre el perfil solo para mirarlo y no se guarda nada.", "fr": "Lecture seule : Changer ouvre le profil pour le consulter, et rien n'est enregistré.", "de": "Nur ansehen: Wechseln öffnet das Profil zum Ansehen, und nichts wird gespeichert.", "it": "Sola lettura: Cambia apre il profilo solo per guardarlo, e non viene salvato nulla.", "pt": "Só leitura: Trocar abre o perfil só para ver, e nada é guardado."},
  {"en": "Playing as", "es": "Jugando como", "fr": "Joue en tant que", "de": "Es spielt", "it": "Gioca come", "pt": "A jogar como"},
  {"en": "Read-Only: switch back to change the profiles.", "es": "Solo lectura: vuelve a tu perfil para cambiar los perfiles.", "fr": "Lecture seule : revenez à votre profil pour modifier les profils.", "de": "Nur ansehen: Wechseln Sie zurück, um die Profile zu ändern.", "it": "Sola lettura: torna al tuo profilo per modificare i profili.", "pt": "Só leitura: volte ao seu perfil para alterar os perfis."},
  {"en": "The first profile can't be deleted.", "es": "El primer perfil no se puede eliminar.", "fr": "Le premier profil ne peut pas être supprimé.", "de": "Das erste Profil kann nicht gelöscht werden.", "it": "Il primo profilo non può essere eliminato.", "pt": "O primeiro perfil não pode ser eliminado."},
  {"en": "The profile in use can't be deleted.", "es": "El perfil en uso no se puede eliminar.", "fr": "Le profil utilisé ne peut pas être supprimé.", "de": "Das aktive Profil kann nicht gelöscht werden.", "it": "Il profilo in uso non può essere eliminato.", "pt": "O perfil em uso não pode ser eliminado."},
  {"en": "Their puzzles, games, repertoires and settings on this device go too.", "es": "También se eliminan sus problemas, partidas, repertorios y ajustes en este dispositivo.", "fr": "Ses problèmes, parties, répertoires et réglages sur cet appareil sont aussi supprimés.", "de": "Auch die Aufgaben, Partien, Repertoires und Einstellungen auf diesem Gerät werden gelöscht.", "it": "Vengono eliminati anche i suoi problemi, partite, repertori e impostazioni su questo dispositivo.", "pt": "Os seus problemas, partidas, repertórios e definições neste dispositivo também são eliminados."},
  {"en": "Check Repertoire", "es": "Revisar repertorio", "fr": "Vérifier le répertoire", "de": "Repertoire prüfen", "it": "Controlla repertorio", "pt": "Verificar repertório"},
  {"en": "Only games where I left my repertoire", "es": "Solo partidas en las que me salí de mi repertorio", "fr": "Seulement les parties où j'ai quitté mon répertoire", "de": "Nur Partien, in denen ich mein Repertoire verlassen habe", "it": "Solo le partite in cui sono uscito dal repertorio", "pt": "Só as partidas em que saí do meu repertório"},
  {"en": "Already seen", "es": "Ya vistas", "fr": "Déjà vues", "de": "Schon gesehen", "it": "Già viste", "pt": "Já vistas"},
  {"en": "Checking your games...", "es": "Revisando tus partidas...", "fr": "Vérification de vos parties...", "de": "Deine Partien werden geprüft...", "it": "Controllo delle tue partite...", "pt": "A verificar as suas partidas..."},
  {"en": "You left your repertoire at", "es": "Te saliste de tu repertorio en", "fr": "Vous avez quitté votre répertoire au coup", "de": "Du hast dein Repertoire verlassen bei", "it": "Sei uscito dal repertorio alla mossa", "pt": "Saiu do seu repertório em"},
  {"en": "Your repertoire plays", "es": "Tu repertorio juega", "fr": "Votre répertoire joue", "de": "Dein Repertoire spielt", "it": "Il tuo repertorio gioca", "pt": "O seu repertório joga"},
  {"en": "Your repertoire has no answer yet to", "es": "Tu repertorio aún no tiene respuesta a", "fr": "Votre répertoire n'a pas encore de réponse à", "de": "Dein Repertoire hat noch keine Antwort auf", "it": "Il tuo repertorio non ha ancora una risposta a", "pt": "O seu repertório ainda não tem resposta para"},
  {"en": "You followed your repertoire to its end.", "es": "Seguiste tu repertorio hasta el final.", "fr": "Vous avez suivi votre répertoire jusqu'au bout.", "de": "Du bist deinem Repertoire bis zum Ende gefolgt.", "it": "Hai seguito il tuo repertorio fino alla fine.", "pt": "Seguiu o seu repertório até ao fim."},
  {"en": "You followed your repertoire as far as the game is kept (move 15).", "es": "Seguiste tu repertorio hasta donde se guarda la partida (jugada 15).", "fr": "Vous avez suivi votre répertoire aussi loin que la partie est conservée (coup 15).", "de": "Du bist deinem Repertoire so weit gefolgt, wie die Partie gespeichert ist (Zug 15).", "it": "Hai seguito il tuo repertorio fin dove la partita è conservata (mossa 15).", "pt": "Seguiu o seu repertório até onde a partida é guardada (lance 15)."},
  {"en": "None of your repertoires covers this game.", "es": "Ninguno de tus repertorios cubre esta partida.", "fr": "Aucun de vos répertoires ne couvre cette partie.", "de": "Keines deiner Repertoires deckt diese Partie ab.", "it": "Nessuno dei tuoi repertori copre questa partita.", "pt": "Nenhum dos seus repertórios cobre esta partida."},
  {"en": "No games yet. Pull your games on My Online Games first.", "es": "Aún no hay partidas. Primero descarga tus partidas en Mis partidas en línea.", "fr": "Pas encore de parties. Récupérez d'abord vos parties dans Mes parties en ligne.", "de": "Noch keine Partien. Lade zuerst deine Partien unter Meine Online-Partien.", "it": "Ancora nessuna partita. Scarica prima le tue partite in Le mie partite online.", "pt": "Ainda não há partidas. Primeiro descarregue as suas partidas em Minhas partidas online."},
  {"en": "My Online Games", "es": "Mis partidas en línea", "fr": "Mes parties en ligne", "de": "Meine Online-Partien", "it": "Le mie partite online", "pt": "Minhas partidas online"},
  {"en": "My Over-the-Board Games", "es": "Mis partidas sobre el tablero", "fr": "Mes parties sur l'échiquier", "de": "Meine Partien am Brett", "it": "Le mie partite a tavolino", "pt": "Minhas partidas no tabuleiro"},
  {"en": "Over-the-Board Games", "es": "Partidas sobre el tablero", "fr": "Parties sur l'échiquier", "de": "Partien am Brett", "it": "Partite a tavolino", "pt": "Partidas no tabuleiro"},
  {"en": "Your name, as it is written on your games", "es": "Tu nombre, tal como está escrito en tus partidas", "fr": "Votre nom, tel qu'il est écrit sur vos parties", "de": "Dein Name, so wie er in deinen Partien steht", "it": "Il tuo nome, come è scritto nelle tue partite", "pt": "O seu nome, como está escrito nas suas partidas"},
  {"en": "Remove this game?", "es": "¿Quitar esta partida?", "fr": "Retirer cette partie ?", "de": "Diese Partie entfernen?", "it": "Rimuovere questa partita?", "pt": "Remover esta partida?"},
  {"en": "Your color in this game", "es": "Tu color en esta partida", "fr": "Votre couleur dans cette partie", "de": "Deine Farbe in dieser Partie", "it": "Il tuo colore in questa partita", "pt": "A sua cor nesta partida"},
  {"en": "No games yet. Add a PGN file from the program you keep your games in.", "es": "Aún no hay partidas. Añade un archivo PGN del programa donde guardas tus partidas.", "fr": "Pas encore de parties. Ajoutez un fichier PGN du programme où vous gardez vos parties.", "de": "Noch keine Partien. Füge eine PGN-Datei aus dem Programm hinzu, in dem du deine Partien aufbewahrst.", "it": "Ancora nessuna partita. Aggiungi un file PGN dal programma in cui tieni le tue partite.", "pt": "Ainda não há partidas. Adicione um ficheiro PGN do programa onde guarda as suas partidas."},
  {"en": "Set your color on the games marked with a question mark.", "es": "Indica tu color en las partidas marcadas con un signo de interrogación.", "fr": "Indiquez votre couleur dans les parties marquées d'un point d'interrogation.", "de": "Gib deine Farbe in den Partien an, die mit einem Fragezeichen markiert sind.", "it": "Indica il tuo colore nelle partite segnate con un punto interrogativo.", "pt": "Indique a sua cor nas partidas marcadas com um ponto de interrogação."},
  {"en": "game added", "es": "partida añadida", "fr": "partie ajoutée", "de": "Partie hinzugefügt", "it": "partita aggiunta", "pt": "partida adicionada"},
  {"en": "games added", "es": "partidas añadidas", "fr": "parties ajoutées", "de": "Partien hinzugefügt", "it": "partite aggiunte", "pt": "partidas adicionadas"},
  {"en": "already here", "es": "ya estaban", "fr": "déjà présentes", "de": "schon vorhanden", "it": "già presenti", "pt": "já estavam aqui"},
  {"en": "could not be read", "es": "no se pudieron leer", "fr": "illisibles", "de": "nicht lesbar", "it": "non leggibili", "pt": "não puderam ser lidas"},
  {"en": "There is no room left on this device to keep these games.", "es": "No queda espacio en este dispositivo para guardar estas partidas.", "fr": "Il n'y a plus de place sur cet appareil pour garder ces parties.", "de": "Auf diesem Gerät ist kein Platz mehr, um diese Partien aufzubewahren.", "it": "Non c'è più spazio su questo dispositivo per conservare queste partite.", "pt": "Não há mais espaço neste dispositivo para guardar estas partidas."},
  {"en": "Type your name above, and your color in each game is filled in.", "es": "Escribe tu nombre arriba y tu color en cada partida se rellena solo.", "fr": "Saisissez votre nom ci-dessus et votre couleur dans chaque partie sera renseignée.", "de": "Gib oben deinen Namen ein, dann wird deine Farbe in jeder Partie eingetragen.", "it": "Scrivi il tuo nome qui sopra e il tuo colore in ogni partita viene compilato.", "pt": "Escreva o seu nome acima e a sua cor em cada partida é preenchida."},
  {"en": "Set your color in this game first: tap the question mark.", "es": "Primero indica tu color en esta partida: toca el signo de interrogación.", "fr": "Indiquez d'abord votre couleur dans cette partie : touchez le point d'interrogation.", "de": "Gib zuerst deine Farbe in dieser Partie an: Tippe auf das Fragezeichen.", "it": "Prima indica il tuo colore in questa partita: tocca il punto interrogativo.", "pt": "Primeiro indique a sua cor nesta partida: toque no ponto de interrogação."},
  {"en": "Add Games", "es": "Añadir partidas", "fr": "Ajouter des parties", "de": "Partien hinzufügen", "it": "Aggiungi partite", "pt": "Adicionar partidas"},
  {"en": "game written to a PGN file.", "es": "partida escrita en un archivo PGN.", "fr": "partie écrite dans un fichier PGN.", "de": "Partie in eine PGN-Datei geschrieben.", "it": "partita scritta in un file PGN.", "pt": "partida escrita num ficheiro PGN."},
  {"en": "games written to a PGN file.", "es": "partidas escritas en un archivo PGN.", "fr": "parties écrites dans un fichier PGN.", "de": "Partien in eine PGN-Datei geschrieben.", "it": "partite scritte in un file PGN.", "pt": "partidas escritas num ficheiro PGN."},
  {"en": "You followed your repertoire to the end of the game.", "es": "Seguiste tu repertorio hasta el final de la partida.", "fr": "Vous avez suivi votre répertoire jusqu'à la fin de la partie.", "de": "Du bist deinem Repertoire bis zum Ende der Partie gefolgt.", "it": "Hai seguito il tuo repertorio fino alla fine della partita.", "pt": "Seguiu o seu repertório até ao fim da partida."},
  {"en": "No games yet. Add your games on My Over-the-Board Games first.", "es": "Aún no hay partidas. Primero añade tus partidas en Mis partidas sobre el tablero.", "fr": "Pas encore de parties. Ajoutez d'abord vos parties dans Mes parties sur l'échiquier.", "de": "Noch keine Partien. Füge zuerst deine Partien unter Meine Partien am Brett hinzu.", "it": "Ancora nessuna partita. Prima aggiungi le tue partite in Le mie partite a tavolino.", "pt": "Ainda não há partidas. Primeiro adicione as suas partidas em Minhas partidas no tabuleiro."},
  {"en": "round", "es": "ronda", "fr": "ronde", "de": "Runde", "it": "turno", "pt": "ronda"},
  {"en": "already seen", "es": "ya vistas", "fr": "déjà vues", "de": "schon gesehen", "it": "già viste", "pt": "já vistas"},
  {"en": "where you left your repertoire", "es": "en las que te saliste de tu repertorio", "fr": "où vous avez quitté votre répertoire", "de": "in denen du dein Repertoire verlassen hast", "it": "in cui sei uscito dal repertorio", "pt": "em que saiu do seu repertório"},
  {"en": "All games", "es": "Todas las partidas", "fr": "Toutes les parties", "de": "Alle Partien", "it": "Tutte le partite", "pt": "Todas as partidas"},
  {"en": "That position isn't on a line of your repertoire.", "es": "Esa posición no está en ninguna línea de tu repertorio.", "fr": "Cette position n'est sur aucune ligne de votre répertoire.", "de": "Diese Stellung liegt auf keiner Linie deines Repertoires.", "it": "Quella posizione non è su nessuna linea del tuo repertorio.", "pt": "Essa posição não está em nenhuma linha do seu repertório."},
  {"en": "line added to today's drill", "es": "línea añadida al entrenamiento de hoy", "fr": "ligne ajoutée à l'entraînement du jour", "de": "Linie zum heutigen Drill hinzugefügt", "it": "linea aggiunta all'allenamento di oggi", "pt": "linha adicionada ao treino de hoje"},
  {"en": "lines added to today's drill", "es": "líneas añadidas al entrenamiento de hoy", "fr": "lignes ajoutées à l'entraînement du jour", "de": "Linien zum heutigen Drill hinzugefügt", "it": "linee aggiunte all'allenamento di oggi", "pt": "linhas adicionadas ao treino de hoje"},
  {"en": "new game", "es": "partida nueva", "fr": "nouvelle partie", "de": "neue Partie", "it": "partita nuova", "pt": "partida nova"},
  {"en": "and your reply", "es": "y tu respuesta", "fr": "et votre réponse", "de": "und deine Antwort", "it": "e la tua risposta", "pt": "e a sua resposta"},
  {"en": "Add to Drill", "es": "Añadir al entrenamiento", "fr": "Ajouter à l'entraînement", "de": "Zum Drill hinzufügen", "it": "Aggiungi all'allenamento", "pt": "Adicionar ao treino"},
  {"en": "Add to Repertoire", "es": "Añadir al repertorio", "fr": "Ajouter au répertoire", "de": "Zum Repertoire hinzufügen", "it": "Aggiungi al repertorio", "pt": "Adicionar ao repertório"},
  {"en": "That move couldn't be added.", "es": "No se pudo añadir esa jugada.", "fr": "Ce coup n'a pas pu être ajouté.", "de": "Dieser Zug konnte nicht hinzugefügt werden.", "it": "Non è stato possibile aggiungere quella mossa.", "pt": "Não foi possível adicionar esse lance."},
  {"en": "Your repertoires play", "es": "Tus repertorios juegan", "fr": "Vos répertoires jouent", "de": "Deine Repertoires spielen", "it": "I tuoi repertori giocano", "pt": "Os seus repertórios jogam"},
  {"en": "Add to which repertoire?", "es": "¿Añadir a qué repertorio?", "fr": "Ajouter à quel répertoire ?", "de": "Zu welchem Repertoire hinzufügen?", "it": "Aggiungere a quale repertorio?", "pt": "Adicionar a que repertório?"},
  {"en": "You have no repertoires yet.", "es": "Aún no tienes repertorios.", "fr": "Vous n'avez pas encore de répertoire.", "de": "Du hast noch keine Repertoires.", "it": "Non hai ancora repertori.", "pt": "Ainda não tem repertórios."},
  {"en": "None of your repertoires has Drill on, so all of them are used.", "es": "Ninguno de tus repertorios tiene Drill activado, así que se usan todos.", "fr": "Aucun de vos répertoires n'a Drill activé, donc tous sont utilisés.", "de": "Keines deiner Repertoires hat Drill an, also werden alle verwendet.", "it": "Nessuno dei tuoi repertori ha Drill attivo, quindi si usano tutti.", "pt": "Nenhum dos seus repertórios tem o Drill ativo, por isso são usados todos."},
  {"en": "Checked against your repertoires with Drill on:", "es": "Comparadas con tus repertorios con Drill activado:", "fr": "Comparées à vos répertoires avec Drill activé :", "de": "Verglichen mit deinen Repertoires mit Drill an:", "it": "Confrontate con i tuoi repertori con Drill attivo:", "pt": "Comparadas com os seus repertórios com o Drill ativo:"},
  {"en": "No White repertoire has Drill on, so all of them are used.", "es": "Ningún repertorio de blancas tiene Drill activado, así que se usan todos.", "fr": "Aucun répertoire des Blancs n'a Drill activé, donc tous sont utilisés.", "de": "Kein Weiß-Repertoire hat Drill an, also werden alle verwendet.", "it": "Nessun repertorio del Bianco ha Drill attivo, quindi si usano tutti.", "pt": "Nenhum repertório das brancas tem o Drill ativo, por isso são usados todos."},
  {"en": "No Black repertoire has Drill on, so all of them are used.", "es": "Ningún repertorio de negras tiene Drill activado, así que se usan todos.", "fr": "Aucun répertoire des Noirs n'a Drill activé, donc tous sont utilisés.", "de": "Kein Schwarz-Repertoire hat Drill an, also werden alle verwendet.", "it": "Nessun repertorio del Nero ha Drill attivo, quindi si usano tutti.", "pt": "Nenhum repertório das pretas tem o Drill ativo, por isso são usados todos."},
  {"en": "Lichess Team", "es": "Lichess: equipo", "fr": "Lichess : équipe", "de": "Lichess-Team", "it": "Lichess: squadra", "pt": "Lichess: equipa"},
  {"en": "Stay in Touch", "es": "Mantente en contacto", "fr": "Restons en contact", "de": "In Kontakt bleiben", "it": "Restiamo in contatto", "pt": "Fique em contacto"},
  {"en": "Tournaments, questions and news", "es": "Torneos, preguntas y novedades", "fr": "Tournois, questions et nouvelles", "de": "Turniere, Fragen und Neuigkeiten", "it": "Tornei, domande e novità", "pt": "Torneios, perguntas e novidades"},
  {"en": "Newsletter on Substack", "es": "Boletín en Substack", "fr": "Newsletter sur Substack", "de": "Newsletter auf Substack", "it": "Newsletter su Substack", "pt": "Boletim no Substack"},
  {"en": "I post every new feature here", "es": "Aquí publico cada novedad", "fr": "J'y publie chaque nouvelle fonction", "de": "Hier stelle ich jede neue Funktion vor", "it": "Qui pubblico ogni nuova funzione", "pt": "Aqui publico cada nova funcionalidade"},
  {"en": "Email Directly", "es": "Correo directo", "fr": "E-mail direct", "de": "Direkt per E-Mail", "it": "Email diretta", "pt": "Email direto"},
  {"en": "Pull Games", "es": "Descargar partidas", "fr": "Récupérer les parties", "de": "Partien holen", "it": "Scarica partite", "pt": "Descarregar partidas"},
  {"en": "Pull", "es": "Descargar", "fr": "Récupérer", "de": "Holen", "it": "Scarica", "pt": "Descarregar"},
  {"en": "Type your Lichess or Chess.com user name first.", "es": "Escribe primero tu nombre de usuario de Lichess o de Chess.com.", "fr": "Tapez d'abord votre nom d'utilisateur Lichess ou Chess.com.", "de": "Gib zuerst deinen Lichess- oder Chess.com-Benutzernamen ein.", "it": "Scrivi prima il tuo nome utente Lichess o Chess.com.", "pt": "Digite primeiro seu nome de usuário do Lichess ou do Chess.com."},
  {"en": "Review Games", "es": "Revisar partidas", "fr": "Revoir les parties", "de": "Partien durchgehen", "it": "Rivedi le partite", "pt": "Rever partidas"},
  {"en": "Pick a game to review.", "es": "Elige una partida para revisar.", "fr": "Choisissez une partie à revoir.", "de": "Wähle eine Partie zum Durchgehen.", "it": "Scegli una partita da rivedere.", "pt": "Escolha uma partida para rever."},
  {"en": "Getting the whole game...", "es": "Trayendo la partida completa...", "fr": "Récupération de la partie entière...", "de": "Die ganze Partie wird geholt...", "it": "Recupero della partita intera...", "pt": "A trazer a partida completa..."},
  {"en": "That game isn't on Chess.com any more.", "es": "Esa partida ya no está en Chess.com.", "fr": "Cette partie n'est plus sur Chess.com.", "de": "Diese Partie ist nicht mehr auf Chess.com.", "it": "Quella partita non è più su Chess.com.", "pt": "Essa partida já não está no Chess.com."},
  {"en": "vs", "es": "contra", "fr": "contre", "de": "gegen", "it": "contro", "pt": "contra"},
  {"en": "Using the game's Lichess analysis.", "es": "Se usa el análisis de Lichess de la partida.", "fr": "L'analyse Lichess de la partie est utilisée.", "de": "Die Lichess-Analyse der Partie wird verwendet.", "it": "Si usa l'analisi Lichess della partita.", "pt": "Usa-se a análise do Lichess da partida."},
  {"en": "Stockfish is scoring the moves...", "es": "Stockfish está evaluando las jugadas...", "fr": "Stockfish évalue les coups...", "de": "Stockfish bewertet die Züge...", "it": "Stockfish sta valutando le mosse...", "pt": "O Stockfish está a avaliar as jogadas..."},
  {"en": "Looking closer at the turning points...", "es": "Mirando más de cerca los momentos clave...", "fr": "Examen des moments clés...", "de": "Die Wendepunkte werden genauer angesehen...", "it": "Uno sguardo più attento ai momenti chiave...", "pt": "A olhar melhor para os momentos-chave..."},
  {"en": "A blunder.", "es": "Un error grave.", "fr": "Une gaffe.", "de": "Ein grober Fehler.", "it": "Una svista.", "pt": "Um erro grave."},
  {"en": "A mistake.", "es": "Un error.", "fr": "Une erreur.", "de": "Ein Fehler.", "it": "Un errore.", "pt": "Um erro."},
  {"en": "An inaccuracy.", "es": "Una imprecisión.", "fr": "Une imprécision.", "de": "Eine Ungenauigkeit.", "it": "Un'imprecisione.", "pt": "Uma imprecisão."},
  {"en": "It allowed mate in one", "es": "Permitió mate en uno", "fr": "Elle a permis un mat en un", "de": "Es erlaubte Matt in eins", "it": "Ha permesso il matto in una", "pt": "Permitiu mate em um"},
  {"en": "It allowed a back-rank mate", "es": "Permitió un mate en la última fila", "fr": "Elle a permis un mat du couloir", "de": "Es erlaubte ein Grundreihenmatt", "it": "Ha permesso un matto sull'ultima traversa", "pt": "Permitiu um mate na última fila"},
  {"en": "It allowed a back-rank mate, once a defender is gone", "es": "Permitió un mate en la última fila, una vez eliminado un defensor", "fr": "Elle a permis un mat du couloir, une fois un défenseur éliminé", "de": "Es erlaubte ein Grundreihenmatt, sobald ein Verteidiger weg ist", "it": "Ha permesso un matto sull'ultima traversa, tolto un difensore", "pt": "Permitiu um mate na última fila, depois de eliminado um defensor"},
  {"en": "It allowed a mating attack", "es": "Permitió un ataque de mate", "fr": "Elle a permis une attaque de mat", "de": "Es erlaubte einen Mattangriff", "it": "Ha permesso un attacco di matto", "pt": "Permitiu um ataque de mate"},
  {"en": "It allowed a fork", "es": "Permitió una horquilla", "fr": "Elle a permis une fourchette", "de": "Es erlaubte eine Gabel", "it": "Ha permesso una forchetta", "pt": "Permitiu um garfo"},
  {"en": "It allowed a pin", "es": "Permitió una clavada", "fr": "Elle a permis un clouage", "de": "Es erlaubte eine Fesselung", "it": "Ha permesso un'inchiodatura", "pt": "Permitiu uma cravada"},
  {"en": "It allowed a skewer", "es": "Permitió una enfilada", "fr": "Elle a permis une enfilade", "de": "Es erlaubte einen Spieß", "it": "Ha permesso un infilata", "pt": "Permitiu um espeto"},
  {"en": "It allowed a discovered attack", "es": "Permitió un ataque a la descubierta", "fr": "Elle a permis une attaque à la découverte", "de": "Es erlaubte einen Abzugsangriff", "it": "Ha permesso un attacco di scoperta", "pt": "Permitiu um ataque descoberto"},
  {"en": "It allowed a piece to be trapped", "es": "Permitió que atraparan una pieza", "fr": "Elle a permis de piéger une pièce", "de": "Es erlaubte, eine Figur einzusperren", "it": "Ha permesso di intrappolare un pezzo", "pt": "Permitiu que uma peça ficasse presa"},
  {"en": "It overloaded a defender", "es": "Sobrecargó a un defensor", "fr": "Elle a surchargé un défenseur", "de": "Es überlastete einen Verteidiger", "it": "Ha sovraccaricato un difensore", "pt": "Sobrecarregou um defensor"},
  {"en": "It took a defender away from a piece", "es": "Le quitó un defensor a una pieza", "fr": "Elle a retiré un défenseur à une pièce", "de": "Es nahm einer Figur einen Verteidiger weg", "it": "Ha tolto un difensore a un pezzo", "pt": "Tirou um defensor a uma peça"},
  {"en": "It allowed a defender to be captured", "es": "Permitió capturar a un defensor", "fr": "Elle a permis de prendre un défenseur", "de": "Es erlaubte, einen Verteidiger zu schlagen", "it": "Ha permesso di catturare un difensore", "pt": "Permitiu capturar um defensor"},
  {"en": "It allowed an attack on a bigger piece", "es": "Permitió atacar a una pieza mayor", "fr": "Elle a permis d'attaquer une pièce plus forte", "de": "Es erlaubte einen Angriff auf eine größere Figur", "it": "Ha permesso di attaccare un pezzo più grande", "pt": "Permitiu atacar uma peça maior"},
  {"en": "It allowed a pawn to promote", "es": "Permitió que un peón coronara", "fr": "Elle a permis à un pion d'être promu", "de": "Es erlaubte eine Bauernumwandlung", "it": "Ha permesso a un pedone di promuovere", "pt": "Permitiu que um peão fosse promovido"},
  {"en": "It let a passed pawn run", "es": "Dejó avanzar a un peón pasado", "fr": "Elle a laissé filer un pion passé", "de": "Es ließ einen Freibauern laufen", "it": "Ha lasciato correre un pedone passato", "pt": "Deixou um peão passado avançar"},
  {"en": "The piece that moved could be taken", "es": "La pieza que se movió podía ser capturada", "fr": "La pièce jouée pouvait être prise", "de": "Die gezogene Figur konnte geschlagen werden", "it": "Il pezzo mosso poteva essere catturato", "pt": "A peça que se moveu podia ser capturada"},
  {"en": "It left another piece to be taken", "es": "Dejó otra pieza para ser capturada", "fr": "Elle a laissé une autre pièce en prise", "de": "Es ließ eine andere Figur ungedeckt", "it": "Ha lasciato un altro pezzo in presa", "pt": "Deixou outra peça para ser capturada"},
  {"en": "It ignored a threat that was already there", "es": "Ignoró una amenaza que ya existía", "fr": "Elle a ignoré une menace déjà là", "de": "Es übersah eine Drohung, die schon da war", "it": "Ha ignorato una minaccia che c'era già", "pt": "Ignorou uma ameaça que já existia"},
  {"en": "It lost material", "es": "Perdió material", "fr": "Elle a perdu du matériel", "de": "Es verlor Material", "it": "Ha perso materiale", "pt": "Perdeu material"},
  {"en": "It spoiled the endgame", "es": "Estropeó el final", "fr": "Elle a gâché la finale", "de": "Es verdarb das Endspiel", "it": "Ha rovinato il finale", "pt": "Estragou o final"},
  {"en": "It gave away a lasting edge", "es": "Regaló una ventaja duradera", "fr": "Elle a cédé un avantage durable", "de": "Es gab einen bleibenden Vorteil ab", "it": "Ha concesso un vantaggio duraturo", "pt": "Cedeu uma vantagem duradoura"},
  {"en": "starting with", "es": "empezando por", "fr": "en commençant par", "de": "beginnend mit", "it": "a partire da", "pt": "começando por"},
  {"en": "Better was", "es": "Era mejor", "fr": "Il valait mieux jouer", "de": "Besser war", "it": "Era meglio", "pt": "Era melhor"},
  {"en": "They answered", "es": "Respondieron", "fr": "Ils ont répondu", "de": "Sie antworteten", "it": "Hanno risposto", "pt": "Responderam"},
  {"en": "You answered", "es": "Respondiste", "fr": "Vous avez répondu", "de": "Du hast geantwortet", "it": "Hai risposto", "pt": "Respondeu"},
  {"en": "and took advantage.", "es": "y lo aprovecharon.", "fr": "et en ont profité.", "de": "und nutzten es aus.", "it": "e ne hanno approfittato.", "pt": "e aproveitaram."},
  {"en": "and missed", "es": "y se perdió", "fr": "et a manqué", "de": "und verpasste", "it": "e ha mancato", "pt": "e deixou escapar"},
  {"en": "you played", "es": "jugaste", "fr": "vous avez joué", "de": "hast du gespielt", "it": "hai giocato", "pt": "jogou"},
  {"en": "they played", "es": "jugaron", "fr": "ils ont joué", "de": "spielten sie", "it": "hanno giocato", "pt": "jogaram"},
  {"en": "No turning points: neither side gave much away.", "es": "Sin momentos clave: ningún bando regaló mucho.", "fr": "Aucun moment clé : aucun camp n'a beaucoup cédé.", "de": "Keine Wendepunkte: keine Seite hat viel hergegeben.", "it": "Nessun momento chiave: nessuno dei due ha concesso molto.", "pt": "Sem momentos-chave: nenhum dos lados cedeu muito."},
  {"en": "Turning points", "es": "Momentos clave", "fr": "Moments clés", "de": "Wendepunkte", "it": "Momenti chiave", "pt": "Momentos-chave"},
  {"en": "Yours", "es": "Tuyos", "fr": "Les vôtres", "de": "Deine", "it": "Tuoi", "pt": "Seus"},
  {"en": "theirs", "es": "suyos", "fr": "les leurs", "de": "ihre", "it": "loro", "pt": "deles"},
    {
        "en": "Issue Challenge ?",
        "es": "¿Enviar desafío?",
        "fr": "Envoyer le défi ?",
        "de": "Herausforderung senden?",
        "it": "Inviare la sfida?",
        "pt": "Enviar desafio?"
    },
    {
        "en": "Using the scores kept with the game.",
        "es": "Usando las evaluaciones guardadas con la partida.",
        "fr": "Avec les évaluations gardées avec la partie.",
        "de": "Mit den Bewertungen, die mit der Partie gespeichert sind.",
        "it": "Uso le valutazioni salvate con la partita.",
        "pt": "A usar as avaliações guardadas com a partida."
    },
    {
        "en": "Learn & My Games",
        "es": "Aprender y mis partidas",
        "fr": "Apprendre & mes parties",
        "de": "Lernen & meine Partien",
        "it": "Impara & le mie partite",
        "pt": "Aprender & as minhas partidas"
    },
    {
        "en": "Learn and My Games",
        "es": "Aprender y mis partidas",
        "fr": "Apprendre et mes parties",
        "de": "Lernen und meine Partien",
        "it": "Impara e le mie partite",
        "pt": "Aprender e as minhas partidas"
    },
    {
        "en": "Study With Your Coach",
        "es": "Estudia con tu entrenador",
        "fr": "Étudier avec votre entraîneur",
        "de": "Studieren mit deinem Trainer",
        "it": "Studia con il tuo allenatore",
        "pt": "Estudar com o seu treinador"
    },
    {
        "en": "Study With Coach",
        "es": "Estudia con el entrenador",
        "fr": "Étudier avec l'entraîneur",
        "de": "Studieren mit Trainer",
        "it": "Studia con l'allenatore",
        "pt": "Estudar com o treinador"
    },
    {
        "en": "Exercises, endgames and your own games",
        "es": "Ejercicios, finales y tus partidas",
        "fr": "Exercices, finales et vos parties",
        "de": "Übungen, Endspiele und deine Partien",
        "it": "Esercizi, finali e le tue partite",
        "pt": "Exercícios, finais e as suas partidas"
    },
    {
        "en": "Their Threats",
        "es": "Sus amenazas",
        "fr": "Leurs menaces",
        "de": "Ihre Drohungen",
        "it": "Le loro minacce",
        "pt": "As ameaças deles"
    },
    {
        "en": "First, what do they threaten? Make the move for White.",
        "es": "Primero, ¿qué amenazan? Haz la jugada de las blancas.",
        "fr": "D'abord, que menacent-ils ? Jouez le coup des Blancs.",
        "de": "Zuerst: Was drohen sie? Mach den Zug für Weiß.",
        "it": "Prima di tutto, che cosa minacciano? Fai la mossa del Bianco.",
        "pt": "Primeiro, o que ameaçam? Faça o lance das brancas."
    },
    {
        "en": "First, what do they threaten? Make the move for Black.",
        "es": "Primero, ¿qué amenazan? Haz la jugada de las negras.",
        "fr": "D'abord, que menacent-ils ? Jouez le coup des Noirs.",
        "de": "Zuerst: Was drohen sie? Mach den Zug für Schwarz.",
        "it": "Prima di tutto, che cosa minacciano? Fai la mossa del Nero.",
        "pt": "Primeiro, o que ameaçam? Faça o lance das pretas."
    },
    {
        "en": "Now play a move that stops it.",
        "es": "Ahora haz una jugada que la pare.",
        "fr": "Maintenant, jouez un coup qui la pare.",
        "de": "Jetzt spiele einen Zug, der sie pariert.",
        "it": "Ora gioca una mossa che la pari.",
        "pt": "Agora jogue um lance que a impeça."
    },
    {
        "en": "Play a move that stops their threat.",
        "es": "Haz una jugada que pare su amenaza.",
        "fr": "Jouez un coup qui pare leur menace.",
        "de": "Spiele einen Zug, der ihre Drohung pariert.",
        "it": "Gioca una mossa che pari la loro minaccia.",
        "pt": "Jogue um lance que impeça a ameaça deles."
    },
    {
        "en": "yes, that's a threat.",
        "es": "sí, eso es una amenaza.",
        "fr": "oui, c'est une menace.",
        "de": "ja, das ist eine Drohung.",
        "it": "sì, è una minaccia.",
        "pt": "sim, isso é uma ameaça."
    },
    {
        "en": "isn't the threat.",
        "es": "no es la amenaza.",
        "fr": "n'est pas la menace.",
        "de": "ist nicht die Drohung.",
        "it": "non è la minaccia.",
        "pt": "não é a ameaça."
    },
    {
        "en": "They threaten",
        "es": "Amenazan",
        "fr": "Ils menacent",
        "de": "Sie drohen",
        "it": "Minacciano",
        "pt": "Eles ameaçam"
    },
    {
        "en": "Mode",
        "es": "Modo",
        "fr": "Mode",
        "de": "Modus",
        "it": "Modalità",
        "pt": "Modo"
    },
    {
        "en": "Nothing to find",
        "es": "Nada que encontrar",
        "fr": "Rien à trouver",
        "de": "Nichts zu finden",
        "it": "Niente da trovare",
        "pt": "Nada a encontrar"
    },
    {
        "en": "The exercises could not be loaded.",
        "es": "No se pudieron cargar los ejercicios.",
        "fr": "Les exercices n'ont pas pu être chargés.",
        "de": "Die Übungen konnten nicht geladen werden.",
        "it": "Non è stato possibile caricare gli esercizi.",
        "pt": "Não foi possível carregar os exercícios."
    },
    {
        "en": "These exercises aren't on this device yet. Connect to the internet to download them.",
        "es": "Estos ejercicios aún no están en este dispositivo. Conéctate a internet para descargarlos.",
        "fr": "Ces exercices ne sont pas encore sur cet appareil. Connectez-vous à Internet pour les télécharger.",
        "de": "Diese Übungen sind noch nicht auf diesem Gerät. Verbinde dich mit dem Internet, um sie herunterzuladen.",
        "it": "Questi esercizi non sono ancora su questo dispositivo. Connettiti a internet per scaricarli.",
        "pt": "Estes exercícios ainda não estão neste dispositivo. Conecte-se à internet para baixá-los."
    },
    {
        "en": "No positions are left for this exercise.",
        "es": "No quedan posiciones para este ejercicio.",
        "fr": "Il ne reste plus de positions pour cet exercice.",
        "de": "Für diese Übung sind keine Stellungen mehr übrig.",
        "it": "Non restano posizioni per questo esercizio.",
        "pt": "Não restam posições para este exercício."
    },
    {
        "en": "not rated",
        "es": "sin puntuar",
        "fr": "non classé",
        "de": "nicht gewertet",
        "it": "non valutato",
        "pt": "sem pontuação"
    },
    {
        "en": "They threatened",
        "es": "Amenazaban",
        "fr": "Ils menaçaient",
        "de": "Sie drohten",
        "it": "Minacciavano",
        "pt": "Eles ameaçavam"
    },
    {
        "en": "mate in one",
        "es": "mate en uno",
        "fr": "mat en un",
        "de": "Matt in eins",
        "it": "matto in uno",
        "pt": "mate em um"
    },
    {
        "en": "a mating attack",
        "es": "un ataque de mate",
        "fr": "une attaque de mat",
        "de": "einen Mattangriff",
        "it": "un attacco di matto",
        "pt": "um ataque de mate"
    },
    {
        "en": "to win material",
        "es": "ganar material",
        "fr": "de gagner du matériel",
        "de": "Material zu gewinnen",
        "it": "di vincere materiale",
        "pt": "ganhar material"
    },
    {
        "en": "a fork",
        "es": "una horquilla",
        "fr": "une fourchette",
        "de": "eine Gabel",
        "it": "una forchetta",
        "pt": "um garfo"
    },
    {
        "en": "two of your pieces at once",
        "es": "dos de tus piezas a la vez",
        "fr": "deux de vos pièces à la fois",
        "de": "zwei deiner Figuren zugleich",
        "it": "due dei tuoi pezzi insieme",
        "pt": "duas das suas peças ao mesmo tempo"
    },
    {
        "en": "stops it.",
        "es": "lo para.",
        "fr": "y répond.",
        "de": "pariert das.",
        "it": "la para.",
        "pt": "defende isso."
    },
    {
        "en": "Yes: their move threatens nothing.",
        "es": "Sí: su jugada no amenaza nada.",
        "fr": "Oui : leur coup ne menace rien.",
        "de": "Ja: ihr Zug droht nichts.",
        "it": "Sì: la loro mossa non minaccia niente.",
        "pt": "Sim: o lance deles não ameaça nada."
    },
    {
        "en": "There was a threat.",
        "es": "Había una amenaza.",
        "fr": "Il y avait une menace.",
        "de": "Es gab eine Drohung.",
        "it": "C'era una minaccia.",
        "pt": "Havia uma ameaça."
    },
    {
        "en": "Their move threatens nothing: the answer was None.",
        "es": "Su jugada no amenaza nada: la respuesta era Ninguna.",
        "fr": "Leur coup ne menace rien : la réponse était Aucune.",
        "de": "Ihr Zug droht nichts: die Antwort war Keine.",
        "it": "La loro mossa non minaccia niente: la risposta era Nessuna.",
        "pt": "O lance deles não ameaça nada: a resposta era Nenhuma."
    },
    {
        "en": "Yes:",
        "es": "Sí:",
        "fr": "Oui :",
        "de": "Ja:",
        "it": "Sì:",
        "pt": "Sim:"
    },
    {
        "en": "doesn't stop it.",
        "es": "no lo para.",
        "fr": "n'y répond pas.",
        "de": "pariert das nicht.",
        "it": "non la para.",
        "pt": "não defende isso."
    },
    {
        "en": "check",
        "es": "jaque",
        "fr": "échec",
        "de": "Schach",
        "it": "scacco",
        "pt": "xeque"
    },
    {
        "en": "checks",
        "es": "jaques",
        "fr": "échecs",
        "de": "Schachgebote",
        "it": "scacchi",
        "pt": "xeques"
    },
    {
        "en": "capture",
        "es": "captura",
        "fr": "prise",
        "de": "Schlagzug",
        "it": "cattura",
        "pt": "captura"
    },
    {
        "en": "captures",
        "es": "capturas",
        "fr": "prises",
        "de": "Schlagzüge",
        "it": "catture",
        "pt": "capturas"
    },
    {
        "en": "piece attacked",
        "es": "pieza atacada",
        "fr": "pièce attaquée",
        "de": "Figur angegriffen",
        "it": "pezzo attaccato",
        "pt": "peça atacada"
    },
    {
        "en": "pieces attacked",
        "es": "piezas atacadas",
        "fr": "pièces attaquées",
        "de": "Figuren angegriffen",
        "it": "pezzi attaccati",
        "pt": "peças atacadas"
    },
    {
        "en": "Not",
        "es": "No",
        "fr": "Pas",
        "de": "Nicht",
        "it": "Non",
        "pt": "Não"
    },
    {
        "en": "Found",
        "es": "Encontradas",
        "fr": "Trouvés",
        "de": "Gefunden",
        "it": "Trovate",
        "pt": "Encontrados"
    },
    {
        "en": "All found:",
        "es": "Todas encontradas:",
        "fr": "Tous trouvés :",
        "de": "Alle gefunden:",
        "it": "Tutte trovate:",
        "pt": "Todos encontrados:"
    },
    {
        "en": "Not rated (again).",
        "es": "Sin puntuar (otra vez).",
        "fr": "Non classé (à nouveau).",
        "de": "Nicht gewertet (nochmal).",
        "it": "Non valutato (di nuovo).",
        "pt": "Sem pontuação (de novo)."
    },
    {
        "en": "Your Checks",
        "es": "Tus jaques",
        "fr": "Vos échecs",
        "de": "Deine Schachgebote",
        "it": "I tuoi scacchi",
        "pt": "Os seus xeques"
    },
    {
        "en": "If",
        "es": "Si",
        "fr": "Si",
        "de": "Auf",
        "it": "Se",
        "pt": "Se"
    },
    {
        "en": "then",
        "es": "entonces",
        "fr": "alors",
        "de": "folgt",
        "it": "allora",
        "pt": "então"
    },
    {
        "en": "and after",
        "es": "y tras",
        "fr": "et après",
        "de": "und nach",
        "it": "e dopo",
        "pt": "e depois de"
    },
    {
        "en": "They answer",
        "es": "Responden",
        "fr": "Ils répondent",
        "de": "Sie antworten",
        "it": "Rispondono",
        "pt": "Eles respondem"
    },
    {
        "en": "Try again.",
        "es": "Inténtalo otra vez.",
        "fr": "Réessayez.",
        "de": "Versuch es noch einmal.",
        "it": "Riprova.",
        "pt": "Tente de novo."
    },
    {
        "en": "Something is free. Find it.",
        "es": "Hay algo libre. Encuéntralo.",
        "fr": "Il y a quelque chose de libre. Trouvez-le.",
        "de": "Etwas ist frei. Finde es.",
        "it": "C'è qualcosa di libero. Trovalo.",
        "pt": "Há algo livre. Encontre."
    },
    {
        "en": "There is a threat. Find it.",
        "es": "Hay una amenaza. Encuéntrala.",
        "fr": "Il y a une menace. Trouvez-la.",
        "de": "Es gibt eine Drohung. Finde sie.",
        "it": "C'è una minaccia. Trovala.",
        "pt": "Há uma ameaça. Encontre-a."
    },
    {
        "en": "One of the checks works. Find it.",
        "es": "Uno de los jaques funciona. Encuéntralo.",
        "fr": "Un des échecs marche. Trouvez-le.",
        "de": "Eins der Schachgebote wirkt. Finde es.",
        "it": "Uno degli scacchi funziona. Trovalo.",
        "pt": "Um dos xeques funciona. Encontre-o."
    },
    {
        "en": "isn't the answer. What would they play if it were their move again?",
        "es": "no es la respuesta. ¿Qué jugarían si les tocara mover otra vez?",
        "fr": "n'est pas la réponse. Que joueraient-ils si c'était encore à eux ?",
        "de": "ist nicht die Antwort. Was würden sie spielen, wenn sie noch einmal am Zug wären?",
        "it": "non è la risposta. Che cosa giocherebbero se toccasse di nuovo a loro?",
        "pt": "não é a resposta. O que jogariam se fosse a vez deles outra vez?"
    },
    {
        "en": "Found on the second try",
        "es": "Encontrado al segundo intento",
        "fr": "Trouvé au deuxième essai",
        "de": "Beim zweiten Versuch gefunden",
        "it": "Trovato al secondo tentativo",
        "pt": "Encontrado na segunda tentativa"
    },
    {
        "en": "attacking",
        "es": "atacando",
        "fr": "en attaquant",
        "de": "mit Angriff auf",
        "it": "attaccando",
        "pt": "atacando"
    },
    {
        "en": "Checks That Work",
        "es": "Jaques que funcionan",
        "fr": "Échecs qui marchent",
        "de": "Schachgebote, die wirken",
        "it": "Scacchi che funzionano",
        "pt": "Xeques que funcionam"
    },
    {
        "en": "None Work",
        "es": "Ninguno",
        "fr": "Aucun",
        "de": "Keins wirkt",
        "it": "Nessuno",
        "pt": "Nenhum"
    },
    {
        "en": "Play the check that works, or None Work.",
        "es": "Juega el jaque que funciona, o Ninguno.",
        "fr": "Jouez l'échec qui marche, ou Aucun.",
        "de": "Spiele das Schachgebot, das wirkt, oder Keins wirkt.",
        "it": "Gioca lo scacco che funziona, o Nessuno.",
        "pt": "Jogue o xeque que funciona, ou Nenhum."
    },
    {
        "en": "works",
        "es": "funciona",
        "fr": "marche",
        "de": "wirkt",
        "it": "funziona",
        "pt": "funciona"
    },
    {
        "en": "doesn't work",
        "es": "no funciona",
        "fr": "ne marche pas",
        "de": "wirkt nicht",
        "it": "non funziona",
        "pt": "não funciona"
    },
    {
        "en": "None of the checks work.",
        "es": "Ninguno de los jaques funciona.",
        "fr": "Aucun des échecs ne marche.",
        "de": "Keins der Schachgebote wirkt.",
        "it": "Nessuno degli scacchi funziona.",
        "pt": "Nenhum dos xeques funciona."
    },
    {
        "en": "none of the checks work.",
        "es": "ninguno de los jaques funciona.",
        "fr": "aucun des échecs ne marche.",
        "de": "keins der Schachgebote wirkt.",
        "it": "nessuno degli scacchi funziona.",
        "pt": "nenhum dos xeques funciona."
    },
    {
        "en": "Your Captures",
        "es": "Tus capturas",
        "fr": "Vos prises",
        "de": "Deine Schlagzüge",
        "it": "Le tue catture",
        "pt": "As suas capturas"
    },
    {
        "en": "Attacked Pieces",
        "es": "Piezas atacadas",
        "fr": "Pièces attaquées",
        "de": "Angegriffene Figuren",
        "it": "Pezzi attaccati",
        "pt": "Peças atacadas"
    },
    {
        "en": "Play every check you have.",
        "es": "Juega todos los jaques que tienes.",
        "fr": "Jouez tous vos échecs.",
        "de": "Spiele jedes Schachgebot, das du hast.",
        "it": "Gioca tutti gli scacchi che hai.",
        "pt": "Jogue todos os xeques que você tem."
    },
    {
        "en": "Play every capture you have.",
        "es": "Juega todas las capturas que tienes.",
        "fr": "Jouez toutes vos prises.",
        "de": "Spiele jeden Schlagzug, den du hast.",
        "it": "Gioca tutte le catture che hai.",
        "pt": "Jogue todas as capturas que você tem."
    },
    {
        "en": "Tap your pieces that are attacked.",
        "es": "Toca tus piezas que están atacadas.",
        "fr": "Touchez vos pièces qui sont attaquées.",
        "de": "Tippe deine Figuren an, die angegriffen werden.",
        "it": "Tocca i tuoi pezzi che sono attaccati.",
        "pt": "Toque nas suas peças que estão atacadas."
    },
    {
        "en": "That's All",
        "es": "Eso es todo",
        "fr": "C'est tout",
        "de": "Das ist alles",
        "it": "È tutto",
        "pt": "É tudo"
    },
    {
        "en": "isn't a check.",
        "es": "no es jaque.",
        "fr": "n'est pas un échec.",
        "de": "ist kein Schach.",
        "it": "non è scacco.",
        "pt": "não é xeque."
    },
    {
        "en": "isn't a capture.",
        "es": "no es una captura.",
        "fr": "n'est pas une prise.",
        "de": "ist kein Schlagzug.",
        "it": "non è una cattura.",
        "pt": "não é uma captura."
    },
    {
        "en": "All found, with a mistake:",
        "es": "Todas encontradas, con un error:",
        "fr": "Tous trouvés, avec une erreur :",
        "de": "Alle gefunden, mit einem Fehler:",
        "it": "Tutte trovate, con un errore:",
        "pt": "Todos encontrados, com um erro:"
    },
    {
        "en": "tap your own pieces (not the king).",
        "es": "toca tus propias piezas (no el rey).",
        "fr": "touchez vos propres pièces (pas le roi).",
        "de": "tippe deine eigenen Figuren an (nicht den König).",
        "it": "tocca i tuoi pezzi (non il re).",
        "pt": "toque nas suas próprias peças (não o rei)."
    },
    {
        "en": "Marked",
        "es": "Marcadas",
        "fr": "Marquées",
        "de": "Markiert",
        "it": "Segnati",
        "pt": "Marcadas"
    },
    {
        "en": "unmarked",
        "es": "desmarcada",
        "fr": "démarquée",
        "de": "nicht mehr markiert",
        "it": "non più segnato",
        "pt": "desmarcada"
    },
    {
        "en": "Missed",
        "es": "Faltaron",
        "fr": "Oubliés",
        "de": "Übersehen",
        "it": "Mancati",
        "pt": "Faltaram"
    },
    {
        "en": "none of your pieces.",
        "es": "ninguna de tus piezas.",
        "fr": "aucune de vos pièces.",
        "de": "keine deiner Figuren.",
        "it": "nessuno dei tuoi pezzi.",
        "pt": "nenhuma das suas peças."
    },
    {
        "en": "None of your pieces.",
        "es": "Ninguna de tus piezas.",
        "fr": "Aucune de vos pièces.",
        "de": "Keine deiner Figuren.",
        "it": "Nessuno dei tuoi pezzi.",
        "pt": "Nenhuma das suas peças."
    },
    {
        "en": "Free Pieces",
        "es": "Piezas libres",
        "fr": "Pièces libres",
        "de": "Freie Figuren",
        "it": "Pezzi liberi",
        "pt": "Peças livres"
    },
    {
        "en": "Did their move leave anything to take?",
        "es": "¿Su jugada dejó algo para capturar?",
        "fr": "Leur coup a-t-il laissé quelque chose à prendre ?",
        "de": "Hat ihr Zug etwas zum Schlagen stehen lassen?",
        "it": "La loro mossa ha lasciato qualcosa da prendere?",
        "pt": "O lance deles deixou algo para capturar?"
    },
    {
        "en": "wins material.",
        "es": "gana material.",
        "fr": "gagne du matériel.",
        "de": "gewinnt Material.",
        "it": "vince materiale.",
        "pt": "ganha material."
    },
    {
        "en": "Something was free.",
        "es": "Había algo libre.",
        "fr": "Il y avait quelque chose de libre.",
        "de": "Etwas war frei.",
        "it": "C'era qualcosa di libero.",
        "pt": "Havia algo livre."
    },
    {
        "en": "Not free:",
        "es": "No está libre:",
        "fr": "Pas libre :",
        "de": "Nicht frei:",
        "it": "Non è libero:",
        "pt": "Não está livre:"
    },
    {
        "en": "Nothing was free: the answer was None.",
        "es": "No había nada libre: la respuesta era Ninguna.",
        "fr": "Rien n'était libre : la réponse était Aucune.",
        "de": "Nichts war frei: die Antwort war Keine.",
        "it": "Non c'era niente di libero: la risposta era Nessuna.",
        "pt": "Nada estava livre: a resposta era Nenhuma."
    },
    {
        "en": "doesn't win anything.",
        "es": "no gana nada.",
        "fr": "ne gagne rien.",
        "de": "gewinnt nichts.",
        "it": "non vince niente.",
        "pt": "não ganha nada."
    },
    {
        "en": "takes nothing.",
        "es": "no captura nada.",
        "fr": "ne prend rien.",
        "de": "schlägt nichts.",
        "it": "non prende niente.",
        "pt": "não captura nada."
    },
    {
        "en": "The piece on",
        "es": "La pieza en",
        "fr": "La pièce en",
        "de": "Die Figur auf",
        "it": "Il pezzo in",
        "pt": "A peça em"
    },
    {
        "en": "the piece on",
        "es": "la pieza en",
        "fr": "la pièce en",
        "de": "die Figur auf",
        "it": "il pezzo in",
        "pt": "a peça em"
    },
    {
        "en": "is defended: taking it loses material.",
        "es": "está defendida: capturarla pierde material.",
        "fr": "est défendue : la prendre perd du matériel.",
        "de": "ist gedeckt: sie zu schlagen verliert Material.",
        "it": "è difeso: prenderlo perde materiale.",
        "pt": "está defendida: capturá-la perde material."
    },
    {
        "en": "is poisoned: taking it loses to something worse.",
        "es": "está envenenada: capturarla pierde ante algo peor.",
        "fr": "est empoisonnée : la prendre perd face à pire.",
        "de": "ist vergiftet: sie zu schlagen verliert gegen etwas Schlimmeres.",
        "it": "è avvelenato: prenderlo perde contro qualcosa di peggio.",
        "pt": "está envenenada: capturá-la perde para algo pior."
    },
    {
        "en": "Nothing is free.",
        "es": "No hay nada libre.",
        "fr": "Rien n'est libre.",
        "de": "Nichts ist frei.",
        "it": "Niente è libero.",
        "pt": "Nada está livre."
    },
    {
        "en": "nothing is free.",
        "es": "no hay nada libre.",
        "fr": "rien n'est libre.",
        "de": "nichts ist frei.",
        "it": "niente è libero.",
        "pt": "nada está livre."
    },
    {
        "en": "Board Rating",
        "es": "Puntuación del tablero",
        "fr": "Classement de la position",
        "de": "Stellungswertung",
        "it": "Valutazione della posizione",
        "pt": "Pontuação da posição"
    },
    {
        "en": "You",
        "es": "Tú",
        "fr": "Vous",
        "de": "Du",
        "it": "Tu",
        "pt": "Você"
    },
    {
        "en": "Play as",
        "es": "Juegas con",
        "fr": "Vous jouez",
        "de": "Du spielst",
        "it": "Giochi con",
        "pt": "Você joga com"
    },
    {
        "en": "That game is no longer open on this device. Start a new one.",
        "es": "Esa partida ya no está abierta en este dispositivo. Empieza una nueva.",
        "fr": "Cette partie n'est plus ouverte sur cet appareil. Commencez-en une nouvelle.",
        "de": "Diese Partie ist auf diesem Gerät nicht mehr offen. Starte eine neue.",
        "it": "Quella partita non è più aperta su questo dispositivo. Iniziane una nuova.",
        "pt": "Essa partida já não está aberta neste dispositivo. Comece uma nova."
    },
    {
        "en": "Welcome back",
        "es": "Bienvenido de nuevo",
        "fr": "Bon retour",
        "de": "Willkommen zurück",
        "it": "Bentornato",
        "pt": "Bem-vindo de volta"
    },
    {
        "en": "Your repertoires and puzzle history come with you.",
        "es": "Tus repertorios y tu historial de problemas vienen contigo.",
        "fr": "Vos répertoires et votre historique de problèmes vous suivent.",
        "de": "Deine Repertoires und deine Aufgabenhistorie kommen mit.",
        "it": "I tuoi repertori e la cronologia dei problemi vengono con te.",
        "pt": "Seus repertórios e seu histórico de problemas vêm com você."
    },
    {
        "en": "Already used ChessVis?",
        "es": "¿Ya usabas ChessVis?",
        "fr": "Vous utilisiez déjà ChessVis ?",
        "de": "Hast du ChessVis schon benutzt?",
        "it": "Usavi già ChessVis?",
        "pt": "Já usava o ChessVis?"
    },
    {
        "en": "Your repertoires and puzzle history can come with you: in {1}, open {2}, then {3}.",
        "es": "Tus repertorios y tu historial de problemas pueden venir contigo: en {1}, abre {2} y luego {3}.",
        "fr": "Vos répertoires et votre historique de problèmes peuvent vous suivre : dans {1}, ouvrez {2}, puis {3}.",
        "de": "Deine Repertoires und deine Aufgabenhistorie können mitkommen: Öffne unter {1} den Punkt {2}, dann {3}.",
        "it": "I tuoi repertori e la cronologia dei problemi possono venire con te: in {1}, apri {2}, poi {3}.",
        "pt": "Seus repertórios e seu histórico de problemas podem vir com você: em {1}, abra {2} e depois {3}."
    },
    {
        "en": "On more than one device?",
        "es": "¿Usas más de un dispositivo?",
        "fr": "Sur plusieurs appareils ?",
        "de": "Auf mehr als einem Gerät?",
        "it": "Su più di un dispositivo?",
        "pt": "Em mais de um dispositivo?"
    },
    {
        "en": "Connect your own Dropbox, and ChessVis keeps your puzzles, repertoires and games the same on every device, with a copy safely backed up in your Dropbox.",
        "es": "Conecta tu propio Dropbox y ChessVis mantendrá tus problemas, repertorios y partidas iguales en todos tus dispositivos, con una copia de seguridad en tu Dropbox.",
        "fr": "Connectez votre propre Dropbox : ChessVis garde vos problèmes, répertoires et parties identiques sur tous vos appareils, avec une copie de sauvegarde dans votre Dropbox.",
        "de": "Verbinde dein eigenes Dropbox, und ChessVis hält deine Aufgaben, Repertoires und Partien auf jedem Gerät gleich, mit einer sicheren Sicherungskopie in deinem Dropbox.",
        "it": "Collega il tuo Dropbox e ChessVis manterrà problemi, repertori e partite uguali su ogni dispositivo, con una copia di backup al sicuro nel tuo Dropbox.",
        "pt": "Conecte o seu próprio Dropbox e o ChessVis mantém seus problemas, repertórios e partidas iguais em todos os dispositivos, com uma cópia de segurança no seu Dropbox."
    },
    {
        "en": "Set Up Dropbox",
        "es": "Configurar Dropbox",
        "fr": "Configurer Dropbox",
        "de": "Dropbox einrichten",
        "it": "Configura Dropbox",
        "pt": "Configurar o Dropbox"
    },
    {
        "en": "Train smarter. Prepare deeper. Play better.",
        "es": "Entrena mejor. Prepárate a fondo. Juega mejor.",
        "fr": "Entraînez-vous mieux. Préparez-vous à fond. Jouez mieux.",
        "de": "Klüger trainieren. Tiefer vorbereiten. Besser spielen.",
        "it": "Allenati meglio. Preparati a fondo. Gioca meglio.",
        "pt": "Treine melhor. Prepare-se a fundo. Jogue melhor."
    },
    {
        "en": "Visualization training, 5 million puzzles, and opening preparation built on games at your rating. Free, with no account.",
        "es": "Entrenamiento de visualización, 5 millones de problemas y preparación de aperturas basada en partidas de tu nivel. Gratis y sin cuenta.",
        "fr": "Entraînement à la visualisation, 5 millions de problèmes et préparation des ouvertures fondée sur des parties à votre niveau. Gratuit, sans compte.",
        "de": "Visualisierungstraining, 5 Millionen Aufgaben und Eröffnungsvorbereitung auf Basis von Partien in deiner Wertungsklasse. Kostenlos und ohne Konto.",
        "it": "Allenamento alla visualizzazione, 5 milioni di problemi e preparazione delle aperture basata su partite del tuo livello. Gratis, senza account.",
        "pt": "Treino de visualização, 5 milhões de problemas e preparação de aberturas baseada em partidas do seu nível. Grátis e sem conta."
    },
    {
        "en": "Start Training",
        "es": "Empezar a entrenar",
        "fr": "Commencer l'entraînement",
        "de": "Training starten",
        "it": "Inizia ad allenarti",
        "pt": "Começar a treinar"
    },
    {
        "en": "ChessVis started as a visualization app. It's in the name. While other apps were adding more puzzles, we were asking a harder question: <em>what does it actually take to see the board better?</em> That question never went away. It just grew into something bigger.",
        "es": "ChessVis nació como una app de visualización. Está en el nombre. Mientras otras apps añadían más problemas, nosotros nos hacíamos una pregunta más difícil: <em>¿qué hace falta de verdad para ver mejor el tablero?</em> Esa pregunta nunca desapareció. Simplemente creció hasta convertirse en algo más grande.",
        "fr": "ChessVis est né comme une application de visualisation. C'est dans le nom. Pendant que d'autres applications ajoutaient des problèmes, nous nous posions une question plus difficile : <em>que faut-il vraiment pour mieux voir l'échiquier ?</em> Cette question ne nous a jamais quittés. Elle est simplement devenue quelque chose de plus grand.",
        "de": "ChessVis begann als Visualisierungs-App. Das steckt schon im Namen. Während andere Apps immer mehr Aufgaben hinzufügten, stellten wir eine schwierigere Frage: <em>Was braucht es wirklich, um das Brett besser zu sehen?</em> Diese Frage ist nie verschwunden. Sie ist nur zu etwas Größerem gewachsen.",
        "it": "ChessVis è nato come app di visualizzazione. È nel nome. Mentre altre app aggiungevano altri problemi, noi ci ponevamo una domanda più difficile: <em>cosa serve davvero per vedere meglio la scacchiera?</em> Quella domanda non è mai andata via. È solo cresciuta fino a diventare qualcosa di più grande.",
        "pt": "O ChessVis nasceu como um app de visualização. Está no nome. Enquanto outros apps acrescentavam mais problemas, nós fazíamos uma pergunta mais difícil: <em>o que é preciso, de verdade, para enxergar melhor o tabuleiro?</em> Essa pergunta nunca foi embora. Só cresceu e virou algo maior."
    },
    {
        "en": "One app. A complete training loop.",
        "es": "Una app. Un ciclo de entrenamiento completo.",
        "fr": "Une application. Un cycle d'entraînement complet.",
        "de": "Eine App. Ein vollständiger Trainingskreislauf.",
        "it": "Un'app. Un ciclo di allenamento completo.",
        "pt": "Um app. Um ciclo de treino completo."
    },
    {
        "en": "Step 1 · Puzzles & Visualization",
        "es": "Paso 1 · Problemas y visualización",
        "fr": "Étape 1 · Problèmes et visualisation",
        "de": "Schritt 1 · Aufgaben & Visualisierung",
        "it": "Passo 1 · Problemi e visualizzazione",
        "pt": "Passo 1 · Problemas e visualização"
    },
    {
        "en": "Train your board vision",
        "es": "Entrena tu visión del tablero",
        "fr": "Entraînez votre vision de l'échiquier",
        "de": "Trainiere deinen Blick fürs Brett",
        "it": "Allena la tua visione della scacchiera",
        "pt": "Treine sua visão do tabuleiro"
    },
    {
        "en": "Come for the puzzles and visualization: 5 million rated puzzles from Lichess, sorted by theme, with visualized and blindfold ways to solve them, and board tools no other app has built. The kind of training that makes patterns click.",
        "es": "Ven por los problemas y la visualización: 5 millones de problemas con puntuación de Lichess, ordenados por tema, para resolver de forma visualizada o a ciegas, y herramientas de tablero que ninguna otra app ha creado. El tipo de entrenamiento que hace que los patrones encajen.",
        "fr": "Venez pour les problèmes et la visualisation : 5 millions de problèmes classés de Lichess, triés par thème, à résoudre en mode visualisé ou à l'aveugle, et des outils d'échiquier qu'aucune autre application n'a créés. Le genre d'entraînement qui rend les motifs évidents.",
        "de": "Komm wegen der Aufgaben und der Visualisierung: 5 Millionen bewertete Aufgaben von Lichess, nach Themen sortiert, visualisiert oder blind zu lösen, und Brett-Werkzeuge, die keine andere App hat. Die Art von Training, bei der Muster plötzlich sitzen.",
        "it": "Vieni per i problemi e la visualizzazione: 5 milioni di problemi con punteggio da Lichess, ordinati per tema, da risolvere in modo visualizzato o alla cieca, e strumenti per la scacchiera che nessun'altra app ha creato. Il tipo di allenamento che fa scattare gli schemi.",
        "pt": "Venha pelos problemas e pela visualização: 5 milhões de problemas pontuados do Lichess, organizados por tema, para resolver de forma visualizada ou às cegas, e ferramentas de tabuleiro que nenhum outro app criou. O tipo de treino que faz os padrões se encaixarem."
    },
    {
        "en": "5 million puzzles, sorted by theme",
        "es": "5 millones de problemas, ordenados por tema",
        "fr": "5 millions de problèmes, triés par thème",
        "de": "5 Millionen Aufgaben, nach Themen sortiert",
        "it": "5 milioni di problemi, ordinati per tema",
        "pt": "5 milhões de problemas, organizados por tema"
    },
    {
        "en": "Visualized puzzles, unique to ChessVis",
        "es": "Problemas visualizados, exclusivos de ChessVis",
        "fr": "Problèmes visualisés, propres à ChessVis",
        "de": "Visualisierte Aufgaben, nur bei ChessVis",
        "it": "Problemi visualizzati, esclusivi di ChessVis",
        "pt": "Problemas visualizados, exclusivos do ChessVis"
    },
    {
        "en": "Who's Guarding Whom, unique to ChessVis",
        "es": "Quién protege a quién, exclusivo de ChessVis",
        "fr": "Qui protège qui, propre à ChessVis",
        "de": "Wer deckt wen, nur bei ChessVis",
        "it": "Chi protegge chi, esclusivo di ChessVis",
        "pt": "Quem protege quem, exclusivo do ChessVis"
    },
    {
        "en": "Board memory and move-following drills",
        "es": "Ejercicios de memoria del tablero y de seguir jugadas",
        "fr": "Exercices de mémoire de l'échiquier et de suivi des coups",
        "de": "Übungen zum Brettgedächtnis und zum Mitverfolgen von Zügen",
        "it": "Esercizi di memoria della scacchiera e per seguire le mosse",
        "pt": "Exercícios de memória do tabuleiro e de acompanhar lances"
    },
    {
        "en": "Step 2 · Openings & Repertoires",
        "es": "Paso 2 · Aperturas y repertorios",
        "fr": "Étape 2 · Ouvertures et répertoires",
        "de": "Schritt 2 · Eröffnungen & Repertoires",
        "it": "Passo 2 · Aperture e repertori",
        "pt": "Passo 2 · Aberturas e repertórios"
    },
    {
        "en": "Prepare the openings you'll actually meet",
        "es": "Prepara las aperturas que de verdad te vas a encontrar",
        "fr": "Préparez les ouvertures que vous rencontrerez vraiment",
        "de": "Bereite die Eröffnungen vor, die dir wirklich begegnen",
        "it": "Prepara le aperture che incontrerai davvero",
        "pt": "Prepare as aberturas que você vai encontrar de verdade"
    },
    {
        "en": "Most players study openings wrong: memorizing long lines they'll rarely see, against players who don't play like them. The ChessVis explorer shows what players at your rating really play, and where each move leaves you by move 15. Build a repertoire, drill it, and practice it into the middlegame.",
        "es": "La mayoría de los jugadores estudia mal las aperturas: memoriza líneas largas que casi nunca verá, contra rivales que no juegan como ellos. El explorador de ChessVis muestra lo que de verdad juegan los jugadores de tu nivel y dónde te deja cada jugada en la jugada 15. Crea un repertorio, entrénalo y practícalo hasta el medio juego.",
        "fr": "La plupart des joueurs étudient mal les ouvertures : ils mémorisent de longues lignes qu'ils verront rarement, contre des adversaires qui ne jouent pas comme eux. L'explorateur de ChessVis montre ce que jouent vraiment les joueurs de votre niveau, et où chaque coup vous mène au 15e coup. Construisez un répertoire, entraînez-le et pratiquez-le jusqu'au milieu de partie.",
        "de": "Die meisten Spieler lernen Eröffnungen falsch: Sie pauken lange Varianten, die sie kaum je sehen, gegen Gegner, die nicht so spielen wie sie. Der ChessVis-Explorer zeigt, was Spieler deiner Wertungsklasse wirklich spielen und wo dich jeder Zug bis zum 15. Zug hinführt. Baue ein Repertoire auf, übe es und spiele es bis ins Mittelspiel.",
        "it": "La maggior parte dei giocatori studia male le aperture: memorizza lunghe varianti che vedrà di rado, contro avversari che non giocano come loro. L'esploratore di ChessVis mostra cosa giocano davvero i giocatori del tuo livello e dove ti porta ogni mossa alla quindicesima. Costruisci un repertorio, allenalo e praticalo fino al mediogioco.",
        "pt": "A maioria dos jogadores estuda aberturas do jeito errado: decora linhas longas que quase nunca vai ver, contra adversários que não jogam como eles. O explorador do ChessVis mostra o que os jogadores do seu nível jogam de verdade e onde cada lance deixa você no lance 15. Monte um repertório, treine-o e pratique-o até o meio-jogo."
    },
    {
        "en": "Openings at your rating, not the masters'",
        "es": "Aperturas de tu nivel, no las de los maestros",
        "fr": "Les ouvertures de votre niveau, pas celles des maîtres",
        "de": "Eröffnungen deiner Wertungsklasse, nicht die der Meister",
        "it": "Aperture del tuo livello, non quelle dei maestri",
        "pt": "Aberturas do seu nível, não as dos mestres"
    },
    {
        "en": "Where each move leaves you at move 15",
        "es": "Dónde te deja cada jugada en la jugada 15",
        "fr": "Où chaque coup vous mène au 15e coup",
        "de": "Wohin dich jeder Zug bis zum 15. Zug führt",
        "it": "Dove ti porta ogni mossa alla mossa 15",
        "pt": "Onde cada lance deixa você no lance 15"
    },
    {
        "en": "Repertoire builder with a daily drill",
        "es": "Creador de repertorios con entrenamiento diario",
        "fr": "Création de répertoires avec un entraînement quotidien",
        "de": "Repertoire-Baukasten mit täglichem Training",
        "it": "Costruttore di repertori con allenamento quotidiano",
        "pt": "Montador de repertórios com treino diário"
    },
    {
        "en": "Practice your repertoire into the middlegame",
        "es": "Practica tu repertorio hasta el medio juego",
        "fr": "Pratiquez votre répertoire jusqu'au milieu de partie",
        "de": "Übe dein Repertoire bis ins Mittelspiel",
        "it": "Pratica il tuo repertorio fino al mediogioco",
        "pt": "Pratique seu repertório até o meio-jogo"
    },
    {
        "en": "Step 3 · Play & Review",
        "es": "Paso 3 · Juega y repasa",
        "fr": "Étape 3 · Jouer et revoir",
        "de": "Schritt 3 · Spielen & Auswerten",
        "it": "Passo 3 · Gioca e rivedi",
        "pt": "Passo 3 · Jogue e reveja"
    },
    {
        "en": "Play, then look back",
        "es": "Juega y luego mira atrás",
        "fr": "Jouez, puis revenez sur vos parties",
        "de": "Spielen, dann zurückblicken",
        "it": "Gioca, poi guarda indietro",
        "pt": "Jogue e depois olhe para trás"
    },
    {
        "en": "Play Stockfish or Maia on your device, or anyone on Lichess. Then bring in your Lichess and Chess.com games, see where each one turned, and check them against your repertoire.",
        "es": "Juega contra Stockfish o Maia en tu dispositivo, o contra cualquiera en Lichess. Luego trae tus partidas de Lichess y Chess.com, mira dónde cambió cada una y compáralas con tu repertorio.",
        "fr": "Jouez contre Stockfish ou Maia sur votre appareil, ou contre n'importe qui sur Lichess. Importez ensuite vos parties Lichess et Chess.com, voyez où chacune a basculé et comparez-les à votre répertoire.",
        "de": "Spiele gegen Stockfish oder Maia auf deinem Gerät oder gegen jeden auf Lichess. Hol dann deine Partien von Lichess und Chess.com, sieh, wo jede gekippt ist, und prüfe sie gegen dein Repertoire.",
        "it": "Gioca contro Stockfish o Maia sul tuo dispositivo, o contro chiunque su Lichess. Poi importa le tue partite di Lichess e Chess.com, guarda dove ognuna ha svoltato e confrontale con il tuo repertorio.",
        "pt": "Jogue contra o Stockfish ou o Maia no seu dispositivo, ou contra qualquer pessoa no Lichess. Depois traga suas partidas do Lichess e do Chess.com, veja onde cada uma virou e compare-as com seu repertório."
    },
    {
        "en": "Stockfish and Maia on your device",
        "es": "Stockfish y Maia en tu dispositivo",
        "fr": "Stockfish et Maia sur votre appareil",
        "de": "Stockfish und Maia auf deinem Gerät",
        "it": "Stockfish e Maia sul tuo dispositivo",
        "pt": "Stockfish e Maia no seu dispositivo"
    },
    {
        "en": "Lichess games and challenges",
        "es": "Partidas y desafíos en Lichess",
        "fr": "Parties et défis sur Lichess",
        "de": "Partien und Herausforderungen auf Lichess",
        "it": "Partite e sfide su Lichess",
        "pt": "Partidas e desafios no Lichess"
    },
    {
        "en": "Your games' turning points, explained",
        "es": "Los momentos clave de tus partidas, explicados",
        "fr": "Les tournants de vos parties, expliqués",
        "de": "Die Wendepunkte deiner Partien, erklärt",
        "it": "I punti di svolta delle tue partite, spiegati",
        "pt": "Os momentos decisivos das suas partidas, explicados"
    },
    {
        "en": "Your games checked against your repertoire",
        "es": "Tus partidas comparadas con tu repertorio",
        "fr": "Vos parties comparées à votre répertoire",
        "de": "Deine Partien mit deinem Repertoire abgeglichen",
        "it": "Le tue partite confrontate con il tuo repertorio",
        "pt": "Suas partidas comparadas com seu repertório"
    },
    {
        "en": "Why ChessVis?",
        "es": "¿Por qué ChessVis?",
        "fr": "Pourquoi ChessVis ?",
        "de": "Warum ChessVis?",
        "it": "Perché ChessVis?",
        "pt": "Por que o ChessVis?"
    },
    {
        "en": "Built different from the start",
        "es": "Diferente desde el principio",
        "fr": "Différent dès le départ",
        "de": "Von Anfang an anders gebaut",
        "it": "Diverso fin dall'inizio",
        "pt": "Diferente desde o início"
    },
    {
        "en": "ChessVis didn't start by copying other chess apps. It started by asking what visualization training should actually look like, and built the tools to answer that question. No other app has Visualized Puzzles or Who's Guarding Whom, because no other app started from the same place.",
        "es": "ChessVis no empezó copiando otras apps de ajedrez. Empezó preguntándose cómo debería ser de verdad el entrenamiento de visualización, y creó las herramientas para responder a esa pregunta. Ninguna otra app tiene Problemas visualizados ni Quién protege a quién, porque ninguna otra app partió del mismo lugar.",
        "fr": "ChessVis n'a pas commencé en copiant d'autres applications d'échecs. Il a commencé en se demandant à quoi devrait vraiment ressembler un entraînement à la visualisation, puis a construit les outils pour y répondre. Aucune autre application n'a les Problèmes visualisés ni Qui protège qui, parce qu'aucune n'est partie du même endroit.",
        "de": "ChessVis hat nicht damit begonnen, andere Schach-Apps zu kopieren. Es begann mit der Frage, wie Visualisierungstraining wirklich aussehen sollte, und baute die Werkzeuge, um sie zu beantworten. Keine andere App hat Visualisierte Aufgaben oder Wer deckt wen, weil keine andere App am selben Punkt angefangen hat.",
        "it": "ChessVis non è nato copiando altre app di scacchi. È nato chiedendosi come dovrebbe essere davvero l'allenamento alla visualizzazione, e ha costruito gli strumenti per rispondere. Nessun'altra app ha i Problemi visualizzati o Chi protegge chi, perché nessun'altra app è partita dallo stesso punto.",
        "pt": "O ChessVis não começou copiando outros apps de xadrez. Começou perguntando como deveria ser, de verdade, um treino de visualização, e criou as ferramentas para responder a essa pergunta. Nenhum outro app tem Problemas visualizados ou Quem protege quem, porque nenhum outro app começou do mesmo lugar."
    },
    {
        "en": "Real games, at your rating",
        "es": "Partidas reales, de tu nivel",
        "fr": "De vraies parties, à votre niveau",
        "de": "Echte Partien, in deiner Wertungsklasse",
        "it": "Partite vere, del tuo livello",
        "pt": "Partidas reais, do seu nível"
    },
    {
        "en": "Studying the masters is a nice theory. In reality, they don't play like us. The ChessVis explorer is built from 200 million real games, sorted by rating, so you prepare for the moves your opponents will actually play.",
        "es": "Estudiar a los maestros es una bonita teoría. En la práctica, no juegan como nosotros. El explorador de ChessVis se basa en 200 millones de partidas reales, ordenadas por puntuación, para que te prepares para las jugadas que de verdad harán tus rivales.",
        "fr": "Étudier les maîtres, c'est une belle théorie. En réalité, ils ne jouent pas comme nous. L'explorateur de ChessVis repose sur 200 millions de vraies parties, triées par classement, pour que vous prépariez les coups que vos adversaires joueront vraiment.",
        "de": "Die Meister zu studieren ist eine schöne Theorie. In Wirklichkeit spielen sie nicht wie wir. Der ChessVis-Explorer beruht auf 200 Millionen echten Partien, nach Wertung sortiert, damit du dich auf die Züge vorbereitest, die deine Gegner wirklich spielen.",
        "it": "Studiare i maestri è una bella teoria. In realtà, non giocano come noi. L'esploratore di ChessVis si basa su 200 milioni di partite vere, ordinate per punteggio, così ti prepari alle mosse che i tuoi avversari giocheranno davvero.",
        "pt": "Estudar os mestres é uma bela teoria. Na prática, eles não jogam como nós. O explorador do ChessVis é feito com 200 milhões de partidas reais, separadas por rating, para você se preparar para os lances que seus adversários vão jogar de verdade."
    },
    {
        "en": "Start where you are.",
        "es": "Empieza desde donde estás.",
        "fr": "Commencez là où vous en êtes.",
        "de": "Fang da an, wo du stehst.",
        "it": "Inizia da dove sei.",
        "pt": "Comece de onde você está."
    },
    {
        "en": "Everything is free. No account, no commitment: just better chess training, right now.",
        "es": "Todo es gratis. Sin cuenta ni compromiso: solo un mejor entrenamiento de ajedrez, ahora mismo.",
        "fr": "Tout est gratuit. Sans compte ni engagement : juste un meilleur entraînement aux échecs, tout de suite.",
        "de": "Alles ist kostenlos. Kein Konto, keine Verpflichtung: einfach besseres Schachtraining, sofort.",
        "it": "È tutto gratis. Nessun account, nessun impegno: solo un allenamento di scacchi migliore, subito.",
        "pt": "Tudo é grátis. Sem conta, sem compromisso: só um treino de xadrez melhor, agora mesmo."
    },
    {
        "en": "Also available on",
        "es": "También disponible en",
        "fr": "Également disponible sur",
        "de": "Auch erhältlich bei",
        "it": "Disponibile anche su",
        "pt": "Também disponível em"
    },
    {
        "en": "Not yet updated: the App Store and Google Play apps are still the earlier ChessVis.",
        "es": "Aún sin actualizar: las apps de App Store y Google Play siguen siendo el ChessVis anterior.",
        "fr": "Pas encore mises à jour : les applications de l'App Store et de Google Play sont encore l'ancien ChessVis.",
        "de": "Noch nicht aktualisiert: Die Apps im App Store und bei Google Play sind noch das frühere ChessVis.",
        "it": "Non ancora aggiornate: le app di App Store e Google Play sono ancora il ChessVis precedente.",
        "pt": "Ainda não atualizados: os apps da App Store e do Google Play ainda são o ChessVis anterior."
    },
    {
        "en": "Tip: add ChessVis to your home screen from your browser's menu. It then opens like an app.",
        "es": "Consejo: añade ChessVis a tu pantalla de inicio desde el menú del navegador. Así se abrirá como una app.",
        "fr": "Astuce : ajoutez ChessVis à votre écran d'accueil depuis le menu de votre navigateur. Il s'ouvrira alors comme une application.",
        "de": "Tipp: Füge ChessVis über das Menü deines Browsers zum Startbildschirm hinzu. Dann öffnet es sich wie eine App.",
        "it": "Suggerimento: aggiungi ChessVis alla schermata iniziale dal menu del browser. Così si aprirà come un'app.",
        "pt": "Dica: adicione o ChessVis à tela inicial pelo menu do navegador. Assim ele abre como um app."
    },
    {
        "en": "Bringing in your ChessVis data...",
        "es": "Trayendo tus datos de ChessVis...",
        "fr": "Récupération de vos données ChessVis...",
        "de": "Deine ChessVis-Daten werden geholt...",
        "it": "Sto importando i tuoi dati di ChessVis...",
        "pt": "Trazendo seus dados do ChessVis..."
    },
    {
        "en": "ChessVis can't be reached right now. It will try again the next time you open ChessVis.",
        "es": "Ahora mismo no se puede conectar con ChessVis. Se volverá a intentar la próxima vez que abras ChessVis.",
        "fr": "ChessVis est injoignable pour le moment. Une nouvelle tentative aura lieu la prochaine fois que vous ouvrirez ChessVis.",
        "de": "ChessVis ist gerade nicht erreichbar. Beim nächsten Öffnen von ChessVis wird es erneut versucht.",
        "it": "Al momento ChessVis non è raggiungibile. Riproverà la prossima volta che apri ChessVis.",
        "pt": "Não foi possível acessar o ChessVis agora. Vamos tentar de novo na próxima vez que você abrir o ChessVis."
    },
    {
        "en": "Your ChessVis data is here:",
        "es": "Tus datos de ChessVis ya están aquí:",
        "fr": "Vos données ChessVis sont là :",
        "de": "Deine ChessVis-Daten sind da:",
        "it": "I tuoi dati di ChessVis sono qui:",
        "pt": "Seus dados do ChessVis estão aqui:"
    },
    {
        "en": "repertoires",
        "es": "repertorios",
        "fr": "répertoires",
        "de": "Repertoires",
        "it": "repertori",
        "pt": "repertórios"
    },
    {
        "en": "puzzles tried",
        "es": "problemas intentados",
        "fr": "problèmes essayés",
        "de": "versuchte Aufgaben",
        "it": "problemi provati",
        "pt": "problemas tentados"
    },
    {
        "en": "games",
        "es": "partidas",
        "fr": "parties",
        "de": "Partien",
        "it": "partite",
        "pt": "partidas"
    },
    {
        "en": "Your ChessVis data is already here.",
        "es": "Tus datos de ChessVis ya están aquí.",
        "fr": "Vos données ChessVis sont déjà là.",
        "de": "Deine ChessVis-Daten sind schon da.",
        "it": "I tuoi dati di ChessVis sono già qui.",
        "pt": "Seus dados do ChessVis já estão aqui."
    },
    {
        "en": "Give Up",
        "es": "Rendirse",
        "fr": "Abandonner",
        "de": "Aufgeben",
        "it": "Arrenditi",
        "pt": "Desistir"
    },
    {
        "en": "Check Work",
        "es": "Comprobar",
        "fr": "Vérifier",
        "de": "Prüfen",
        "it": "Controlla",
        "pt": "Conferir"
    },
    {
        "en": "Show Mine",
        "es": "Mostrar la mía",
        "fr": "Afficher la mienne",
        "de": "Meine zeigen",
        "it": "Mostra la mia",
        "pt": "Mostrar o meu"
    },
    {
        "en": "Show Actual",
        "es": "Mostrar la real",
        "fr": "Afficher la vraie",
        "de": "Richtige zeigen",
        "it": "Mostra quella vera",
        "pt": "Mostrar o real"
    },
    {
        "en": "Get Next",
        "es": "Siguiente",
        "fr": "Suivante",
        "de": "Nächste",
        "it": "Successiva",
        "pt": "Próxima"
    },
    {
        "en": "Next Move",
        "es": "Siguiente jugada",
        "fr": "Coup suivant",
        "de": "Nächster Zug",
        "it": "Mossa successiva",
        "pt": "Próximo lance"
    },
    {
        "en": "Your Rating",
        "es": "Tu puntuación",
        "fr": "Votre classement",
        "de": "Deine Wertung",
        "it": "Il tuo punteggio",
        "pt": "Sua pontuação"
    },
    {
        "en": "New Game",
        "es": "Nueva partida",
        "fr": "Nouvelle partie",
        "de": "Neue Partie",
        "it": "Nuova partita",
        "pt": "Nova partida"
    },
    {
        "en": "End Game",
        "es": "Terminar partida",
        "fr": "Terminer la partie",
        "de": "Partie beenden",
        "it": "Termina partita",
        "pt": "Encerrar partida"
    },
    {
        "en": "Start Game",
        "es": "Empezar partida",
        "fr": "Commencer la partie",
        "de": "Partie starten",
        "it": "Inizia partita",
        "pt": "Começar partida"
    },
    {
        "en": "Game History",
        "es": "Historial de partidas",
        "fr": "Historique des parties",
        "de": "Partieverlauf",
        "it": "Cronologia partite",
        "pt": "Histórico de partidas"
    },
    {
        "en": "Play Friend",
        "es": "Jugar con un amigo",
        "fr": "Jouer avec un ami",
        "de": "Gegen einen Freund",
        "it": "Gioca con un amico",
        "pt": "Jogar com um amigo"
    },
    {
        "en": "Continue Previous Game",
        "es": "Continuar la partida anterior",
        "fr": "Reprendre la partie précédente",
        "de": "Vorherige Partie fortsetzen",
        "it": "Continua la partita precedente",
        "pt": "Continuar a partida anterior"
    },
    {
        "en": "Continue Game Later",
        "es": "Continuar la partida más tarde",
        "fr": "Reprendre la partie plus tard",
        "de": "Partie später fortsetzen",
        "it": "Continua la partita più tardi",
        "pt": "Continuar a partida mais tarde"
    },
    {
        "en": "Continue later",
        "es": "Continuar más tarde",
        "fr": "Reprendre plus tard",
        "de": "Später fortsetzen",
        "it": "Continua più tardi",
        "pt": "Continuar mais tarde"
    },
    {
        "en": "Board Colors",
        "es": "Colores del tablero",
        "fr": "Couleurs de l'échiquier",
        "de": "Brettfarben",
        "it": "Colori della scacchiera",
        "pt": "Cores do tabuleiro"
    },
    {
        "en": "Board Coordinates",
        "es": "Coordenadas del tablero",
        "fr": "Coordonnées de l'échiquier",
        "de": "Brettkoordinaten",
        "it": "Coordinate della scacchiera",
        "pt": "Coordenadas do tabuleiro"
    },
    {
        "en": "Board Preferences",
        "es": "Preferencias del tablero",
        "fr": "Préférences de l'échiquier",
        "de": "Brett-Einstellungen",
        "it": "Preferenze della scacchiera",
        "pt": "Preferências do tabuleiro"
    },
    {
        "en": "Board & Play Preferences",
        "es": "Preferencias de tablero y juego",
        "fr": "Préférences d'échiquier et de jeu",
        "de": "Brett- und Spieleinstellungen",
        "it": "Preferenze di scacchiera e gioco",
        "pt": "Preferências de tabuleiro e jogo"
    },
    {
        "en": "Piece Style",
        "es": "Estilo de piezas",
        "fr": "Style des pièces",
        "de": "Figurenstil",
        "it": "Stile dei pezzi",
        "pt": "Estilo das peças"
    },
    {
        "en": "Piece Odds",
        "es": "Ventaja de piezas",
        "fr": "Pièces d'avantage",
        "de": "Figurenvorgabe",
        "it": "Vantaggio di pezzi",
        "pt": "Vantagem de peças"
    },
    {
        "en": "Select Language",
        "es": "Elegir idioma",
        "fr": "Choisir la langue",
        "de": "Sprache wählen",
        "it": "Scegli la lingua",
        "pt": "Escolher idioma"
    },
    {
        "en": "Current Language",
        "es": "Idioma actual",
        "fr": "Langue actuelle",
        "de": "Aktuelle Sprache",
        "it": "Lingua attuale",
        "pt": "Idioma atual"
    },
    {
        "en": "Update Language",
        "es": "Cambiar idioma",
        "fr": "Changer de langue",
        "de": "Sprache ändern",
        "it": "Cambia lingua",
        "pt": "Mudar idioma"
    },
    {
        "en": "Show Landing Page",
        "es": "Mostrar la página de inicio",
        "fr": "Afficher la page d'accueil",
        "de": "Startseite anzeigen",
        "it": "Mostra la pagina iniziale",
        "pt": "Mostrar a página inicial"
    },
    {
        "en": "Game Over",
        "es": "Partida terminada",
        "fr": "Partie terminée",
        "de": "Partie beendet",
        "it": "Partita finita",
        "pt": "Partida encerrada"
    },
    {
        "en": "Open Games List",
        "es": "Lista de partidas abiertas",
        "fr": "Liste des parties ouvertes",
        "de": "Liste offener Partien",
        "it": "Elenco partite aperte",
        "pt": "Lista de partidas abertas"
    },
    {
        "en": "Opponent Name",
        "es": "Nombre del rival",
        "fr": "Nom de l'adversaire",
        "de": "Name des Gegners",
        "it": "Nome dell'avversario",
        "pt": "Nome do adversário"
    },
    {
        "en": "Opponent Time",
        "es": "Tiempo del rival",
        "fr": "Temps de l'adversaire",
        "de": "Zeit des Gegners",
        "it": "Tempo dell'avversario",
        "pt": "Tempo do adversário"
    },
    {
        "en": "Player Time",
        "es": "Tiempo del jugador",
        "fr": "Temps du joueur",
        "de": "Zeit des Spielers",
        "it": "Tempo del giocatore",
        "pt": "Tempo do jogador"
    },
    {
        "en": "Black Wins",
        "es": "Ganan las negras",
        "fr": "Les Noirs gagnent",
        "de": "Schwarz gewinnt",
        "it": "Vince il Nero",
        "pt": "Pretas vencem"
    },
    {
        "en": "White Wins",
        "es": "Ganan las blancas",
        "fr": "Les Blancs gagnent",
        "de": "Weiß gewinnt",
        "it": "Vince il Bianco",
        "pt": "Brancas vencem"
    },
    {
        "en": "Empty board",
        "es": "Tablero vacío",
        "fr": "Échiquier vide",
        "de": "Leeres Brett",
        "it": "Scacchiera vuota",
        "pt": "Tabuleiro vazio"
    },
    {
        "en": "Arena Tournaments",
        "es": "Torneos arena",
        "fr": "Tournois arène",
        "de": "Arena-Turniere",
        "it": "Tornei arena",
        "pt": "Torneios arena"
    },
    {
        "en": "Challenge Friend",
        "es": "Desafiar a un amigo",
        "fr": "Défier un ami",
        "de": "Freund herausfordern",
        "it": "Sfida un amico",
        "pt": "Desafiar um amigo"
    },
    {
        "en": "Lichess Friends",
        "es": "Amigos de Lichess",
        "fr": "Amis Lichess",
        "de": "Lichess-Freunde",
        "it": "Amici di Lichess",
        "pt": "Amigos do Lichess"
    },
    {
        "en": "Install App",
        "es": "Instalar la app",
        "fr": "Installer l'application",
        "de": "App installieren",
        "it": "Installa l'app",
        "pt": "Instalar o app"
    },
    {
        "en": "Invite Link",
        "es": "Enlace de invitación",
        "fr": "Lien d'invitation",
        "de": "Einladungslink",
        "it": "Link di invito",
        "pt": "Link de convite"
    },
    {
        "en": "Invite Link Copied",
        "es": "Enlace de invitación copiado",
        "fr": "Lien d'invitation copié",
        "de": "Einladungslink kopiert",
        "it": "Link di invito copiato",
        "pt": "Link de convite copiado"
    },
    {
        "en": "Go to Game",
        "es": "Ir a la partida",
        "fr": "Aller à la partie",
        "de": "Zur Partie",
        "it": "Vai alla partita",
        "pt": "Ir para a partida"
    },
    {
        "en": "Claim Win",
        "es": "Reclamar la victoria",
        "fr": "Réclamer la victoire",
        "de": "Sieg beanspruchen",
        "it": "Rivendica la vittoria",
        "pt": "Reivindicar a vitória"
    },
    {
        "en": "Scroll Up",
        "es": "Subir",
        "fr": "Monter",
        "de": "Nach oben",
        "it": "Su",
        "pt": "Rolar para cima"
    },
    {
        "en": "Scroll Down",
        "es": "Bajar",
        "fr": "Descendre",
        "de": "Nach unten",
        "it": "Giù",
        "pt": "Rolar para baixo"
    },
    {
        "en": "Set Opponent",
        "es": "Elegir rival",
        "fr": "Choisir l'adversaire",
        "de": "Gegner wählen",
        "it": "Scegli l'avversario",
        "pt": "Escolher adversário"
    },
    {
        "en": "Set Player",
        "es": "Elegir jugador",
        "fr": "Choisir le joueur",
        "de": "Spieler wählen",
        "it": "Scegli il giocatore",
        "pt": "Escolher jogador"
    },
    {
        "en": "Explain & Show New Info",
        "es": "Explicar y mostrar novedades",
        "fr": "Expliquer et afficher les nouveautés",
        "de": "Erklären & Neues zeigen",
        "it": "Spiega e mostra le novità",
        "pt": "Explicar e mostrar novidades"
    },
    {
        "en": "Not Timed",
        "es": "Sin reloj",
        "fr": "Sans pendule",
        "de": "Ohne Uhr",
        "it": "Senza orologio",
        "pt": "Sem relógio"
    },
    {
        "en": "Game Created",
        "es": "Partida creada",
        "fr": "Partie créée",
        "de": "Partie erstellt",
        "it": "Partita creata",
        "pt": "Partida criada"
    },
    {
        "en": "Game Not Created",
        "es": "Partida no creada",
        "fr": "Partie non créée",
        "de": "Partie nicht erstellt",
        "it": "Partita non creata",
        "pt": "Partida não criada"
    },
    {
        "en": "Loading Game",
        "es": "Cargando la partida",
        "fr": "Chargement de la partie",
        "de": "Partie wird geladen",
        "it": "Caricamento partita",
        "pt": "Carregando a partida"
    },
    {
        "en": "Connect to Lichess",
        "es": "Conectar con Lichess",
        "fr": "Se connecter à Lichess",
        "de": "Mit Lichess verbinden",
        "it": "Collegati a Lichess",
        "pt": "Conectar ao Lichess"
    },
    {
        "en": "Export PGN",
        "es": "Exportar PGN",
        "fr": "Exporter en PGN",
        "de": "PGN exportieren",
        "it": "Esporta PGN",
        "pt": "Exportar PGN"
    },
    {
        "en": "Robot Challenge",
        "es": "Desafío contra un bot",
        "fr": "Défi contre un robot",
        "de": "Bot-Herausforderung",
        "it": "Sfida contro un bot",
        "pt": "Desafio contra um robô"
    },
    {
        "en": "No Response",
        "es": "Sin respuesta",
        "fr": "Pas de réponse",
        "de": "Keine Antwort",
        "it": "Nessuna risposta",
        "pt": "Sem resposta"
    },
    {
        "en": "White Make Move",
        "es": "Las blancas juegan",
        "fr": "Les Blancs jouent",
        "de": "Weiß zieht",
        "it": "Muove il Bianco",
        "pt": "As brancas jogam"
    },
    {
        "en": "Play Engines & Friends",
        "es": "Jugar contra motores y amigos",
        "fr": "Jouer contre des moteurs et des amis",
        "de": "Gegen Engines & Freunde",
        "it": "Gioca contro motori e amici",
        "pt": "Jogar contra motores e amigos"
    },
    {
        "en": "Select Voices",
        "es": "Elegir voces",
        "fr": "Choisir les voix",
        "de": "Stimmen wählen",
        "it": "Scegli le voci",
        "pt": "Escolher vozes"
    },
    {
        "en": "Forgot password?",
        "es": "¿Olvidaste la contraseña?",
        "fr": "Mot de passe oublié ?",
        "de": "Passwort vergessen?",
        "it": "Password dimenticata?",
        "pt": "Esqueceu-se da palavra-passe?"
    },
    {
        "en": "Enter your ChessVis email, and a 6-digit code will be sent to it.",
        "es": "Escribe tu correo de ChessVis y te enviaremos un código de 6 cifras.",
        "fr": "Saisissez votre e-mail ChessVis : un code à 6 chiffres vous sera envoyé.",
        "de": "Gib deine ChessVis-E-Mail ein, dann wird ein 6-stelliger Code daran geschickt.",
        "it": "Inserisci l'email di ChessVis: ti verrà inviato un codice di 6 cifre.",
        "pt": "Introduza o seu e-mail do ChessVis e será enviado um código de 6 dígitos."
    },
    {
        "en": "Send code",
        "es": "Enviar código",
        "fr": "Envoyer le code",
        "de": "Code senden",
        "it": "Invia codice",
        "pt": "Enviar código"
    },
    {
        "en": "A code is on its way to {1}. It works for 10 minutes.",
        "es": "Se ha enviado un código a {1}. Sirve durante 10 minutos.",
        "fr": "Un code a été envoyé à {1}. Il est valable 10 minutes.",
        "de": "Ein Code ist unterwegs an {1}. Er gilt 10 Minuten.",
        "it": "Un codice è in arrivo a {1}. Vale per 10 minuti.",
        "pt": "Foi enviado um código para {1}. É válido durante 10 minutos."
    },
    {
        "en": "6-digit code",
        "es": "Código de 6 cifras",
        "fr": "Code à 6 chiffres",
        "de": "6-stelliger Code",
        "it": "Codice di 6 cifre",
        "pt": "Código de 6 dígitos"
    },
    {
        "en": "Check code",
        "es": "Comprobar código",
        "fr": "Vérifier le code",
        "de": "Code prüfen",
        "it": "Verifica codice",
        "pt": "Verificar código"
    },
    {
        "en": "Send a new code",
        "es": "Enviar otro código",
        "fr": "Envoyer un nouveau code",
        "de": "Neuen Code senden",
        "it": "Invia un nuovo codice",
        "pt": "Enviar um novo código"
    },
    {
        "en": "New password",
        "es": "Nueva contraseña",
        "fr": "Nouveau mot de passe",
        "de": "Neues Passwort",
        "it": "Nuova password",
        "pt": "Nova palavra-passe"
    },
    {
        "en": "New password again",
        "es": "Repite la nueva contraseña",
        "fr": "Confirmez le nouveau mot de passe",
        "de": "Neues Passwort wiederholen",
        "it": "Ripeti la nuova password",
        "pt": "Repita a nova palavra-passe"
    },
    {
        "en": "Set password",
        "es": "Guardar contraseña",
        "fr": "Enregistrer le mot de passe",
        "de": "Passwort speichern",
        "it": "Salva password",
        "pt": "Guardar palavra-passe"
    },
    {
        "en": "Cancel",
        "es": "Cancelar",
        "fr": "Annuler",
        "de": "Abbrechen",
        "it": "Annulla",
        "pt": "Cancelar"
    },
    {
        "en": "Please enter your email.",
        "es": "Escribe tu correo.",
        "fr": "Saisissez votre e-mail.",
        "de": "Bitte gib deine E-Mail ein.",
        "it": "Inserisci la tua email.",
        "pt": "Introduza o seu e-mail."
    },
    {
        "en": "That code isn't right.",
        "es": "Ese código no es correcto.",
        "fr": "Ce code n'est pas le bon.",
        "de": "Der Code stimmt nicht.",
        "it": "Il codice non è corretto.",
        "pt": "Esse código não está correto."
    },
    {
        "en": "That code has expired. Send a new one.",
        "es": "Ese código ha caducado. Pide uno nuevo.",
        "fr": "Ce code a expiré. Demandez-en un nouveau.",
        "de": "Der Code ist abgelaufen. Fordere einen neuen an.",
        "it": "Il codice è scaduto. Richiedine uno nuovo.",
        "pt": "Esse código expirou. Peça um novo."
    },
    {
        "en": "Please enter a new password.",
        "es": "Escribe una nueva contraseña.",
        "fr": "Saisissez un nouveau mot de passe.",
        "de": "Bitte gib ein neues Passwort ein.",
        "it": "Inserisci una nuova password.",
        "pt": "Introduza uma nova palavra-passe."
    },
    {
        "en": "The passwords don't match.",
        "es": "Las contraseñas no coinciden.",
        "fr": "Les mots de passe ne correspondent pas.",
        "de": "Die Passwörter stimmen nicht überein.",
        "it": "Le password non coincidono.",
        "pt": "As palavras-passe não coincidem."
    },
    {
        "en": "Password changed.",
        "es": "Contraseña cambiada.",
        "fr": "Mot de passe modifié.",
        "de": "Passwort geändert.",
        "it": "Password cambiata.",
        "pt": "Palavra-passe alterada."
    },
    {
        "en": "ChessVis has changed: your data is now kept on this device",
        "es": "ChessVis ha cambiado: tus datos ahora se guardan en este dispositivo",
        "fr": "ChessVis a changé : vos données sont désormais conservées sur cet appareil",
        "de": "ChessVis hat sich geändert: Deine Daten werden jetzt auf diesem Gerät gespeichert",
        "it": "ChessVis è cambiato: ora i tuoi dati sono conservati su questo dispositivo",
        "pt": "O ChessVis mudou: os seus dados ficam agora guardados neste dispositivo"
    },
    {
        "en": "ChessVis no longer keeps your puzzles, repertoires and games on its server. They now live on this device, in this app.",
        "es": "ChessVis ya no guarda tus problemas, repertorios y partidas en su servidor. Ahora están en este dispositivo, en esta app.",
        "fr": "ChessVis ne conserve plus vos problèmes, répertoires et parties sur son serveur. Ils sont désormais sur cet appareil, dans cette application.",
        "de": "ChessVis speichert deine Aufgaben, Repertoires und Partien nicht mehr auf seinem Server. Sie sind jetzt auf diesem Gerät, in dieser App.",
        "it": "ChessVis non conserva più i tuoi problemi, repertori e partite sul suo server. Ora sono su questo dispositivo, in questa app.",
        "pt": "O ChessVis já não guarda os seus problemas, repertórios e partidas no servidor. Agora estão neste dispositivo, nesta app."
    },
    {
        "en": "Bringing your ChessVis data over...",
        "es": "Trayendo tus datos de ChessVis...",
        "fr": "Récupération de vos données ChessVis...",
        "de": "Deine ChessVis-Daten werden übernommen...",
        "it": "Sto portando qui i tuoi dati di ChessVis...",
        "pt": "A trazer os seus dados do ChessVis..."
    },
    {
        "en": "We've brought your data over:",
        "es": "Hemos traído tus datos:",
        "fr": "Nous avons récupéré vos données :",
        "de": "Wir haben deine Daten übernommen:",
        "it": "Abbiamo portato qui i tuoi dati:",
        "pt": "Trouxemos os seus dados:"
    },
    {
        "en": "Repertoires: {1}",
        "es": "Repertorios: {1}",
        "fr": "Répertoires : {1}",
        "de": "Repertoires: {1}",
        "it": "Repertori: {1}",
        "pt": "Repertórios: {1}"
    },
    {
        "en": "Puzzles: {1}",
        "es": "Problemas: {1}",
        "fr": "Problèmes : {1}",
        "de": "Aufgaben: {1}",
        "it": "Problemi: {1}",
        "pt": "Problemas: {1}"
    },
    {
        "en": "Games: {1}",
        "es": "Partidas: {1}",
        "fr": "Parties : {1}",
        "de": "Partien: {1}",
        "it": "Partite: {1}",
        "pt": "Partidas: {1}"
    },
    {
        "en": "Visualization sessions: {1}",
        "es": "Sesiones de visualización: {1}",
        "fr": "Séances de visualisation : {1}",
        "de": "Visualisierungs-Einheiten: {1}",
        "it": "Sessioni di visualizzazione: {1}",
        "pt": "Sessões de visualização: {1}"
    },
    {
        "en": "There was nothing to bring over from ChessVis.",
        "es": "No había nada que traer de ChessVis.",
        "fr": "Il n'y avait rien à récupérer de ChessVis.",
        "de": "Bei ChessVis gab es nichts zu übernehmen.",
        "it": "Su ChessVis non c'era niente da portare qui.",
        "pt": "Não havia nada para trazer do ChessVis."
    },
    {
        "en": "Your ChessVis data has been brought over.",
        "es": "Tus datos de ChessVis ya están aquí.",
        "fr": "Vos données ChessVis ont été récupérées.",
        "de": "Deine ChessVis-Daten wurden übernommen.",
        "it": "I tuoi dati di ChessVis sono stati portati qui.",
        "pt": "Os seus dados do ChessVis já estão aqui."
    },
    {
        "en": "Your data couldn't be brought over just now. It will try again next time, or use Get my ChessVis data in Preferences.",
        "es": "Ahora mismo no se pudieron traer tus datos. Se volverá a intentar la próxima vez, o usa Obtener mis datos de ChessVis en Preferencias.",
        "fr": "Vos données n'ont pas pu être récupérées pour l'instant. Un nouvel essai aura lieu la prochaine fois, ou utilisez Récupérer mes données ChessVis dans Préférences.",
        "de": "Deine Daten konnten gerade nicht übernommen werden. Beim nächsten Mal wird es erneut versucht, oder nutze Meine ChessVis-Daten holen in den Einstellungen.",
        "it": "Non è stato possibile portare qui i tuoi dati adesso. Si riproverà la prossima volta, oppure usa Prendi i miei dati di ChessVis in Preferenze.",
        "pt": "Não foi possível trazer os seus dados agora. Será tentado de novo na próxima vez, ou use Obter os meus dados do ChessVis em Preferências."
    },
    {
        "en": "On your other devices: sign in once under {1} > {2} > {3}.",
        "es": "En tus otros dispositivos: inicia sesión una vez en {1} > {2} > {3}.",
        "fr": "Sur vos autres appareils : connectez-vous une fois dans {1} > {2} > {3}.",
        "de": "Auf deinen anderen Geräten: einmal anmelden unter {1} > {2} > {3}.",
        "it": "Sugli altri dispositivi: accedi una volta da {1} > {2} > {3}.",
        "pt": "Nos seus outros dispositivos: inicie sessão uma vez em {1} > {2} > {3}."
    },
    {
        "en": "Keep your devices in step, with a backup: connect your own Dropbox.",
        "es": "Mantén tus dispositivos al día, con una copia de seguridad: conecta tu propio Dropbox.",
        "fr": "Gardez vos appareils synchronisés, avec une sauvegarde : connectez votre propre Dropbox.",
        "de": "Halte deine Geräte auf dem gleichen Stand, mit einer Sicherung: Verbinde dein eigenes Dropbox.",
        "it": "Tieni i dispositivi allineati, con un backup: collega il tuo Dropbox.",
        "pt": "Mantenha os seus dispositivos em dia, com uma cópia de segurança: ligue o seu próprio Dropbox."
    },
    {
        "en": "With years of history, this can take a few minutes. Please keep the app open.",
        "es": "Con años de historial, puede tardar unos minutos. Mantén la app abierta.",
        "fr": "Avec des années d'historique, cela peut prendre quelques minutes. Gardez l'application ouverte.",
        "de": "Bei jahrelangem Verlauf kann das ein paar Minuten dauern. Bitte lass die App geöffnet.",
        "it": "Con anni di cronologia può richiedere qualche minuto. Tieni aperta l'app.",
        "pt": "Com anos de histórico, pode demorar alguns minutos. Mantenha a aplicação aberta."
    },
    {
        "en": "You used the old app without an account, so your data is only on this device. To have a backup, or to use it on your other devices, connect your own Dropbox.",
        "es": "Usabas la app anterior sin cuenta, así que tus datos solo están en este dispositivo. Para tener una copia de seguridad, o usarlos en tus otros dispositivos, conecta tu propio Dropbox.",
        "fr": "Vous utilisiez l'ancienne application sans compte : vos données ne sont donc que sur cet appareil. Pour avoir une sauvegarde, ou les utiliser sur vos autres appareils, connectez votre propre Dropbox.",
        "de": "Du hast die alte App ohne Konto benutzt, deshalb sind deine Daten nur auf diesem Gerät. Für eine Sicherung oder für deine anderen Geräte verbinde dein eigenes Dropbox.",
        "it": "Usavi la vecchia app senza un account, quindi i tuoi dati sono solo su questo dispositivo. Per avere un backup, o usarli sugli altri tuoi dispositivi, collega il tuo Dropbox.",
        "pt": "Usava a aplicação antiga sem conta, por isso os seus dados estão apenas neste dispositivo. Para ter uma cópia de segurança, ou usá-los nos seus outros dispositivos, ligue o seu próprio Dropbox."
    },
    {
        "en": "We couldn't find your data with the old app's guest sign-in. Try again, and if it still doesn't work, write to us at {1} and we'll look for it.",
        "es": "No hemos encontrado tus datos con el acceso de invitado de la app anterior. Inténtalo de nuevo y, si sigue sin funcionar, escríbenos a {1} y los buscaremos.",
        "fr": "Nous n'avons pas trouvé vos données avec l'accès invité de l'ancienne application. Réessayez et, si cela ne marche toujours pas, écrivez-nous à {1} et nous les chercherons.",
        "de": "Mit dem Gastzugang der alten App konnten wir deine Daten nicht finden. Versuch es noch einmal, und wenn es wieder nicht klappt, schreib uns an {1}, dann suchen wir danach.",
        "it": "Non abbiamo trovato i tuoi dati con l'accesso ospite della vecchia app. Riprova e, se ancora non funziona, scrivici a {1} e li cercheremo.",
        "pt": "Não encontrámos os seus dados com o acesso de convidado da aplicação antiga. Tente novamente e, se continuar a não funcionar, escreva-nos para {1} e nós procuramo-los."
    },
    {
        "en": "Try Again",
        "es": "Intentar de nuevo",
        "fr": "Réessayer",
        "de": "Nochmals versuchen",
        "it": "Riprova",
        "pt": "Tentar novamente"
    },
    {
        "en": "The old app's sign-in no longer works. Sign in once more to bring your data over.",
        "es": "El acceso de la app anterior ya no funciona. Inicia sesión una vez más para traer tus datos.",
        "fr": "La connexion de l'ancienne application ne fonctionne plus. Connectez-vous encore une fois pour récupérer vos données.",
        "de": "Die Anmeldung der alten App funktioniert nicht mehr. Melde dich noch einmal an, um deine Daten zu übernehmen.",
        "it": "L'accesso della vecchia app non funziona più. Accedi ancora una volta per portare qui i tuoi dati.",
        "pt": "O início de sessão da aplicação antiga já não funciona. Inicie sessão mais uma vez para trazer os seus dados."
    },
    {
        "en": "ChessVis has been merged into Verbal Chess",
        "es": "ChessVis se ha unido a Verbal Chess",
        "fr": "ChessVis a été intégré à Verbal Chess",
        "de": "ChessVis ist jetzt Teil von Verbal Chess",
        "it": "ChessVis è stato unito a Verbal Chess",
        "pt": "O ChessVis foi integrado no Verbal Chess"
    },
    {
        "en": "Your data has moved",
        "es": "Tus datos se han trasladado",
        "fr": "Vos données ont déménagé",
        "de": "Deine Daten sind umgezogen",
        "it": "I tuoi dati si sono spostati",
        "pt": "Os seus dados mudaram de lugar"
    },
    {
        "en": "Verbal Chess has changed: your data is now kept on this device",
        "es": "Verbal Chess ha cambiado: tus datos ahora se guardan en este dispositivo",
        "fr": "Verbal Chess a changé : vos données sont maintenant conservées sur cet appareil",
        "de": "Verbal Chess hat sich geändert: Deine Daten werden jetzt auf diesem Gerät gespeichert",
        "it": "Verbal Chess è cambiato: ora i tuoi dati sono conservati su questo dispositivo",
        "pt": "O Verbal Chess mudou: os seus dados estão agora guardados neste dispositivo"
    },
    {
        "en": "Verbal Chess no longer keeps your puzzles, repertoires and games on its server. They now live on this device, in this app.",
        "es": "Verbal Chess ya no guarda tus problemas, repertorios y partidas en su servidor. Ahora están en este dispositivo, en esta app.",
        "fr": "Verbal Chess ne conserve plus vos problèmes, répertoires et parties sur son serveur. Ils se trouvent désormais sur cet appareil, dans cette application.",
        "de": "Verbal Chess speichert deine Aufgaben, Repertoires und Partien nicht mehr auf seinem Server. Sie sind jetzt auf diesem Gerät, in dieser App.",
        "it": "Verbal Chess non conserva più i tuoi problemi, repertori e partite sul suo server. Ora si trovano su questo dispositivo, in questa app.",
        "pt": "O Verbal Chess já não guarda os seus problemas, repertórios e partidas no servidor. Estão agora neste dispositivo, nesta aplicação."
    },
    {
        "en": "Bringing your data over...",
        "es": "Trayendo tus datos...",
        "fr": "Récupération de vos données...",
        "de": "Deine Daten werden übernommen...",
        "it": "Sto portando qui i tuoi dati...",
        "pt": "A trazer os seus dados..."
    },
    {
        "en": "There was no data to bring over.",
        "es": "No había datos que traer.",
        "fr": "Il n'y avait aucune donnée à récupérer.",
        "de": "Es gab keine Daten zu übernehmen.",
        "it": "Non c'erano dati da portare qui.",
        "pt": "Não havia dados para trazer."
    },
    {
        "en": "Your data has been brought over.",
        "es": "Tus datos se han traído.",
        "fr": "Vos données ont été récupérées.",
        "de": "Deine Daten wurden übernommen.",
        "it": "I tuoi dati sono stati portati qui.",
        "pt": "Os seus dados foram trazidos."
    },
    {
        "en": "Say \"{1}\" when you've read this, or \"{2}\" to set up Dropbox.",
        "es": "Di \"{1}\" cuando lo hayas leído, o \"{2}\" para configurar Dropbox.",
        "fr": "Dites « {1} » une fois que vous avez lu ceci, ou « {2} » pour configurer Dropbox.",
        "de": "Sag „{1}“, wenn du das gelesen hast, oder „{2}“, um Dropbox einzurichten.",
        "it": "Di' \"{1}\" quando hai letto, oppure \"{2}\" per configurare Dropbox.",
        "pt": "Diga \"{1}\" quando tiver lido isto, ou \"{2}\" para configurar o Dropbox."
    },
    {
        "en": "Connect",
        "es": "Conectar",
        "fr": "Connecter",
        "de": "Verbinden",
        "it": "Connetti",
        "pt": "Ligar"
    },
    {
        "en": "Code from Dropbox",
        "es": "Código de Dropbox",
        "fr": "Code de Dropbox",
        "de": "Code von Dropbox",
        "it": "Codice di Dropbox",
        "pt": "Código do Dropbox"
    },
    {
        "en": "Paste the code Dropbox showed you.",
        "es": "Pega el código que te mostró Dropbox.",
        "fr": "Collez le code que Dropbox vous a montré.",
        "de": "Füge den Code ein, den Dropbox dir angezeigt hat.",
        "it": "Incolla il codice che ti ha mostrato Dropbox.",
        "pt": "Cole o código que o Dropbox lhe mostrou."
    },
    {
        "en": "Dropbox has opened in your browser. Sign in and tap Allow. Dropbox then shows a long code: tap and hold it, choose Select All and Copy, come back here and paste it below.",
        "es": "Dropbox se ha abierto en tu navegador. Inicia sesión y toca Permitir. Dropbox mostrará un código largo: mantenlo pulsado, elige Seleccionar todo y Copiar, vuelve aquí y pégalo abajo.",
        "fr": "Dropbox s'est ouvert dans votre navigateur. Connectez-vous et touchez Autoriser. Dropbox affiche alors un long code : touchez-le longuement, choisissez Tout sélectionner puis Copier, revenez ici et collez-le ci-dessous.",
        "de": "Dropbox wurde in deinem Browser geöffnet. Melde dich an und tippe auf Zulassen. Dropbox zeigt dann einen langen Code: Halte ihn gedrückt, wähle Alles auswählen und Kopieren, komm hierher zurück und füge ihn unten ein.",
        "it": "Dropbox si è aperto nel browser. Accedi e tocca Consenti. Dropbox mostra poi un codice lungo: tienilo premuto, scegli Seleziona tutto e Copia, torna qui e incollalo qui sotto.",
        "pt": "O Dropbox abriu no seu navegador. Inicie sessão e toque em Permitir. O Dropbox mostra então um código longo: toque sem soltar, escolha Selecionar tudo e Copiar, volte aqui e cole-o abaixo."
    },
    {
        "en": "The puzzles could not be loaded. Check your connection and try again.",
        "es": "No se pudieron cargar los problemas. Comprueba tu conexión e inténtalo de nuevo.",
        "fr": "Les problèmes n'ont pas pu être chargés. Vérifiez votre connexion et réessayez.",
        "de": "Die Aufgaben konnten nicht geladen werden. Prüfe deine Verbindung und versuche es erneut.",
        "it": "Non è stato possibile caricare i problemi. Controlla la connessione e riprova.",
        "pt": "Não foi possível carregar os problemas. Verifique a sua ligação e tente novamente."
    },
    {
        "en": "A draw.",
        "es": "Tablas.",
        "fr": "Nulle.",
        "de": "Remis.",
        "it": "Patta.",
        "pt": "Empate."
    },
    {
        "en": "Any Ending",
        "es": "Cualquier final",
        "fr": "N'importe quelle finale",
        "de": "Beliebiges Endspiel",
        "it": "Qualsiasi finale",
        "pt": "Qualquer final"
    },
    {
        "en": "Bishop and Knight Endings",
        "es": "Finales de alfil y caballo",
        "fr": "Finales de fou et cavalier",
        "de": "Läufer- und Springerendspiele",
        "it": "Finali di alfiere e cavallo",
        "pt": "Finais de bispo e cavalo"
    },
    {
        "en": "Checked moves",
        "es": "Jugadas comprobadas",
        "fr": "Coups vérifiés",
        "de": "Geprüfte Züge",
        "it": "Mosse verificate",
        "pt": "Lances verificados"
    },
    {
        "en": "Checkmate: you lost.",
        "es": "Jaque mate: has perdido.",
        "fr": "Échec et mat : vous avez perdu.",
        "de": "Schachmatt: Du hast verloren.",
        "it": "Scacco matto: hai perso.",
        "pt": "Xeque-mate: perdeu."
    },
    {
        "en": "Checkmate: you won.",
        "es": "Jaque mate: has ganado.",
        "fr": "Échec et mat : vous avez gagné.",
        "de": "Schachmatt: Du hast gewonnen.",
        "it": "Scacco matto: hai vinto.",
        "pt": "Xeque-mate: ganhou."
    },
    {
        "en": "Complex Endings",
        "es": "Finales complejos",
        "fr": "Finales complexes",
        "de": "Komplexe Endspiele",
        "it": "Finali complessi",
        "pt": "Finais complexos"
    },
    {
        "en": "Endgame Trainer",
        "es": "Entrenador de finales",
        "fr": "Entraîneur de finales",
        "de": "Endspieltrainer",
        "it": "Allenatore di finali",
        "pt": "Treinador de finais"
    },
    {
        "en": "In the real game, the player didn't win it.",
        "es": "En la partida real, el jugador no lo ganó.",
        "fr": "Dans la vraie partie, le joueur ne l'a pas gagnée.",
        "de": "In der echten Partie hat der Spieler sie nicht gewonnen.",
        "it": "Nella partita vera, il giocatore non l'ha vinta.",
        "pt": "Na partida real, o jogador não a ganhou."
    },
    {
        "en": "In the real game, the player held it.",
        "es": "En la partida real, el jugador aguantó.",
        "fr": "Dans la vraie partie, le joueur a tenu.",
        "de": "In der echten Partie hat der Spieler gehalten.",
        "it": "Nella partita vera, il giocatore ha tenuto.",
        "pt": "Na partida real, o jogador aguentou."
    },
    {
        "en": "In the real game, the player lost it.",
        "es": "En la partida real, el jugador perdió.",
        "fr": "Dans la vraie partie, le joueur a perdu.",
        "de": "In der echten Partie hat der Spieler verloren.",
        "it": "Nella partita vera, il giocatore ha perso.",
        "pt": "Na partida real, o jogador perdeu."
    },
    {
        "en": "In the real game, the player won it.",
        "es": "En la partida real, el jugador la ganó.",
        "fr": "Dans la vraie partie, le joueur l'a gagnée.",
        "de": "In der echten Partie hat der Spieler sie gewonnen.",
        "it": "Nella partita vera, il giocatore l'ha vinta.",
        "pt": "Na partida real, o jogador ganhou-a."
    },
    {
        "en": "Judged by Stockfish.",
        "es": "Juzgado por Stockfish.",
        "fr": "Jugé par Stockfish.",
        "de": "Bewertet von Stockfish.",
        "it": "Giudicato da Stockfish.",
        "pt": "Avaliado pelo Stockfish."
    },
    {
        "en": "Judged by the tablebase: exact.",
        "es": "Juzgado por la base de finales: exacto.",
        "fr": "Jugé par les tables de finales : exact.",
        "de": "Bewertet von der Endspieldatenbank: exakt.",
        "it": "Giudicato dalle tablebase: esatto.",
        "pt": "Avaliado pelas tablebases: exato."
    },
    {
        "en": "Level",
        "es": "Nivel",
        "fr": "Niveau",
        "de": "Stufe",
        "it": "Livello",
        "pt": "Nível"
    },
    {
        "en": "Mixed Endings",
        "es": "Finales mixtos",
        "fr": "Finales mixtes",
        "de": "Gemischte Endspiele",
        "it": "Finali misti",
        "pt": "Finais mistos"
    },
    {
        "en": "Moves that kept it",
        "es": "Jugadas que lo mantenían",
        "fr": "Coups qui le gardaient",
        "de": "Züge, die es gehalten hätten",
        "it": "Mosse che lo mantenevano",
        "pt": "Lances que o mantinham"
    },
    {
        "en": "No positions are left at this level.",
        "es": "No quedan posiciones en este nivel.",
        "fr": "Il ne reste plus de positions à ce niveau.",
        "de": "Auf dieser Stufe sind keine Stellungen mehr übrig.",
        "it": "Non restano posizioni a questo livello.",
        "pt": "Não restam posições neste nível."
    },
    {
        "en": "Pawn Endings",
        "es": "Finales de peones",
        "fr": "Finales de pions",
        "de": "Bauernendspiele",
        "it": "Finali di pedoni",
        "pt": "Finais de peões"
    },
    {
        "en": "Queen Endings",
        "es": "Finales de dama",
        "fr": "Finales de dame",
        "de": "Damenendspiele",
        "it": "Finali di donna",
        "pt": "Finais de dama"
    },
    {
        "en": "Rook Endings",
        "es": "Finales de torre",
        "fr": "Finales de tour",
        "de": "Turmendspiele",
        "it": "Finali di torre",
        "pt": "Finais de torre"
    },
    {
        "en": "Stalemate: a draw.",
        "es": "Ahogado: tablas.",
        "fr": "Pat : nulle.",
        "de": "Patt: remis.",
        "it": "Stallo: patta.",
        "pt": "Afogamento: empate."
    },
    {
        "en": "The endgames could not be loaded.",
        "es": "No se pudieron cargar los finales.",
        "fr": "Les finales n'ont pas pu être chargées.",
        "de": "Die Endspiele konnten nicht geladen werden.",
        "it": "Non è stato possibile caricare i finali.",
        "pt": "Não foi possível carregar os finais."
    },
    {
        "en": "These endgames aren't on this device yet. Connect to the internet to download them.",
        "es": "Estos finales aún no están en este dispositivo. Conéctate a internet para descargarlos.",
        "fr": "Ces finales ne sont pas encore sur cet appareil. Connectez-vous à Internet pour les télécharger.",
        "de": "Diese Endspiele sind noch nicht auf diesem Gerät. Verbinde dich mit dem Internet, um sie herunterzuladen.",
        "it": "Questi finali non sono ancora su questo dispositivo. Connettiti a internet per scaricarli.",
        "pt": "Estes finais ainda não estão neste dispositivo. Ligue-se à internet para os transferir."
    },
    {
        "en": "lets the win slip.",
        "es": "deja escapar la victoria.",
        "fr": "laisse échapper la victoire.",
        "de": "verspielt den Gewinn.",
        "it": "si lascia sfuggire la vittoria.",
        "pt": "deixa escapar a vitória."
    },
    {
        "en": "loses the draw.",
        "es": "pierde las tablas.",
        "fr": "perd la nulle.",
        "de": "verspielt das Remis.",
        "it": "perde la patta.",
        "pt": "perde o empate."
    },
    {
        "en": "of these endings.",
        "es": "de estos finales.",
        "fr": "de ces finales.",
        "de": "dieser Endspiele.",
        "it": "di questi finali.",
        "pt": "destes finais."
    },
    {
        "en": "You kept the win.",
        "es": "Mantuviste la victoria.",
        "fr": "Vous avez gardé la victoire.",
        "de": "Du hast den Gewinn gehalten.",
        "it": "Hai mantenuto la vittoria.",
        "pt": "Manteve a vitória."
    },
    {
        "en": "You held the draw.",
        "es": "Mantuviste las tablas.",
        "fr": "Vous avez gardé la nulle.",
        "de": "Du hast das Remis gehalten.",
        "it": "Hai mantenuto la patta.",
        "pt": "Manteve o empate."
    },
    {
        "en": "Play it out, or Next.",
        "es": "Juégalo hasta el final, o Siguiente.",
        "fr": "Jouez-la jusqu'au bout, ou Suivant.",
        "de": "Spiel es aus, oder Weiter.",
        "it": "Giocala fino alla fine, o Avanti.",
        "pt": "Jogue-o até ao fim, ou Seguinte."
    },
    {
        "en": "Good moves",
        "es": "Buenas jugadas",
        "fr": "Bons coups",
        "de": "Gute Züge",
        "it": "Buone mosse",
        "pt": "Bons lances"
    },
    {
        "en": "Hint used: not solved.",
        "es": "Pista usada: no resuelto.",
        "fr": "Indice utilisé : non résolu.",
        "de": "Tipp benutzt: nicht gelöst.",
        "it": "Suggerimento usato: non risolto.",
        "pt": "Dica usada: não resolvido."
    },
    {
        "en": "Keeps the win (checked ahead of time, in more depth).",
        "es": "Mantiene la victoria (comprobado de antemano, con más profundidad).",
        "fr": "Garde la victoire (vérifié à l'avance, plus en profondeur).",
        "de": "Hält den Gewinn (vorab und tiefer geprüft).",
        "it": "Mantiene la vittoria (verificato in anticipo, più a fondo).",
        "pt": "Mantém a vitória (verificado com antecedência, com mais profundidade)."
    },
    {
        "en": "Keeps the draw (checked ahead of time, in more depth).",
        "es": "Mantiene las tablas (comprobado de antemano, con más profundidad).",
        "fr": "Garde la nulle (vérifié à l'avance, plus en profondeur).",
        "de": "Hält das Remis (vorab und tiefer geprüft).",
        "it": "Mantiene la patta (verificato in anticipo, più a fondo).",
        "pt": "Mantém o empate (verificado com antecedência, com mais profundidade)."
    },
    {
        "en": "Now a draw.",
        "es": "Ahora son tablas.",
        "fr": "Maintenant, c'est nul.",
        "de": "Jetzt ist es remis.",
        "it": "Ora è patta.",
        "pt": "Agora é empate."
    },
    {
        "en": "Now losing.",
        "es": "Ahora se pierde.",
        "fr": "Maintenant, c'est perdant.",
        "de": "Jetzt auf Verlust.",
        "it": "Ora si perde.",
        "pt": "Agora está a perder."
    },
    {
        "en": "The opponent couldn't move. Check your connection, then go Back and try again.",
        "es": "El rival no pudo mover. Comprueba tu conexión, vuelve atrás e inténtalo de nuevo.",
        "fr": "L'adversaire n'a pas pu jouer. Vérifiez votre connexion, puis revenez en arrière et réessayez.",
        "de": "Der Gegner konnte nicht ziehen. Prüfe deine Verbindung, geh zurück und versuche es noch einmal.",
        "it": "L'avversario non ha potuto muovere. Controlla la connessione, poi torna indietro e riprova.",
        "pt": "O adversário não conseguiu jogar. Verifique a ligação, volte atrás e tente de novo."
    },
    {
        "en": "Show Scores",
        "es": "Ver evaluación",
        "fr": "Voir l'évaluation",
        "de": "Bewertung zeigen",
        "it": "Mostra valutazione",
        "pt": "Ver avaliação"
    },
    {
        "en": "Hide Scores",
        "es": "Ocultar evaluación",
        "fr": "Masquer l'évaluation",
        "de": "Bewertung ausblenden",
        "it": "Nascondi valutazione",
        "pt": "Ocultar avaliação"
    },
    {
        "en": "Scores shown: not solved.",
        "es": "Evaluación mostrada: no resuelto.",
        "fr": "Évaluation affichée : non résolu.",
        "de": "Bewertung gezeigt: nicht gelöst.",
        "it": "Valutazione mostrata: non risolto.",
        "pt": "Avaliação mostrada: não resolvido."
    },
    {
        "en": "White to win",
        "es": "Las blancas ganan",
        "fr": "Les blancs gagnent",
        "de": "Weiß gewinnt",
        "it": "Il bianco vince",
        "pt": "As brancas ganham"
    },
    {
        "en": "White to draw",
        "es": "Las blancas hacen tablas",
        "fr": "Les blancs annulent",
        "de": "Weiß hält remis",
        "it": "Il bianco patta",
        "pt": "As brancas empatam"
    },
    {
        "en": "White is winning",
        "es": "Las blancas van ganando",
        "fr": "Les blancs sont gagnants",
        "de": "Weiß steht auf Gewinn",
        "it": "Il bianco è vincente",
        "pt": "As brancas estão a ganhar"
    },
    {
        "en": "White is even",
        "es": "Las blancas están igualadas",
        "fr": "Les blancs sont à égalité",
        "de": "Weiß steht ausgeglichen",
        "it": "Il bianco è in parità",
        "pt": "As brancas estão em igualdade"
    },
    {
        "en": "White is losing",
        "es": "Las blancas van perdiendo",
        "fr": "Les blancs sont perdants",
        "de": "Weiß steht auf Verlust",
        "it": "Il bianco è perdente",
        "pt": "As brancas estão a perder"
    },
    {
        "en": "Black to win",
        "es": "Las negras ganan",
        "fr": "Les noirs gagnent",
        "de": "Schwarz gewinnt",
        "it": "Il nero vince",
        "pt": "As pretas ganham"
    },
    {
        "en": "Black to draw",
        "es": "Las negras hacen tablas",
        "fr": "Les noirs annulent",
        "de": "Schwarz hält remis",
        "it": "Il nero patta",
        "pt": "As pretas empatam"
    },
    {
        "en": "Black is winning",
        "es": "Las negras van ganando",
        "fr": "Les noirs sont gagnants",
        "de": "Schwarz steht auf Gewinn",
        "it": "Il nero è vincente",
        "pt": "As pretas estão a ganhar"
    },
    {
        "en": "Black is even",
        "es": "Las negras están igualadas",
        "fr": "Les noirs sont à égalité",
        "de": "Schwarz steht ausgeglichen",
        "it": "Il nero è in parità",
        "pt": "As pretas estão em igualdade"
    },
    {
        "en": "Black is losing",
        "es": "Las negras van perdiendo",
        "fr": "Les noirs sont perdants",
        "de": "Schwarz steht auf Verlust",
        "it": "Il nero è perdente",
        "pt": "As pretas estão a perder"
    },
    {
        "en": "Players manage",
        "es": "Los jugadores logran",
        "fr": "Les joueurs réussissent",
        "de": "Spieler schaffen",
        "it": "I giocatori riescono nel",
        "pt": "Os jogadores conseguem"
    },
    {
        "en": "Rating",
        "es": "Puntuación",
        "fr": "Classement",
        "de": "Wertung",
        "it": "Punteggio",
        "pt": "Pontuação"
    },
    {
        "en": "Boards with nothing to find",
        "es": "Tableros sin nada que encontrar",
        "fr": "Positions sans rien à trouver",
        "de": "Stellungen ohne etwas zu finden",
        "it": "Posizioni senza niente da trovare",
        "pt": "Posições sem nada a encontrar"
    },
    {
        "en": "Never",
        "es": "Nunca",
        "fr": "Jamais",
        "de": "Nie",
        "it": "Mai",
        "pt": "Nunca"
    },
    {
        "en": "1 in 4",
        "es": "1 de cada 4",
        "fr": "1 sur 4",
        "de": "1 von 4",
        "it": "1 su 4",
        "pt": "1 em cada 4"
    },
    {
        "en": "1 in 2",
        "es": "1 de cada 2",
        "fr": "1 sur 2",
        "de": "1 von 2",
        "it": "1 su 2",
        "pt": "1 em cada 2"
    },
    {
        "en": "3 in 4",
        "es": "3 de cada 4",
        "fr": "3 sur 4",
        "de": "3 von 4",
        "it": "3 su 4",
        "pt": "3 em cada 4"
    },
    {
        "en": "Nothing Free",
        "es": "Nada libre",
        "fr": "Rien de libre",
        "de": "Nichts frei",
        "it": "Niente libero",
        "pt": "Nada livre"
    },
    {
        "en": "No Free",
        "es": "Nada libre",
        "fr": "Rien",
        "de": "Nichts",
        "it": "Niente",
        "pt": "Nada livre"
    },
    {
        "en": "No Threat",
        "es": "Sin amenaza",
        "fr": "Pas de menace",
        "de": "Keine Drohung",
        "it": "Nessuna minaccia",
        "pt": "Sem ameaça"
    },
    {
        "en": "None Attacked",
        "es": "Ninguna atacada",
        "fr": "Aucune attaquée",
        "de": "Keine angegriffen",
        "it": "Nessuno attaccato",
        "pt": "Nenhuma atacada"
    },
    {
        "en": "No Attacks",
        "es": "Ninguna",
        "fr": "Aucune",
        "de": "Keine",
        "it": "Nessuno",
        "pt": "Nenhuma"
    },
    {
        "en": "Nothing was free.",
        "es": "No había nada libre.",
        "fr": "Rien n'était libre.",
        "de": "Nichts war frei.",
        "it": "Non c'era niente di libero.",
        "pt": "Nada estava livre."
    },
    {
        "en": "Their move threatens nothing.",
        "es": "Su jugada no amenaza nada.",
        "fr": "Leur coup ne menace rien.",
        "de": "Ihr Zug droht nichts.",
        "it": "La loro mossa non minaccia niente.",
        "pt": "O lance deles não ameaça nada."
    },
    {
        "en": "Exercise rating",
        "es": "Puntuación del ejercicio",
        "fr": "Classement de l'exercice",
        "de": "Übungswertung",
        "it": "Punteggio dell'esercizio",
        "pt": "Pontuação do exercício"
    },
    {
        "en": "Endgame rating",
        "es": "Puntuación de finales",
        "fr": "Classement de finales",
        "de": "Endspielwertung",
        "it": "Punteggio nei finali",
        "pt": "Pontuação de finais"
    },
    {
        "en": "Engine for Opponent",
        "es": "Motor del rival",
        "fr": "Moteur de l'adversaire",
        "de": "Engine des Gegners",
        "it": "Motore dell'avversario",
        "pt": "Motor do adversário"
    },
    {
        "en": "Endgame History",
        "es": "Historial de finales",
        "fr": "Historique des finales",
        "de": "Endspielverlauf",
        "it": "Cronologia dei finali",
        "pt": "Histórico de finais"
    },
    {
        "en": "Not finished",
        "es": "Sin terminar",
        "fr": "Pas terminé",
        "de": "Nicht beendet",
        "it": "Non finito",
        "pt": "Não terminado"
    },
    {
        "en": "No endgames played yet.",
        "es": "Todavía no has jugado ningún final.",
        "fr": "Aucune finale jouée pour l'instant.",
        "de": "Noch keine Endspiele gespielt.",
        "it": "Nessun finale giocato finora.",
        "pt": "Ainda não jogou nenhum final."
    },
    {
        "en": "Opponent is",
        "es": "El rival es",
        "fr": "L'adversaire est",
        "de": "Gegner ist",
        "it": "L'avversario è",
        "pt": "O adversário é"
    },
    {
        "en": "at Skill",
        "es": "con nivel",
        "fr": "au niveau",
        "de": "mit Spielstärke",
        "it": "con livello",
        "pt": "com nível"
    },
    {
        "en": "Exercise History",
        "es": "Historial de ejercicios",
        "fr": "Historique des exercices",
        "de": "Übungsverlauf",
        "it": "Cronologia degli esercizi",
        "pt": "Histórico de exercícios"
    },
    {
        "en": "No exercises answered yet.",
        "es": "Todavía no has respondido ningún ejercicio.",
        "fr": "Aucun exercice fait pour l'instant.",
        "de": "Noch keine Übungen beantwortet.",
        "it": "Nessun esercizio svolto finora.",
        "pt": "Ainda não respondeu a nenhum exercício."
    },
    {
        "en": "Nothing to find here.",
        "es": "Aquí no hay nada que encontrar.",
        "fr": "Il n'y a rien à trouver ici.",
        "de": "Hier gibt es nichts zu finden.",
        "it": "Qui non c'è niente da trovare.",
        "pt": "Aqui não há nada para encontrar."
    },
    {
        "en": "One to find",
        "es": "Uno por encontrar",
        "fr": "Un à trouver",
        "de": "Eins zu finden",
        "it": "Uno da trovare",
        "pt": "Um por encontrar"
    },
    {
        "en": "You have them all.",
        "es": "Los tienes todos.",
        "fr": "Vous les avez tous.",
        "de": "Du hast alle.",
        "it": "Li hai tutti.",
        "pt": "Já tem todos."
    },
    {
        "en": "Choose the Pieces",
        "es": "Elige las piezas",
        "fr": "Choisir les pièces",
        "de": "Figuren wählen",
        "it": "Scegli i pezzi",
        "pt": "Escolher as peças"
    },
    {
        "en": "Queens",
        "es": "Damas",
        "fr": "Dames",
        "de": "Damen",
        "it": "Donne",
        "pt": "Damas"
    },
    {
        "en": "Rooks",
        "es": "Torres",
        "fr": "Tours",
        "de": "Türme",
        "it": "Torri",
        "pt": "Torres"
    },
    {
        "en": "Bishops",
        "es": "Alfiles",
        "fr": "Fous",
        "de": "Läufer",
        "it": "Alfieri",
        "pt": "Bispos"
    },
    {
        "en": "Knights",
        "es": "Caballos",
        "fr": "Cavaliers",
        "de": "Springer",
        "it": "Cavalli",
        "pt": "Cavalos"
    },
    {
        "en": "Pawns",
        "es": "Peones",
        "fr": "Pions",
        "de": "Bauern",
        "it": "Pedoni",
        "pt": "Peões"
    },
    {
        "en": "No positions are left for these pieces.",
        "es": "No quedan posiciones con estas piezas.",
        "fr": "Il ne reste plus de positions avec ces pièces.",
        "de": "Für diese Figuren sind keine Stellungen mehr übrig.",
        "it": "Non ci sono più posizioni con questi pezzi.",
        "pt": "Não restam posições com estas peças."
    },
    {
        "en": "Chapter",
        "es": "Capítulo",
        "fr": "Chapitre",
        "de": "Kapitel",
        "it": "Capitolo",
        "pt": "Capítulo"
    },
    {
        "en": "Example",
        "es": "Ejemplo",
        "fr": "Exemple",
        "de": "Beispiel",
        "it": "Esempio",
        "pt": "Exemplo"
    },
    {
        "en": "Your move: White",
        "es": "Te toca: blancas",
        "fr": "À vous : les blancs",
        "de": "Du bist am Zug: Weiß",
        "it": "Tocca a te: Bianco",
        "pt": "Sua vez: brancas"
    },
    {
        "en": "Your move: Black",
        "es": "Te toca: negras",
        "fr": "À vous : les noirs",
        "de": "Du bist am Zug: Schwarz",
        "it": "Tocca a te: Nero",
        "pt": "Sua vez: pretas"
    },
    {
        "en": "Side line",
        "es": "Variante",
        "fr": "Variante",
        "de": "Nebenvariante",
        "it": "Variante",
        "pt": "Variante"
    },
    {
        "en": "Extra",
        "es": "Extra",
        "fr": "En plus",
        "de": "Extra",
        "it": "Extra",
        "pt": "Extra"
    },
    {
        "en": "Not in the book: worked out with Stockfish.",
        "es": "No está en el libro: calculada con Stockfish.",
        "fr": "Pas dans le livre : calculée avec Stockfish.",
        "de": "Nicht im Buch: mit Stockfish berechnet.",
        "it": "Non è nel libro: calcolata con Stockfish.",
        "pt": "Não está no livro: calculada com o Stockfish."
    },
    {
        "en": "The moves so far",
        "es": "Las jugadas hasta ahora",
        "fr": "Les coups joués jusqu'ici",
        "de": "Die bisherigen Züge",
        "it": "Le mosse fin qui",
        "pt": "Os lances até agora"
    },
    {
        "en": "The book plays Y.",
        "es": "El libro juega Y.",
        "fr": "Le livre joue Y.",
        "de": "Das Buch spielt Y.",
        "it": "Il libro gioca Y.",
        "pt": "O livro joga Y."
    },
    {
        "en": "X played Y.",
        "es": "X jugó Y.",
        "fr": "X a joué Y.",
        "de": "X spielte Y.",
        "it": "X giocò Y.",
        "pt": "X jogou Y."
    },
    {
        "en": "Not that one. Try again.",
        "es": "Esa no. Inténtalo otra vez.",
        "fr": "Pas celui-là. Réessayez.",
        "de": "Der nicht. Versuch es noch einmal.",
        "it": "Non quella. Riprova.",
        "pt": "Esse não. Tente de novo."
    },
    {
        "en": "That works too. Here it goes on with Y.",
        "es": "Eso también vale. Aquí sigue con Y.",
        "fr": "Cela marche aussi. Ici, la suite est Y.",
        "de": "Das geht auch. Hier geht es mit Y weiter.",
        "it": "Va bene anche questa. Qui si continua con Y.",
        "pt": "Isso também serve. Aqui continua com Y."
    },
    {
        "en": "That gives too much away.",
        "es": "Eso concede demasiado.",
        "fr": "Cela donne trop.",
        "de": "Das gibt zu viel her.",
        "it": "Così concedi troppo.",
        "pt": "Isso entrega demais."
    },
    {
        "en": "That lets the win slip.",
        "es": "Con eso se escapa la victoria.",
        "fr": "Cela laisse échapper le gain.",
        "de": "Damit entwischt der Gewinn.",
        "it": "Così ti sfugge la vittoria.",
        "pt": "Assim a vitória escapa."
    },
    {
        "en": "That's stalemate: a draw.",
        "es": "Es ahogado: tablas.",
        "fr": "C'est pat : nulle.",
        "de": "Das ist Patt: remis.",
        "it": "È stallo: patta.",
        "pt": "É afogamento: empate."
    },
    {
        "en": "Now Black wins.",
        "es": "Ahora ganan las negras.",
        "fr": "Maintenant, les noirs gagnent.",
        "de": "Jetzt gewinnt Schwarz.",
        "it": "Ora il Nero vince.",
        "pt": "Agora as pretas ganham."
    },
    {
        "en": "Now White wins.",
        "es": "Ahora ganan las blancas.",
        "fr": "Maintenant, les blancs gagnent.",
        "de": "Jetzt gewinnt Weiß.",
        "it": "Ora il Bianco vince.",
        "pt": "Agora as brancas ganham."
    },
    {
        "en": "Now Black is winning.",
        "es": "Ahora las negras tienen ventaja decisiva.",
        "fr": "Maintenant, les noirs sont gagnants.",
        "de": "Jetzt steht Schwarz auf Gewinn.",
        "it": "Ora il Nero sta vincendo.",
        "pt": "Agora as pretas estão ganhando."
    },
    {
        "en": "Now White is winning.",
        "es": "Ahora las blancas tienen ventaja decisiva.",
        "fr": "Maintenant, les blancs sont gagnants.",
        "de": "Jetzt steht Weiß auf Gewinn.",
        "it": "Ora il Bianco sta vincendo.",
        "pt": "Agora as brancas estão ganhando."
    },
    {
        "en": "Black takes it, and it's a draw.",
        "es": "Las negras capturan, y son tablas.",
        "fr": "Les noirs prennent, et c'est nulle.",
        "de": "Schwarz schlägt, und es ist remis.",
        "it": "Il Nero cattura, ed è patta.",
        "pt": "As pretas capturam, e é empate."
    },
    {
        "en": "White takes it, and it's a draw.",
        "es": "Las blancas capturan, y son tablas.",
        "fr": "Les blancs prennent, et c'est nulle.",
        "de": "Weiß schlägt, und es ist remis.",
        "it": "Il Bianco cattura, ed è patta.",
        "pt": "As brancas capturam, e é empate."
    },
    {
        "en": "Now it's only a draw.",
        "es": "Ahora son solo tablas.",
        "fr": "Maintenant, ce n'est plus que nulle.",
        "de": "Jetzt ist es nur noch remis.",
        "it": "Ora è solo patta.",
        "pt": "Agora é só empate."
    },
    {
        "en": "That can be played too.",
        "es": "Eso también se puede jugar.",
        "fr": "Cela peut se jouer aussi.",
        "de": "Das kann man auch spielen.",
        "it": "Si può giocare anche questa.",
        "pt": "Isso também se pode jogar."
    },
    {
        "en": "That works too.",
        "es": "Eso también vale.",
        "fr": "Cela marche aussi.",
        "de": "Das geht auch.",
        "it": "Va bene anche questa.",
        "pt": "Isso também serve."
    },
    {
        "en": "That still wins.",
        "es": "Eso también gana.",
        "fr": "Cela gagne aussi.",
        "de": "Das gewinnt auch.",
        "it": "Anche questa vince.",
        "pt": "Isso também ganha."
    },
    {
        "en": "That still holds.",
        "es": "Eso también aguanta.",
        "fr": "Cela tient aussi.",
        "de": "Das hält auch.",
        "it": "Anche questa tiene.",
        "pt": "Isso também segura."
    },
    {
        "en": "There is a better move. Try again.",
        "es": "Hay una jugada mejor. Inténtalo otra vez.",
        "fr": "Il y a un meilleur coup. Réessayez.",
        "de": "Es gibt einen besseren Zug. Versuch es noch einmal.",
        "it": "C'è una mossa migliore. Riprova.",
        "pt": "Há um lance melhor. Tente de novo."
    },
    {
        "en": "That still wins, but there is a better one. Try again.",
        "es": "Eso también gana, pero hay una mejor. Inténtalo otra vez.",
        "fr": "Cela gagne aussi, mais il y a mieux. Réessayez.",
        "de": "Das gewinnt auch, aber es gibt etwas Besseres. Versuch es noch einmal.",
        "it": "Anche questa vince, ma ce n'è una migliore. Riprova.",
        "pt": "Isso também ganha, mas há um melhor. Tente de novo."
    },
    {
        "en": "That still holds, but there is a better one. Try again.",
        "es": "Eso también aguanta, pero hay una mejor. Inténtalo otra vez.",
        "fr": "Cela tient aussi, mais il y a mieux. Réessayez.",
        "de": "Das hält auch, aber es gibt etwas Besseres. Versuch es noch einmal.",
        "it": "Anche questa tiene, ma ce n'è una migliore. Riprova.",
        "pt": "Isso também segura, mas há um melhor. Tente de novo."
    },
    {
        "en": "Let's follow the book's move",
        "es": "Sigamos la jugada del libro",
        "fr": "Suivons le coup du livre",
        "de": "Folgen wir dem Zug des Buches",
        "it": "Seguiamo la mossa del libro",
        "pt": "Vamos seguir o lance do livro"
    },
    {
        "en": "Let's follow X's move",
        "es": "Sigamos la jugada de X",
        "fr": "Suivons le coup de X",
        "de": "Folgen wir dem Zug von X",
        "it": "Seguiamo la mossa di X",
        "pt": "Vamos seguir o lance de X"
    },
    {
        "en": "Play it on, against the computer.",
        "es": "Sigue la partida contra el ordenador.",
        "fr": "Continuez la partie contre l'ordinateur.",
        "de": "Spiel gegen den Computer weiter.",
        "it": "Continua la partita contro il computer.",
        "pt": "Continue a partida contra o computador."
    },
    {
        "en": "Win it on your own.",
        "es": "Gánala por tu cuenta.",
        "fr": "Gagnez-la par vous-même.",
        "de": "Gewinne es allein.",
        "it": "Vincila da solo.",
        "pt": "Ganhe sem ajuda."
    },
    {
        "en": "Hold the draw on your own.",
        "es": "Mantén las tablas por tu cuenta.",
        "fr": "Tenez la nulle par vous-même.",
        "de": "Halte das Remis allein.",
        "it": "Tieni la patta da solo.",
        "pt": "Segure o empate sem ajuda."
    },
    {
        "en": "In Y moves.",
        "es": "En Y jugadas.",
        "fr": "En Y coups.",
        "de": "In Y Zügen.",
        "it": "In Y mosse.",
        "pt": "Em Y lances."
    },
    {
        "en": "X took Y.",
        "es": "X necesitó Y.",
        "fr": "X en a mis Y.",
        "de": "X brauchte Y.",
        "it": "X ne impiegò Y.",
        "pt": "X precisou de Y."
    },
    {
        "en": "You held it.",
        "es": "Lo has aguantado.",
        "fr": "Vous avez tenu.",
        "de": "Du hast es gehalten.",
        "it": "Hai resistito.",
        "pt": "Você segurou."
    },
    {
        "en": "It got away. Try again.",
        "es": "Se te escapó. Inténtalo otra vez.",
        "fr": "C'est raté. Réessayez.",
        "de": "Es ist entwischt. Versuch es noch einmal.",
        "it": "Ti è sfuggita. Riprova.",
        "pt": "Escapou. Tente de novo."
    },
    {
        "en": "Back to the Line",
        "es": "Volver a la variante",
        "fr": "Retour à la variante",
        "de": "Zurück zur Variante",
        "it": "Torna alla variante",
        "pt": "Voltar à variante"
    },
    {
        "en": "Back to Game",
        "es": "Volver a la partida",
        "fr": "Retour à la partie",
        "de": "Zurück zur Partie",
        "it": "Torna alla partita",
        "pt": "Voltar à partida"
    },
    {
        "en": "Back",
        "es": "Atrás",
        "fr": "Retour",
        "de": "Zurück",
        "it": "Indietro",
        "pt": "Voltar"
    },
    {
        "en": "Next",
        "es": "Siguiente",
        "fr": "Suivant",
        "de": "Weiter",
        "it": "Avanti",
        "pt": "Próximo"
    },
    {
        "en": "Again",
        "es": "Otra vez",
        "fr": "Encore",
        "de": "Nochmals",
        "it": "Di nuovo",
        "pt": "De novo"
    },
    {
        "en": "Play On",
        "es": "Seguir jugando",
        "fr": "Continuer à jouer",
        "de": "Weiterspielen",
        "it": "Continua a giocare",
        "pt": "Continuar jogando"
    },
    {
        "en": "Try It Yourself",
        "es": "Inténtalo tú",
        "fr": "À vous d'essayer",
        "de": "Versuch es selbst",
        "it": "Prova tu",
        "pt": "Tente você"
    },
    {
        "en": "Try Similar",
        "es": "Una parecida",
        "fr": "Une position semblable",
        "de": "Eine ähnliche",
        "it": "Una simile",
        "pt": "Uma parecida"
    },
    {
        "en": "Real Games",
        "es": "Partidas reales",
        "fr": "Parties réelles",
        "de": "Echte Partien",
        "it": "Partite reali",
        "pt": "Partidas reais"
    },
    {
        "en": "Chess Fundamentals by Capablanca",
        "es": "Fundamentos del ajedrez, de Capablanca",
        "fr": "Les fondements des échecs, de Capablanca",
        "de": "Grundzüge der Schachstrategie, von Capablanca",
        "it": "I fondamenti degli scacchi, di Capablanca",
        "pt": "Fundamentos do xadrez, de Capablanca"
    },
    {
        "en": "Common Sense in Chess by Lasker",
        "es": "Sentido común en ajedrez, de Lasker",
        "fr": "Le bon sens aux échecs, de Lasker",
        "de": "Gesunder Menschenverstand im Schach, von Lasker",
        "it": "Il buon senso negli scacchi, di Lasker",
        "pt": "Senso comum no xadrez, de Lasker"
    },
    {
        "en": "First Lessons",
        "es": "Primeras lecciones",
        "fr": "Premières leçons",
        "de": "Erste Lektionen",
        "it": "Prime lezioni",
        "pt": "Primeiras lições"
    },
    {
        "en": "First Steps",
        "es": "Primeros pasos",
        "fr": "Premiers pas",
        "de": "Erste Schritte",
        "it": "Primi passi",
        "pt": "Primeiros passos"
    },
    {
        "en": "Interactive Books",
        "es": "Libros interactivos",
        "fr": "Livres interactifs",
        "de": "Interaktive Bücher",
        "it": "Libri interattivi",
        "pt": "Livros interativos"
    },
    {
        "en": "Find the Square",
        "es": "Encuentra la casilla",
        "fr": "Trouvez la case",
        "de": "Finde das Feld",
        "it": "Trova la casella",
        "pt": "Encontre a casa"
    },
    {
        "en": "The Rook",
        "es": "La torre",
        "fr": "La tour",
        "de": "Der Turm",
        "it": "La torre",
        "pt": "A torre"
    },
    {
        "en": "The Knight",
        "es": "El caballo",
        "fr": "Le cavalier",
        "de": "Der Springer",
        "it": "Il cavallo",
        "pt": "O cavalo"
    },
    {
        "en": "A rook moves in a straight line: up, down, left or right, any distance.",
        "es": "La torre se mueve en línea recta: arriba, abajo, a la izquierda o a la derecha, cualquier distancia.",
        "fr": "La tour se déplace en ligne droite : en haut, en bas, à gauche ou à droite, sur n'importe quelle distance.",
        "de": "Der Turm zieht in gerader Linie: nach oben, unten, links oder rechts, beliebig weit.",
        "it": "La torre si muove in linea retta: su, giù, a sinistra o a destra, a qualsiasi distanza.",
        "pt": "A torre se move em linha reta: para cima, para baixo, para a esquerda ou para a direita, a qualquer distância."
    },
    {
        "en": "Tap the farthest square the rook can go to, in each direction.",
        "es": "Toca la casilla más lejana a la que puede ir la torre en cada dirección.",
        "fr": "Touchez la case la plus éloignée où la tour peut aller, dans chaque direction.",
        "de": "Tippe in jeder Richtung auf das am weitesten entfernte Feld, das der Turm erreicht.",
        "it": "Tocca la casella più lontana dove può andare la torre, in ogni direzione.",
        "pt": "Toque na casa mais distante para onde a torre pode ir, em cada direção."
    },
    {
        "en": "Tap the farthest square the bishop can go to, in each direction.",
        "es": "Toca la casilla más lejana a la que puede ir el alfil en cada dirección.",
        "fr": "Touchez la case la plus éloignée où le fou peut aller, dans chaque direction.",
        "de": "Tippe in jeder Richtung auf das am weitesten entfernte Feld, das der Läufer erreicht.",
        "it": "Tocca la casella più lontana dove può andare l'alfiere, in ogni direzione.",
        "pt": "Toque na casa mais distante para onde o bispo pode ir, em cada direção."
    },
    {
        "en": "It can go farther that way.",
        "es": "Puede ir más lejos en esa dirección.",
        "fr": "On peut aller plus loin dans cette direction.",
        "de": "In dieser Richtung geht es noch weiter.",
        "it": "Può andare più lontano in quella direzione.",
        "pt": "Dá para ir mais longe nessa direção."
    },
    {
        "en": "The Bishop",
        "es": "El alfil",
        "fr": "Le fou",
        "de": "Der Läufer",
        "it": "L'alfiere",
        "pt": "O bispo"
    },
    {
        "en": "A bishop moves diagonally, any distance. It always stays on squares of the same color.",
        "es": "El alfil se mueve en diagonal, cualquier distancia. Siempre se queda en casillas del mismo color.",
        "fr": "Le fou se déplace en diagonale, sur n'importe quelle distance. Il reste toujours sur des cases de la même couleur.",
        "de": "Der Läufer zieht schräg, beliebig weit. Er bleibt immer auf Feldern derselben Farbe.",
        "it": "L'alfiere si muove in diagonale, a qualsiasi distanza. Resta sempre su caselle dello stesso colore.",
        "pt": "O bispo se move na diagonal, a qualquer distância. Ele fica sempre em casas da mesma cor."
    },
    {
        "en": "Your own pawn blocks the bishop. But it can take the black pawn.",
        "es": "Tu propio peón bloquea el alfil. Pero puede capturar el peón negro.",
        "fr": "Votre propre pion bloque le fou. Mais il peut prendre le pion noir.",
        "de": "Dein eigener Bauer steht dem Läufer im Weg. Aber er kann den schwarzen Bauern schlagen.",
        "it": "Il tuo pedone blocca l'alfiere. Ma può prendere il pedone nero.",
        "pt": "O seu próprio peão bloqueia o bispo. Mas ele pode capturar o peão preto."
    },
    {
        "en": "Bring the bishop to the star.",
        "es": "Lleva el alfil a la estrella.",
        "fr": "Amenez le fou à l'étoile.",
        "de": "Bring den Läufer zum Stern.",
        "it": "Porta l'alfiere alla stella.",
        "pt": "Leve o bispo até a estrela."
    },
    {
        "en": "Take all the black pawns with your bishop. They don't move.",
        "es": "Captura todos los peones negros con tu alfil. No se mueven.",
        "fr": "Prenez tous les pions noirs avec votre fou. Ils ne bougent pas.",
        "de": "Schlage alle schwarzen Bauern mit deinem Läufer. Sie ziehen nicht.",
        "it": "Prendi tutti i pedoni neri con il tuo alfiere. Non si muovono.",
        "pt": "Capture todos os peões pretos com o seu bispo. Eles não se movem."
    },
    {
        "en": "Done. That's how the bishop moves and takes.",
        "es": "Listo. Así se mueve y captura el alfil.",
        "fr": "Terminé. Voilà comment le fou se déplace et prend.",
        "de": "Fertig. So zieht und schlägt der Läufer.",
        "it": "Fatto. Così l'alfiere si muove e prende.",
        "pt": "Pronto. É assim que o bispo se move e captura."
    },
    {
        "en": "Your own pawn blocks the rook. But it can take the black pawn.",
        "es": "Tu propio peón bloquea la torre. Pero puede capturar el peón negro.",
        "fr": "Votre propre pion bloque la tour. Mais elle peut prendre le pion noir.",
        "de": "Dein eigener Bauer steht dem Turm im Weg. Aber er kann den schwarzen Bauern schlagen.",
        "it": "Il tuo pedone blocca la torre. Ma può prendere il pedone nero.",
        "pt": "O seu próprio peão bloqueia a torre. Mas ela pode capturar o peão preto."
    },
    {
        "en": "Bring the rook to the star.",
        "es": "Lleva la torre a la estrella.",
        "fr": "Amenez la tour à l'étoile.",
        "de": "Bring den Turm zum Stern.",
        "it": "Porta la torre alla stella.",
        "pt": "Leve a torre até a estrela."
    },
    {
        "en": "Take all the black pawns with your rook. They don't move.",
        "es": "Captura todos los peones negros con tu torre. No se mueven.",
        "fr": "Prenez tous les pions noirs avec votre tour. Ils ne bougent pas.",
        "de": "Schlage alle schwarzen Bauern mit deinem Turm. Sie ziehen nicht.",
        "it": "Prendi tutti i pedoni neri con la tua torre. Non si muovono.",
        "pt": "Capture todos os peões pretos com a sua torre. Eles não se movem."
    },
    {
        "en": "A knight moves two squares in a straight line, then one to the side.",
        "es": "El caballo se mueve dos casillas en línea recta y luego una hacia un lado.",
        "fr": "Le cavalier avance de deux cases en ligne droite, puis d'une case sur le côté.",
        "de": "Der Springer zieht zwei Felder geradeaus und dann eins zur Seite.",
        "it": "Il cavallo si muove di due caselle in linea retta, poi di una di lato.",
        "pt": "O cavalo anda duas casas em linha reta e depois uma para o lado."
    },
    {
        "en": "Tap every square the knight can go to.",
        "es": "Toca todas las casillas a las que puede ir el caballo.",
        "fr": "Touchez toutes les cases où le cavalier peut aller.",
        "de": "Tippe auf alle Felder, auf die der Springer ziehen kann.",
        "it": "Tocca tutte le caselle dove può andare il cavallo.",
        "pt": "Toque em todas as casas para onde o cavalo pode ir."
    },
    {
        "en": "The knight is the only piece that can jump over others. These pawns don't stop it.",
        "es": "El caballo es la única pieza que puede saltar por encima de otras. Estos peones no lo detienen.",
        "fr": "Le cavalier est la seule pièce qui peut sauter par-dessus les autres. Ces pions ne l'arrêtent pas.",
        "de": "Der Springer ist die einzige Figur, die über andere springen kann. Diese Bauern halten ihn nicht auf.",
        "it": "Il cavallo è l'unico pezzo che può saltare gli altri. Questi pedoni non lo fermano.",
        "pt": "O cavalo é a única peça que pode pular as outras. Estes peões não o impedem."
    },
    {
        "en": "Bring the knight to the star.",
        "es": "Lleva el caballo a la estrella.",
        "fr": "Amenez le cavalier à l'étoile.",
        "de": "Bring den Springer zum Stern.",
        "it": "Porta il cavallo alla stella.",
        "pt": "Leve o cavalo até a estrela."
    },
    {
        "en": "Take all the black pawns with your knight. They don't move.",
        "es": "Captura todos los peones negros con tu caballo. No se mueven.",
        "fr": "Prenez tous les pions noirs avec votre cavalier. Ils ne bougent pas.",
        "de": "Schlage alle schwarzen Bauern mit deinem Springer. Sie ziehen nicht.",
        "it": "Prendi tutti i pedoni neri con il tuo cavallo. Non si muovono.",
        "pt": "Capture todos os peões pretos com o seu cavalo. Eles não se movem."
    },
    {
        "en": "Files go up and down the board. Each one has a letter, from a to h.",
        "es": "Las columnas van de abajo arriba. Cada una tiene una letra, de la a a la h.",
        "fr": "Les colonnes vont de bas en haut. Chacune a une lettre, de a à h.",
        "de": "Linien gehen von unten nach oben. Jede hat einen Buchstaben, von a bis h.",
        "it": "Le colonne vanno dal basso in alto. Ognuna ha una lettera, dalla a alla h.",
        "pt": "As colunas vão de baixo para cima. Cada uma tem uma letra, de a até h."
    },
    {
        "en": "Tap any square on the X file.",
        "es": "Toca cualquier casilla de la columna X.",
        "fr": "Touchez n'importe quelle case de la colonne X.",
        "de": "Tippe auf irgendein Feld der Linie X.",
        "it": "Tocca una casella qualsiasi della colonna X.",
        "pt": "Toque em qualquer casa da coluna X."
    },
    {
        "en": "Ranks go across the board. Each one has a number, from 1 to 8.",
        "es": "Las filas van de lado a lado. Cada una tiene un número, del 1 al 8.",
        "fr": "Les rangées vont d'un côté à l'autre. Chacune a un numéro, de 1 à 8.",
        "de": "Reihen gehen von links nach rechts. Jede hat eine Zahl, von 1 bis 8.",
        "it": "Le traverse vanno da un lato all'altro. Ognuna ha un numero, da 1 a 8.",
        "pt": "As fileiras vão de um lado ao outro. Cada uma tem um número, de 1 a 8."
    },
    {
        "en": "Tap any square on rank X.",
        "es": "Toca cualquier casilla de la fila X.",
        "fr": "Touchez n'importe quelle case de la rangée X.",
        "de": "Tippe auf irgendein Feld der Reihe X.",
        "it": "Tocca una casella qualsiasi della traversa X.",
        "pt": "Toque em qualquer casa da fileira X."
    },
    {
        "en": "Every square has a name. Say the letter first, then the number.",
        "es": "Cada casilla tiene un nombre. Primero la letra, luego el número.",
        "fr": "Chaque case a un nom. D'abord la lettre, puis le chiffre.",
        "de": "Jedes Feld hat einen Namen. Zuerst der Buchstabe, dann die Zahl.",
        "it": "Ogni casella ha un nome. Prima la lettera, poi il numero.",
        "pt": "Cada casa tem um nome. Primeiro a letra, depois o número."
    },
    {
        "en": "Tap X.",
        "es": "Toca X.",
        "fr": "Touchez X.",
        "de": "Tippe auf X.",
        "it": "Tocca X.",
        "pt": "Toque em X."
    },
    {
        "en": "Now the other way around.",
        "es": "Ahora al revés.",
        "fr": "Maintenant, l'inverse.",
        "de": "Jetzt andersherum.",
        "it": "Ora al contrario.",
        "pt": "Agora ao contrário."
    },
    {
        "en": "What is the name of the blue square?",
        "es": "¿Cómo se llama la casilla azul?",
        "fr": "Comment s'appelle la case bleue ?",
        "de": "Wie heißt das blaue Feld?",
        "it": "Come si chiama la casella blu?",
        "pt": "Qual é o nome da casa azul?"
    },
    {
        "en": "You got X of Y right the first time.",
        "es": "Acertaste X de Y a la primera.",
        "fr": "Vous avez eu X sur Y du premier coup.",
        "de": "Du hattest X von Y gleich beim ersten Mal richtig.",
        "it": "Ne hai indovinate X su Y al primo colpo.",
        "pt": "Você acertou X de Y na primeira vez."
    },
    {
        "en": "Done. You can now find any square by its name.",
        "es": "Listo. Ya puedes encontrar cualquier casilla por su nombre.",
        "fr": "Terminé. Vous pouvez maintenant trouver n'importe quelle case par son nom.",
        "de": "Fertig. Du findest jetzt jedes Feld nach seinem Namen.",
        "it": "Fatto. Ora sai trovare qualsiasi casella dal suo nome.",
        "pt": "Pronto. Agora você sabe encontrar qualquer casa pelo nome."
    },
    {
        "en": "Done. That's how the rook moves and takes.",
        "es": "Listo. Así se mueve y captura la torre.",
        "fr": "Terminé. Voilà comment la tour se déplace et prend.",
        "de": "Fertig. So zieht und schlägt der Turm.",
        "it": "Fatto. Così la torre si muove e prende.",
        "pt": "Pronto. É assim que a torre se move e captura."
    },
    {
        "en": "Done. That's how the knight moves and takes.",
        "es": "Listo. Así se mueve y captura el caballo.",
        "fr": "Terminé. Voilà comment le cavalier se déplace et prend.",
        "de": "Fertig. So zieht und schlägt der Springer.",
        "it": "Fatto. Così il cavallo si muove e prende.",
        "pt": "Pronto. É assim que o cavalo se move e captura."
    },
    {
        "en": "Yes!",
        "es": "¡Sí!",
        "fr": "Oui !",
        "de": "Ja!",
        "it": "Sì!",
        "pt": "Sim!"
    },
    {
        "en": "Yes! That's X.",
        "es": "¡Sí! Es X.",
        "fr": "Oui ! C'est X.",
        "de": "Ja! Das ist X.",
        "it": "Sì! È X.",
        "pt": "Sim! É X."
    },
    {
        "en": "No, it isn't X. Try again.",
        "es": "No, no es X. Prueba otra vez.",
        "fr": "Non, ce n'est pas X. Essayez encore.",
        "de": "Nein, es ist nicht X. Versuch es noch einmal.",
        "it": "No, non è X. Riprova.",
        "pt": "Não, não é X. Tente de novo."
    },
    {
        "en": "That's X. Try again.",
        "es": "Esa es X. Prueba otra vez.",
        "fr": "Ça, c'est X. Essayez encore.",
        "de": "Das ist X. Versuch es noch einmal.",
        "it": "Quella è X. Riprova.",
        "pt": "Essa é X. Tente de novo."
    },
    {
        "en": "It can't go to X.",
        "es": "No puede ir a X.",
        "fr": "Impossible d'aller en X.",
        "de": "Nach X geht es nicht.",
        "it": "Non può andare in X.",
        "pt": "Não pode ir para X."
    },
    {
        "en": "X of Y found",
        "es": "Encontradas: X de Y",
        "fr": "Trouvées : X sur Y",
        "de": "Gefunden: X von Y",
        "it": "Trovate: X su Y",
        "pt": "Encontradas: X de Y"
    },
    {
        "en": "That's all of them.",
        "es": "Esas son todas.",
        "fr": "Elles y sont toutes.",
        "de": "Das sind alle.",
        "it": "Ci sono tutte.",
        "pt": "São todas."
    },
    {
        "en": "The star is on X.",
        "es": "La estrella está en X.",
        "fr": "L'étoile est en X.",
        "de": "Der Stern ist auf X.",
        "it": "La stella è in X.",
        "pt": "A estrela está em X."
    },
    {
        "en": "Moves: X. That's the fewest possible.",
        "es": "Jugadas: X. Es el mínimo posible.",
        "fr": "Coups : X. C'est le minimum possible.",
        "de": "Züge: X. Weniger geht nicht.",
        "it": "Mosse: X. È il minimo possibile.",
        "pt": "Lances: X. É o mínimo possível."
    },
    {
        "en": "Moves: X. It can be done in Y.",
        "es": "Jugadas: X. Se puede hacer en Y.",
        "fr": "Coups : X. C'est possible en Y.",
        "de": "Züge: X. Es geht in Y.",
        "it": "Mosse: X. Si può fare in Y.",
        "pt": "Lances: X. Dá para fazer em Y."
    },
    {
        "en": "Its file is X.",
        "es": "Su columna es la X.",
        "fr": "Sa colonne est X.",
        "de": "Die Linie ist X.",
        "it": "La sua colonna è la X.",
        "pt": "A coluna é a X."
    },
    {
        "en": "The Queen",
        "es": "La dama",
        "fr": "La dame",
        "de": "Die Dame",
        "it": "La donna",
        "pt": "A dama"
    },
    {
        "en": "The King",
        "es": "El rey",
        "fr": "Le roi",
        "de": "Der König",
        "it": "Il re",
        "pt": "O rei"
    },
    {
        "en": "The Pawn",
        "es": "El peón",
        "fr": "Le pion",
        "de": "Der Bauer",
        "it": "Il pedone",
        "pt": "O peão"
    },
    {
        "en": "Piece Values",
        "es": "Valores de las piezas",
        "fr": "Valeurs des pièces",
        "de": "Werte der Figuren",
        "it": "Valori dei pezzi",
        "pt": "Valores das peças"
    },
    {
        "en": "The queen moves like a rook and a bishop together: in a straight line or diagonally, any distance.",
        "es": "La dama se mueve como una torre y un alfil juntos: en línea recta o en diagonal, cualquier distancia.",
        "fr": "La dame se déplace comme une tour et un fou réunis : en ligne droite ou en diagonale, sur n'importe quelle distance.",
        "de": "Die Dame zieht wie Turm und Läufer zusammen: gerade oder schräg, beliebig weit.",
        "it": "La donna si muove come una torre e un alfiere insieme: in linea retta o in diagonale, a qualsiasi distanza.",
        "pt": "A dama se move como uma torre e um bispo juntos: em linha reta ou na diagonal, a qualquer distância."
    },
    {
        "en": "Tap the farthest square the queen can go to, in each direction.",
        "es": "Toca la casilla más lejana a la que puede ir la dama en cada dirección.",
        "fr": "Touchez la case la plus éloignée où la dame peut aller, dans chaque direction.",
        "de": "Tippe in jeder Richtung auf das am weitesten entfernte Feld, das die Dame erreicht.",
        "it": "Tocca la casella più lontana dove può andare la donna, in ogni direzione.",
        "pt": "Toque na casa mais distante para onde a dama pode ir, em cada direção."
    },
    {
        "en": "Your own pawn blocks the queen. But she can take the black pawn.",
        "es": "Tu propio peón bloquea la dama. Pero puede capturar el peón negro.",
        "fr": "Votre propre pion bloque la dame. Mais elle peut prendre le pion noir.",
        "de": "Dein eigener Bauer steht der Dame im Weg. Aber sie kann den schwarzen Bauern schlagen.",
        "it": "Il tuo pedone blocca la donna. Ma può prendere il pedone nero.",
        "pt": "O seu próprio peão bloqueia a dama. Mas ela pode capturar o peão preto."
    },
    {
        "en": "Bring the queen to the star.",
        "es": "Lleva la dama a la estrella.",
        "fr": "Amenez la dame à l'étoile.",
        "de": "Bring die Dame zum Stern.",
        "it": "Porta la donna alla stella.",
        "pt": "Leve a dama até a estrela."
    },
    {
        "en": "Take all the black pawns with your queen. They don't move.",
        "es": "Captura todos los peones negros con tu dama. No se mueven.",
        "fr": "Prenez tous les pions noirs avec votre dame. Ils ne bougent pas.",
        "de": "Schlage alle schwarzen Bauern mit deiner Dame. Sie ziehen nicht.",
        "it": "Prendi tutti i pedoni neri con la tua donna. Non si muovono.",
        "pt": "Capture todos os peões pretos com a sua dama. Eles não se movem."
    },
    {
        "en": "Done. That's how the queen moves and takes.",
        "es": "Listo. Así se mueve y captura la dama.",
        "fr": "Terminé. Voilà comment la dame se déplace et prend.",
        "de": "Fertig. So zieht und schlägt die Dame.",
        "it": "Fatto. Così la donna si muove e prende.",
        "pt": "Pronto. É assim que a dama se move e captura."
    },
    {
        "en": "The king moves one square in any direction.",
        "es": "El rey se mueve una casilla en cualquier dirección.",
        "fr": "Le roi se déplace d'une case dans n'importe quelle direction.",
        "de": "Der König zieht ein Feld in jede Richtung.",
        "it": "Il re si muove di una casella in qualsiasi direzione.",
        "pt": "O rei se move uma casa em qualquer direção."
    },
    {
        "en": "Tap every square the king can go to.",
        "es": "Toca todas las casillas a las que puede ir el rey.",
        "fr": "Touchez toutes les cases où le roi peut aller.",
        "de": "Tippe auf alle Felder, auf die der König ziehen kann.",
        "it": "Tocca tutte le caselle dove può andare il re.",
        "pt": "Toque em todas as casas para onde o rei pode ir."
    },
    {
        "en": "The king can't go to a square that a black piece attacks.",
        "es": "El rey no puede ir a una casilla atacada por una pieza negra.",
        "fr": "Le roi ne peut pas aller sur une case attaquée par une pièce noire.",
        "de": "Der König darf nicht auf ein Feld ziehen, das eine schwarze Figur angreift.",
        "it": "Il re non può andare in una casella attaccata da un pezzo nero.",
        "pt": "O rei não pode ir para uma casa atacada por uma peça preta."
    },
    {
        "en": "Bring the king to the star.",
        "es": "Lleva el rey a la estrella.",
        "fr": "Amenez le roi à l'étoile.",
        "de": "Bring den König zum Stern.",
        "it": "Porta il re alla stella.",
        "pt": "Leve o rei até a estrela."
    },
    {
        "en": "Your king is in check. Move him to a safe square.",
        "es": "Tu rey está en jaque. Llévalo a una casilla segura.",
        "fr": "Votre roi est en échec. Mettez-le sur une case sûre.",
        "de": "Dein König steht im Schach. Zieh ihn auf ein sicheres Feld.",
        "it": "Il tuo re è sotto scacco. Portalo in una casella sicura.",
        "pt": "O seu rei está em xeque. Leve-o para uma casa segura."
    },
    {
        "en": "When a piece attacks the king, that's check. He has to get out of it at once.",
        "es": "Cuando una pieza ataca al rey, es jaque. Tiene que salir de él enseguida.",
        "fr": "Quand une pièce attaque le roi, c'est échec. Il doit en sortir tout de suite.",
        "de": "Wenn eine Figur den König angreift, ist das Schach. Er muss sofort heraus.",
        "it": "Quando un pezzo attacca il re, è scacco. Deve uscirne subito.",
        "pt": "Quando uma peça ataca o rei, é xeque. Ele tem de sair dele imediatamente."
    },
    {
        "en": "X is attacked. The king can't go there.",
        "es": "X está atacada. El rey no puede ir ahí.",
        "fr": "X est attaquée. Le roi ne peut pas y aller.",
        "de": "X ist angegriffen. Dorthin darf der König nicht.",
        "it": "X è attaccata. Il re non può andarci.",
        "pt": "X está atacada. O rei não pode ir para lá."
    },
    {
        "en": "Yes, he's safe there.",
        "es": "Sí, ahí está a salvo.",
        "fr": "Oui, il est en sécurité ici.",
        "de": "Ja, dort ist er sicher.",
        "it": "Sì, lì è al sicuro.",
        "pt": "Sim, ali ele está seguro."
    },
    {
        "en": "Done. That's how the king moves, and how he gets out of check.",
        "es": "Listo. Así se mueve el rey y así sale del jaque.",
        "fr": "Terminé. Voilà comment le roi se déplace et comment il sort de l'échec.",
        "de": "Fertig. So zieht der König, und so kommt er aus dem Schach.",
        "it": "Fatto. Così si muove il re, e così esce dallo scacco.",
        "pt": "Pronto. É assim que o rei se move e sai do xeque."
    },
    {
        "en": "Tap every square the pawn can go to.",
        "es": "Toca todas las casillas a las que puede ir el peón.",
        "fr": "Touchez toutes les cases où le pion peut aller.",
        "de": "Tippe auf alle Felder, auf die der Bauer ziehen kann.",
        "it": "Tocca tutte le caselle dove può andare il pedone.",
        "pt": "Toque em todas as casas para onde o peão pode ir."
    },
    {
        "en": "A pawn moves one square forward. It never moves back.",
        "es": "El peón avanza una casilla. Nunca retrocede.",
        "fr": "Le pion avance d'une case. Il ne recule jamais.",
        "de": "Der Bauer zieht ein Feld vorwärts. Er zieht nie zurück.",
        "it": "Il pedone avanza di una casella. Non torna mai indietro.",
        "pt": "O peão avança uma casa. Ele nunca volta."
    },
    {
        "en": "From the square where it starts, a pawn may also move two squares.",
        "es": "Desde su casilla inicial, el peón también puede avanzar dos casillas.",
        "fr": "Depuis sa case de départ, le pion peut aussi avancer de deux cases.",
        "de": "Von seinem Ausgangsfeld darf der Bauer auch zwei Felder ziehen.",
        "it": "Dalla casella di partenza il pedone può anche avanzare di due caselle.",
        "pt": "Da casa inicial, o peão também pode avançar duas casas."
    },
    {
        "en": "A pawn takes diagonally, one square forward.",
        "es": "El peón captura en diagonal, una casilla hacia delante.",
        "fr": "Le pion prend en diagonale, une case en avant.",
        "de": "Der Bauer schlägt schräg, ein Feld nach vorn.",
        "it": "Il pedone prende in diagonale, una casella in avanti.",
        "pt": "O peão captura na diagonal, uma casa à frente."
    },
    {
        "en": "A pawn can't take what is straight in front of it. That pawn blocks it.",
        "es": "El peón no puede capturar lo que tiene justo delante. Ese peón lo bloquea.",
        "fr": "Le pion ne peut pas prendre ce qui est juste devant lui. Ce pion le bloque.",
        "de": "Der Bauer kann nicht schlagen, was direkt vor ihm steht. Dieser Bauer versperrt ihm den Weg.",
        "it": "Il pedone non può prendere ciò che ha proprio davanti. Quel pedone lo blocca.",
        "pt": "O peão não pode capturar o que está bem à sua frente. Aquele peão o bloqueia."
    },
    {
        "en": "Bring the pawn to the star.",
        "es": "Lleva el peón a la estrella.",
        "fr": "Amenez le pion à l'étoile.",
        "de": "Bring den Bauern zum Stern.",
        "it": "Porta il pedone alla stella.",
        "pt": "Leve o peão até a estrela."
    },
    {
        "en": "A pawn that reaches the far side becomes another piece, nearly always a queen.",
        "es": "El peón que llega al otro lado se convierte en otra pieza, casi siempre una dama.",
        "fr": "Un pion qui atteint l'autre côté devient une autre pièce, presque toujours une dame.",
        "de": "Ein Bauer, der die andere Seite erreicht, wird zu einer anderen Figur, fast immer zu einer Dame.",
        "it": "Un pedone che arriva dall'altra parte diventa un altro pezzo, quasi sempre una donna.",
        "pt": "Um peão que chega ao outro lado vira outra peça, quase sempre uma dama."
    },
    {
        "en": "Take all the black pawns with your pawn. They don't move.",
        "es": "Captura todos los peones negros con tu peón. No se mueven.",
        "fr": "Prenez tous les pions noirs avec votre pion. Ils ne bougent pas.",
        "de": "Schlage alle schwarzen Bauern mit deinem Bauern. Sie ziehen nicht.",
        "it": "Prendi tutti i pedoni neri con il tuo pedone. Non si muovono.",
        "pt": "Capture todos os peões pretos com o seu peão. Eles não se movem."
    },
    {
        "en": "A pawn can't go back, so now it can't be done. Try again.",
        "es": "El peón no puede retroceder, así que ya no se puede. Prueba otra vez.",
        "fr": "Un pion ne peut pas reculer, donc ce n'est plus possible. Essayez encore.",
        "de": "Ein Bauer kann nicht zurück, also geht es jetzt nicht mehr. Versuch es noch einmal.",
        "it": "Un pedone non può tornare indietro, quindi ora non si può più. Riprova.",
        "pt": "O peão não pode voltar, então agora não dá mais. Tente de novo."
    },
    {
        "en": "Done. That's how the pawn moves and takes, and becomes a queen.",
        "es": "Listo. Así se mueve y captura el peón, y así se convierte en dama.",
        "fr": "Terminé. Voilà comment le pion se déplace, prend et devient une dame.",
        "de": "Fertig. So zieht und schlägt der Bauer, und so wird er zur Dame.",
        "it": "Fatto. Così il pedone si muove, prende e diventa donna.",
        "pt": "Pronto. É assim que o peão se move, captura e vira dama."
    },
    {
        "en": "The king has no number, because he can never be traded.",
        "es": "El rey no tiene número, porque nunca se puede cambiar.",
        "fr": "Le roi n'a pas de chiffre, car on ne peut jamais l'échanger.",
        "de": "Der König hat keine Zahl, denn man kann ihn nie tauschen.",
        "it": "Il re non ha un numero, perché non si può mai cambiare.",
        "pt": "O rei não tem número, porque nunca pode ser trocado."
    },
    {
        "en": "Which piece is worth more?",
        "es": "¿Qué pieza vale más?",
        "fr": "Quelle pièce vaut le plus ?",
        "de": "Welche Figur ist mehr wert?",
        "it": "Quale pezzo vale di più?",
        "pt": "Qual peça vale mais?"
    },
    {
        "en": "The same",
        "es": "Igual",
        "fr": "Pareil",
        "de": "Gleich viel",
        "it": "Uguale",
        "pt": "Igual"
    },
    {
        "en": "Even",
        "es": "Igual",
        "fr": "Égal",
        "de": "Gleich",
        "it": "Pari",
        "pt": "Igual"
    },
    {
        "en": "Yes",
        "es": "Sí",
        "fr": "Oui",
        "de": "Ja",
        "it": "Sì",
        "pt": "Sim"
    },
    {
        "en": "No",
        "es": "No",
        "fr": "Non",
        "de": "Nein",
        "it": "No",
        "pt": "Não"
    },
    {
        "en": "You give: X. You get: Y. Is it a good trade?",
        "es": "Das: X. Recibes: Y. ¿Es un buen cambio?",
        "fr": "Vous donnez : X. Vous recevez : Y. Est-ce un bon échange ?",
        "de": "Du gibst: X. Du bekommst: Y. Ist das ein guter Tausch?",
        "it": "Dai: X. Ricevi: Y. È un buon cambio?",
        "pt": "Você dá: X. Você recebe: Y. É uma boa troca?"
    },
    {
        "en": "You give X and get Y.",
        "es": "Das X y recibes Y.",
        "fr": "Vous donnez X et vous recevez Y.",
        "de": "Du gibst X und bekommst Y.",
        "it": "Dai X e ricevi Y.",
        "pt": "Você dá X e recebe Y."
    },
    {
        "en": "Not quite. Try again.",
        "es": "No exactamente. Prueba otra vez.",
        "fr": "Pas tout à fait. Essayez encore.",
        "de": "Nicht ganz. Versuch es noch einmal.",
        "it": "Non proprio. Riprova.",
        "pt": "Não exatamente. Tente de novo."
    },
    {
        "en": "Done. The numbers are a guide, not a rule: a piece that does a lot is worth more.",
        "es": "Listo. Los números son una guía, no una regla: una pieza que hace mucho vale más.",
        "fr": "Terminé. Les chiffres sont un repère, pas une règle : une pièce très active vaut plus.",
        "de": "Fertig. Die Zahlen sind ein Anhaltspunkt, keine Regel: Eine Figur, die viel leistet, ist mehr wert.",
        "it": "Fatto. I numeri sono una guida, non una regola: un pezzo che fa molto vale di più.",
        "pt": "Pronto. Os números são um guia, não uma regra: uma peça que faz muito vale mais."
    },
    {
        "en": "To judge a trade, add up the numbers on each side.",
        "es": "Para juzgar un cambio, suma los números de cada lado.",
        "fr": "Pour juger un échange, additionne les chiffres de chaque côté.",
        "de": "Um einen Tausch zu beurteilen, zähle die Zahlen auf jeder Seite zusammen.",
        "it": "Per giudicare un cambio, somma i numeri di ogni parte.",
        "pt": "Para avaliar uma troca, some os números de cada lado."
    },
    {
        "en": "Both are worth 3. But which one is stronger on this board?",
        "es": "Los dos valen 3. Pero ¿cuál es más fuerte en este tablero?",
        "fr": "Les deux valent 3. Mais lequel est le plus fort sur cet échiquier ?",
        "de": "Beide sind 3 wert. Aber welche Figur ist auf diesem Brett stärker?",
        "it": "Valgono entrambi 3. Ma quale è più forte su questa scacchiera?",
        "pt": "Os dois valem 3. Mas qual é mais forte neste tabuleiro?"
    },
    {
        "en": "The board is crowded. The pawns block the bishop, but the knight jumps over them.",
        "es": "El tablero está lleno. Los peones bloquean el alfil, pero el caballo salta por encima.",
        "fr": "L'échiquier est encombré. Les pions bloquent le fou, mais le cavalier saute par-dessus.",
        "de": "Das Brett ist voll. Die Bauern versperren dem Läufer den Weg, aber der Springer springt darüber.",
        "it": "La scacchiera è affollata. I pedoni bloccano l'alfiere, ma il cavallo li salta.",
        "pt": "O tabuleiro está cheio. Os peões bloqueiam o bispo, mas o cavalo pula por cima deles."
    },
    {
        "en": "The board is open. The bishop can go all the way across it, and the knight only a short way.",
        "es": "El tablero está abierto. El alfil puede cruzarlo entero, y el caballo solo llega cerca.",
        "fr": "L'échiquier est ouvert. Le fou peut le traverser en entier, et le cavalier ne va pas loin.",
        "de": "Das Brett ist offen. Der Läufer kann es ganz überqueren, der Springer kommt nur ein kurzes Stück weit.",
        "it": "La scacchiera è aperta. L'alfiere può attraversarla tutta, il cavallo fa solo passi brevi.",
        "pt": "O tabuleiro está aberto. O bispo pode atravessá-lo inteiro, e o cavalo só vai perto."
    },
    {
        "en": "Pawn Wars",
        "es": "El juego de peones",
        "fr": "Le jeu des pions",
        "de": "Das Bauernspiel",
        "it": "Il gioco dei pedoni",
        "pt": "O jogo dos peões"
    },
    {
        "en": "Easy",
        "es": "Fácil",
        "fr": "Facile",
        "de": "Leicht",
        "it": "Facile",
        "pt": "Fácil"
    },
    {
        "en": "Only kings and pawns. The first player to get a pawn to the other side wins. You are White.",
        "es": "Solo reyes y peones. Gana el primero que lleva un peón al otro lado. Tú llevas las blancas.",
        "fr": "Seulement des rois et des pions. Le premier qui amène un pion de l'autre côté gagne. Vous avez les blancs.",
        "de": "Nur Könige und Bauern. Wer zuerst einen Bauern auf die andere Seite bringt, gewinnt. Du hast Weiß.",
        "it": "Solo re e pedoni. Vince chi porta per primo un pedone dall'altra parte. Tu hai il bianco.",
        "pt": "Só reis e peões. Vence quem levar primeiro um peão ao outro lado. Você joga de brancas."
    },
    {
        "en": "How strong should he be?",
        "es": "¿Qué nivel quieres?",
        "fr": "Quel niveau voulez-vous ?",
        "de": "Wie stark soll er sein?",
        "it": "Quanto forte deve essere?",
        "pt": "Qual nível você quer?"
    },
    {
        "en": "Before every move, look for loose pawns: his and yours. A pawn is loose when nothing guards it.",
        "es": "Antes de cada jugada, busca peones sueltos: los suyos y los tuyos. Un peón está suelto cuando nada lo protege.",
        "fr": "Avant chaque coup, cherchez les pions sans défense : les siens et les vôtres. Un pion est sans défense quand rien ne le protège.",
        "de": "Suche vor jedem Zug nach ungedeckten Bauern: seinen und deinen. Ein Bauer ist ungedeckt, wenn nichts ihn schützt.",
        "it": "Prima di ogni mossa cerca i pedoni indifesi: i suoi e i tuoi. Un pedone è indifeso quando niente lo protegge.",
        "pt": "Antes de cada lance, procure peões soltos: os dele e os seus. Um peão está solto quando nada o protege."
    },
    {
        "en": "The pawn on X was loose, and you saw it.",
        "es": "El peón de X estaba suelto, y lo viste.",
        "fr": "Le pion en X était sans défense, et vous l'avez vu.",
        "de": "Der Bauer auf X war ungedeckt, und du hast es gesehen.",
        "it": "Il pedone in X era indifeso, e l'hai visto.",
        "pt": "O peão em X estava solto, e você viu."
    },
    {
        "en": "He took your pawn on X. It was loose: nothing guarded it.",
        "es": "Capturó tu peón de X. Estaba suelto: nada lo protegía.",
        "fr": "Il a pris votre pion en X. Il était sans défense : rien ne le protégeait.",
        "de": "Er hat deinen Bauern auf X geschlagen. Er war ungedeckt: Nichts hat ihn geschützt.",
        "it": "Ha preso il tuo pedone in X. Era indifeso: niente lo proteggeva.",
        "pt": "Ele capturou o seu peão em X. Estava solto: nada o protegia."
    },
    {
        "en": "Black is thinking",
        "es": "Las negras piensan",
        "fr": "Les noirs réfléchissent",
        "de": "Schwarz überlegt",
        "it": "Il nero sta pensando",
        "pt": "As pretas estão pensando"
    },
    {
        "en": "Your king is in check. You have to get out of it.",
        "es": "Tu rey está en jaque. Tienes que salir de él.",
        "fr": "Votre roi est en échec. Vous devez en sortir.",
        "de": "Dein König steht im Schach. Du musst heraus.",
        "it": "Il tuo re è sotto scacco. Devi uscirne.",
        "pt": "O seu rei está em xeque. Você tem de sair dele."
    },
    {
        "en": "It's a draw. Nobody can win any more.",
        "es": "Son tablas. Ya nadie puede ganar.",
        "fr": "C'est nul. Plus personne ne peut gagner.",
        "de": "Es ist unentschieden. Niemand kann mehr gewinnen.",
        "it": "È patta. Nessuno può più vincere.",
        "pt": "É empate. Ninguém pode mais vencer."
    },
    {
        "en": "Checkmate. You win!",
        "es": "Jaque mate. ¡Ganas!",
        "fr": "Échec et mat. Vous gagnez !",
        "de": "Schachmatt. Du gewinnst!",
        "it": "Scacco matto. Hai vinto!",
        "pt": "Xeque-mate. Você venceu!"
    },
    {
        "en": "Checkmate. Black wins this one.",
        "es": "Jaque mate. Esta la ganan las negras.",
        "fr": "Échec et mat. Les noirs gagnent celle-ci.",
        "de": "Schachmatt. Diese Partie gewinnt Schwarz.",
        "it": "Scacco matto. Questa la vince il nero.",
        "pt": "Xeque-mate. Esta as pretas venceram."
    },
    {
        "en": "Your pawn got across. You win!",
        "es": "Tu peón llegó al otro lado. ¡Ganas!",
        "fr": "Votre pion est arrivé de l'autre côté. Vous gagnez !",
        "de": "Dein Bauer ist drüben. Du gewinnst!",
        "it": "Il tuo pedone è arrivato. Hai vinto!",
        "pt": "O seu peão chegou ao outro lado. Você venceu!"
    },
    {
        "en": "His pawn got across. Black wins this one.",
        "es": "Su peón llegó al otro lado. Esta la ganan las negras.",
        "fr": "Son pion est arrivé de l'autre côté. Les noirs gagnent celle-ci.",
        "de": "Sein Bauer ist drüben. Diese Partie gewinnt Schwarz.",
        "it": "Il suo pedone è arrivato. Questa la vince il nero.",
        "pt": "O peão dele chegou ao outro lado. Esta as pretas venceram."
    },
    {
        "en": "Look back: was there a loose pawn that you missed, or one of yours that he took?",
        "es": "Mira atrás: ¿hubo un peón suelto que no viste, o uno tuyo que él capturó?",
        "fr": "Repensez à la partie : y avait-il un pion sans défense que vous n'avez pas vu, ou un des vôtres qu'il a pris ?",
        "de": "Schau zurück: Gab es einen ungedeckten Bauern, den du übersehen hast, oder einen von deinen, den er geschlagen hat?",
        "it": "Ripensa alla partita: c'era un pedone indifeso che non hai visto, o uno tuo che ha preso?",
        "pt": "Pense na partida: houve um peão solto que você não viu, ou um seu que ele capturou?"
    },
    {
        "en": "The numbers count in pawns: a rook is worth about five pawns. They help you decide whether a trade is good.",
        "es": "Los números cuentan en peones: una torre vale unos cinco peones. Te ayudan a decidir si un cambio es bueno.",
        "fr": "Les chiffres se comptent en pions : une tour vaut environ cinq pions. Ils vous aident à décider si un échange est bon.",
        "de": "Die Zahlen zählen in Bauern: Ein Turm ist etwa fünf Bauern wert. Sie helfen dir zu entscheiden, ob ein Tausch gut ist.",
        "it": "I numeri si contano in pedoni: una torre vale circa cinque pedoni. Ti aiutano a decidere se un cambio è buono.",
        "pt": "Os números contam em peões: uma torre vale cerca de cinco peões. Eles ajudam você a decidir se uma troca é boa."
    },
    {
        "en": "A bishop and a knight are 3 + 3 = 6. A rook and a pawn are 5 + 1 = 6. So this is an even trade: on paper, neither side wins anything. But equal numbers don't mean that the pieces do the same job.",
        "es": "Un alfil y un caballo son 3 + 3 = 6. Una torre y un peón son 5 + 1 = 6. Es un cambio igual: sobre el papel, nadie gana nada. Pero números iguales no significan que las piezas hagan el mismo trabajo.",
        "fr": "Un fou et un cavalier font 3 + 3 = 6. Une tour et un pion font 5 + 1 = 6. C'est un échange égal : sur le papier, personne ne gagne rien. Mais des chiffres égaux ne veulent pas dire que les pièces font le même travail.",
        "de": "Läufer und Springer sind 3 + 3 = 6. Turm und Bauer sind 5 + 1 = 6. Das ist ein gleicher Tausch: Auf dem Papier gewinnt niemand etwas. Aber gleiche Zahlen heißen nicht, dass die Figuren dasselbe leisten.",
        "it": "Un alfiere e un cavallo sono 3 + 3 = 6. Una torre e un pedone sono 5 + 1 = 6. È un cambio alla pari: sulla carta nessuno guadagna nulla. Ma numeri uguali non vogliono dire che i pezzi facciano lo stesso lavoro.",
        "pt": "Um bispo e um cavalo são 3 + 3 = 6. Uma torre e um peão são 5 + 1 = 6. É uma troca igual: no papel, ninguém ganha nada. Mas números iguais não querem dizer que as peças façam o mesmo trabalho."
    },
    {
        "en": "Early in a game, the bishop and the knight are often better: two pieces can attack the same thing together, and the rook has no open lines yet. Later, when many pieces are gone, the rook gets stronger. So use the numbers first, and then look at the board.",
        "es": "Al principio de la partida, el alfil y el caballo suelen ser mejores: dos piezas pueden atacar juntas lo mismo, y la torre aún no tiene líneas abiertas. Más tarde, cuando quedan pocas piezas, la torre gana fuerza. Usa primero los números y luego mira el tablero.",
        "fr": "Au début de la partie, le fou et le cavalier sont souvent meilleurs : deux pièces peuvent attaquer ensemble la même chose, et la tour n'a pas encore de lignes ouvertes. Plus tard, quand il reste peu de pièces, la tour devient plus forte. Utilisez d'abord les chiffres, puis regardez l'échiquier.",
        "de": "Früh in der Partie sind Läufer und Springer oft besser: Zwei Figuren können gemeinsam dasselbe angreifen, und der Turm hat noch keine offenen Linien. Später, wenn viele Figuren weg sind, wird der Turm stärker. Nimm zuerst die Zahlen, und sieh dir dann das Brett an.",
        "it": "All'inizio della partita l'alfiere e il cavallo sono spesso migliori: due pezzi possono attaccare insieme la stessa cosa, e la torre non ha ancora linee aperte. Più tardi, quando restano pochi pezzi, la torre diventa più forte. Usa prima i numeri, poi guarda la scacchiera.",
        "pt": "No começo da partida, o bispo e o cavalo costumam ser melhores: duas peças podem atacar juntas a mesma coisa, e a torre ainda não tem linhas abertas. Mais tarde, quando restam poucas peças, a torre fica mais forte. Use primeiro os números e depois olhe o tabuleiro."
    },
    {
        "en": "Medium",
        "es": "Medio",
        "fr": "Moyen",
        "de": "Mittel",
        "it": "Medio",
        "pt": "Médio"
    },
    {
        "en": "Hard",
        "es": "Difícil",
        "fr": "Difficile",
        "de": "Schwer",
        "it": "Difficile",
        "pt": "Difícil"
    },
    {
        "en": "Next time, try Medium.",
        "es": "La próxima vez, prueba el nivel medio.",
        "fr": "La prochaine fois, essayez le niveau moyen.",
        "de": "Versuch es nächstes Mal mit Mittel.",
        "it": "La prossima volta prova il livello medio.",
        "pt": "Da próxima vez, tente o nível médio."
    },
    {
        "en": "Next time, try Hard.",
        "es": "La próxima vez, prueba el nivel difícil.",
        "fr": "La prochaine fois, essayez le niveau difficile.",
        "de": "Versuch es nächstes Mal mit Schwer.",
        "it": "La prossima volta prova il livello difficile.",
        "pt": "Da próxima vez, tente o nível difícil."
    },
    {
        "en": "That was the hardest level. You're ready for real games.",
        "es": "Ese era el nivel más difícil. Ya puedes jugar partidas de verdad.",
        "fr": "C'était le niveau le plus difficile. Vous pouvez passer aux vraies parties.",
        "de": "Das war die schwerste Stufe. Jetzt kannst du richtige Partien spielen.",
        "it": "Era il livello più difficile. Ora puoi giocare partite vere.",
        "pt": "Esse era o nível mais difícil. Agora você pode jogar partidas de verdade."
    },
    {
        "en": "Set Up the Board",
        "es": "Coloca las piezas",
        "fr": "Installez les pièces",
        "de": "Stelle das Brett auf",
        "it": "Prepara la scacchiera",
        "pt": "Arrume o tabuleiro"
    },
    {
        "en": "The Pieces",
        "es": "Las piezas",
        "fr": "Les pièces",
        "de": "Die Figuren",
        "it": "I pezzi",
        "pt": "As peças"
    },
    {
        "en": "How Games End",
        "es": "Cómo acaban las partidas",
        "fr": "Comment finissent les parties",
        "de": "Wie Partien enden",
        "it": "Come finiscono le partite",
        "pt": "Como as partidas terminam"
    },
    {
        "en": "Your First Game",
        "es": "Tu primera partida",
        "fr": "Votre première partie",
        "de": "Deine erste Partie",
        "it": "La tua prima partita",
        "pt": "A sua primeira partida"
    },
    {
        "en": "Go On",
        "es": "Seguir",
        "fr": "Continuer",
        "de": "Weitermachen",
        "it": "Avanti",
        "pt": "Continuar"
    },
    {
        "en": "That's the starting position. White always moves first.",
        "es": "Esta es la posición inicial. Las blancas siempre empiezan.",
        "fr": "Voilà la position de départ. Les blancs commencent toujours.",
        "de": "Das ist die Ausgangsstellung. Weiß zieht immer zuerst.",
        "it": "Questa è la posizione iniziale. Il bianco muove sempre per primo.",
        "pt": "Esta é a posição inicial. As brancas sempre começam."
    },
    {
        "en": "Turn the board so that each player has a light square in the corner on the right.",
        "es": "Gira el tablero para que cada jugador tenga una casilla clara en la esquina de su derecha.",
        "fr": "Tournez l'échiquier pour que chaque joueur ait une case claire dans le coin à sa droite.",
        "de": "Dreh das Brett so, dass jeder Spieler rechts in der Ecke ein helles Feld hat.",
        "it": "Gira la scacchiera in modo che ogni giocatore abbia una casella chiara nell'angolo a destra.",
        "pt": "Vire o tabuleiro para que cada jogador tenha uma casa clara no canto à direita."
    },
    {
        "en": "You are White, at the bottom. Tap the light corner square on your right.",
        "es": "Llevas las blancas, abajo. Toca la casilla clara de la esquina a tu derecha.",
        "fr": "Vous avez les blancs, en bas. Touchez la case claire du coin à votre droite.",
        "de": "Du hast Weiß, unten. Tippe auf das helle Eckfeld rechts.",
        "it": "Hai il bianco, in basso. Tocca la casella chiara nell'angolo alla tua destra.",
        "pt": "Você joga de brancas, embaixo. Toque na casa clara do canto à sua direita."
    },
    {
        "en": "The rooks stand in the corners. Tap both squares.",
        "es": "Las torres van en las esquinas. Toca las dos casillas.",
        "fr": "Les tours vont dans les coins. Touchez les deux cases.",
        "de": "Die Türme stehen in den Ecken. Tippe auf beide Felder.",
        "it": "Le torri stanno negli angoli. Tocca le due caselle.",
        "pt": "As torres ficam nos cantos. Toque nas duas casas."
    },
    {
        "en": "The knights stand next to the rooks. Tap both squares.",
        "es": "Los caballos van junto a las torres. Toca las dos casillas.",
        "fr": "Les cavaliers vont à côté des tours. Touchez les deux cases.",
        "de": "Die Springer stehen neben den Türmen. Tippe auf beide Felder.",
        "it": "I cavalli stanno accanto alle torri. Tocca le due caselle.",
        "pt": "Os cavalos ficam ao lado das torres. Toque nas duas casas."
    },
    {
        "en": "The bishops stand next to the knights. Tap both squares.",
        "es": "Los alfiles van junto a los caballos. Toca las dos casillas.",
        "fr": "Les fous vont à côté des cavaliers. Touchez les deux cases.",
        "de": "Die Läufer stehen neben den Springern. Tippe auf beide Felder.",
        "it": "Gli alfieri stanno accanto ai cavalli. Tocca le due caselle.",
        "pt": "Os bispos ficam ao lado dos cavalos. Toque nas duas casas."
    },
    {
        "en": "The queen starts on her own color: the white queen on a light square.",
        "es": "La dama empieza en su color: la dama blanca en una casilla clara.",
        "fr": "La dame commence sur sa couleur : la dame blanche sur une case claire.",
        "de": "Die Dame beginnt auf ihrer Farbe: die weiße Dame auf einem hellen Feld.",
        "it": "La donna parte sul suo colore: la donna bianca su una casella chiara.",
        "pt": "A dama começa na sua cor: a dama branca numa casa clara."
    },
    {
        "en": "One square is left in this row.",
        "es": "Queda una casilla en esta fila.",
        "fr": "Il reste une case dans cette rangée.",
        "de": "In dieser Reihe ist noch ein Feld frei.",
        "it": "In questa traversa resta una casella.",
        "pt": "Resta uma casa nesta fileira."
    },
    {
        "en": "The pawns fill the next row. Black's pieces stand straight across from yours, so queen faces queen.",
        "es": "Los peones llenan la fila siguiente. Las piezas negras están justo enfrente de las tuyas: dama frente a dama.",
        "fr": "Les pions remplissent la rangée suivante. Les pièces noires sont juste en face des vôtres : dame face à dame.",
        "de": "Die Bauern füllen die nächste Reihe. Die schwarzen Figuren stehen deinen genau gegenüber: Dame gegenüber Dame.",
        "it": "I pedoni riempiono la traversa successiva. I pezzi neri stanno proprio di fronte ai tuoi: donna di fronte a donna.",
        "pt": "Os peões ocupam a fileira seguinte. As peças pretas ficam bem em frente às suas: dama de frente para dama."
    },
    {
        "en": "Tap the square where the white queen starts.",
        "es": "Toca la casilla donde empieza la dama blanca.",
        "fr": "Touchez la case de départ de la dame blanche.",
        "de": "Tippe auf das Feld, auf dem die weiße Dame beginnt.",
        "it": "Tocca la casella di partenza della donna bianca.",
        "pt": "Toque na casa onde começa a dama branca."
    },
    {
        "en": "Tap the square where the white king starts.",
        "es": "Toca la casilla donde empieza el rey blanco.",
        "fr": "Touchez la case de départ du roi blanc.",
        "de": "Tippe auf das Feld, auf dem der weiße König beginnt.",
        "it": "Tocca la casella di partenza del re bianco.",
        "pt": "Toque na casa onde começa o rei branco."
    },
    {
        "en": "Tap the square where the black queen starts.",
        "es": "Toca la casilla donde empieza la dama negra.",
        "fr": "Touchez la case de départ de la dame noire.",
        "de": "Tippe auf das Feld, auf dem die schwarze Dame beginnt.",
        "it": "Tocca la casella di partenza della donna nera.",
        "pt": "Toque na casa onde começa a dama preta."
    },
    {
        "en": "Tap the square where the black king starts.",
        "es": "Toca la casilla donde empieza el rey negro.",
        "fr": "Touchez la case de départ du roi noir.",
        "de": "Tippe auf das Feld, auf dem der schwarze König beginnt.",
        "it": "Tocca la casella di partenza del re nero.",
        "pt": "Toque na casa onde começa o rei preto."
    },
    {
        "en": "Done. You can now read chess moves in books, lessons and apps.",
        "es": "Listo. Ya puedes leer jugadas en libros, lecciones y aplicaciones.",
        "fr": "Terminé. Vous pouvez maintenant lire les coups dans les livres, les leçons et les applications.",
        "de": "Fertig. Du kannst jetzt Schachzüge in Büchern, Lektionen und Apps lesen.",
        "it": "Fatto. Ora sai leggere le mosse in libri, lezioni e app.",
        "pt": "Pronto. Agora você sabe ler lances em livros, lições e aplicativos."
    },
    {
        "en": "Castling is written with the letter O: two for the short side, three for the long side. Move the king two squares.",
        "es": "El enroque se escribe con la letra O: dos para el lado corto, tres para el largo. Mueve el rey dos casillas.",
        "fr": "Le roque s'écrit avec la lettre O : deux pour le petit côté, trois pour le grand. Avance le roi de deux cases.",
        "de": "Die Rochade schreibt man mit dem Buchstaben O: zwei für die kurze Seite, drei für die lange. Zieh den König zwei Felder.",
        "it": "L'arrocco si scrive con la lettera O: due per il lato corto, tre per quello lungo. Muovi il re di due caselle.",
        "pt": "O roque se escreve com a letra O: duas para o lado curto, três para o longo. Mova o rei duas casas."
    },
    {
        "en": "A plus sign means check, and # means checkmate.",
        "es": "El signo más significa jaque, y # significa jaque mate.",
        "fr": "Le signe plus veut dire échec, et # échec et mat.",
        "de": "Ein Plus bedeutet Schach, und # bedeutet Schachmatt.",
        "it": "Il segno più significa scacco, e # scacco matto.",
        "pt": "O sinal de mais significa xeque, e # xeque-mate."
    },
    {
        "en": "=Q means that the pawn becomes a queen.",
        "es": "=Q significa que el peón se convierte en dama.",
        "fr": "=Q veut dire que le pion devient une dame.",
        "de": "=Q bedeutet, dass der Bauer zur Dame wird.",
        "it": "=Q significa che il pedone diventa donna.",
        "pt": "=Q significa que o peão vira dama."
    },
    {
        "en": "Done. When you're behind, remember the draws: they can save half a point.",
        "es": "Listo. Cuando vayas perdiendo, acuérdate de las tablas: pueden salvar medio punto.",
        "fr": "Terminé. Quand vous êtes en retard, pensez aux nulles : elles peuvent sauver un demi-point.",
        "de": "Fertig. Wenn du schlechter stehst, denk an das Unentschieden: Es kann einen halben Punkt retten.",
        "it": "Fatto. Quando sei in svantaggio, ricordati della patta: può salvare mezzo punto.",
        "pt": "Pronto. Quando estiver perdendo, lembre-se do empate: ele pode salvar meio ponto."
    },
    {
        "en": "Make this move: X",
        "es": "Haz esta jugada: X",
        "fr": "Jouez ce coup : X",
        "de": "Mach diesen Zug: X",
        "it": "Fai questa mossa: X",
        "pt": "Faça este lance: X"
    },
    {
        "en": "You can say it: “X”.",
        "es": "Puedes decirla: «X».",
        "fr": "Vous pouvez le dire : « X ».",
        "de": "Du kannst ihn sagen: „X“.",
        "it": "Puoi dirla: «X».",
        "pt": "Você pode dizê-lo: “X”."
    },
    {
        "en": "How is this move written?",
        "es": "¿Cómo se escribe esta jugada?",
        "fr": "Comment s'écrit ce coup ?",
        "de": "Wie schreibt man diesen Zug?",
        "it": "Come si scrive questa mossa?",
        "pt": "Como se escreve este lance?"
    },
    {
        "en": "That move is written X. Try again.",
        "es": "Esa jugada se escribe X. Prueba otra vez.",
        "fr": "Ce coup s'écrit X. Essayez encore.",
        "de": "Dieser Zug schreibt sich X. Versuch es noch einmal.",
        "it": "Quella mossa si scrive X. Riprova.",
        "pt": "Esse lance se escreve X. Tente de novo."
    },
    {
        "en": "You win by checkmate. You also win when the other player gives up, or when he runs out of time.",
        "es": "Ganas con jaque mate. También ganas si el otro jugador se rinde o se queda sin tiempo.",
        "fr": "Vous gagnez par échec et mat. Vous gagnez aussi quand l'autre joueur abandonne ou n'a plus de temps.",
        "de": "Du gewinnst durch Schachmatt. Du gewinnst auch, wenn der andere aufgibt oder keine Zeit mehr hat.",
        "it": "Vinci con lo scacco matto. Vinci anche quando l'altro giocatore abbandona o finisce il tempo.",
        "pt": "Você vence por xeque-mate. Também vence quando o outro jogador desiste ou fica sem tempo."
    },
    {
        "en": "A game can also be a draw: nobody wins. That happens by stalemate, when neither side has enough pieces left for a checkmate, when the same position comes up three times, after 50 moves each without a capture or a pawn move, or when both players agree.",
        "es": "Una partida también puede acabar en tablas: nadie gana. Pasa por ahogado, cuando a nadie le quedan piezas suficientes para dar mate, cuando la misma posición se repite tres veces, tras 50 jugadas de cada uno sin capturas ni movimientos de peón, o si los dos están de acuerdo.",
        "fr": "Une partie peut aussi être nulle : personne ne gagne. Cela arrive par pat, quand personne n'a assez de pièces pour mater, quand la même position revient trois fois, après 50 coups chacun sans prise ni coup de pion, ou si les deux joueurs sont d'accord.",
        "de": "Eine Partie kann auch unentschieden enden: Niemand gewinnt. Das passiert durch Patt, wenn keiner genug Figuren zum Mattsetzen hat, wenn dieselbe Stellung dreimal vorkommt, nach je 50 Zügen ohne Schlagen und ohne Bauernzug, oder wenn beide sich einigen.",
        "it": "Una partita può anche finire patta: nessuno vince. Succede per stallo, quando nessuno ha abbastanza pezzi per dare matto, quando la stessa posizione si ripete tre volte, dopo 50 mosse a testa senza catture né mosse di pedone, o se i due giocatori sono d'accordo.",
        "pt": "Uma partida também pode empatar: ninguém vence. Isso acontece por afogamento, quando ninguém tem peças suficientes para dar mate, quando a mesma posição se repete três vezes, após 50 lances de cada um sem capturas nem lances de peão, ou se os dois concordam."
    },
    {
        "en": "White wins",
        "es": "Ganan las blancas",
        "fr": "Les blancs gagnent",
        "de": "Weiß gewinnt",
        "it": "Vince il bianco",
        "pt": "As brancas vencem"
    },
    {
        "en": "Black wins",
        "es": "Ganan las negras",
        "fr": "Les noirs gagnent",
        "de": "Schwarz gewinnt",
        "it": "Vince il nero",
        "pt": "As pretas vencem"
    },
    {
        "en": "Not over",
        "es": "No ha acabado",
        "fr": "Pas finie",
        "de": "Nicht zu Ende",
        "it": "Non è finita",
        "pt": "Não acabou"
    },
    {
        "en": "It's White's turn.",
        "es": "Les toca a las blancas.",
        "fr": "C'est aux blancs de jouer.",
        "de": "Weiß ist am Zug.",
        "it": "Tocca al bianco.",
        "pt": "É a vez das brancas."
    },
    {
        "en": "It's Black's turn.",
        "es": "Les toca a las negras.",
        "fr": "C'est aux noirs de jouer.",
        "de": "Schwarz ist am Zug.",
        "it": "Tocca al nero.",
        "pt": "É a vez das pretas."
    },
    {
        "en": "How does this game end?",
        "es": "¿Cómo acaba esta partida?",
        "fr": "Comment finit cette partie ?",
        "de": "Wie endet diese Partie?",
        "it": "Come finisce questa partita?",
        "pt": "Como termina esta partida?"
    },
    {
        "en": "Black is not in check, but he has no move. That's stalemate, a draw.",
        "es": "Las negras no están en jaque, pero no tienen jugada. Es ahogado: tablas.",
        "fr": "Les noirs ne sont pas en échec, mais ils n'ont aucun coup. C'est pat : partie nulle.",
        "de": "Schwarz steht nicht im Schach, hat aber keinen Zug. Das ist Patt, also unentschieden.",
        "it": "Il nero non è sotto scacco, ma non ha mosse. È stallo: patta.",
        "pt": "As pretas não estão em xeque, mas não têm lance. É afogamento: empate."
    },
    {
        "en": "A king and a bishop can never give checkmate alone. It's a draw.",
        "es": "Un rey y un alfil solos nunca pueden dar mate. Son tablas.",
        "fr": "Un roi et un fou seuls ne peuvent jamais mater. C'est nul.",
        "de": "König und Läufer allein können nie mattsetzen. Es ist unentschieden.",
        "it": "Un re e un alfiere da soli non possono mai dare matto. È patta.",
        "pt": "Um rei e um bispo sozinhos nunca podem dar mate. É empate."
    },
    {
        "en": "It's only check. The king can go to h7.",
        "es": "Es solo jaque. El rey puede ir a h7.",
        "fr": "C'est seulement échec. Le roi peut aller en h7.",
        "de": "Es ist nur Schach. Der König kann nach h7.",
        "it": "È solo scacco. Il re può andare in h7.",
        "pt": "É só xeque. O rei pode ir para h7."
    },
    {
        "en": "It's checkmate: he's in check, and there is no way out.",
        "es": "Es jaque mate: está en jaque y no tiene salida.",
        "fr": "C'est échec et mat : il est en échec et n'a aucune issue.",
        "de": "Es ist Schachmatt: Er steht im Schach und hat keinen Ausweg.",
        "it": "È scacco matto: è sotto scacco e non ha via d'uscita.",
        "pt": "É xeque-mate: ele está em xeque e não tem saída."
    },
    {
        "en": "A whole game, with all the pieces. You are White, and checkmate wins. You can take moves back.",
        "es": "Una partida entera, con todas las piezas. Llevas las blancas y gana el jaque mate. Puedes deshacer jugadas.",
        "fr": "Une partie entière, avec toutes les pièces. Vous avez les blancs, et l'échec et mat gagne. Vous pouvez reprendre des coups.",
        "de": "Eine ganze Partie mit allen Figuren. Du hast Weiß, und Schachmatt gewinnt. Du kannst Züge zurücknehmen.",
        "it": "Una partita intera, con tutti i pezzi. Hai il bianco e vince lo scacco matto. Puoi ritirare le mosse.",
        "pt": "Uma partida inteira, com todas as peças. Você joga de brancas, e o xeque-mate vence. Você pode voltar lances."
    },
    {
        "en": "Before every move, ask: what does he attack, and what is loose? A piece is loose when nothing guards it.",
        "es": "Antes de cada jugada, pregúntate: ¿qué ataca, y qué está suelto? Una pieza está suelta cuando nada la protege.",
        "fr": "Avant chaque coup, demandez-vous : qu'attaque-t-il, et qu'est-ce qui est sans défense ? Une pièce est sans défense quand rien ne la protège.",
        "de": "Frag dich vor jedem Zug: Was greift er an, und was ist ungedeckt? Eine Figur ist ungedeckt, wenn nichts sie schützt.",
        "it": "Prima di ogni mossa chiediti: che cosa attacca, e che cosa è indifeso? Un pezzo è indifeso quando niente lo protegge.",
        "pt": "Antes de cada lance, pergunte: o que ele ataca, e o que está solto? Uma peça está solta quando nada a protege."
    },
    {
        "en": "The piece on X was loose, and you saw it.",
        "es": "La pieza de X estaba suelta, y la viste.",
        "fr": "La pièce en X était sans défense, et vous l'avez vue.",
        "de": "Die Figur auf X war ungedeckt, und du hast es gesehen.",
        "it": "Il pezzo in X era indifeso, e l'hai visto.",
        "pt": "A peça em X estava solta, e você viu."
    },
    {
        "en": "He took on X. Your piece there was loose: nothing guarded it.",
        "es": "Capturó en X. Tu pieza estaba suelta: nada la protegía.",
        "fr": "Il a pris en X. Votre pièce y était sans défense : rien ne la protégeait.",
        "de": "Er hat auf X geschlagen. Deine Figur dort war ungedeckt: Nichts hat sie geschützt.",
        "it": "Ha preso in X. Il tuo pezzo era indifeso: niente lo proteggeva.",
        "pt": "Ele capturou em X. A sua peça estava solta: nada a protegia."
    },
    {
        "en": "Look back: was there a loose piece that you missed, or one of yours that he took?",
        "es": "Mira atrás: ¿hubo una pieza suelta que no viste, o una tuya que él capturó?",
        "fr": "Repensez à la partie : y avait-il une pièce sans défense que vous n'avez pas vue, ou une des vôtres qu'il a prise ?",
        "de": "Schau zurück: Gab es eine ungedeckte Figur, die du übersehen hast, oder eine von deinen, die er geschlagen hat?",
        "it": "Ripensa alla partita: c'era un pezzo indifeso che non hai visto, o uno tuo che ha preso?",
        "pt": "Pense na partida: houve uma peça solta que você não viu, ou uma sua que ele capturou?"
    },
    {
        "en": "Stalemate: he has no move, but he isn't in check. It's a draw.",
        "es": "Ahogado: no tiene jugada, pero no está en jaque. Son tablas.",
        "fr": "Pat : il n'a aucun coup, mais il n'est pas en échec. C'est nul.",
        "de": "Patt: Er hat keinen Zug, steht aber nicht im Schach. Es ist unentschieden.",
        "it": "Stallo: non ha mosse, ma non è sotto scacco. È patta.",
        "pt": "Afogamento: ele não tem lance, mas não está em xeque. É empate."
    },
    {
        "en": "Stalemate: you have no move, but you aren't in check. It's a draw.",
        "es": "Ahogado: no tienes jugada, pero no estás en jaque. Son tablas.",
        "fr": "Pat : vous n'avez aucun coup, mais vous n'êtes pas en échec. C'est nul.",
        "de": "Patt: Du hast keinen Zug, stehst aber nicht im Schach. Es ist unentschieden.",
        "it": "Stallo: non hai mosse, ma non sei sotto scacco. È patta.",
        "pt": "Afogamento: você não tem lance, mas não está em xeque. É empate."
    },
    {
        "en": "The same position came up three times. It's a draw.",
        "es": "La misma posición se repitió tres veces. Son tablas.",
        "fr": "La même position est revenue trois fois. C'est nul.",
        "de": "Dieselbe Stellung kam dreimal vor. Es ist unentschieden.",
        "it": "La stessa posizione si è ripetuta tre volte. È patta.",
        "pt": "A mesma posição se repetiu três vezes. É empate."
    },
    {
        "en": "Fifty moves each without a capture or a pawn move. It's a draw.",
        "es": "Cincuenta jugadas de cada uno sin capturas ni movimientos de peón. Son tablas.",
        "fr": "Cinquante coups chacun sans prise ni coup de pion. C'est nul.",
        "de": "Je fünfzig Züge ohne Schlagen und ohne Bauernzug. Es ist unentschieden.",
        "it": "Cinquanta mosse a testa senza catture né mosse di pedone. È patta.",
        "pt": "Cinquenta lances de cada um sem capturas nem lances de peão. É empate."
    },
    {
        "en": "Move Notation",
        "es": "Notación",
        "fr": "Notation des coups",
        "de": "Notation der Züge",
        "it": "Notazione delle mosse",
        "pt": "Notação dos lances"
    },
    {
        "en": "Books and apps write down every move. The system is called algebraic notation. Each piece has a letter: K king, Q queen, R rook, B bishop, N knight. The knight is N because the king already has the K.",
        "es": "Los libros y las aplicaciones anotan cada jugada. El sistema se llama notación algebraica. Cada pieza tiene una letra. Aquí se usan las inglesas: K rey, Q dama, R torre, B alfil, N caballo.",
        "fr": "Les livres et les applications notent chaque coup. Ce système s'appelle la notation algébrique. Chaque pièce a une lettre. Ici, ce sont les lettres anglaises : K roi, Q dame, R tour, B fou, N cavalier.",
        "de": "Bücher und Apps schreiben jeden Zug auf. Das System heißt algebraische Notation. Jede Figur hat einen Buchstaben. Hier sind es die englischen: K König, Q Dame, R Turm, B Läufer, N Springer.",
        "it": "Libri e app annotano ogni mossa. Il sistema si chiama notazione algebrica. Ogni pezzo ha una lettera. Qui si usano quelle inglesi: K re, Q donna, R torre, B alfiere, N cavallo.",
        "pt": "Livros e aplicativos anotam cada lance. O sistema se chama notação algébrica. Cada peça tem uma letra. Aqui se usam as inglesas: K rei, Q dama, R torre, B bispo, N cavalo."
    },
    {
        "en": "When a piece moves, you write its letter and then the square it goes to: first the file, then the rank. Bc4 means: the bishop moves to c4.",
        "es": "Cuando una pieza se mueve, se escribe su letra y después la casilla a la que va: primero la columna, luego la fila. Bc4 significa: el alfil va a c4.",
        "fr": "Quand une pièce se déplace, on écrit sa lettre, puis la case où elle va : d'abord la colonne, ensuite la rangée. Bc4 veut dire : le fou va en c4.",
        "de": "Wenn eine Figur zieht, schreibt man ihren Buchstaben und dann das Feld, auf das sie zieht: zuerst die Linie, dann die Reihe. Bc4 bedeutet: Der Läufer zieht nach c4.",
        "it": "Quando un pezzo si muove, si scrive la sua lettera e poi la casella dove va: prima la colonna, poi la traversa. Bc4 significa: l'alfiere va in c4.",
        "pt": "Quando uma peça se move, escreve-se a letra dela e depois a casa para onde vai: primeiro a coluna, depois a fileira. Bc4 significa: o bispo vai para c4."
    },
    {
        "en": "When it takes something, an x goes between the piece and the square. Bxc4 means: the bishop takes the piece on c4.",
        "es": "Cuando captura algo, se pone una x entre la pieza y la casilla. Bxc4 significa: el alfil captura la pieza de c4.",
        "fr": "Quand elle prend quelque chose, on met un x entre la pièce et la case. Bxc4 veut dire : le fou prend la pièce en c4.",
        "de": "Wenn sie etwas schlägt, steht ein x zwischen der Figur und dem Feld. Bxc4 bedeutet: Der Läufer schlägt die Figur auf c4.",
        "it": "Quando prende qualcosa, si mette una x tra il pezzo e la casella. Bxc4 significa: l'alfiere prende il pezzo in c4.",
        "pt": "Quando ela captura algo, põe-se um x entre a peça e a casa. Bxc4 significa: o bispo captura a peça em c4."
    },
    {
        "en": "A pawn has no letter. You write only the square. e4 means: the pawn moves to e4.",
        "es": "El peón no tiene letra. Solo se escribe la casilla. e4 significa: el peón va a e4.",
        "fr": "Le pion n'a pas de lettre. On écrit seulement la case. e4 veut dire : le pion va en e4.",
        "de": "Der Bauer hat keinen Buchstaben. Man schreibt nur das Feld. e4 bedeutet: Der Bauer zieht nach e4.",
        "it": "Il pedone non ha lettera. Si scrive solo la casella. e4 significa: il pedone va in e4.",
        "pt": "O peão não tem letra. Escreve-se só a casa. e4 significa: o peão vai para e4."
    },
    {
        "en": "When a pawn takes, you write the file it comes from, then x and the square. exd5 means: the pawn on the e file takes the piece on d5.",
        "es": "Cuando captura un peón, se escribe la columna de la que sale, después x y la casilla. exd5 significa: el peón de la columna e captura la pieza de d5.",
        "fr": "Quand un pion prend, on écrit la colonne d'où il vient, puis x et la case. exd5 veut dire : le pion de la colonne e prend la pièce en d5.",
        "de": "Wenn ein Bauer schlägt, schreibt man die Linie, von der er kommt, dann x und das Feld. exd5 bedeutet: Der Bauer auf der e-Linie schlägt die Figur auf d5.",
        "it": "Quando un pedone prende, si scrive la colonna da cui parte, poi x e la casella. exd5 significa: il pedone della colonna e prende il pezzo in d5.",
        "pt": "Quando um peão captura, escreve-se a coluna de onde ele sai, depois x e a casa. exd5 significa: o peão da coluna e captura a peça em d5."
    },
    {
        "en": "Here both knights can go to d2, so Nd2 isn't clear. Add the file the knight comes from: Nbd2 or Nfd2. If both are on the same file, add the rank instead, as in N1d2 or N3d2.",
        "es": "Aquí los dos caballos pueden ir a d2, así que Nd2 no es claro. Añade la columna de la que sale el caballo: Nbd2 o Nfd2. Si los dos están en la misma columna, añade la fila: N1d2 o N3d2.",
        "fr": "Ici, les deux cavaliers peuvent aller en d2, donc Nd2 n'est pas clair. Ajoutez la colonne d'où vient le cavalier : Nbd2 ou Nfd2. S'ils sont sur la même colonne, ajoutez plutôt la rangée : N1d2 ou N3d2.",
        "de": "Hier können beide Springer nach d2, also ist Nd2 nicht eindeutig. Ergänze die Linie, von der der Springer kommt: Nbd2 oder Nfd2. Stehen beide auf derselben Linie, ergänze stattdessen die Reihe: N1d2 oder N3d2.",
        "it": "Qui tutti e due i cavalli possono andare in d2, quindi Nd2 non è chiaro. Aggiungi la colonna da cui parte il cavallo: Nbd2 o Nfd2. Se sono sulla stessa colonna, aggiungi invece la traversa: N1d2 o N3d2.",
        "pt": "Aqui os dois cavalos podem ir para d2, então Nd2 não é claro. Acrescente a coluna de onde sai o cavalo: Nbd2 ou Nfd2. Se os dois estão na mesma coluna, acrescente a fileira: N1d2 ou N3d2."
    },
    {
        "en": "Two knights can go to d2. Look at the letter after N.",
        "es": "Dos caballos pueden ir a d2. Mira la letra después de la N.",
        "fr": "Deux cavaliers peuvent aller en d2. Regardez la lettre après le N.",
        "de": "Zwei Springer können nach d2. Achte auf den Buchstaben nach dem N.",
        "it": "Due cavalli possono andare in d2. Guarda la lettera dopo la N.",
        "pt": "Dois cavalos podem ir para d2. Olhe a letra depois do N."
    },
    {
        "en": "Two of them can go there. Say the file too.",
        "es": "Dos pueden ir ahí. Di también la columna.",
        "fr": "Deux peuvent y aller. Dites aussi la colonne.",
        "de": "Zwei können dorthin. Sag auch die Linie.",
        "it": "Due possono andarci. Di' anche la colonna.",
        "pt": "Dois podem ir para lá. Diga também a coluna."
    },
    {
        "en": "First Openings",
        "es": "Primeras aperturas",
        "fr": "Premières ouvertures",
        "de": "Erste Eröffnungen",
        "it": "Prime aperture",
        "pt": "Primeiras aberturas"
    },
    {
        "en": "Added. You'll practice it in the Daily Drill.",
        "es": "Añadida. La practicarás en la Práctica diaria.",
        "fr": "Ajoutée. Vous la travaillerez dans l'Entraînement du jour.",
        "de": "Hinzugefügt. Du übst sie im Täglichen Training.",
        "it": "Aggiunta. La eserciterai nell'Allenamento quotidiano.",
        "pt": "Adicionada. Você vai praticá-la no Treino diário."
    },
    {
        "en": "under X",
        "es": "menos de X",
        "fr": "moins de X",
        "de": "unter X",
        "it": "sotto X",
        "pt": "menos de X"
    },
    {
        "en": "any rating",
        "es": "cualquier nivel",
        "fr": "tous niveaux",
        "de": "jede Wertung",
        "it": "qualsiasi livello",
        "pt": "qualquer nível"
    },
    {
        "en": "Intermediate",
        "es": "Intermedio",
        "fr": "Intermédiaire",
        "de": "Fortgeschrittene",
        "it": "Intermedio",
        "pt": "Intermediário"
    },
    {
        "en": "Advanced",
        "es": "Avanzado",
        "fr": "Avancé",
        "de": "Fortgeschritten",
        "it": "Avanzato",
        "pt": "Avançado"
    },
    {
        "en": "Expert",
        "es": "Experto",
        "fr": "Expert",
        "de": "Experte",
        "it": "Esperto",
        "pt": "Especialista"
    },
    {
        "en": "Master",
        "es": "Maestro",
        "fr": "Maître",
        "de": "Meister",
        "it": "Maestro",
        "pt": "Mestre"
    },
    {
        "en": "Voice doesn't work in this browser, so you can play by touch.",
        "es": "La voz no funciona en este navegador, así que puedes jugar tocando la pantalla.",
        "fr": "La voix ne fonctionne pas dans ce navigateur : vous pouvez jouer en touchant l'écran.",
        "de": "Die Sprachsteuerung funktioniert in diesem Browser nicht, du kannst aber durch Tippen spielen.",
        "it": "La voce non funziona in questo browser, ma puoi giocare toccando lo schermo.",
        "pt": "A voz não funciona neste navegador, mas você pode jogar tocando na tela."
    },
    {
        "en": "If Lockdown Mode is on, you can turn it off for this site in Safari.",
        "es": "Si el modo de aislamiento está activado, puedes desactivarlo para este sitio en Safari.",
        "fr": "Si le mode Isolement est activé, vous pouvez le désactiver pour ce site dans Safari.",
        "de": "Wenn der Blockierungsmodus eingeschaltet ist, kannst du ihn in Safari für diese Website ausschalten.",
        "it": "Se la modalità di isolamento è attiva, puoi disattivarla per questo sito in Safari.",
        "pt": "Se o Modo de Isolamento estiver ativado, você pode desativá-lo para este site no Safari."
    },
    {
        "en": "EyeGaze Chess",
        "es": "EyeGaze Chess",
        "fr": "EyeGaze Chess",
        "de": "EyeGaze Chess",
        "it": "EyeGaze Chess",
        "pt": "EyeGaze Chess"
    },
    {
        "en": "Move buttons",
        "es": "Botones de jugadas",
        "fr": "Boutons de coups",
        "de": "Zugtasten",
        "it": "Pulsanti delle mosse",
        "pt": "Botões de lances"
    },
    {
        "en": "Chess doesn't stop. Neither do you.",
        "es": "El ajedrez no se detiene. Tú tampoco.",
        "fr": "Les échecs ne s'arrêtent pas. Vous non plus.",
        "de": "Schach hört nicht auf. Sie auch nicht.",
        "it": "Gli scacchi non si fermano. Nemmeno tu.",
        "pt": "O xadrez não para. Você também não."
    },
    {
        "en": "Play chess against the computer or against people around the world, and solve puzzles, using only your eyes. Free, with no account.",
        "es": "Juega al ajedrez contra la computadora o contra personas de todo el mundo, y resuelve problemas, usando solo los ojos. Gratis y sin cuenta.",
        "fr": "Jouez aux échecs contre l'ordinateur ou contre des joueurs du monde entier, et résolvez des problèmes, avec vos yeux seulement. Gratuit, sans compte.",
        "de": "Spielen Sie Schach gegen den Computer oder gegen Menschen in aller Welt und lösen Sie Aufgaben, nur mit den Augen. Kostenlos und ohne Konto.",
        "it": "Gioca a scacchi contro il computer o contro persone di tutto il mondo, e risolvi problemi, usando solo gli occhi. Gratis e senza account.",
        "pt": "Jogue xadrez contra o computador ou contra pessoas do mundo todo, e resolva problemas, usando só os olhos. Grátis e sem conta."
    },
    {
        "en": "Solve Puzzles, Learn the Game",
        "es": "Resuelve problemas, aprende el juego",
        "fr": "Résolvez des problèmes, apprenez le jeu",
        "de": "Aufgaben lösen, das Spiel lernen",
        "it": "Risolvi problemi, impara il gioco",
        "pt": "Resolva problemas, aprenda o jogo"
    },
    {
        "en": "Over 5 million puzzles from Lichess, matched to your rating, with the same big move buttons. And under Learn: first steps, two classic books, exercises and endgames. In Learn you click on the board's squares.",
        "es": "Más de 5 millones de problemas de Lichess, ajustados a tu puntuación, con los mismos botones grandes de jugadas. Y en Aprender: primeros pasos, dos libros clásicos, ejercicios y finales. En Aprender se hace clic en las casillas del tablero.",
        "fr": "Plus de 5 millions de problèmes de Lichess, adaptés à votre classement, avec les mêmes grands boutons de coups. Et dans Apprendre : premiers pas, deux livres classiques, exercices et finales. Dans Apprendre, on clique sur les cases de l'échiquier.",
        "de": "Über 5 Millionen Aufgaben von Lichess, passend zu Ihrer Wertung, mit denselben großen Zugtasten. Und unter Lernen: erste Schritte, zwei klassische Bücher, Übungen und Endspiele. In Lernen klickt man auf die Felder des Bretts.",
        "it": "Oltre 5 milioni di problemi da Lichess, adatti al tuo punteggio, con gli stessi grandi pulsanti delle mosse. E in Impara: primi passi, due libri classici, esercizi e finali. In Impara si fa clic sulle case della scacchiera.",
        "pt": "Mais de 5 milhões de problemas do Lichess, ajustados à sua pontuação, com os mesmos botões grandes de lances. E em Aprender: primeiros passos, dois livros clássicos, exercícios e finais. Em Aprender, clica-se nas casas do tabuleiro."
    },
    {
        "en": "Start Playing",
        "es": "Empezar a jugar",
        "fr": "Commencer à jouer",
        "de": "Jetzt spielen",
        "it": "Inizia a giocare",
        "pt": "Começar a jogar"
    },
    {
        "en": "Works with any eye tracker that clicks the mouse where you look.",
        "es": "Funciona con cualquier seguidor ocular que haga clic con el ratón donde miras.",
        "fr": "Fonctionne avec tout système de suivi du regard qui clique avec la souris là où vous regardez.",
        "de": "Funktioniert mit jeder Augensteuerung, die dort mit der Maus klickt, wohin Sie schauen.",
        "it": "Funziona con qualsiasi puntatore oculare che fa clic con il mouse dove guardi.",
        "pt": "Funciona com qualquer rastreador ocular que clique com o mouse onde você olha."
    },
    {
        "en": "Chess was made for the mind.",
        "es": "El ajedrez se hizo para la mente.",
        "fr": "Les échecs sont faits pour l'esprit.",
        "de": "Schach ist für den Geist gemacht.",
        "it": "Gli scacchi sono fatti per la mente.",
        "pt": "O xadrez foi feito para a mente."
    },
    {
        "en": "ALS and other conditions take so much. But they can't take the ability to think three moves ahead, to see a combination, to outplay an opponent. Chess belongs to the mind, and the mind doesn't stop.",
        "es": "La ELA y otras enfermedades quitan mucho. Pero no pueden quitar la capacidad de pensar tres jugadas por delante, de ver una combinación, de superar a un rival. El ajedrez pertenece a la mente, y la mente no se detiene.",
        "fr": "La SLA et d'autres maladies prennent beaucoup. Mais elles ne peuvent pas prendre la capacité de penser trois coups à l'avance, de voir une combinaison, de surpasser un adversaire. Les échecs appartiennent à l'esprit, et l'esprit ne s'arrête pas.",
        "de": "ALS und andere Erkrankungen nehmen so viel. Aber sie nehmen nicht die Fähigkeit, drei Züge vorauszudenken, eine Kombination zu sehen, einen Gegner zu überspielen. Schach gehört dem Geist, und der Geist hört nicht auf.",
        "it": "La SLA e altre malattie tolgono tanto. Ma non possono togliere la capacità di pensare tre mosse avanti, di vedere una combinazione, di superare un avversario. Gli scacchi appartengono alla mente, e la mente non si ferma.",
        "pt": "A ELA e outras doenças tiram muito. Mas não conseguem tirar a capacidade de pensar três lances à frente, de ver uma combinação, de superar um adversário. O xadrez pertence à mente, e a mente não para."
    },
    {
        "en": "What stops is the ability to reach the board, to click the mouse, to tap the screen. That's the problem EyeGaze Chess solves.",
        "es": "Lo que se detiene es la capacidad de alcanzar el tablero, de hacer clic con el ratón, de tocar la pantalla. Ese es el problema que resuelve EyeGaze Chess.",
        "fr": "Ce qui s'arrête, c'est la capacité d'atteindre l'échiquier, de cliquer avec la souris, de toucher l'écran. C'est le problème que résout EyeGaze Chess.",
        "de": "Was aufhört, ist die Fähigkeit, das Brett zu erreichen, mit der Maus zu klicken, den Bildschirm zu berühren. Dieses Problem löst EyeGaze Chess.",
        "it": "Quello che si ferma è la capacità di raggiungere la scacchiera, di fare clic con il mouse, di toccare lo schermo. È il problema che EyeGaze Chess risolve.",
        "pt": "O que para é a capacidade de alcançar o tabuleiro, de clicar com o mouse, de tocar na tela. Esse é o problema que o EyeGaze Chess resolve."
    },
    {
        "en": "Henry Feldman has spent years making chess accessible, first with Verbal Chess, chess played by voice for blind players and players who can't use their hands. EyeGaze Chess is the next step.",
        "es": "Henry Feldman lleva años haciendo accesible el ajedrez, primero con Verbal Chess, ajedrez jugado con la voz para jugadores ciegos y para quienes no pueden usar las manos. EyeGaze Chess es el siguiente paso.",
        "fr": "Henry Feldman rend les échecs accessibles depuis des années, d'abord avec Verbal Chess, les échecs joués à la voix pour les joueurs aveugles et ceux qui ne peuvent pas utiliser leurs mains. EyeGaze Chess est l'étape suivante.",
        "de": "Henry Feldman macht Schach seit Jahren zugänglich, zuerst mit Verbal Chess, Schach per Stimme für blinde Spieler und für Spieler, die ihre Hände nicht benutzen können. EyeGaze Chess ist der nächste Schritt.",
        "it": "Henry Feldman rende gli scacchi accessibili da anni, prima con Verbal Chess, scacchi giocati con la voce per giocatori ciechi e per chi non può usare le mani. EyeGaze Chess è il passo successivo.",
        "pt": "Henry Feldman passou anos tornando o xadrez acessível, primeiro com o Verbal Chess, xadrez jogado por voz para jogadores cegos e para quem não pode usar as mãos. O EyeGaze Chess é o próximo passo."
    },
    {
        "en": "Stay connected. Stay competitive.",
        "es": "Sigue conectado. Sigue compitiendo.",
        "fr": "Restez connecté. Restez compétitif.",
        "de": "Bleiben Sie verbunden. Bleiben Sie im Spiel.",
        "it": "Resta connesso. Resta competitivo.",
        "pt": "Continue conectado. Continue competindo."
    },
    {
        "en": "Play Anyone in the World",
        "es": "Juega con cualquiera en el mundo",
        "fr": "Jouez contre le monde entier",
        "de": "Gegen die ganze Welt spielen",
        "it": "Gioca con chiunque nel mondo",
        "pt": "Jogue com qualquer pessoa no mundo"
    },
    {
        "en": "EyeGaze Chess connects to Lichess.org: millions of players and real opponents around the clock. It is the same Lichess everyone else plays. You need a free Lichess account.",
        "es": "EyeGaze Chess se conecta a Lichess.org: millones de jugadores y rivales reales a cualquier hora. Es el mismo Lichess en el que juegan todos. Necesitas una cuenta gratuita de Lichess.",
        "fr": "EyeGaze Chess se connecte à Lichess.org : des millions de joueurs et de vrais adversaires à toute heure. C'est le même Lichess que celui de tout le monde. Il vous faut un compte Lichess gratuit.",
        "de": "EyeGaze Chess verbindet sich mit Lichess.org: Millionen Spieler und echte Gegner rund um die Uhr. Es ist dasselbe Lichess, auf dem alle spielen. Sie brauchen ein kostenloses Lichess-Konto.",
        "it": "EyeGaze Chess si collega a Lichess.org: milioni di giocatori e avversari veri a ogni ora. È lo stesso Lichess su cui giocano tutti. Serve un account Lichess gratuito.",
        "pt": "O EyeGaze Chess se conecta ao Lichess.org: milhões de jogadores e adversários reais a qualquer hora. É o mesmo Lichess em que todos jogam. Você precisa de uma conta gratuita do Lichess."
    },
    {
        "en": "Play the Computer, Anytime",
        "es": "Juega contra la computadora, a cualquier hora",
        "fr": "Jouez contre l'ordinateur, à toute heure",
        "de": "Gegen den Computer, jederzeit",
        "it": "Gioca contro il computer, a ogni ora",
        "pt": "Jogue contra o computador, a qualquer hora"
    },
    {
        "en": "At 3 in the morning, when sleep won't come but the mind is sharp. Play Stockfish at the level you choose, or Maia, which plays like a person. There is no clock, and nobody is waiting.",
        "es": "A las 3 de la madrugada, cuando el sueño no llega pero la mente está despierta. Juega contra Stockfish en el nivel que elijas, o contra Maia, que juega como una persona. No hay reloj y nadie espera.",
        "fr": "À 3 heures du matin, quand le sommeil ne vient pas mais que l'esprit est vif. Jouez contre Stockfish au niveau de votre choix, ou contre Maia, qui joue comme une personne. Pas de pendule, et personne n'attend.",
        "de": "Um 3 Uhr morgens, wenn der Schlaf nicht kommt, aber der Geist wach ist. Spielen Sie gegen Stockfish in der Stärke Ihrer Wahl oder gegen Maia, die wie ein Mensch spielt. Keine Uhr, und niemand wartet.",
        "it": "Alle 3 di notte, quando il sonno non arriva ma la mente è lucida. Gioca contro Stockfish al livello che scegli, o contro Maia, che gioca come una persona. Non c'è orologio e nessuno aspetta.",
        "pt": "Às 3 da manhã, quando o sono não vem mas a mente está afiada. Jogue contra o Stockfish no nível que escolher, ou contra o Maia, que joga como uma pessoa. Não há relógio e ninguém está esperando."
    },
    {
        "en": "The board problem, solved.",
        "es": "El problema del tablero, resuelto.",
        "fr": "Le problème de l'échiquier, résolu.",
        "de": "Das Problem mit dem Brett, gelöst.",
        "it": "Il problema della scacchiera, risolto.",
        "pt": "O problema do tabuleiro, resolvido."
    },
    {
        "en": "No Small Squares to Hit",
        "es": "Sin casillas pequeñas que acertar",
        "fr": "Pas de petites cases à viser",
        "de": "Keine kleinen Felder zu treffen",
        "it": "Niente piccole case da centrare",
        "pt": "Sem casas pequenas para acertar"
    },
    {
        "en": "You don't click on the board. Your legal moves are big buttons beside it, easy to look at and hold.",
        "es": "No haces clic en el tablero. Tus jugadas legales son botones grandes a su lado, fáciles de mirar y mantener.",
        "fr": "Vous ne cliquez pas sur l'échiquier. Vos coups légaux sont de gros boutons à côté, faciles à regarder et à fixer.",
        "de": "Sie klicken nicht auf das Brett. Ihre erlaubten Züge sind große Tasten daneben, leicht anzusehen und zu halten.",
        "it": "Non fai clic sulla scacchiera. Le tue mosse legali sono grandi pulsanti accanto, facili da guardare e fissare.",
        "pt": "Você não clica no tabuleiro. Seus lances legais são botões grandes ao lado, fáceis de olhar e fixar."
    },
    {
        "en": "Think Without Moving",
        "es": "Piensa sin mover",
        "fr": "Réfléchissez sans jouer",
        "de": "Denken, ohne zu ziehen",
        "it": "Pensa senza muovere",
        "pt": "Pense sem mover"
    },
    {
        "en": "In other programs, staring at the board to think can play a move by accident. Here the board takes no clicks. Look at it as long as you want. When you're ready, look at the move buttons.",
        "es": "En otros programas, mirar fijamente el tablero para pensar puede hacer una jugada por accidente. Aquí el tablero no acepta clics. Míralo todo el tiempo que quieras. Cuando estés listo, mira los botones de jugadas.",
        "fr": "Dans d'autres programmes, fixer l'échiquier pour réfléchir peut jouer un coup par accident. Ici, l'échiquier n'accepte aucun clic. Regardez-le aussi longtemps que vous voulez. Quand vous êtes prêt, regardez les boutons de coups.",
        "de": "In anderen Programmen kann das Anstarren des Bretts beim Nachdenken versehentlich einen Zug ausführen. Hier nimmt das Brett keine Klicks an. Schauen Sie es an, so lange Sie wollen. Wenn Sie bereit sind, schauen Sie auf die Zugtasten.",
        "it": "In altri programmi, fissare la scacchiera per pensare può giocare una mossa per sbaglio. Qui la scacchiera non accetta clic. Guardala quanto vuoi. Quando sei pronto, guarda i pulsanti delle mosse.",
        "pt": "Em outros programas, olhar fixamente para o tabuleiro para pensar pode fazer um lance por acidente. Aqui o tabuleiro não aceita cliques. Olhe para ele o quanto quiser. Quando estiver pronto, olhe para os botões de lances."
    },
    {
        "en": "Never More Than 8 Buttons",
        "es": "Nunca más de 8 botones",
        "fr": "Jamais plus de 8 boutons",
        "de": "Nie mehr als 8 Tasten",
        "it": "Mai più di 8 pulsanti",
        "pt": "Nunca mais de 8 botões"
    },
    {
        "en": "A green button plays its move. A red button opens a smaller set. A move takes 2 or 3 choices, and almost always 3 or fewer. Undo goes back to the first set.",
        "es": "Un botón verde hace su jugada. Un botón rojo abre un grupo más pequeño. Una jugada necesita 2 o 3 elecciones, y casi siempre 3 o menos. Deshacer vuelve al primer grupo.",
        "fr": "Un bouton vert joue son coup. Un bouton rouge ouvre un groupe plus petit. Un coup demande 2 ou 3 choix, et presque toujours 3 ou moins. Annuler revient au premier groupe.",
        "de": "Eine grüne Taste führt ihren Zug aus. Eine rote Taste öffnet eine kleinere Auswahl. Ein Zug braucht 2 oder 3 Schritte, fast immer 3 oder weniger. Rückgängig führt zur ersten Auswahl zurück.",
        "it": "Un pulsante verde gioca la sua mossa. Un pulsante rosso apre un gruppo più piccolo. Una mossa richiede 2 o 3 scelte, e quasi sempre 3 o meno. Annulla torna al primo gruppo.",
        "pt": "Um botão verde faz o seu lance. Um botão vermelho abre um grupo menor. Um lance leva 2 ou 3 escolhas, e quase sempre 3 ou menos. Desfazer volta ao primeiro grupo."
    },
    {
        "en": "Made for eye gaze.",
        "es": "Hecho para la mirada.",
        "fr": "Conçu pour le regard.",
        "de": "Für die Augensteuerung gemacht.",
        "it": "Fatto per lo sguardo.",
        "pt": "Feito para o olhar."
    },
    {
        "en": "Big Tiles and Blocks",
        "es": "Mosaicos y bloques grandes",
        "fr": "Grandes tuiles et grands blocs",
        "de": "Große Kacheln und Blöcke",
        "it": "Riquadri e blocchi grandi",
        "pt": "Blocos e quadros grandes"
    },
    {
        "en": "Every menu is a few big tiles, and every list is big blocks.",
        "es": "Cada menú son unos pocos mosaicos grandes, y cada lista son bloques grandes.",
        "fr": "Chaque menu se compose de quelques grandes tuiles, et chaque liste de grands blocs.",
        "de": "Jedes Menü besteht aus wenigen großen Kacheln, jede Liste aus großen Blöcken.",
        "it": "Ogni menu è fatto di pochi riquadri grandi, e ogni elenco di blocchi grandi.",
        "pt": "Cada menu tem poucos quadros grandes, e cada lista tem blocos grandes."
    },
    {
        "en": "Up and Down Buttons",
        "es": "Botones Arriba y Abajo",
        "fr": "Boutons Haut et Bas",
        "de": "Tasten für Auf und Ab",
        "it": "Pulsanti Su e Giù",
        "pt": "Botões Para cima e Para baixo"
    },
    {
        "en": "Scrolling by eye is very hard. A long list gets big Up and Down buttons on the toolbar.",
        "es": "Desplazarse con la mirada es muy difícil. Una lista larga tiene botones grandes de Arriba y Abajo en la barra.",
        "fr": "Faire défiler avec le regard est très difficile. Une longue liste reçoit de gros boutons Haut et Bas dans la barre.",
        "de": "Mit den Augen zu scrollen ist sehr schwer. Eine lange Liste bekommt große Tasten für Auf und Ab in der Leiste.",
        "it": "Scorrere con lo sguardo è molto difficile. Un elenco lungo ha grandi pulsanti Su e Giù nella barra.",
        "pt": "Rolar com o olhar é muito difícil. Uma lista longa ganha botões grandes Para cima e Para baixo na barra."
    },
    {
        "en": "Done, Always in the Same Corner",
        "es": "Listo, siempre en la misma esquina",
        "fr": "Terminé, toujours dans le même coin",
        "de": "Fertig, immer in derselben Ecke",
        "it": "Fatto, sempre nello stesso angolo",
        "pt": "Concluído, sempre no mesmo canto"
    },
    {
        "en": "The toolbar along the bottom is twice as high, and Done is always its last button.",
        "es": "La barra de abajo es el doble de alta, y Listo es siempre su último botón.",
        "fr": "La barre du bas est deux fois plus haute, et Terminé est toujours son dernier bouton.",
        "de": "Die Leiste unten ist doppelt so hoch, und Fertig ist immer ihre letzte Taste.",
        "it": "La barra in basso è alta il doppio, e Fatto è sempre il suo ultimo pulsante.",
        "pt": "A barra de baixo tem o dobro da altura, e Concluído é sempre o seu último botão."
    },
    {
        "en": "Works With Your Eye Tracker",
        "es": "Funciona con tu seguidor ocular",
        "fr": "Fonctionne avec votre suivi du regard",
        "de": "Funktioniert mit Ihrer Augensteuerung",
        "it": "Funziona con il tuo puntatore oculare",
        "pt": "Funciona com o seu rastreador ocular"
    },
    {
        "en": "It works with any eye tracker that clicks the mouse where you look, such as the Tobii PCEye. It is made for a monitor.",
        "es": "Funciona con cualquier seguidor ocular que haga clic con el ratón donde miras, como el Tobii PCEye. Está hecho para un monitor.",
        "fr": "Il fonctionne avec tout système de suivi du regard qui clique avec la souris là où vous regardez, comme le Tobii PCEye. Il est conçu pour un écran d'ordinateur.",
        "de": "Es funktioniert mit jeder Augensteuerung, die dort mit der Maus klickt, wohin Sie schauen, zum Beispiel dem Tobii PCEye. Es ist für einen Monitor gemacht.",
        "it": "Funziona con qualsiasi puntatore oculare che fa clic con il mouse dove guardi, come il Tobii PCEye. È fatto per un monitor.",
        "pt": "Funciona com qualquer rastreador ocular que clique com o mouse onde você olha, como o Tobii PCEye. É feito para um monitor."
    },
    {
        "en": "EyeGaze Chess is part of Verbal Chess. It is free, with no account.",
        "es": "EyeGaze Chess es parte de Verbal Chess. Es gratis y sin cuenta.",
        "fr": "EyeGaze Chess fait partie de Verbal Chess. Il est gratuit, sans compte.",
        "de": "EyeGaze Chess ist Teil von Verbal Chess. Es ist kostenlos und ohne Konto.",
        "it": "EyeGaze Chess fa parte di Verbal Chess. È gratis e senza account.",
        "pt": "O EyeGaze Chess faz parte do Verbal Chess. É grátis e sem conta."
    },
    {
        "en": "Tell Henry How It Works for You",
        "es": "Cuéntale a Henry cómo te funciona",
        "fr": "Dites à Henry comment cela marche pour vous",
        "de": "Sagen Sie Henry, wie es für Sie funktioniert",
        "it": "Di' a Henry come funziona per te",
        "pt": "Conte ao Henry como funciona para você"
    },
    {
        "en": "EyeGaze Chess is new here. If something is hard to do by eye, please write. It helps.",
        "es": "EyeGaze Chess es nuevo aquí. Si algo es difícil de hacer con la mirada, por favor escribe. Ayuda.",
        "fr": "EyeGaze Chess est nouveau ici. Si quelque chose est difficile à faire avec le regard, écrivez-nous. Cela aide.",
        "de": "EyeGaze Chess ist hier neu. Wenn etwas mit den Augen schwer zu tun ist, schreiben Sie bitte. Das hilft.",
        "it": "EyeGaze Chess è nuovo qui. Se qualcosa è difficile da fare con lo sguardo, scrivi. Aiuta.",
        "pt": "O EyeGaze Chess é novo aqui. Se algo for difícil de fazer com o olhar, por favor escreva. Ajuda."
    },
    {
        "en": "Send Email",
        "es": "Enviar correo",
        "fr": "Envoyer un e-mail",
        "de": "E-Mail senden",
        "it": "Invia email",
        "pt": "Enviar e-mail"
    },
    {
        "en": "Two eyes on either side of a glowing chess king",
        "es": "Dos ojos a cada lado de un rey de ajedrez que brilla",
        "fr": "Deux yeux de part et d'autre d'un roi d'échecs lumineux",
        "de": "Zwei Augen links und rechts von einem leuchtenden Schachkönig",
        "it": "Due occhi ai lati di un re degli scacchi luminoso",
        "pt": "Dois olhos, um de cada lado de um rei de xadrez brilhante"
    },
    {
        "en": "EyeGaze Overview",
        "es": "Sobre EyeGaze",
        "fr": "À propos d'EyeGaze",
        "de": "Über EyeGaze",
        "it": "Informazioni su EyeGaze",
        "pt": "Sobre o EyeGaze"
    },
    {
        "en": "First steps, books, exercises and endgames",
        "es": "Primeros pasos, libros, ejercicios y finales",
        "fr": "Premiers pas, livres, exercices et finales",
        "de": "Erste Schritte, Bücher, Übungen und Endspiele",
        "it": "Primi passi, libri, esercizi e finali",
        "pt": "Primeiros passos, livros, exercícios e finais"
    },
    {
        "en": "What it is and how it works",
        "es": "Qué es y cómo funciona",
        "fr": "Ce que c'est et comment ça marche",
        "de": "Was es ist und wie es funktioniert",
        "it": "Cos'è e come funziona",
        "pt": "O que é e como funciona"
    },
    {
        "en": "Beginner's Guide to Chess",
        "es": "Guía de ajedrez para principiantes",
        "fr": "Guide d'échecs pour débutants",
        "de": "Schach für Anfänger: der Leitfaden",
        "it": "Guida agli scacchi per principianti",
        "pt": "Guia de xadrez para iniciantes"
    },
    {
        "en": "Beginner's Guide",
        "es": "Guía para principiantes",
        "fr": "Guide du débutant",
        "de": "Leitfaden für Anfänger",
        "it": "Guida per principianti",
        "pt": "Guia para iniciantes"
    },
    {
        "en": "New to chess? Start here",
        "es": "¿Nuevo en el ajedrez? Empieza aquí",
        "fr": "Vous débutez aux échecs ? Commencez ici",
        "de": "Neu beim Schach? Hier anfangen",
        "it": "Nuovo agli scacchi? Inizia qui",
        "pt": "Novo no xadrez? Comece aqui"
    },
    {
        "en": "This interactive guide will take you from only being able to recognize a chessboard to winning games against your fellow beginners. Analysis of millions of beginner games has informed this beginner's guide.",
        "es": "Esta guía interactiva te llevará de saber solo reconocer un tablero de ajedrez a ganar partidas contra otros principiantes. Está basada en el análisis de millones de partidas de principiantes.",
        "fr": "Ce guide interactif vous mènera du simple fait de reconnaître un échiquier à des parties gagnées contre d'autres débutants. Il s'appuie sur l'analyse de millions de parties de débutants.",
        "de": "Dieser interaktive Leitfaden bringt dich von dem Punkt, an dem du gerade einmal ein Schachbrett erkennst, zu gewonnenen Partien gegen andere Anfänger. Er beruht auf der Auswertung von Millionen Anfängerpartien.",
        "it": "Questa guida interattiva ti porterà dal saper solo riconoscere una scacchiera al vincere partite contro altri principianti. Si basa sull'analisi di milioni di partite di principianti.",
        "pt": "Este guia interativo vai levar você de só saber reconhecer um tabuleiro de xadrez a ganhar partidas contra outros iniciantes. Ele se baseia na análise de milhões de partidas de iniciantes."
    },
    {
        "en": "You are here",
        "es": "Estás aquí",
        "fr": "Vous êtes ici",
        "de": "Du bist hier",
        "it": "Sei qui",
        "pt": "Você está aqui"
    },
    {
        "en": "The Board",
        "es": "El tablero",
        "fr": "Le plateau",
        "de": "Das Brett",
        "it": "La scacchiera",
        "pt": "O tabuleiro"
    },
    {
        "en": "Check & Checkmate",
        "es": "Jaque y jaque mate",
        "fr": "Échec & échec et mat",
        "de": "Schach & Schachmatt",
        "it": "Scacco & scacco matto",
        "pt": "Xeque & xeque-mate"
    },
    {
        "en": "First Checkmates",
        "es": "Primeros jaques mate",
        "fr": "Premiers mats",
        "de": "Erste Mattbilder",
        "it": "Primo scacco matto",
        "pt": "Primeiro xeque-mate"
    },
    {
        "en": "Loose Pieces",
        "es": "Piezas sueltas",
        "fr": "Pièces sans défense",
        "de": "Ungedeckte Figuren",
        "it": "Pezzi indifesi",
        "pt": "Peças soltas"
    },
    {
        "en": "Starting a Game",
        "es": "Iniciar una partida",
        "fr": "Commencer une partie",
        "de": "Eine Partie starten",
        "it": "Inizia una partita",
        "pt": "Iniciar uma partida"
    },
    {
        "en": "Pins, Skewers & Forks",
        "es": "Clavadas, enfiladas y horquillas",
        "fr": "Clouages, enfilades & fourchettes",
        "de": "Fesselungen, Spieße & Gabeln",
        "it": "Inchiodature, infilate & forchette",
        "pt": "Cravadas, espetos & garfos"
    },
    {
        "en": "Whole Games",
        "es": "Partidas enteras",
        "fr": "Parties entières",
        "de": "Ganze Partien",
        "it": "Partite intere",
        "pt": "Partidas inteiras"
    },
    {
        "en": "More below",
        "es": "Más abajo",
        "fr": "La suite plus bas",
        "de": "Mehr weiter unten",
        "it": "Altro più in basso",
        "pt": "Mais abaixo"
    },
    {
        "en": "Combined: Middle Game & Final Result",
        "es": "Combinado: medio juego y resultado final",
        "fr": "Combiné : milieu de partie et résultat final",
        "de": "Kombiniert: Mittelspiel & Endergebnis",
        "it": "Combinato: mediogioco e risultato finale",
        "pt": "Combinado: meio-jogo e resultado final"
    },
    {
        "en": "Behind at move 15",
        "es": "Por detrás en la jugada 15",
        "fr": "En retard au coup 15",
        "de": "Im Nachteil bei Zug 15",
        "it": "In svantaggio alla mossa 15",
        "pt": "Atrás no lance 15"
    },
    {
        "en": "Level at move 15",
        "es": "Igualado en la jugada 15",
        "fr": "À égalité au coup 15",
        "de": "Ausgeglichen bei Zug 15",
        "it": "In parità alla mossa 15",
        "pt": "Igual no lance 15"
    },
    {
        "en": "Ahead at move 15",
        "es": "Por delante en la jugada 15",
        "fr": "En avance au coup 15",
        "de": "Im Vorteil bei Zug 15",
        "it": "In vantaggio alla mossa 15",
        "pt": "À frente no lance 15"
    },
    {
        "en": "Number: % then won",
        "es": "Número: % ganado después",
        "fr": "Nombre : % gagné ensuite",
        "de": "Zahl: % danach gewonnen",
        "it": "Numero: % poi vinto",
        "pt": "Número: % ganho depois"
    },
    {
        "en": "then won",
        "es": "ganado después",
        "fr": "gagné ensuite",
        "de": "danach gewonnen",
        "it": "poi vinto",
        "pt": "ganho depois"
    },
    {
        "en": "A structured guide, from your first look at the board to winning games against other beginners.",
        "es": "Una guía estructurada, desde tu primera mirada al tablero hasta ganar partidas contra otros principiantes.",
        "fr": "Un guide structuré, de votre premier regard sur l'échiquier aux parties gagnées contre d'autres débutants.",
        "de": "Ein Leitfaden mit Aufbau, vom ersten Blick aufs Brett bis zu gewonnenen Partien gegen andere Anfänger.",
        "it": "Una guida strutturata, dal tuo primo sguardo alla scacchiera alle partite vinte contro altri principianti.",
        "pt": "Um guia estruturado, do seu primeiro olhar para o tabuleiro até ganhar partidas contra outros iniciantes."
    },
    {
        "en": "This guide is new and still growing. Your comments are welcome: see Stay in Touch on the Preferences menu.",
        "es": "Esta guía es nueva y sigue creciendo. Tus comentarios son bienvenidos: mira Mantente en contacto en el menú Preferencias.",
        "fr": "Ce guide est nouveau et continue de grandir. Vos commentaires sont les bienvenus : voyez Restons en contact dans le menu Préférences.",
        "de": "Dieser Leitfaden ist neu und wächst noch. Deine Anmerkungen sind willkommen: siehe In Kontakt bleiben im Menü Einstellungen.",
        "it": "Questa guida è nuova e sta ancora crescendo. I tuoi commenti sono benvenuti: vedi Restiamo in contatto nel menu Preferenze.",
        "pt": "Este guia é novo e ainda está crescendo. Seus comentários são bem-vindos: veja Fique em contacto no menu Preferências."
    },
    {
        "en": "This chapter is for discovering the idea. To practice it on positions from real games, More Learning has Free Pieces, under Exercises.",
        "es": "Este capítulo es para descubrir la idea. Para practicarla con posiciones de partidas reales, Más aprendizaje tiene Piezas libres, en Ejercicios.",
        "fr": "Ce chapitre sert à découvrir l'idée. Pour la pratiquer sur des positions de vraies parties, Plus d'apprentissage propose Pièces libres, dans Exercices.",
        "de": "Dieses Kapitel ist dazu da, die Idee zu entdecken. Zum Üben an Stellungen aus echten Partien gibt es unter Mehr lernen die Freien Figuren, bei den Übungen.",
        "it": "Questo capitolo serve a scoprire l'idea. Per esercitarti su posizioni di partite vere, Altro da imparare ha Pezzi liberi, negli Esercizi.",
        "pt": "Este capítulo é para descobrir a ideia. Para praticá-la em posições de partidas reais, Mais aprendizagem tem Peças livres, em Exercícios."
    },
    {
        "en": "Go to Free Pieces",
        "es": "Ir a Piezas libres",
        "fr": "Aller à Pièces libres",
        "de": "Zu den Freien Figuren",
        "it": "Vai a Pezzi liberi",
        "pt": "Ir para Peças livres"
    },
    {
        "en": "That is the end of the guide. More Learning is the place to practice: exercises, endgames, books and your own games.",
        "es": "Ese es el final de la guía. Más aprendizaje es el lugar para practicar: ejercicios, finales, libros y tus propias partidas.",
        "fr": "C'est la fin du guide. Plus d'apprentissage est l'endroit où s'exercer : exercices, finales, livres et vos propres parties.",
        "de": "Das ist das Ende des Leitfadens. Mehr lernen ist der Ort zum Üben: Übungen, Endspiele, Bücher und deine eigenen Partien.",
        "it": "Questa è la fine della guida. Altro da imparare è il posto per esercitarsi: esercizi, finali, libri e le tue partite.",
        "pt": "Esse é o fim do guia. Mais aprendizagem é o lugar para praticar: exercícios, finais, livros e as suas partidas."
    },
    {
        "en": "Go to More Learning",
        "es": "Ir a Más aprendizaje",
        "fr": "Aller à Plus d'apprentissage",
        "de": "Zu Mehr lernen",
        "it": "Vai ad Altro da imparare",
        "pt": "Ir para Mais aprendizagem"
    },
    {
        "en": "Install App & Terms of Service",
        "es": "Instalar la app y condiciones del servicio",
        "fr": "Installer l'appli & conditions d'utilisation",
        "de": "App installieren & Nutzungsbedingungen",
        "it": "Installa l'app & termini di servizio",
        "pt": "Instalar o app & termos de serviço"
    },
    {
        "en": "Ending the game",
        "es": "Terminando la partida",
        "fr": "Fin de la partie",
        "de": "Die Partie wird beendet",
        "it": "Fine della partita",
        "pt": "Encerrando a partida"
    },
    {
        "en": "Not ended. The game goes on.",
        "es": "No ha terminado. La partida continúa.",
        "fr": "Pas terminée. La partie continue.",
        "de": "Nicht beendet. Die Partie geht weiter.",
        "it": "Non terminata. La partita continua.",
        "pt": "Não foi encerrada. A partida continua."
    },
    {
        "en": "Resigning",
        "es": "Abandonando",
        "fr": "Abandon",
        "de": "Aufgabe",
        "it": "Abbandono",
        "pt": "Desistindo"
    },
    {
        "en": "Aborting the game",
        "es": "Abortando la partida",
        "fr": "Annulation de la partie",
        "de": "Die Partie wird abgebrochen",
        "it": "Partita interrotta",
        "pt": "Abortando a partida"
    },
    {
        "en": "Not resigned. The game goes on.",
        "es": "No has abandonado. La partida continúa.",
        "fr": "Pas d'abandon. La partie continue.",
        "de": "Nicht aufgegeben. Die Partie geht weiter.",
        "it": "Non hai abbandonato. La partita continua.",
        "pt": "Você não desistiu. A partida continua."
    },
    {
        "en": "Not aborted. The game goes on.",
        "es": "No se ha abortado. La partida continúa.",
        "fr": "Pas d'annulation. La partie continue.",
        "de": "Nicht abgebrochen. Die Partie geht weiter.",
        "it": "Non interrotta. La partita continua.",
        "pt": "Não foi abortada. A partida continua."
    },
    {
        "en": "That was not accepted. The game goes on.",
        "es": "No fue aceptado. La partida continúa.",
        "fr": "Cela n'a pas été accepté. La partie continue.",
        "de": "Das wurde nicht angenommen. Die Partie geht weiter.",
        "it": "Non è stato accettato. La partita continua.",
        "pt": "Não foi aceito. A partida continua."
    },
    {
        "en": "Regular Text",
        "es": "Texto normal",
        "fr": "Texte normal",
        "de": "Normaler Text",
        "it": "Testo normale",
        "pt": "Texto normal"
    },
    {
        "en": "Substack Archive",
        "es": "Archivo de Substack",
        "fr": "Archives Substack",
        "de": "Substack-Archiv",
        "it": "Archivio Substack",
        "pt": "Arquivo do Substack"
    },
    {
        "en": "Play Online: Lichess",
        "es": "Jugar online: Lichess",
        "fr": "Jouer en ligne : Lichess",
        "de": "Online spielen: Lichess",
        "it": "Gioca online: Lichess",
        "pt": "Jogar online: Lichess"
    },
    {
        "en": "More Learning & My Games",
        "es": "Más aprendizaje y mis partidas",
        "fr": "Plus d'apprentissage & mes parties",
        "de": "Mehr lernen & meine Partien",
        "it": "Altro da imparare & le mie partite",
        "pt": "Mais aprendizagem & as minhas partidas"
    },
    {
        "en": "Teaching a child? There are two versions for ages 6 to 9.",
        "es": "¿Enseñas a un niño? Hay dos versiones para edades de 6 a 9 años.",
        "fr": "Vous apprenez à un enfant ? Il y a deux versions pour les 6 à 9 ans.",
        "de": "Du bringst es einem Kind bei? Es gibt zwei Versionen für 6- bis 9-Jährige.",
        "it": "Insegni a un bambino? Ci sono due versioni per i 6-9 anni.",
        "pt": "Ensinando uma criança? Há duas versões para idades de 6 a 9 anos."
    },
    {
        "en": "a pond, all tapping",
        "es": "un estanque, todo con toques",
        "fr": "une mare, tout au toucher",
        "de": "ein Teich, alles durch Tippen",
        "it": "uno stagno, tutto a tocchi",
        "pt": "um lago, tudo com toques"
    },
    {
        "en": "these screens, with kids' words",
        "es": "estas pantallas, con palabras para niños",
        "fr": "ces écrans, avec des mots d'enfants",
        "de": "diese Bildschirme, mit Kinderworten",
        "it": "queste schermate, con parole per bambini",
        "pt": "estes ecrãs, com palavras para crianças"
    },
    {
        "en": "turn off",
        "es": "desactivar",
        "fr": "désactiver",
        "de": "ausschalten",
        "it": "disattiva",
        "pt": "desativar"
    },
    {
        "en": "Next: X",
        "es": "Siguiente: X",
        "fr": "Ensuite : X",
        "de": "Als Nächstes: X",
        "it": "Poi: X",
        "pt": "A seguir: X"
    },
    {
        "en": "Next chapter: X. It begins with: Y",
        "es": "Siguiente capítulo: X. Empieza con: Y",
        "fr": "Chapitre suivant : X. Il commence par : Y",
        "de": "Nächstes Kapitel: X. Es beginnt mit: Y",
        "it": "Prossimo capitolo: X. Comincia con: Y",
        "pt": "Próximo capítulo: X. Começa com: Y"
    },
    {
        "en": "Right!",
        "es": "¡Bien!",
        "fr": "Juste !",
        "de": "Richtig!",
        "it": "Giusto!",
        "pt": "Certo!"
    },
    {
        "en": "Excellent!",
        "es": "¡Excelente!",
        "fr": "Excellent !",
        "de": "Ausgezeichnet!",
        "it": "Eccellente!",
        "pt": "Excelente!"
    },
    {
        "en": "Well done!",
        "es": "¡Bien hecho!",
        "fr": "Bien joué !",
        "de": "Gut gemacht!",
        "it": "Ben fatto!",
        "pt": "Muito bem!"
    },
    {
        "en": "That's it!",
        "es": "¡Eso es!",
        "fr": "C'est ça !",
        "de": "Genau!",
        "it": "Proprio così!",
        "pt": "É isso!"
    },
    {
        "en": "You've got it!",
        "es": "¡Lo tienes!",
        "fr": "Vous l'avez !",
        "de": "Du hast es!",
        "it": "Ci sei!",
        "pt": "Você conseguiu!"
    },
    {
        "en": "Good!",
        "es": "¡Bueno!",
        "fr": "Bien !",
        "de": "Gut!",
        "it": "Bene!",
        "pt": "Bom!"
    },
    {
        "en": "That's X.",
        "es": "Es X.",
        "fr": "C'est X.",
        "de": "Das ist X.",
        "it": "È X.",
        "pt": "É X."
    },
    {
        "en": "Why learn the names of the squares? It's how everyone describes moves.",
        "es": "¿Por qué aprender los nombres de las casillas? Así es como todo el mundo describe las jugadas.",
        "fr": "Pourquoi apprendre les noms des cases ? C'est ainsi que tout le monde décrit les coups.",
        "de": "Warum die Namen der Felder lernen? So beschreiben alle die Züge.",
        "it": "Perché imparare i nomi delle case? È così che tutti descrivono le mosse.",
        "pt": "Por que aprender os nomes das casas? É assim que todo mundo descreve os lances."
    },
    {
        "en": "Why learn notation? It's how everyone describes moves.",
        "es": "¿Por qué aprender la notación? Así es como todo el mundo describe las jugadas.",
        "fr": "Pourquoi apprendre la notation ? C'est ainsi que tout le monde décrit les coups.",
        "de": "Warum die Notation lernen? So beschreiben alle die Züge.",
        "it": "Perché imparare la notazione? È così che tutti descrivono le mosse.",
        "pt": "Por que aprender a notação? É assim que todo mundo descreve os lances."
    }
]

/*

LAST STRING

*/
export function getLanguageString(languageInUse) {
  //console.log("JSON COUNT ",rawJson.length)
  return ([rawJson,phraseJson])
}

export function getCompleteWordlist() {
  return (completeWordlist.join(" "))
}
