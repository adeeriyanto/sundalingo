"use client";

import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { BookOpen, CalendarDays, CheckCircle2, ChevronRight, ClipboardCheck, Brain, Notebook, RotateCcw, Target } from "lucide-react";
import { lessons, type Vocab } from "@/lib/curriculum";
import { isAccepted, type Progress } from "@/lib/progress";

type LearningVocab = Vocab & { lessonId: number };
type Props = { progress: Progress; setProgress: Dispatch<SetStateAction<Progress>>; vocabulary: LearningVocab[] };
type QuizItem = { vocab: LearningVocab; options: string[] };
type View = "review" | "mistakes" | "mastery" | "placement";

const promptFor = (word: string) => "Apa arti “" + word + "”?";
const today = () => new Date().toISOString().slice(0, 10);
const shuffle = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5);
const levelFor = (lessonId: number) => lessons.find((lesson) => lesson.id === lessonId)?.level ?? 1;
const makeQuiz = (items: LearningVocab[], pool: LearningVocab[]): QuizItem[] =>
  items.map((vocab) => ({
    vocab,
    options: shuffle([vocab.indo, ...shuffle(pool.filter((item) => item.sunda !== vocab.sunda).map((item) => item.indo)).filter((value, index, arr) => arr.indexOf(value) === index).slice(0, 3)]),
  }));

export default function PhaseOne({ progress, setProgress, vocabulary }: Props) {
  const [view, setView] = useState<View>("review");
  const [reviewItems, setReviewItems] = useState<QuizItem[]>([]);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewChoice, setReviewChoice] = useState("");
  const [reviewFeedback, setReviewFeedback] = useState<"right" | "wrong" | null>(null);
  const [reviewDone, setReviewDone] = useState(false);
  const [reviewCorrect, setReviewCorrect] = useState(0);
  const [placementItems, setPlacementItems] = useState<QuizItem[]>([]);
  const [placementIndex, setPlacementIndex] = useState(0);
  const [placementChoice, setPlacementChoice] = useState("");
  const [placementCorrect, setPlacementCorrect] = useState(0);
  const [placementDone, setPlacementDone] = useState(false);
  const [placementScore, setPlacementScore] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const masteredSet = useMemo(() => new Set(progress.mastered), [progress.mastered]);
  const mistakeSet = useMemo(() => new Set(progress.mistakes), [progress.mistakes]);
  const masteredCount = vocabulary.filter((item) => masteredSet.has(promptFor(item.sunda)) || masteredSet.has(item.sunda)).length;
  const mistakeWords = vocabulary.filter((item) => mistakeSet.has(promptFor(item.sunda)) || mistakeSet.has(item.sunda));
  const dueCount = vocabulary.filter((item) => {
    const key = promptFor(item.sunda);
    const card = progress.reviewCards?.[key];
    return card ? card.due <= today() : !masteredSet.has(key);
  }).length;
  const currentReview = reviewItems[reviewIndex];
  const currentPlacement = placementItems[placementIndex];
  const searchedVocabulary = vocabulary.filter((item) =>
    item.sunda.toLowerCase().includes(search.toLowerCase()) ||
    item.indo.toLowerCase().includes(search.toLowerCase())
  );

  const startReview = () => {
    const candidates = vocabulary.filter((item) => {
      const key = promptFor(item.sunda);
      const card = progress.reviewCards?.[key];
      const isDue = card ? card.due <= today() : !masteredSet.has(key);
      const needsMistakeReview = (mistakeSet.has(key) || mistakeSet.has(item.sunda)) && (!card || card.due <= today());
      return isDue || needsMistakeReview;
    }).sort((a, b) => {
      const aMistake = mistakeSet.has(promptFor(a.sunda)) ? 0 : 1;
      const bMistake = mistakeSet.has(promptFor(b.sunda)) ? 0 : 1;
      if (aMistake !== bMistake) return aMistake - bMistake;
      const aDue = progress.reviewCards?.[promptFor(a.sunda)]?.due ?? "0000-00-00";
      const bDue = progress.reviewCards?.[promptFor(b.sunda)]?.due ?? "0000-00-00";
      return aDue.localeCompare(bDue);
    }).slice(0, 10);
    setReviewItems(makeQuiz(candidates, vocabulary));
    setReviewIndex(0);
    setReviewChoice("");
    setReviewFeedback(null);
    setReviewDone(false);
    setReviewCorrect(0);
  };

  const answerReview = () => {
    if (!currentReview || !reviewChoice || reviewFeedback) return;
    const key = promptFor(currentReview.vocab.sunda);
    const correct = isAccepted(reviewChoice, [currentReview.vocab.indo]);
    setReviewFeedback(correct ? "right" : "wrong");
    if (correct) setReviewCorrect((count) => count + 1);
    setProgress((previous) => {
      const oldCard = previous.reviewCards?.[key] ?? { due: today(), interval: 0, repetitions: 0 };
      const interval = correct ? (oldCard.repetitions === 0 ? 1 : oldCard.interval === 1 ? 3 : oldCard.interval === 3 ? 7 : Math.min(oldCard.interval * 2, 60)) : 1;
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + interval);
      return {
        ...previous,
        mastered: correct ? [...new Set([...previous.mastered, key])] : previous.mastered,
        mistakes: correct ? previous.mistakes : [...new Set([...previous.mistakes, key])],
        reviewCards: {
          ...(previous.reviewCards ?? {}),
          [key]: { due: dueDate.toISOString().slice(0, 10), interval, repetitions: correct ? oldCard.repetitions + 1 : 0, lastReviewed: today() },
        },
      };
    });
  };

  const nextReview = () => {
    if (reviewIndex >= reviewItems.length - 1) {
      setReviewDone(true);
      return;
    }
    setReviewIndex((index) => index + 1);
    setReviewChoice("");
    setReviewFeedback(null);
  };

  const startPlacement = () => {
    const grouped = [1, 2, 3].flatMap((level) => shuffle(vocabulary.filter((item) => levelFor(item.lessonId) === level)).slice(0, 5));
    const selected = grouped.length >= 10 ? grouped : shuffle(vocabulary).slice(0, 15);
    setPlacementItems(makeQuiz(shuffle(selected).slice(0, 15), vocabulary));
    setPlacementIndex(0);
    setPlacementChoice("");
    setPlacementCorrect(0);
    setPlacementDone(false);
    setPlacementScore(null);
  };

  const answerPlacement = () => {
    if (!currentPlacement || !placementChoice) return;
    const correct = isAccepted(placementChoice, [currentPlacement.vocab.indo]);
    const nextCorrect = placementCorrect + (correct ? 1 : 0);
    setPlacementCorrect(nextCorrect);
    if (placementIndex >= placementItems.length - 1) {
      const score = Math.round((nextCorrect / placementItems.length) * 100);
      const level = score >= 80 ? 3 : score >= 60 ? 2 : 1;
      setPlacementScore(score);
      setPlacementDone(true);
      setProgress((previous) => ({ ...previous, placement: { score, level, total: placementItems.length, completedAt: new Date().toISOString() } }));
    } else {
      setPlacementIndex((index) => index + 1);
      setPlacementChoice("");
    }
  };

  const progressPercent = Math.round((masteredCount / Math.max(vocabulary.length, 1)) * 100);
  const placementLabel = progress.placement?.level === 3 ? "Lanjutan" : progress.placement?.level === 2 ? "Menengah" : "Dasar";

  return (
    <section className="page-content phase-one">
      <div className="section-heading">
        <span className="eyebrow">TAHAP 1 · LEARNING SYSTEM</span>
        <h1>Review & Evaluasi</h1>
        <p>Kenali bagian yang sudah dikuasai, ulangi yang masih sulit, dan ukur kemampuan Bahasa Sundamu.</p>
      </div>

      <div className="phase-overview">
        <div className="phase-overview-card"><div className="phase-overview-icon"><Target /></div><span>Penguasaan kosakata</span><b>{progressPercent}%</b><div className="phase-meter"><i style={{ width: progressPercent + "%" }} /></div><small>{masteredCount} dari {vocabulary.length} kosakata</small></div>
        <div className="phase-overview-card"><div className="phase-overview-icon"><CalendarDays /></div><span>Perlu diulang hari ini</span><b>{dueCount}</b><small>Termasuk materi baru dan jadwal review</small></div>
        <div className="phase-overview-card"><div className="phase-overview-icon"><Notebook /></div><span>Catatan kesalahan</span><b>{mistakeWords.length}</b><small>Kosakata yang pernah dijawab salah</small></div>
      </div>

      <div className="phase-tabs">
        <button className={view === "review" ? "active" : ""} onClick={() => setView("review")}><Brain size={16} /> Smart Review</button>
        <button className={view === "mistakes" ? "active" : ""} onClick={() => setView("mistakes")}><Notebook size={16} /> Mistake Notebook</button>
        <button className={view === "mastery" ? "active" : ""} onClick={() => setView("mastery")}><Target size={16} /> Mastery</button>
        <button className={view === "placement" ? "active" : ""} onClick={() => setView("placement")}><ClipboardCheck size={16} /> Placement Test</button>
      </div>

      {view === "review" && <div className="phase-panel">
        <div className="phase-panel-heading"><div><span className="eyebrow">SPACED REPETITION</span><h2>Waktunya mengulang</h2><p>Kata yang sulit diprioritaskan. Kata yang sudah dikuasai akan dijadwalkan kembali secara bertahap.</p></div><div className="phase-big-icon"><Brain /></div></div>
        {reviewDone ? <div className="phase-complete"><CheckCircle2 size={38} /><h3>Review selesai!</h3><p>Kamu menjawab benar {reviewCorrect} dari {reviewItems.length} pertanyaan.</p><button className="primary-btn" onClick={startReview}>Review lagi <RotateCcw size={16} /></button></div> : currentReview ? <div className="phase-quiz">
          <div className="phase-quiz-meta"><span>PERTANYAAN {reviewIndex + 1} / {reviewItems.length}</span><span>Benar: {reviewCorrect}</span></div>
          <div className="phase-question-word">{currentReview.vocab.sunda}</div><p className="phase-question-prompt">Apa arti kosakata di atas?</p>
          <div className="phase-options">{currentReview.options.map((option) => <button key={option} disabled={!!reviewFeedback} className={(reviewChoice === option ? "selected " : "") + (reviewFeedback && option === currentReview.vocab.indo ? "correct" : "")} onClick={() => setReviewChoice(option)}>{option}{reviewFeedback && option === currentReview.vocab.indo && <CheckCircle2 size={17} />}</button>)}</div>
          {reviewFeedback && <div className={"phase-feedback " + reviewFeedback}><b>{reviewFeedback === "right" ? "Leres! Jawaban benar." : "Can salah, coba ingat kembali."}</b><span>{currentReview.vocab.example} · {currentReview.vocab.translation}</span></div>}
          <div className="phase-quiz-actions">{!reviewFeedback ? <button className="primary-btn" disabled={!reviewChoice} onClick={answerReview}>Periksa jawaban <ChevronRight size={17} /></button> : <button className="primary-btn" onClick={nextReview}>Lanjut <ChevronRight size={17} /></button>}</div>
        </div> : <div className="phase-empty"><BookOpen size={32} /><h3>Belum ada jadwal review</h3><p>Mulai sesi untuk mempelajari kosakata baru atau mengulang materi yang perlu diperkuat.</p><button className="primary-btn" onClick={startReview}>Mulai Smart Review <ChevronRight size={17} /></button></div>}
      </div>}

      {view === "mistakes" && <div className="phase-panel">
        <div className="phase-panel-heading"><div><span className="eyebrow">PERSONAL ERROR LOG</span><h2>Catatan kesalahan</h2><p>Daftar ini menyimpan kosakata yang pernah salah dijawab agar mudah dipelajari kembali.</p></div><div className="phase-big-icon"><Notebook /></div></div>
        {mistakeWords.length ? <div className="mistake-list">{mistakeWords.map((item) => {
          const key = promptFor(item.sunda);
          const mastered = masteredSet.has(key);
          return <div className="mistake-row" key={key}><div><b>{item.sunda}</b><span>{item.indo}</span><small>{item.example}</small></div><span className={mastered ? "mastery-pill done" : "mastery-pill"}>{mastered ? "Dikuasai" : "Perlu latihan"}</span><button onClick={() => setProgress((previous) => ({ ...previous, mastered: [...new Set([...previous.mastered, key])] }))} disabled={mastered}>{mastered ? <CheckCircle2 size={17} /> : "Tandai dikuasai"}</button></div>;
        })}</div> : <div className="phase-empty"><CheckCircle2 size={32} /><h3>Belum ada kesalahan tercatat</h3><p>Bagus. Saat ada jawaban yang keliru di lesson, kosakatanya akan muncul di sini.</p></div>}
      </div>}

      {view === "mastery" && <div className="phase-panel">
        <div className="phase-panel-heading"><div><span className="eyebrow">VOCABULARY TRACKER</span><h2>Penguasaan kosakata</h2><p>Progres dihitung dari kosakata yang pernah dijawab benar, bukan sekadar dibuka.</p></div><div className="phase-big-icon"><Target /></div></div>
        <div className="mastery-total"><div><b>{masteredCount}</b><span>Sudah dikuasai</span></div><div><b>{vocabulary.length - masteredCount}</b><span>Belum dikuasai</span></div><div><b>{progressPercent}%</b><span>Total progres</span></div></div>
        <div className="mastery-levels">{[1, 2, 3].map((level) => {
          const words = vocabulary.filter((item) => levelFor(item.lessonId) === level);
          const done = words.filter((item) => masteredSet.has(promptFor(item.sunda)) || masteredSet.has(item.sunda)).length;
          const pct = Math.round((done / Math.max(words.length, 1)) * 100);
          return <div className="mastery-level" key={level}><div><b>{["", "Dasar", "Menengah", "Lanjutan"][level]}</b><span>{done}/{words.length} kosakata · {pct}%</span></div><div className="phase-meter"><i style={{ width: pct + "%" }} /></div></div>;
        })}</div>
        <div className="mastery-search"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari kosakata atau arti..." /></div>
        <div className="mastery-word-list">{searchedVocabulary.slice(0, 60).map((item) => {
          const key = promptFor(item.sunda);
          const mastered = masteredSet.has(key) || masteredSet.has(item.sunda);
          const mistaken = mistakeSet.has(key) || mistakeSet.has(item.sunda);
          return <div key={key}><span><b>{item.sunda}</b><small>{item.indo}</small></span><em className={mastered ? "mastered" : mistaken ? "mistaken" : ""}>{mastered ? "Dikuasai" : mistaken ? "Perlu review" : "Belum dipelajari"}</em></div>;
        })}</div>
      </div>}

      {view === "placement" && <div className="phase-panel">
        <div className="phase-panel-heading"><div><span className="eyebrow">LEVEL CHECK</span><h2>Ukur kemampuan awal</h2><p>15 pertanyaan dari materi Dasar hingga Lanjutan. Hasilnya memberi rekomendasi level belajar.</p></div><div className="phase-big-icon"><ClipboardCheck /></div></div>
        {placementDone && placementScore !== null ? <div className="phase-complete"><div className="placement-score">{placementScore}<small>/100</small></div><h3>Rekomendasi level: {placementScore >= 80 ? "Lanjutan" : placementScore >= 60 ? "Menengah" : "Dasar"}</h3><p>Jawaban benar {placementCorrect} dari {placementItems.length}. Hasil ini tersimpan di profil belajar.</p><button className="primary-btn" onClick={startPlacement}>Ulangi placement test <RotateCcw size={16} /></button></div> : currentPlacement ? <div className="phase-quiz">
          <div className="phase-quiz-meta"><span>PERTANYAAN {placementIndex + 1} / {placementItems.length}</span><span>Jawaban benar: {placementCorrect}</span></div>
          <div className="phase-question-word">{currentPlacement.vocab.sunda}</div><p className="phase-question-prompt">Pilih arti yang paling tepat.</p>
          <div className="phase-options">{currentPlacement.options.map((option) => <button key={option} className={placementChoice === option ? "selected" : ""} onClick={() => setPlacementChoice(option)}>{option}</button>)}</div>
          <div className="phase-quiz-actions"><button className="primary-btn" disabled={!placementChoice} onClick={answerPlacement}>{placementIndex === placementItems.length - 1 ? "Lihat hasil" : "Berikutnya"} <ChevronRight size={17} /></button></div>
        </div> : <div className="phase-empty"><ClipboardCheck size={32} /><h3>{progress.placement ? "Tes terakhir: " + placementLabel : "Belum ada hasil tes"}</h3><p>{progress.placement ? "Nilai terakhir " + progress.placement.score + "/100. Kamu bisa mengulang tes kapan saja." : "Kerjakan tes singkat untuk mendapatkan gambaran level kemampuanmu."}</p><button className="primary-btn" onClick={startPlacement}>Mulai Placement Test <ChevronRight size={17} /></button></div>}
      </div>}
    </section>
  );
}
