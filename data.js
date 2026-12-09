/*
 * Wortschatz für "Léiere mam Leo" – Luxemburgisch für Anfängerinnen (4. Klasse)
 *
 * Jedes Element:
 *   id  – eindeutige Kennung, zugleich Name der Audiodatei: audio/<id>.mp3
 *   lb  – luxemburgischer Text (wird gesprochen und klein angezeigt)
 *   pt  – portugiesische Hilfe (nur auf Wunsch sichtbar)
 *   pic – Bild (Emoji)
 *
 * Bitte die luxemburgischen Texte von einer Lehrkraft gegenlesen lassen,
 * bevor die Audiodateien erzeugt werden.
 */
const TOPICS = [
  {
    id: "moien", lb: "Moien!", pt: "Olá! – Cumprimentar e apresentar-me",
    pic: "👋", color: "#ff8a65",
    items: [
      { id: "moien",          lb: "Moien!",                 pt: "Olá! / Bom dia!",            pic: "👋" },
      { id: "aeddi",          lb: "Äddi!",                  pt: "Adeus!",                     pic: "🚪" },
      { id: "merci",          lb: "Merci!",                 pt: "Obrigada!",                  pic: "🙏" },
      { id: "wann_ech_gelift",lb: "Wann ech gelift.",       pt: "Por favor.",                 pic: "🤲" },
      { id: "jo",             lb: "Jo.",                    pt: "Sim.",                       pic: "👍" },
      { id: "neen",           lb: "Neen.",                  pt: "Não.",                       pic: "👎" },
      { id: "wei_heescht_du", lb: "Wéi heescht du?",        pt: "Como te chamas?",            pic: "❓" },
      { id: "ech_heeschen",   lb: "Ech heeschen Ana.",      pt: "Chamo-me Ana.",              pic: "🙋‍♀️" },
      { id: "wei_geet_et",    lb: "Wéi geet et?",           pt: "Como estás?",                pic: "🤔" },
      { id: "et_geet_gutt",   lb: "Et geet mer gutt.",      pt: "Estou bem.",                 pic: "😊" },
      { id: "ech_si_midd",    lb: "Ech si midd.",           pt: "Estou cansada.",             pic: "😴" },
      { id: "ech_sinn_traureg",lb: "Ech sinn traureg.",     pt: "Estou triste.",              pic: "😢" },
      { id: "nein_joer",      lb: "Ech sinn néng Joer al.", pt: "Tenho nove anos.",           pic: "🎂" },
      { id: "portugal",       lb: "Ech kommen aus Portugal.", pt: "Venho de Portugal.",       pic: "🇵🇹" }
    ]
  },
  {
    id: "schoul", lb: "An der Schoul", pt: "Na escola",
    pic: "🏫", color: "#4fc3f7",
    items: [
      { id: "schoultaesch",  lb: "d'Schoultäsch",           pt: "a mochila",                  pic: "🎒" },
      { id: "blaistest",     lb: "de Bläistëft",            pt: "o lápis",                    pic: "✏️" },
      { id: "buch",          lb: "d'Buch",                  pt: "o livro",                    pic: "📕" },
      { id: "scheier",       lb: "d'Schéier",               pt: "a tesoura",                  pic: "✂️" },
      { id: "lineal",        lb: "d'Lineal",                pt: "a régua",                    pic: "📏" },
      { id: "dafel",         lb: "d'Tafel",                 pt: "o quadro",                   pic: "🧑‍🏫" },
      { id: "setz_dech",     lb: "Sëtz dech!",              pt: "Senta-te!",                  pic: "🪑" },
      { id: "lauschter",     lb: "Lauschter!",              pt: "Ouve!",                      pic: "👂" },
      { id: "kuck",          lb: "Kuck!",                   pt: "Olha!",                      pic: "👀" },
      { id: "sief_roueg",    lb: "Sief roueg!",             pt: "Fica calada!",               pic: "🤫" },
      { id: "paus",          lb: "Et ass Paus!",            pt: "É o intervalo!",             pic: "⚽" },
      { id: "toilette",      lb: "Däerf ech op d'Toilette goen?", pt: "Posso ir à casa de banho?", pic: "🚻" },
      { id: "verstinn_net",  lb: "Ech verstinn net.",       pt: "Não percebo.",               pic: "🤷‍♀️" },
      { id: "hellef",        lb: "Ech brauch Hëllef.",      pt: "Preciso de ajuda.",          pic: "🆘" }
    ]
  },
  {
    id: "zuelen", lb: "Zuelen", pt: "Números",
    pic: "🔢", color: "#ba68c8",
    items: [
      { id: "z1",  lb: "eent",   pt: "um",     pic: "1️⃣" },
      { id: "z2",  lb: "zwee",   pt: "dois",   pic: "2️⃣" },
      { id: "z3",  lb: "dräi",   pt: "três",   pic: "3️⃣" },
      { id: "z4",  lb: "véier",  pt: "quatro", pic: "4️⃣" },
      { id: "z5",  lb: "fënnef", pt: "cinco",  pic: "5️⃣" },
      { id: "z6",  lb: "sechs",  pt: "seis",   pic: "6️⃣" },
      { id: "z7",  lb: "siwen",  pt: "sete",   pic: "7️⃣" },
      { id: "z8",  lb: "aacht",  pt: "oito",   pic: "8️⃣" },
      { id: "z9",  lb: "néng",   pt: "nove",   pic: "9️⃣" },
      { id: "z10", lb: "zéng",   pt: "dez",    pic: "🔟" }
    ]
  },
  {
    id: "faarwen", lb: "Faarwen", pt: "Cores",
    pic: "🎨", color: "#ffd54f",
    items: [
      { id: "rout",     lb: "rout",     pt: "vermelho", pic: "🔴" },
      { id: "blo",      lb: "blo",      pt: "azul",     pic: "🔵" },
      { id: "giel",     lb: "giel",     pt: "amarelo",  pic: "🟡" },
      { id: "greng",    lb: "gréng",    pt: "verde",    pic: "🟢" },
      { id: "schwaarz", lb: "schwaarz", pt: "preto",    pic: "⚫" },
      { id: "waiss",    lb: "wäiss",    pt: "branco",   pic: "⚪" },
      { id: "orange",   lb: "orange",   pt: "laranja",  pic: "🟠" },
      { id: "brong",    lb: "brong",    pt: "castanho", pic: "🟤" },
      { id: "mof",      lb: "mof",      pt: "roxo",     pic: "🟣" }
    ]
  },
  {
    id: "kierper", lb: "Mäi Kierper", pt: "O meu corpo",
    pic: "🧍‍♀️", color: "#f06292",
    items: [
      { id: "kapp",   lb: "de Kapp",    pt: "a cabeça", pic: "🙂" },
      { id: "aen",    lb: "d'Aen",      pt: "os olhos", pic: "👀" },
      { id: "nues",   lb: "d'Nues",     pt: "o nariz",  pic: "👃" },
      { id: "mond",   lb: "de Mond",    pt: "a boca",   pic: "👄" },
      { id: "ouer",   lb: "d'Ouer",     pt: "a orelha", pic: "👂" },
      { id: "hoer",   lb: "d'Hoer",     pt: "o cabelo", pic: "💇‍♀️" },
      { id: "hand",   lb: "d'Hand",     pt: "a mão",    pic: "✋" },
      { id: "fouss",  lb: "de Fouss",   pt: "o pé",     pic: "🦶" },
      { id: "been",   lb: "d'Been",     pt: "a perna",  pic: "🦵" },
      { id: "aarm",   lb: "den Aarm",   pt: "o braço",  pic: "💪" }
    ]
  },
  {
    id: "famill", lb: "Meng Famill", pt: "A minha família",
    pic: "👨‍👩‍👧", color: "#81c784",
    items: [
      { id: "mamm",       lb: "d'Mamm",        pt: "a mãe",     pic: "👩" },
      { id: "papp",       lb: "de Papp",       pt: "o pai",     pic: "👨" },
      { id: "brudder",    lb: "de Brudder",    pt: "o irmão",   pic: "👦" },
      { id: "schwester",  lb: "d'Schwëster",   pt: "a irmã",    pic: "👧" },
      { id: "bomi",       lb: "d'Bomi",        pt: "a avó",     pic: "👵" },
      { id: "bopi",       lb: "de Bopi",       pt: "o avô",     pic: "👴" },
      { id: "puppelchen", lb: "d'Puppelchen", pt: "o bebé",    pic: "👶" },
      { id: "famill",     lb: "d'Famill",      pt: "a família", pic: "👨‍👩‍👧‍👦" }
    ]
  },
  {
    id: "iessen", lb: "Iessen an Drénken", pt: "Comer e beber",
    pic: "🍎", color: "#ffb74d",
    items: [
      { id: "brout",      lb: "d'Brout",       pt: "o pão",       pic: "🍞" },
      { id: "kees",       lb: "de Kéis",       pt: "o queijo",    pic: "🧀" },
      { id: "apel",       lb: "den Apel",      pt: "a maçã",      pic: "🍎" },
      { id: "banann",     lb: "d'Banann",      pt: "a banana",    pic: "🍌" },
      { id: "waasser",    lb: "d'Waasser",     pt: "a água",      pic: "💧" },
      { id: "mellech",    lb: "d'Mëllech",     pt: "o leite",     pic: "🥛" },
      { id: "ee",         lb: "d'Ee",          pt: "o ovo",       pic: "🥚" },
      { id: "kuch",       lb: "de Kuch",       pt: "o bolo",      pic: "🍰" },
      { id: "zopp",       lb: "d'Zopp",        pt: "a sopa",      pic: "🍲" },
      { id: "honger",     lb: "Ech hunn Honger.",  pt: "Tenho fome.",   pic: "🤤" },
      { id: "duuscht",    lb: "Ech hunn Duuscht.", pt: "Tenho sede.",   pic: "🥤" },
      { id: "schmaacht",  lb: "Et schmaacht gutt!", pt: "Está delicioso!", pic: "😋" }
    ]
  },
  {
    id: "deieren", lb: "Déieren", pt: "Animais",
    pic: "🐶", color: "#a1887f",
    items: [
      { id: "hond",    lb: "den Hond",   pt: "o cão",      pic: "🐶" },
      { id: "kaz",     lb: "d'Kaz",      pt: "o gato",     pic: "🐱" },
      { id: "paerd",   lb: "d'Päerd",    pt: "o cavalo",   pic: "🐴" },
      { id: "kou",     lb: "d'Kou",      pt: "a vaca",     pic: "🐮" },
      { id: "vull",    lb: "de Vull",    pt: "o pássaro",  pic: "🐦" },
      { id: "fesch",   lb: "de Fësch",   pt: "o peixe",    pic: "🐟" },
      { id: "mous",    lb: "d'Maus",     pt: "o rato",     pic: "🐭" },
      { id: "schof",   lb: "d'Schof",    pt: "a ovelha",   pic: "🐑" },
      { id: "schwain", lb: "d'Schwäin",  pt: "o porco",    pic: "🐷" },
      { id: "leiw",    lb: "de Léiw",    pt: "o leão",     pic: "🦁" }
    ]
  }
];

/* Kurze Sätze, die Leo (das Maskottchen) spricht. */
const UI_PHRASES = [
  { id: "ui_super",    lb: "Super!",                         pt: "Ótimo!" },
  { id: "ui_bravo",    lb: "Bravo!",                         pt: "Muito bem!" },
  { id: "ui_flott",    lb: "Flott gemaach!",                 pt: "Muito bem feito!" },
  { id: "ui_nach_eng", lb: "Probéier nach eng Kéier!",       pt: "Tenta outra vez!" },
  { id: "ui_lauschter",lb: "Lauschter gutt!",                pt: "Ouve com atenção!" },
  { id: "ui_so_et",    lb: "Elo bass du drun. So et!",       pt: "Agora és tu. Diz!" },
  { id: "ui_moien_leo",lb: "Moien! Ech sinn de Leo. Komm, mir léiere Lëtzebuergesch!", pt: "Olá! Eu sou o Leo. Anda, vamos aprender luxemburguês!" }
];
