"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, ChevronRight, Ear, MessageCircle, Mic2, RotateCcw, Sparkles, Volume2 } from "lucide-react";

type Mode = "conversation" | "speaking" | "stories" | "grammar";
type Turn = { npc: string; prompt: string; choices: { text: string; response: string; explanation: string; correct: boolean }[] };
type Scenario = { title: string; setting: string; objective: string; turns: Turn[] };
type Story = { title: string; level: string; text: string[]; question: string; options: string[]; answer: string; explanation: string };

const scenarios: Scenario[] = [
  { title: "Tepang sareng tatangga", setting: "Bertemu tetangga yang lebih tua", objective: "Memilih sapaan dan respons yang santun.", turns: [
    { npc: "Tatanggamu: “Wilujeng enjing, Jang. Kumaha damang?”", prompt: "Apa jawaban yang paling sesuai?", choices: [
      { text: "“Muhun, abdi saé. Hatur nuhun.”", response: "“Alhamdulillah, saé. Mangga lebet heula.”", explanation: "Muhun dan abdi merupakan pilihan yang lebih santun untuk berbicara dengan orang yang lebih tua.", correct: true },
      { text: "“Kumaha sia?”", response: "Tetanggamu tampak kurang nyaman.", explanation: "Sia termasuk sapaan yang sangat akrab dan dapat terdengar kasar jika digunakan kepada orang yang lebih tua.", correct: false },
      { text: "“Aing keur lapar.”", response: "Jawabanmu tidak sesuai dengan pertanyaan.", explanation: "Selain tidak menjawab kabar, aing adalah kata ganti yang tidak tepat untuk konteks sopan ini.", correct: false }
    ]},
    { npc: "Tatanggamu: “Badé ka mana ayeuna?”", prompt: "Kamu hendak pergi ke pasar. Pilih jawaban yang santun.", choices: [
      { text: "“Abdi badé ka pasar, Pa.”", response: "“Mangga, sing ati-ati di jalan.”", explanation: "Abdi dan badé cocok untuk menyampaikan rencana dengan santun.", correct: true },
      { text: "“Aing rék ka pasar.”", response: "Pilihan kata ini terlalu akrab untuk situasi tersebut.", explanation: "Aing dan rék merupakan ragam loma yang kurang sesuai untuk lawan bicara yang lebih tua.", correct: false },
      { text: "“Manéh ka mana?”", response: "Kamu justru mengalihkan pertanyaan.", explanation: "Manéh merupakan sapaan akrab dan tidak tepat sebagai jawaban sopan.", correct: false }
    ]},
    { npc: "Tatanggamu: “Mangga, sing ati-ati.”", prompt: "Bagaimana kamu menutup percakapan?", choices: [
      { text: "“Hatur nuhun, Pa. Dugi ka tepang deui.”", response: "“Muhun, sami-sami.”", explanation: "Ucapan terima kasih dan salam perpisahan ini sesuai untuk konteks sopan.", correct: true },
      { text: "“Heueuh, nya.”", response: "Percakapan berakhir dengan nada terlalu santai.", explanation: "Heueuh termasuk ragam akrab/loma.", correct: false },
      { text: "“Geus ah.”", response: "Ungkapan ini terdengar kurang santun.", explanation: "Pilih ungkapan penutup yang lebih lengkap dan menghargai lawan bicara.", correct: false }
    ]}
  ]},
  { title: "Mésér kadaharan", setting: "Membeli makanan di warung", objective: "Memakai ungkapan praktis dalam transaksi.", turns: [
    { npc: "Padagang: “Mangga, badé mésér naon?”", prompt: "Kamu ingin membeli nasi dan lauk. Apa yang kamu katakan?", choices: [
      { text: "“Abdi badé mésér sangu sareng lauk.”", response: "“Muhun, badé sabaraha?”", explanation: "Badé mésér berarti akan membeli. Sareng menghubungkan dua benda.", correct: true },
      { text: "“Naon sia jual?”", response: "Ungkapan ini terdengar kasar.", explanation: "Sia bukan pilihan sapaan yang aman untuk pedagang yang belum akrab.", correct: false },
      { text: "“Abdi tuang pasar.”", response: "Kalimat belum menyampaikan barang yang ingin dibeli.", explanation: "Tuang berarti makan dalam ragam lemes, bukan membeli.", correct: false }
    ]},
    { npc: "Padagang: “Sadayana sapuluh rébu.”", prompt: "Bagaimana menanyakan apakah bisa membayar dengan uang pas?", choices: [
      { text: "“Tiasa nganggo artos pas?”", response: "“Tiasa, mangga.”", explanation: "Tiasa berarti bisa, sedangkan artos adalah bentuk lemes dari uang.", correct: true },
      { text: "“Sabaraha sia?”", response: "Pertanyaan ini tidak sesuai konteks.", explanation: "Sabaraha berarti berapa, tetapi sia tidak tepat untuk menyapa pedagang.", correct: false },
      { text: "“Henteu terang.”", response: "Jawaban ini berarti tidak tahu.", explanation: "Henteu terang tidak menanyakan cara pembayaran.", correct: false }
    ]}
  ]},
  { title: "Naros arah", setting: "Bertanya lokasi kepada warga", objective: "Menggunakan kata tanya dan ungkapan permisi.", turns: [
    { npc: "Warga: “Aya nu tiasa dibantos?”", prompt: "Kamu ingin mencari halte. Bagaimana bertanya dengan sopan?", choices: [
      { text: "“Punten, halte beus aya di mana nya?”", response: "“Aya di payun, teras belok ka katuhu.”", explanation: "Punten membuka pertanyaan dengan sopan. Di mana digunakan untuk menanyakan lokasi.", correct: true },
      { text: "“Halte di mana sia?”", response: "Pertanyaan ini terdengar kurang santun.", explanation: "Hindari sia kepada orang yang belum dikenal.", correct: false },
      { text: "“Saha halte beus?”", response: "Kata tanya yang digunakan tidak tepat.", explanation: "Saha berarti siapa, sedangkan lokasi ditanyakan dengan di mana.", correct: false }
    ]}
  ]}
];

const stories: Story[] = [
  { title: "Isuk-isuk di lembur", level: "Dasar", text: [
    "Isuk-isuk, Rina hudang tabuh genep. Anjeunna ngabantosan indung nyiapkeun sasarap.",
    "Sanggeus tuang, Rina angkat ka sakola sareng lanceukna. Di jalan, anjeunna patepang sareng rerencangan.",
    "Rina nyapa, “Wilujeng enjing! Kumaha damang?” Rerencanganna ngajawab, “Saé, hatur nuhun.”"
  ], question: "Naon anu dipigawé Rina saméméh angkat ka sakola?", options: ["Maca buku di perpustakaan", "Ngabantosan indung nyiapkeun sasarap", "Mésér sapatu anyar", "Ulin sareng rerencangan"], answer: "Ngabantosan indung nyiapkeun sasarap", explanation: "Pada paragraf pertama, Rina membantu ibunya menyiapkan sarapan sebelum berangkat." },
  { title: "Ka pasar sareng nini", level: "Menengah", text: [
    "Dinten Minggu, Dedi ngiring nini ka pasar tradisional. Nini badé mésér sayuran, lauk, sareng sababaraha bumbu dapur.",
    "Di kios sayuran, Dedi naros, “Sabaraha harga kangkung sakilo?” Padagang ngajawab yén hargana sapuluh rébu rupiah.",
    "Sanggeus balanja, Dedi ngabantosan nini mawa kantong. Nini muji Dedi sabab daék nulungan."
  ], question: "Naha nini muji Dedi?", options: ["Sabab Dedi mayar sadaya balanjaan", "Sabab Dedi daék nulungan mawa kantong", "Sabab Dedi masak di pasar", "Sabab Dedi ngajual sayuran"], answer: "Sabab Dedi daék nulungan mawa kantong", explanation: "Kalimat terakhir menyebutkan Dedi membantu membawa kantong belanja." },
  { title: "Ngajaga kabersihan lembur", level: "Lanjutan", text: [
    "Warga hiji lembur ngayakeun gotong royong unggal bulan. Kagiatan ieu lain saukur ngabersihan jalan, tapi ogé nguatkeun rasa sauyunan.",
    "Dina rapat warga, ketua RT ngajak sadayana pikeun misahkeun runtah organik sareng anorganik. Anjeunna ngajelaskeun yén kabiasaan leutik tiasa mawa pangaruh gedé pikeun lingkungan.",
    "Warga satuju pikeun nyieun jadwal piket sareng nyadiakeun tempat runtah anu béda. Ku gawé bareng, lembur jadi leuwih beresih sareng merenah."
  ], question: "Naon tujuan séjén tina gotong royong salian ti ngabersihan jalan?", options: ["Ngajual runtah ka pasar", "Ngawangun imah anyar", "Nguatkeun rasa sauyunan", "Ngurangan jumlah warga"], answer: "Nguatkeun rasa sauyunan", explanation: "Teks menyebut gotong royong juga menguatkan rasa sauyunan atau kebersamaan." }
];

const grammar = [
  { title: "Kecap gaganti jalma", note: "Kata ganti orang perlu disesuaikan dengan hubungan penutur dan lawan bicara.", rows: [["Saya", "abdi", "kuring"], ["Kamu/Anda", "anjeun", "maneh"], ["Dia", "anjeunna", "manéhna"]], tip: "Abdi dan anjeun lebih santun. Kuring dan manéh lebih akrab, tetapi penggunaannya tetap bergantung pada konteks." },
  { title: "Kecap pagawéan: makan", note: "Beberapa kata kerja memiliki padanan berbeda dalam ragam loma dan lemes.", rows: [["Makan", "tuang", "dahar"], ["Pergi", "angkat", "indit"], ["Datang", "sumping", "datang"]], tip: "Gunakan bentuk lemes ketika membicarakan atau menghormati orang yang lebih tua. Dalam percakapan nyata, pilihan kata juga dipengaruhi kebiasaan setempat." },
  { title: "Panyeluk jeung kasopanan", note: "Ungkapan pembuka dan penutup membantu menjaga kesantunan percakapan.", rows: [["Permisi / maaf", "punten", "punten"], ["Terima kasih", "hatur nuhun", "nuhun"], ["Silakan", "mangga", "sok"]], tip: "Punten dan mangga dapat dipakai dalam banyak situasi sopan. Sok lebih akrab dan tidak selalu cocok untuk semua lawan bicara." }
];

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const sundanese = voices.find((voice) => voice.lang.toLowerCase().startsWith("su"));
  utterance.lang = sundanese ? sundanese.lang : "id-ID";
  if (sundanese) utterance.voice = sundanese;
  window.speechSynthesis.speak(utterance);
  return true;
}

export default function PhaseTwo() {
  const [mode, setMode] = useState<Mode>("conversation");
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [turnIndex, setTurnIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [conversationScore, setConversationScore] = useState(0);
  const [conversationDone, setConversationDone] = useState(false);
  const [storyIndex, setStoryIndex] = useState(0);
  const [storyChoice, setStoryChoice] = useState("");
  const [storyChecked, setStoryChecked] = useState(false);
  const [grammarIndex, setGrammarIndex] = useState(0);
  const [speakingIndex, setSpeakingIndex] = useState(0);
  const [spoken, setSpoken] = useState(false);

  const scenario = scenarios[scenarioIndex];
  const turn = scenario.turns[turnIndex];
  const story = stories[storyIndex];
  const lesson = grammar[grammarIndex];
  const phrases = [
    { sundanese: "Wilujeng enjing, kumaha damang?", meaning: "Selamat pagi, bagaimana kabarnya?", hint: "Perhatikan bunyi eu pada wilujeng dan damang." },
    { sundanese: "Punten, abdi badé naros.", meaning: "Permisi, saya ingin bertanya.", hint: "Ucapkan perlahan dalam beberapa kelompok kata." },
    { sundanese: "Hatur nuhun kana bantosanana.", meaning: "Terima kasih atas bantuannya.", hint: "Jaga intonasi tetap alami, tidak perlu terburu-buru." },
    { sundanese: "Dugi ka tepang deui.", meaning: "Sampai bertemu lagi.", hint: "Dugi ka berarti sampai, tepang berarti bertemu." }
  ];
  const phrase = phrases[speakingIndex];

  const resetScenario = (index = scenarioIndex) => {
    setScenarioIndex(index);
    setTurnIndex(0);
    setSelectedChoice(null);
    setConversationScore(0);
    setConversationDone(false);
  };
  const chooseConversation = (index: number) => setSelectedChoice(index);
  const submitConversation = () => {
    if (selectedChoice === null) return;
    if (turn.choices[selectedChoice].correct) setConversationScore((score) => score + 1);
  };
  const nextConversation = () => {
    if (turnIndex >= scenario.turns.length - 1) setConversationDone(true);
    else {
      setTurnIndex((index) => index + 1);
      setSelectedChoice(null);
    }
  };
  const speakPhrase = () => setSpoken(speak(phrase.sundanese));
  const nextPhrase = () => { setSpeakingIndex((index) => (index + 1) % phrases.length); setSpoken(false); };

  return (
    <section className="page-content phase-two">
      <div className="section-heading">
        <span className="eyebrow">TAHAP 2 · INTERACTIVE LEARNING</span>
        <h1>Praktik Bahasa Sunda</h1>
        <p>Gunakan kosakata dalam percakapan, dengarkan pelafalan, dan pahami cerita serta tata bahasa.</p>
      </div>
      <div className="phase-two-tabs">
        <button className={mode === "conversation" ? "active" : ""} onClick={() => setMode("conversation")}><MessageCircle size={16}/> Percakapan</button>
        <button className={mode === "speaking" ? "active" : ""} onClick={() => setMode("speaking")}><Ear size={16}/> Pelafalan</button>
        <button className={mode === "stories" ? "active" : ""} onClick={() => setMode("stories")}><BookOpen size={16}/> Story Mode</button>
        <button className={mode === "grammar" ? "active" : ""} onClick={() => setMode("grammar")}><Sparkles size={16}/> Tata Bahasa</button>
      </div>

      {mode === "conversation" && <div className="phase-two-panel">
        <div className="phase-two-head"><div><span className="eyebrow">SITUATIONAL PRACTICE</span><h2>Simulasi percakapan</h2><p>Pilih respons yang paling sesuai dengan situasi dan lawan bicara.</p></div><div className="phase-two-icon"><MessageCircle/></div></div>
        <div className="scenario-picker">{scenarios.map((item, index) => <button key={item.title} className={scenarioIndex === index ? "active" : ""} onClick={() => resetScenario(index)}>{item.title}</button>)}</div>
        <div className="scenario-context"><span>{scenario.setting}</span><b>{scenario.objective}</b></div>
        {conversationDone ? <div className="phase-two-result"><CheckCircle2 size={38}/><h3>Percakapan selesai!</h3><p>Respons tepat: {conversationScore} dari {scenario.turns.length} situasi.</p><button className="primary-btn" onClick={() => resetScenario()}>Ulangi simulasi <RotateCcw size={16}/></button></div> : <div className="conversation-box">
          <div className="conversation-progress"><span>Situasi {turnIndex + 1} / {scenario.turns.length}</span><span>{conversationScore} benar</span></div>
          <div className="npc-bubble"><small>LAWAN BICARA</small><p>{turn.npc}</p></div>
          <h3>{turn.prompt}</h3>
          <div className="conversation-choices">{turn.choices.map((choice, index) => <button key={choice.text} disabled={selectedChoice !== null} className={selectedChoice === index ? (choice.correct ? "right" : "wrong") : ""} onClick={() => chooseConversation(index)}>{choice.text}</button>)}</div>
          {selectedChoice !== null && <div className={"conversation-feedback " + (turn.choices[selectedChoice].correct ? "right" : "wrong")}><b>{turn.choices[selectedChoice].correct ? "Leres! Pilihan tepat." : "Can kirang merenah. Coba perhatikan konteksnya."}</b><span>{turn.choices[selectedChoice].response}</span><small>{turn.choices[selectedChoice].explanation}</small></div>}
          <div className="phase-two-actions">{selectedChoice === null ? <button className="primary-btn" disabled>Choose a response</button> : <button className="primary-btn" onClick={() => { if (turnIndex === scenario.turns.length - 1) setConversationDone(true); else nextConversation(); }}>{turnIndex === scenario.turns.length - 1 ? "Selesai" : "Situasi berikutnya"} <ChevronRight size={16}/></button>}</div>
        </div>}
      </div>}

      {mode === "speaking" && <div className="phase-two-panel">
        <div className="phase-two-head"><div><span className="eyebrow">LISTEN & REPEAT</span><h2>Latihan pelafalan</h2><p>Dengarkan frasa, tirukan dengan suara sendiri, lalu tandai latihanmu selesai.</p></div><div className="phase-two-icon"><Mic2/></div></div>
        <div className="speaking-card"><span>FRASA {speakingIndex + 1} / {phrases.length}</span><h3>{phrase.sundanese}</h3><p>{phrase.meaning}</p><button className="listen-button" onClick={speakPhrase}><Volume2 size={19}/> Dengarkan pelafalan</button><small>{spoken ? "Audio diputar menggunakan suara yang tersedia di perangkat." : "Suara bergantung pada dukungan browser dan voice yang terpasang."}</small></div>
        <div className="speaking-hint"><b>Tips latihan</b><p>{phrase.hint}</p><p>1. Dengarkan sekali. 2. Ucapkan perlahan. 3. Ulangi tanpa melihat teks.</p></div>
        <div className="phase-two-actions"><button className="secondary-btn" onClick={nextPhrase}>Frasa berikutnya <ChevronRight size={16}/></button></div>
      </div>}

      {mode === "stories" && <div className="phase-two-panel">
        <div className="phase-two-head"><div><span className="eyebrow">READING COMPREHENSION</span><h2>Carita pondok</h2><p>Baca cerita pendek berbahasa Sunda, lalu jawab pertanyaan pemahaman.</p></div><div className="phase-two-icon"><BookOpen/></div></div>
        <div className="story-picker">{stories.map((item, index) => <button key={item.title} className={storyIndex === index ? "active" : ""} onClick={() => { setStoryIndex(index); setStoryChoice(""); setStoryChecked(false); }}>{item.title}<small>{item.level}</small></button>)}</div>
        <article className="story-card"><span className="eyebrow">CARITA · {story.level.toUpperCase()}</span><h3>{story.title}</h3>{story.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</article>
        <div className="story-question"><b>{story.question}</b><div className="conversation-choices">{story.options.map((option) => <button key={option} disabled={storyChecked} className={storyChoice === option ? "selected" : ""} onClick={() => setStoryChoice(option)}>{option}</button>)}</div>
          {storyChecked && <div className={"conversation-feedback " + (storyChoice === story.answer ? "right" : "wrong")}><b>{storyChoice === story.answer ? "Jawaban benar!" : "Belum tepat."}</b><span>{story.explanation}</span></div>}
          <div className="phase-two-actions">{!storyChecked ? <button className="primary-btn" disabled={!storyChoice} onClick={() => setStoryChecked(true)}>Periksa jawaban</button> : <button className="primary-btn" onClick={() => { const next = (storyIndex + 1) % stories.length; setStoryIndex(next); setStoryChoice(""); setStoryChecked(false); }}>Cerita berikutnya <ChevronRight size={16}/></button>}</div>
        </div>
      </div>}

      {mode === "grammar" && <div className="phase-two-panel">
        <div className="phase-two-head"><div><span className="eyebrow">GRAMMAR & UNDAK-USUK BASA</span><h2>Tata bahasa dan tingkat tutur</h2><p>Kenali pilihan kata berdasarkan lawan bicara dan suasana percakapan.</p></div><div className="phase-two-icon"><Sparkles/></div></div>
        <div className="grammar-layout"><nav className="grammar-nav">{grammar.map((item, index) => <button key={item.title} className={grammarIndex === index ? "active" : ""} onClick={() => setGrammarIndex(index)}>{item.title}</button>)}</nav><div className="grammar-content"><h3>{lesson.title}</h3><p>{lesson.note}</p><div className="grammar-table"><div className="grammar-table-head"><span>Makna</span><span>Ragam lemes / sopan</span><span>Ragam loma / akrab</span></div>{lesson.rows.map((row) => <div className="grammar-table-row" key={row[0]}><b>{row[0]}</b><span>{row[1]}</span><span>{row[2]}</span></div>)}</div><div className="grammar-tip"><b>Catatan penggunaan</b><p>{lesson.tip}</p></div></div></div>
      </div>}
    </section>
  );
}
