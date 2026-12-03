// Data gerakan: 8 pola gerak, masing-masing punya tangga level (L1 = paling ringan).
// kind: 'reps' (repetisi) | 'hold' (detik). side: dikerjakan per sisi (kiri & kanan).
// tempo: [jalan, tahan di puncak, balik, tahan di awal] dalam detik (buat animasi + panduan).

const T_NORMAL = [1.2, 0.2, 1, 0.4];
const T_SLOW = [3, 1, 1, 0.5];

export const PATTERNS = {
  push: {
    name: 'Dorong',
    muscles: 'Dada · trisep · bahu depan',
    levels: [
      { id: 'push-wall', name: 'Push-up tembok', kind: 'reps', range: [8, 15], anim: 'wallPush',
        cues: ['Badan lurus dari kepala sampai tumit', 'Tangan di tembok selebar bahu, setinggi dada', 'Turun sampai dada hampir nempel tembok'],
        mistake: 'Pinggul nekuk ke belakang', yt: 'wall push up form' },
      { id: 'push-incline', name: 'Incline push-up', setup: 'Tangan di pinggir kasur/sofa', kind: 'reps', range: [8, 15], anim: 'inclinePush',
        cues: ['Pilih pinggiran yang kokoh, nggak goyang', 'Perut dan pantat dikencangkan', 'Siku ±45° dari badan, jangan dibuka lebar'],
        mistake: 'Kepala nunduk duluan, dada ketinggalan', yt: 'incline push up form' },
      { id: 'push-knee', name: 'Push-up lutut', kind: 'reps', range: [8, 15], anim: 'kneePush',
        cues: ['Garis lurus dari lutut sampai kepala', 'Turun sampai dada sekepal dari lantai', 'Dorong lantai menjauh di atas'],
        mistake: 'Pantat nungging ke atas', yt: 'knee push up proper form' },
      { id: 'push-std', name: 'Push-up', kind: 'reps', range: [8, 15], anim: 'pushup',
        cues: ['Badan kaku kayak papan', 'Dada turun sampai ±5 cm dari lantai', 'Buang napas waktu dorong naik'],
        mistake: 'Pinggang melorot ke bawah', yt: 'push up proper form' },
      { id: 'push-tempo', name: 'Tempo push-up 3-1-1', kind: 'reps', range: [8, 15], anim: 'pushup', tempo: T_SLOW,
        cues: ['Turun pelan, hitung 3 detik', 'Tahan 1 detik di bawah', 'Naik 1 detik, tetap terkontrol'],
        mistake: 'Ngebut waktu turun', yt: 'tempo push up' },
      { id: 'push-decline', name: 'Decline push-up', setup: 'Kaki di kasur/sofa', kind: 'reps', range: [8, 15], anim: 'declinePush',
        cues: ['Kaki di atas, tangan di lantai', 'Badan tetap lurus, jangan melengkung', 'Dada turun di depan tangan'],
        mistake: 'Pinggang melorot karena kaki tinggi', yt: 'decline push up form' },
      { id: 'push-archer', name: 'Archer push-up', kind: 'reps', range: [5, 10], side: true, anim: 'pushup', tempo: [1.6, 0.3, 1.2, 0.4],
        cues: ['Tangan dibuka jauh lebih lebar dari bahu', 'Turun ke arah satu tangan, tangan lain lurus', 'Hitung rep per sisi'],
        mistake: 'Pinggul ikut miring', yt: 'archer push up tutorial' },
    ],
  },
  pike: {
    name: 'Dorong atas',
    muscles: 'Bahu · trisep',
    levels: [
      { id: 'pike-incline', name: 'Pike push-up incline', setup: 'Tangan di pinggir kasur/sofa', kind: 'reps', range: [6, 12], anim: 'inclinePike',
        cues: ['Pinggul diangkat tinggi, badan bentuk huruf V terbalik', 'Kepala turun ke depan tangan', 'Siku ke arah belakang, bukan ke samping'],
        mistake: 'Malah jadi push-up biasa (pinggul turun)', yt: 'elevated hands pike push up' },
      { id: 'pike-std', name: 'Pike push-up', kind: 'reps', range: [6, 12], anim: 'pike',
        cues: ['Pinggul tinggi, kaki selurus mungkin', 'Puncak kepala turun ke depan tangan', 'Dorong balik sampai lengan lurus'],
        mistake: 'Kepala jatuh di belakang tangan', yt: 'pike push up form' },
      { id: 'pike-tempo', name: 'Tempo pike push-up', kind: 'reps', range: [6, 12], anim: 'pike', tempo: T_SLOW,
        cues: ['Turun 3 detik', 'Tahan 1 detik, kepala hampir nyentuh lantai', 'Naik terkontrol'],
        mistake: 'Leher dipaksa nunduk', yt: 'tempo pike push up' },
      { id: 'pike-elev', name: 'Pike kaki di sofa', setup: 'Kaki di kasur/sofa', kind: 'reps', range: [6, 12], anim: 'pikeElev',
        cues: ['Kaki di sofa, jalan tangan mendekat', 'Pinggul setegak mungkin di atas bahu', 'Kepala ke depan tangan'],
        mistake: 'Tangan terlalu jauh dari sofa', yt: 'feet elevated pike push up' },
      { id: 'pike-elev-tempo', name: 'Tempo pike kaki di sofa', setup: 'Kaki di kasur/sofa', kind: 'reps', range: [6, 12], anim: 'pikeElev', tempo: T_SLOW,
        cues: ['Turun 3 detik', 'Tahan 1 detik di bawah', 'Dorong balik terkontrol'],
        mistake: 'Siku melebar ke samping', yt: 'feet elevated pike push up' },
    ],
  },
  squat: {
    name: 'Squat',
    muscles: 'Paha depan · pantat',
    levels: [
      { id: 'sq-chair', name: 'Duduk-berdiri dari kursi', kind: 'reps', range: [10, 20], anim: 'chairSquat',
        cues: ['Kaki selebar bahu', 'Duduk pelan, jangan jatuh ke kursi', 'Berdiri dorong lewat tumit'],
        mistake: 'Lutut masuk ke dalam', yt: 'sit to stand exercise' },
      { id: 'sq-std', name: 'Squat', kind: 'reps', range: [10, 20], anim: 'squat',
        cues: ['Dada tegak, tangan ke depan buat keseimbangan', 'Pinggul turun sampai paha sejajar lantai', 'Lutut searah ujung kaki'],
        mistake: 'Tumit keangkat', yt: 'bodyweight squat form' },
      { id: 'sq-tempo', name: 'Tempo squat 3-1-1', kind: 'reps', range: [10, 20], anim: 'squat', tempo: T_SLOW,
        cues: ['Turun 3 detik', 'Tahan 1 detik di bawah', 'Naik 1 detik'],
        mistake: 'Mantul di bawah', yt: 'tempo squat bodyweight' },
      { id: 'sq-pause', name: 'Pause squat', setup: 'Tahan 3 detik di bawah', kind: 'reps', range: [10, 20], anim: 'squat', tempo: [2, 3, 1, 0.5],
        cues: ['Turun 2 detik', 'Tahan 3 detik di posisi terbawah', 'Tetap kencangkan perut waktu tahan'],
        mistake: 'Badan bungkuk waktu tahan', yt: 'pause squat bodyweight' },
      { id: 'sq-15', name: '1½ squat', setup: '1 rep = turun, naik setengah, turun lagi, berdiri', kind: 'reps', range: [8, 15], anim: 'squatHalf',
        cues: ['Turun penuh', 'Naik setengah, turun lagi', 'Baru berdiri penuh, itu 1 rep'],
        mistake: 'Setengahnya kependekan', yt: '1.5 rep squat bodyweight' },
    ],
  },
  single: {
    name: 'Satu kaki',
    muscles: 'Paha · pantat · keseimbangan',
    levels: [
      { id: 'ss-wall', name: 'Split squat pegang tembok', kind: 'reps', range: [8, 12], side: true, anim: 'splitWall',
        cues: ['Kaki depan-belakang selebar langkah besar', 'Turun lurus ke bawah, bukan ke depan', 'Pegang tembok cuma buat keseimbangan'],
        mistake: 'Lutut depan maju jauh melewati jari', yt: 'assisted split squat' },
      { id: 'ss-std', name: 'Split squat', kind: 'reps', range: [8, 12], side: true, anim: 'split',
        cues: ['Badan tegak', 'Lutut belakang turun hampir nyentuh lantai', 'Dorong lewat tumit kaki depan'],
        mistake: 'Badan condong ke depan', yt: 'split squat form' },
      { id: 'lunge-rev', name: 'Reverse lunge', kind: 'reps', range: [8, 12], side: true, anim: 'reverseLunge',
        cues: ['Langkah besar ke belakang', 'Lutut belakang turun ke lantai', 'Balik berdiri dorong kaki depan'],
        mistake: 'Langkah kependekan', yt: 'reverse lunge form' },
      { id: 'bss', name: 'Bulgarian split squat', setup: 'Kaki belakang di kasur/sofa', kind: 'reps', range: [8, 12], side: true, anim: 'bulgarian',
        cues: ['Punggung kaki belakang di pinggir sofa', 'Turun sampai paha depan sejajar lantai', 'Beban di kaki depan'],
        mistake: 'Kaki depan terlalu dekat sofa', yt: 'bulgarian split squat bodyweight' },
      { id: 'bss-tempo', name: 'Tempo Bulgarian', setup: 'Kaki belakang di kasur/sofa', kind: 'reps', range: [8, 12], side: true, anim: 'bulgarian', tempo: T_SLOW,
        cues: ['Turun 3 detik', 'Tahan 1 detik', 'Naik terkontrol'],
        mistake: 'Ngandelin kaki belakang', yt: 'tempo bulgarian split squat' },
      { id: 'shrimp', name: 'Shrimp squat dibantu', setup: 'Boleh pegang tembok', kind: 'reps', range: [5, 10], side: true, anim: 'shrimp',
        cues: ['Berdiri satu kaki, kaki lain ditekuk ke belakang', 'Turun sampai lutut belakang nyentuh lantai', 'Tangan ke depan buat keseimbangan'],
        mistake: 'Lutut belakang dibanting', yt: 'assisted shrimp squat' },
    ],
  },
  hinge: {
    name: 'Pinggul',
    muscles: 'Pantat · paha belakang · punggung bawah',
    levels: [
      { id: 'br', name: 'Glute bridge', kind: 'reps', range: [12, 20], anim: 'bridge',
        cues: ['Telentang, lutut ditekuk, telapak kaki di lantai', 'Angkat pinggul sampai lurus bahu-lutut', 'Remas pantat di atas'],
        mistake: 'Punggung bawah melengkung berlebihan', yt: 'glute bridge form' },
      { id: 'br-hold', name: 'Glute bridge tahan 2 dtk', kind: 'reps', range: [12, 20], anim: 'bridge', tempo: [1, 2, 1, 0.3],
        cues: ['Naik 1 detik', 'Tahan 2 detik di atas sambil remas pantat', 'Turun pelan'],
        mistake: 'Pinggul turun sebelum 2 detik', yt: 'glute bridge hold' },
      { id: 'br-sl', name: 'Single-leg glute bridge', kind: 'reps', range: [8, 15], side: true, anim: 'slBridge',
        cues: ['Satu kaki lurus diangkat', 'Dorong lewat tumit kaki yang napak', 'Pinggul tetap rata, nggak miring'],
        mistake: 'Pinggul miring ke satu sisi', yt: 'single leg glute bridge' },
      { id: 'ht', name: 'Hip thrust bahu di sofa', setup: 'Punggung atas di pinggir sofa', kind: 'reps', range: [12, 20], anim: 'hipThrust',
        cues: ['Ujung tulang belikat di pinggir sofa', 'Dagu sedikit nunduk, pandangan ke depan', 'Atas: lutut 90°, badan lurus kayak meja'],
        mistake: 'Kepala mendongak, punggung melengkung', yt: 'bodyweight hip thrust couch' },
      { id: 'ht-sl', name: 'Single-leg hip thrust', setup: 'Punggung atas di pinggir sofa', kind: 'reps', range: [8, 15], side: true, anim: 'slHipThrust',
        cues: ['Satu kaki diangkat', 'Dorong lewat tumit kaki yang napak', 'Tahan 1 detik di atas'],
        mistake: 'Ngedorong pakai punggung', yt: 'single leg hip thrust couch' },
      { id: 'ht-sl-tempo', name: 'Tempo single-leg hip thrust', setup: 'Punggung atas di pinggir sofa', kind: 'reps', range: [8, 15], side: true, anim: 'slHipThrust', tempo: [1, 2, 3, 0.3],
        cues: ['Naik 1 detik', 'Tahan 2 detik', 'Turun 3 detik'],
        mistake: 'Turunnya kecepetan', yt: 'single leg hip thrust slow' },
    ],
  },
  back: {
    name: 'Punggung',
    muscles: 'Punggung atas · bahu belakang · postur',
    note: 'Tanpa pegangan, punggung & bisep paling lambat berkembang. Upgrade opsional nanti: towel row di pintu.',
    levels: [
      { id: 'yt', name: 'Prone Y-T raise', setup: 'Tengkurap · 1 rep = Y lalu T', kind: 'reps', range: [8, 15], anim: 'proneYT',
        cues: ['Tengkurap, jempol menghadap atas', 'Angkat lengan bentuk Y, lalu T', 'Tarik tulang belikat ke bawah-belakang'],
        mistake: 'Leher mendongak', yt: 'prone Y T raise' },
      { id: 'ytw', name: 'Prone Y-T-W', setup: 'Tengkurap · 1 rep = Y, T, lalu W', kind: 'reps', range: [6, 12], anim: 'proneYTW',
        cues: ['Y: lengan lurus ke depan serong', 'T: lengan ke samping', 'W: siku ditarik ke pinggang'],
        mistake: 'Ngangkat dada terlalu tinggi', yt: 'prone YTW exercise' },
      { id: 'snow', name: 'Reverse snow angel', setup: 'Tengkurap', kind: 'reps', range: [8, 15], anim: 'snowAngel',
        cues: ['Lengan melayang sedikit di atas lantai', 'Sapu dari atas kepala ke samping pinggul', 'Pelan, jangan nyentuh lantai'],
        mistake: 'Lengan diturunin ke lantai', yt: 'reverse snow angel' },
      { id: 'sup-pull', name: 'Superman pull', setup: 'Tengkurap', kind: 'reps', range: [10, 15], anim: 'supermanPull', tempo: [1, 2, 1, 0.4],
        cues: ['Dada & lengan sedikit terangkat', 'Tarik siku ke pinggang kayak pull-up', 'Tahan 2 detik, remas punggung'],
        mistake: 'Lutut ikut diangkat tinggi', yt: 'superman pull exercise' },
      { id: 'ytw-hold', name: 'Y-T-W tahan 3 dtk', setup: 'Tengkurap · tahan 3 detik tiap huruf', kind: 'reps', range: [5, 8], anim: 'proneYTWslow',
        cues: ['Tahan Y 3 detik', 'Tahan T 3 detik', 'Tahan W 3 detik, itu 1 rep'],
        mistake: 'Lengan turun di tengah tahan', yt: 'prone YTW hold' },
    ],
  },
  coreF: {
    name: 'Core depan',
    muscles: 'Perut · anti-melengkung',
    levels: [
      { id: 'deadbug', name: 'Dead bug', setup: 'Hitung total kiri + kanan', kind: 'reps', range: [10, 16], anim: 'deadBug',
        cues: ['Punggung bawah nempel lantai terus', 'Lengan & kaki berlawanan turun pelan', 'Buang napas waktu turun'],
        mistake: 'Punggung bawah keangkat', yt: 'dead bug exercise' },
      { id: 'plank', name: 'Plank', kind: 'hold', range: [20, 45], anim: 'plank',
        cues: ['Siku di bawah bahu', 'Badan lurus, pantat dikencangkan', 'Napas tetap jalan'],
        mistake: 'Pinggul melorot atau nungging', yt: 'plank proper form' },
      { id: 'tap', name: 'Plank shoulder tap', setup: 'Hitung total kiri + kanan', kind: 'reps', range: [10, 20], anim: 'shoulderTap',
        cues: ['Posisi push-up atas, kaki agak lebar', 'Tepuk bahu bergantian', 'Pinggul jangan goyang'],
        mistake: 'Badan goyang kiri-kanan', yt: 'plank shoulder tap form' },
      { id: 'hollow', name: 'Hollow hold', kind: 'hold', range: [15, 40], anim: 'hollow',
        cues: ['Punggung bawah nempel lantai', 'Lengan & kaki lurus melayang', 'Makin rendah makin berat'],
        mistake: 'Punggung bawah melengkung', yt: 'hollow body hold' },
      { id: 'rkc', name: 'RKC plank', setup: 'Plank dengan kontraksi maksimal', kind: 'hold', range: [15, 30], anim: 'plank',
        cues: ['Siku tarik ke arah kaki', 'Remas pantat & paha sekuat-kuatnya', 'Lebih pendek tapi jauh lebih berat'],
        mistake: 'Kontraksi kendor di tengah', yt: 'RKC plank' },
    ],
  },
  coreS: {
    name: 'Core samping',
    muscles: 'Perut samping · pinggang',
    levels: [
      { id: 'sp-knee', name: 'Side plank lutut', kind: 'hold', range: [20, 40], side: true, anim: 'sidePlankKnee',
        cues: ['Siku di bawah bahu', 'Lutut ditekuk, pinggul diangkat', 'Garis lurus lutut-kepala'],
        mistake: 'Pinggul turun', yt: 'knee side plank' },
      { id: 'sp', name: 'Side plank', kind: 'hold', range: [20, 40], side: true, anim: 'sidePlank',
        cues: ['Kaki lurus ditumpuk', 'Pinggul tinggi, badan lurus', 'Tangan atas lurus ke langit'],
        mistake: 'Badan condong ke depan', yt: 'side plank form' },
      { id: 'sp-lift', name: 'Side plank angkat kaki', kind: 'hold', range: [15, 30], side: true, anim: 'sidePlankLift',
        cues: ['Dari side plank, angkat kaki atas', 'Pinggul tetap tinggi', 'Tahan stabil'],
        mistake: 'Pinggul ikut turun', yt: 'side plank leg raise' },
      { id: 'sp-reach', name: 'Side plank reach-through', kind: 'reps', range: [8, 12], side: true, anim: 'sidePlankReach',
        cues: ['Dari side plank, tangan atas ke langit', 'Putar badan, sapu tangan ke bawah badan', 'Balik ke atas, itu 1 rep'],
        mistake: 'Pinggul jatuh waktu muter', yt: 'side plank reach through' },
    ],
  },
};

// ---------- program dumbbell ----------
// load: 'db'. Dua mode beban (Setelan):
//  - Satu setelan (default): semua gerakan pakai beban yang sama, progresi lewat rep → level variasi.
//  - Per gerakan: level dikunci, progresi lewat kg masing-masing gerakan.
// db: jumlah dumbbell yang dipegang (2 = sepasang, 1 = satu). sets: jumlah set di mode Normal.
const dbPattern = (name, muscles, kg0, sets, levels) => ({
  name, muscles, load: 'db', kg0, sets, levels: levels.map((l) => ({ kind: 'reps', db: 2, ...l })),
});

const SQ_CUES = ['Dumbbell ditaruh di depan bahu, siku agak ke depan', 'Turun sampai paha sejajar lantai, dada tetap tegak', 'Dorong lewat tumit, lutut searah ujung kaki'];
const BSS_CUES = ['Punggung kaki belakang di pinggir sofa/kasur, dumbbell digantung di samping', 'Turun lurus sampai paha depan sejajar lantai', 'Beban di kaki depan, dorong lewat tumit'];
const RDL_CUES = ['Lutut sedikit ditekuk dan dikunci di sudut itu', 'Dorong pantat ke belakang, dumbbell turun dekat paha', 'Berhenti waktu paha belakang ketarik (±tengah tulang kering), punggung tetap lurus'];
const SLRDL_CUES = ['Berdiri satu kaki, lutut sedikit ditekuk', 'Condongin badan ke depan, kaki satunya lurus ke belakang', 'Pinggul tetap rata, boleh sentuh tembok buat keseimbangan'];
const ROW_CUES = ['Bungkuk ±45°, punggung lurus, lutut sedikit ditekuk', 'Tarik siku ke arah pinggang, bukan ke bahu', 'Remas punggung di atas, turunin pelan'];
const PRESS_CUES = ['Dumbbell mulai di samping telinga, siku sedikit ke depan', 'Dorong lurus ke atas, perut & pantat dikencangkan', 'Turun pelan sampai setinggi telinga'];
const CURL_CUES = ['Siku nempel di samping badan', 'Angkat sampai bisep kencang', 'Turun pelan sampai lengan lurus'];
const TRI_CUES = ['Pegang satu dumbbell dua tangan di atas kepala', 'Turunin ke belakang kepala, siku tetap menghadap depan', 'Luruskan lagi sampai lengan lurus'];
const RAISE_CUES = ['Siku ditekuk ±90°, dumbbell di samping badan', 'Angkat siku ke samping sampai setinggi bahu, jangan lewat', 'Bahu jangan naik ke kuping, turun pelan'];

Object.assign(PATTERNS, {
  dbSquat: dbPattern('Squat dumbbell', 'Paha depan · pantat · core', 7.5, 3, [
    { id: 'db-squat', name: 'Squat dumbbell di bahu', range: [10, 15], anim: 'dbSquat', cues: SQ_CUES,
      mistake: 'Badan membungkuk ke depan waktu naik', yt: 'dumbbell front squat form' },
    { id: 'db-squat-tempo', name: 'Tempo squat dumbbell 3-1-1', range: [10, 15], anim: 'dbSquat', tempo: T_SLOW,
      cues: ['Turun 3 detik', 'Tahan 1 detik di bawah', 'Naik 1 detik, dada tetap tegak'], mistake: 'Mantul di bawah', yt: 'tempo dumbbell front squat' },
    { id: 'db-bss', name: 'Bulgarian split squat dumbbell', setup: 'Kaki belakang di kasur/sofa', side: true, range: [8, 12], anim: 'dbBulgarian', cues: BSS_CUES,
      mistake: 'Kaki depan terlalu dekat sofa', yt: 'dumbbell bulgarian split squat' },
    { id: 'db-bss-tempo', name: 'Tempo Bulgarian dumbbell', setup: 'Kaki belakang di kasur/sofa', side: true, range: [8, 12], anim: 'dbBulgarian', tempo: T_SLOW,
      cues: ['Turun 3 detik', 'Tahan 1 detik', 'Naik terkontrol'], mistake: 'Ngandelin kaki belakang', yt: 'tempo dumbbell bulgarian split squat' },
  ]),
  rdl: dbPattern('Romanian deadlift', 'Paha belakang · pantat · punggung bawah', 7.5, 3, [
    { id: 'db-rdl', name: 'Romanian deadlift', range: [10, 15], anim: 'rdl', cues: RDL_CUES,
      mistake: 'Punggung membulat atau malah jadi squat', yt: 'dumbbell romanian deadlift form' },
    { id: 'db-rdl-tempo', name: 'Tempo RDL (turun 3 dtk)', range: [10, 15], anim: 'rdl', tempo: [3, 0.5, 1, 0.4],
      cues: ['Turun 3 detik sambil dorong pantat ke belakang', 'Tahan sebentar waktu paha belakang ketarik', 'Naik 1 detik, remas pantat'], mistake: 'Turunnya kecepetan', yt: 'tempo dumbbell romanian deadlift' },
    { id: 'db-slrdl', name: 'RDL satu kaki', setup: 'Boleh sentuh tembok buat keseimbangan', side: true, range: [8, 12], anim: 'dbSlRdl', cues: SLRDL_CUES,
      mistake: 'Pinggul muter ke samping', yt: 'dumbbell single leg romanian deadlift' },
    { id: 'db-slrdl-tempo', name: 'Tempo RDL satu kaki', setup: 'Boleh sentuh tembok buat keseimbangan', side: true, range: [8, 12], anim: 'dbSlRdl', tempo: [3, 0.5, 1, 0.4],
      cues: ['Turun 3 detik', 'Tahan sebentar di bawah', 'Naik terkontrol'], mistake: 'Punggung membulat', yt: 'single leg rdl slow' },
  ]),
  row: dbPattern('Row', 'Punggung lebar & tengah · bisep', 7.5, 3, [
    { id: 'db-row', name: 'Bent-over row', range: [10, 15], anim: 'dbRow', cues: ROW_CUES,
      mistake: 'Badan ikut naik-turun (ngayun)', yt: 'dumbbell bent over row form' },
    { id: 'db-row-pause', name: 'Row tahan 2 dtk di atas', range: [10, 15], anim: 'dbRow', tempo: [1, 2, 1.4, 0.3],
      cues: ['Tarik siku ke pinggang', 'Tahan 2 detik sambil remas punggung', 'Turun pelan'], mistake: 'Tahannya kependekan', yt: 'pause dumbbell row' },
    { id: 'db-row-tempo', name: 'Tempo row (tahan 2, turun 3)', range: [8, 12], anim: 'dbRow', tempo: [1, 2, 3, 0.3],
      cues: ['Tarik 1 detik', 'Tahan 2 detik di atas', 'Turun 3 detik'], mistake: 'Punggung membulat di akhir set', yt: 'tempo dumbbell row' },
  ]),
  press: dbPattern('Shoulder press', 'Bahu · trisep', 5, 3, [
    { id: 'db-pushpress', name: 'Push press', setup: 'Tekuk lutut dikit, dorong pakai bantuan kaki', range: [8, 12], anim: 'dbPress',
      cues: ['Tekuk lutut sedikit, lalu lurusin cepat', 'Pakai dorongan itu buat angkat dumbbell ke atas', 'Turun pelan 2 detik ke samping telinga'], mistake: 'Pinggang melengkung ke belakang', yt: 'dumbbell push press form' },
    { id: 'db-press', name: 'Shoulder press berdiri', range: [8, 12], anim: 'dbPress', cues: PRESS_CUES,
      mistake: 'Pinggang melengkung ke belakang', yt: 'standing dumbbell shoulder press form' },
    { id: 'db-press-tempo', name: 'Tempo press (turun 3 dtk)', range: [8, 12], anim: 'dbPress', tempo: [1.1, 0.3, 3, 0.4],
      cues: ['Dorong ke atas 1 detik', 'Turun pelan 3 detik', 'Perut tetap kencang'], mistake: 'Turunnya dijatuhin', yt: 'tempo dumbbell shoulder press' },
  ]),
  curl: dbPattern('Curl', 'Bisep · lengan bawah', 5, 2, [
    { id: 'db-hammer', name: 'Hammer curl', setup: 'Telapak saling menghadap', range: [10, 15], anim: 'dbCurl', cues: CURL_CUES,
      mistake: 'Badan ngayun buat bantu angkat', yt: 'dumbbell hammer curl form' },
    { id: 'db-curl', name: 'Biceps curl', setup: 'Telapak menghadap atas', range: [10, 15], anim: 'dbCurl', cues: CURL_CUES,
      mistake: 'Siku maju ke depan', yt: 'dumbbell biceps curl form' },
    { id: 'db-curl-tempo', name: 'Tempo curl (turun 3 dtk)', setup: 'Telapak menghadap atas', range: [8, 12], anim: 'dbCurl', tempo: [1, 0.3, 3, 0.3],
      cues: ['Angkat 1 detik', 'Tahan sebentar di atas', 'Turun 3 detik'], mistake: 'Ngayun di rep terakhir', yt: 'slow eccentric dumbbell curl' },
  ]),
  tri: dbPattern('Triceps overhead', 'Trisep', 5, 2, [
    { id: 'db-tri', name: 'Triceps overhead extension', db: 1, setup: '1 dumbbell, dipegang dua tangan', range: [10, 15], anim: 'dbTri', cues: TRI_CUES,
      mistake: 'Siku melebar ke samping', yt: 'dumbbell overhead triceps extension' },
    { id: 'db-tri-tempo', name: 'Tempo triceps overhead (turun 3 dtk)', db: 1, setup: '1 dumbbell, dipegang dua tangan', range: [8, 12], anim: 'dbTri', tempo: [3, 0.3, 1.1, 0.4],
      cues: ['Turunin ke belakang kepala 3 detik', 'Tahan sebentar', 'Luruskan 1 detik'], mistake: 'Siku melebar', yt: 'slow overhead triceps extension' },
  ]),
  raise: dbPattern('Side raise', 'Bahu samping', 3, 2, [
    { id: 'db-raise-bent', name: 'Side raise siku 90°', range: [10, 15], anim: 'dbRaiseBent', cues: RAISE_CUES,
      mistake: 'Bahu naik ke kuping / badan ngayun', yt: 'bent arm lateral raise' },
    { id: 'db-raise-bent-tempo', name: 'Tempo side raise siku 90°', range: [10, 15], anim: 'dbRaiseBent', tempo: [1.1, 0.4, 3, 0.4],
      cues: ['Angkat 1 detik', 'Tahan sebentar setinggi bahu', 'Turun 3 detik'], mistake: 'Ngayun pakai badan', yt: 'slow bent arm lateral raise' },
    { id: 'db-raise', name: 'Side raise satu tangan', db: 1, side: true, setup: 'Tangan satunya pegangan tembok/tiang', range: [8, 12], anim: 'dbRaise',
      cues: ['Siku sedikit ditekuk, badan agak condong menjauh dari tembok', 'Angkat ke samping sampai setinggi bahu, jangan lewat', 'Turun pelan 2 detik'],
      mistake: 'Bahu naik ke kuping / badan ngayun', yt: 'single arm lateral raise lean away' },
  ]),
});

export const PATTERN_ORDER = ['push', 'pike', 'squat', 'single', 'hinge', 'back', 'coreF', 'coreS'];
export const DB_ORDER = ['dbSquat', 'row', 'rdl', 'push', 'press', 'curl', 'tri', 'raise', 'coreF'];

export const isDb = (pattern) => PATTERNS[pattern]?.load === 'db';

// Angka kg gaya Indonesia: 7,5 · 10
export const fmtKg = (kg) => String(Math.round(kg * 100) / 100).replace('.', ',');
// "2×7,5 kg" / "1×5 kg"
export const loadText = (def, kg) => `${def.db}×${fmtKg(kg)} kg`;

export const PROGRAMS = {
  db: { name: 'Dumbbell', desc: 'Squat · RDL · row · push-up · press · lengan · plank, dikerjain berpasangan' },
  bw: { name: 'Tanpa alat (A/B)', desc: 'Program lama: 8 pola tanpa alat, Sesi A & B gantian. Buat kalau lagi jauh dari dumbbell.' },
};

// Level awal tebakan buat tes kalibrasi minggu 1.
export const START_LEVEL = { push: 3, pike: 1, squat: 2, single: 2, hinge: 2, back: 2, coreF: 2, coreS: 1,
  dbSquat: 1, rdl: 1, row: 1, press: 2, curl: 1, tri: 1, raise: 1 };

export const WARMUP = [
  { name: 'Jalan di tempat', secs: 40, anim: 'march', cue: 'Angkat lutut, ayun tangan santai' },
  { name: 'Putar bahu', secs: 30, anim: 'armCircle', cue: 'Lingkaran besar, depan lalu belakang' },
  { name: 'Squat pelan', secs: 40, anim: 'squat', cue: 'Setengah dalam dulu, makin lama makin dalam' },
  { name: 'Cat-cow', secs: 40, anim: 'catCow', cue: 'Merangkak, punggung bulat lalu cekung bergantian' },
  { name: 'Glute bridge pelan', secs: 30, anim: 'bridge', cue: 'Bangunin pantat sebelum latihan' },
];

export const FINISHER = [
  { name: 'March cepat', secs: 30, anim: 'fastMarch', cue: 'Lutut setinggi pinggang, tangan ngayun' },
  { name: 'Squat + angkat lutut', secs: 30, anim: 'squatKnee', cue: 'Squat, berdiri, angkat lutut bergantian' },
  { name: 'March cepat', secs: 30, anim: 'fastMarch', cue: 'Gas terus, napas teratur' },
];

export const DEFAULT_TEMPO = T_NORMAL;

export function levelDef(pattern, level) {
  const ls = PATTERNS[pattern].levels;
  return ls[Math.max(1, Math.min(level, ls.length)) - 1];
}

export function maxLevel(pattern) {
  return PATTERNS[pattern].levels.length;
}

export function unit(def) {
  return def.kind === 'hold' ? 'dtk' : 'rep';
}

export function targetText(def, target) {
  return `${target} ${unit(def)}${def.side ? ' / sisi' : ''}`;
}

export function ytLink(def) {
  return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(def.yt || def.name);
}
