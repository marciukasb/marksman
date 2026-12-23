export type Lang = 'en' | 'lt';

// Lithuanian nouns take one of three forms depending on the number
function ltPlural(n: number, one: string, few: string, many: string) {
  const lastTwo = n % 100;
  const last = n % 10;
  if (last === 1 && lastTwo !== 11) return one;
  if (last >= 2 && (lastTwo < 11 || lastTwo > 19)) return few;
  return many;
}

const en = {
  loading: 'Loading…',
  cancel: 'Cancel',
  pageTitle: {
    projects: 'Projects',
    newPost: 'New post',
    editPost: 'Edit post',
  },
  projects: {
    heading: 'Projects',
    add: '+ Add project',
    addTitle: 'Add project',
    connect: 'Connect',
    connecting: 'Connecting…',
    remove: 'Remove',
    label: 'Label',
    owner: 'Owner',
    repo: 'Repo',
    pat: 'PAT',
    ownerExample: 'Owner (e.g. marciukasb)',
    repoExample: 'Repo (e.g. EmberInstruments)',
    patLong: 'GitHub PAT',
    confirmRemove: (label: string, waiting: number) =>
      `Remove ${label}?` +
      (waiting > 0
        ? `\n\n${waiting} unsynced post(s) stay saved on this computer and come back when you add this repo again.`
        : ''),
  },
  openError: {
    invalidToken: 'Token is invalid or expired.',
    noAccess: 'Token lacks access — it needs Contents and Actions read/write on this repo.',
    notFound: 'Repo or .cms.json not found. Check the owner and repo name.',
    other: (message: string) => `Could not connect: ${message}`,
  },
  collections: {
    pick: 'Select a collection from the sidebar.',
    changesTitle: 'Not published yet',
    changesHint: 'Saved on this computer. “Waiting to sync” goes live when you press Sync; drafts stay here until you submit them.',
  },
  list: {
    newPost: '+ New post',
    empty: 'No posts yet.',
    loadFailed: 'Failed to load posts from GitHub.',
    edit: 'Edit',
    delete: 'Delete',
    undo: 'Undo',
    discard: 'Discard changes',
    confirmDelete: (title: string) => `Delete "${title}"? It will be removed from the site at the next Sync.`,
    confirmDeleteUnsynced: (title: string) => `Delete "${title}"? It was never synced and can't be recovered.`,
    confirmDiscard: (title: string) => `Discard your unsynced changes to "${title}"?`,
    labels: {
      Live: 'Live',
      Draft: 'Draft',
      'Waiting to sync': 'Waiting to sync',
      'Will be deleted': 'Will be deleted',
    },
  },
  editor: {
    submit: 'Submit',
    saveDraft: 'Save draft',
    preparingPhotos: 'Preparing photos…',
    leaveUnsaved: 'You have unsaved changes. Leave without saving?',
    titleRequired: 'A post needs a title.',
    tooLong: (length: number, max: number) => `Too long: ${length} / ${max} characters.`,
    cantReadLocal: "Couldn't read saved work on this computer. Try reloading the page.",
    loadFailed: 'Failed to load this post from GitHub.',
    cantSave: (message: string) => `Couldn't save on this computer: ${message}`,
  },
  fields: {
    select: '— Select —',
    uploadPhotos: '+ Upload photos',
    dragHere: 'or drag them here',
    dropArea: 'Photo drop area',
    addMore: 'Add more photos',
    photo: (n: number) => `Photo ${n}`,
    cover: 'Cover',
    removePhoto: 'Remove photo',
    moveLeft: 'Move left',
    moveRight: 'Move right',
    galleryHint: 'Drag to change the order. The first photo is the cover. Drop more photos anywhere in this box.',
    preparing: 'Preparing…',
    choosePhoto: 'Choose photo',
    preview: 'preview',
    photoUnreadable: 'Could not read this photo',
  },
  picker: {
    title: 'Insert a photo',
    empty: 'This post has no photos yet.',
    addNew: 'Add new photos…',
  },
  toolbar: {
    insertPhoto: 'Insert photo',
    bold: 'Bold',
    italic: 'Italic',
    heading: 'Subheading',
    link: 'Link',
    quote: 'Quote',
    bulletList: 'List',
    numberedList: 'Numbered list',
    fullscreen: 'Full screen',
  },
  sync: {
    button: 'Sync',
    syncing: 'Syncing…',
    updating: 'Updating the site…',
    failed: 'Last update failed',
    off: 'Saved — site updates are switched off',
    live: 'Everything is live',
    waiting: (n: number) => `${n} ${n === 1 ? 'change' : 'changes'} waiting`,
    failedTryAgain: (message: string) => `Sync failed: ${message}. Nothing was lost — try again.`,
  },
  conflicts: {
    label: 'Sync conflicts',
    title: 'Nothing was synced',
    intro: 'These posts need a decision first. Everything else is still waiting safely.',
    changed: 'was changed on GitHub after you started editing it',
    exists: 'already exists on GitHub',
    deleted: 'was deleted on GitHub',
    useMine: 'Use mine',
    useTheirs: "Use GitHub's",
    later: 'Decide later',
  },
};

export type Messages = typeof en;

const lt: Messages = {
  loading: 'Įkeliama…',
  cancel: 'Atšaukti',
  pageTitle: {
    projects: 'Projektai',
    newPost: 'Naujas įrašas',
    editPost: 'Įrašo taisymas',
  },
  projects: {
    heading: 'Projektai',
    add: '+ Pridėti projektą',
    addTitle: 'Pridėti projektą',
    connect: 'Prisijungti',
    connecting: 'Jungiamasi…',
    remove: 'Pašalinti',
    label: 'Pavadinimas',
    owner: 'Savininkas',
    repo: 'Saugykla',
    pat: 'Prieigos raktas',
    ownerExample: 'Savininkas (pvz., marciukasb)',
    repoExample: 'Saugykla (pvz., GycioBiciukis)',
    patLong: 'GitHub prieigos raktas',
    confirmRemove: (label: string, waiting: number) =>
      `Pašalinti ${label}?` +
      (waiting > 0
        ? `\n\n${waiting} ${ltPlural(waiting, 'nesinchronizuotas įrašas lieka', 'nesinchronizuoti įrašai lieka', 'nesinchronizuotų įrašų lieka')} šiame kompiuteryje ir sugrįš, kai vėl pridėsite šią saugyklą.`
        : ''),
  },
  openError: {
    invalidToken: 'Prieigos raktas neteisingas arba nebegalioja.',
    noAccess: 'Prieigos raktui trūksta teisių: šiai saugyklai reikia Contents ir Actions skaitymo ir rašymo teisių.',
    notFound: 'Nerasta saugykla arba .cms.json. Patikrinkite savininką ir saugyklos pavadinimą.',
    other: (message: string) => `Nepavyko prisijungti: ${message}`,
  },
  collections: {
    pick: 'Pasirinkite skiltį kairėje.',
    changesTitle: 'Dar nepaskelbta',
    changesHint: 'Išsaugota šiame kompiuteryje. Tai, kas „Laukia sinchronizavimo“, bus paskelbta paspaudus „Sinchronizuoti“; juodraščiai lieka čia, kol juos patvirtinsite.',
  },
  list: {
    newPost: '+ Naujas įrašas',
    empty: 'Įrašų dar nėra.',
    loadFailed: 'Nepavyko įkelti įrašų iš GitHub.',
    edit: 'Taisyti',
    delete: 'Ištrinti',
    undo: 'Atšaukti',
    discard: 'Atmesti pakeitimus',
    confirmDelete: (title: string) => `Ištrinti „${title}“? Įrašas dings iš svetainės po kito sinchronizavimo.`,
    confirmDeleteUnsynced: (title: string) => `Ištrinti „${title}“? Jis dar nebuvo sinchronizuotas, todėl jo nebus galima atkurti.`,
    confirmDiscard: (title: string) => `Atmesti nesinchronizuotus „${title}“ pakeitimus?`,
    labels: {
      Live: 'Paskelbtas',
      Draft: 'Juodraštis',
      'Waiting to sync': 'Laukia sinchronizavimo',
      'Will be deleted': 'Bus ištrintas',
    },
  },
  editor: {
    submit: 'Tvirtinti',
    saveDraft: 'Išsaugoti juodraštį',
    preparingPhotos: 'Ruošiamos nuotraukos…',
    leaveUnsaved: 'Turite neišsaugotų pakeitimų. Išeiti jų neišsaugojus?',
    titleRequired: 'Įrašui reikia pavadinimo.',
    tooLong: (length: number, max: number) => `Per ilgas: ${length} / ${max} simbolių.`,
    cantReadLocal: 'Nepavyko perskaityti šiame kompiuteryje išsaugoto darbo. Pabandykite perkrauti puslapį.',
    loadFailed: 'Nepavyko įkelti įrašo iš GitHub.',
    cantSave: (message: string) => `Nepavyko išsaugoti šiame kompiuteryje: ${message}`,
  },
  fields: {
    select: '— Pasirinkite —',
    uploadPhotos: '+ Įkelti nuotraukas',
    dragHere: 'arba nutempkite jas čia',
    dropArea: 'Nuotraukų įkėlimo vieta',
    addMore: 'Pridėti daugiau nuotraukų',
    photo: (n: number) => `Nuotrauka ${n}`,
    cover: 'Viršelis',
    removePhoto: 'Pašalinti nuotrauką',
    moveLeft: 'Perkelti kairėn',
    moveRight: 'Perkelti dešinėn',
    galleryHint: 'Tempkite nuotraukas, kad pakeistumėte tvarką. Pirmoji nuotrauka yra viršelis. Daugiau nuotraukų galite numesti bet kur šiame laukelyje.',
    preparing: 'Ruošiama…',
    choosePhoto: 'Pasirinkti nuotrauką',
    preview: 'peržiūra',
    photoUnreadable: 'Nepavyko perskaityti šios nuotraukos',
  },
  picker: {
    title: 'Įterpti nuotrauką',
    empty: 'Šis įrašas dar neturi nuotraukų.',
    addNew: 'Pridėti naujų nuotraukų…',
  },
  toolbar: {
    insertPhoto: 'Įterpti nuotrauką',
    bold: 'Paryškinti',
    italic: 'Kursyvas',
    heading: 'Paantraštė',
    link: 'Nuoroda',
    quote: 'Citata',
    bulletList: 'Sąrašas',
    numberedList: 'Numeruotas sąrašas',
    fullscreen: 'Visas ekranas',
  },
  sync: {
    button: 'Sinchronizuoti',
    syncing: 'Sinchronizuojama…',
    updating: 'Svetainė atnaujinama…',
    failed: 'Paskutinis atnaujinimas nepavyko',
    off: 'Išsaugota, bet svetainės atnaujinimas išjungtas',
    live: 'Viskas paskelbta',
    waiting: (n: number) => `${n} ${ltPlural(n, 'pakeitimas laukia', 'pakeitimai laukia', 'pakeitimų laukia')} sinchronizavimo`,
    failedTryAgain: (message: string) => `Sinchronizuoti nepavyko: ${message}. Niekas neprarasta, bandykite dar kartą.`,
  },
  conflicts: {
    label: 'Sinchronizavimo nesutapimai',
    title: 'Niekas nesinchronizuota',
    intro: 'Šiems įrašams pirmiausia reikia jūsų sprendimo. Visa kita saugiai laukia.',
    changed: 'buvo pakeistas GitHub, kai jau pradėjote jį taisyti',
    exists: 'jau yra GitHub',
    deleted: 'buvo ištrintas GitHub',
    useMine: 'Palikti mano',
    useTheirs: 'Palikti GitHub versiją',
    later: 'Nuspręsiu vėliau',
  },
};

export const messages: Record<Lang, Messages> = { en, lt };

export const langOf = (value: unknown): Lang => (value === 'lt' ? 'lt' : 'en');
