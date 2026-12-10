"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Brain, CheckCircle2, CircleHelp, Gauge, RotateCcw, Sparkles, Trophy, XCircle } from "lucide-react";
import { lessons, type Question } from "@/lib/curriculum";
import type { Progress } from "@/lib/progress";

type Item = { question: Question; level: 1 | 2 | 3; lessonTitle: string };
type Attempt = { score: number; total: number; level: 1 | 2 | 3; completedAt: string };
type Props = { progress: Progress; onSaveResult: (result: Attempt) => void };

const levelLabel = (level: number) => ["", "Dasar", "Menengah", "Lanjutan"][level];

export default function PhaseFive({ progress, onSaveResult }: Props) {
  const pool = useMemo<Item[]>(() => lessons.flatMap((lesson) => {
    const words = lesson.vocab;
    return words.flatMap((word, index) => {
      const distractors = words.filter((_, i) => i !== index);
      const optionsFor = (answer: string, key: "indo" | "sunda" | "translation") => [answer, ...distractors.map((item) => item[key]).filter((value) => value !== answer).slice(0, 3)].sort((a, b) => a.localeCompare(b, "id"));
      const questions: Question[] = [
        { prompt: `Apa arti “${word.sunda}” dalam Bahasa Indonesia?`, answer: word.indo, options: optionsFor(word.indo, "indo"), explanation: `“${word.sunda}” berarti ${word.indo}. Contoh: ${word.example} (${word.translation})`, kind: "meaning" },
        { prompt: `Apa terjemahan kalimat “${word.example}”?`, answer: word.translation, options: optionsFor(word.translation, "translation"), explanation: `Kalimat “${word.example}” berarti “${word.translation}”.`, kind: "translate" },
        { prompt: `Ungkapan Sunda mana yang berarti “${word.indo}”?`, answer: word.sunda, options: optionsFor(word.sunda, "sunda"), explanation: `Ungkapan yang tepat adalah “${word.sunda}”. Contoh: ${word.example} (${word.translation})`, kind: "context" },
      ];
      return questions.map((question) => ({ question, level: lesson.level, lessonTitle: lesson.title }));
    });
  }), []);
  const [running, setRunning] = useState(false);
  const [current, setCurrent] = useState<Item | null>(null);
  const [used, setUsed] = useState<string[]>([]);
  const [selected, setSelected] = useState("");
  const [checked, setChecked] = useState(false);
  const [level, setLevel] = useState<1 | 2 | 3>(progress.adaptiveBest?.level ?? progress.placement?.level ?? 1);
  const [streak, setStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [number, setNumber] = useState(0);
  const [finished, setFinished] = useState<Attempt | null>(null);

  const pick = (target: 1 | 2 | 3, excluded: string[]) => {
    const available = pool.filter((item) => item.level === target && !excluded.includes(item.question.prompt));
    const fallback = pool.filter((item) => !excluded.includes(item.question.prompt)).sort((a, b) => Math.abs(a.level - target) - Math.abs(b.level - target));
    const options = available.length ? available : fallback;
    if (!options.length) return null;
    return options[Math.floor(Math.random() * options.length)];
  };

  const start = () => {
    const base = (progress.adaptiveBest?.level ?? progress.placement?.level ?? 1) as 1 | 2 | 3;
    const first = pick(base, []);
    setLevel(base); setStreak(0); setCorrect(0); setWrong(0); setNumber(1);
    setUsed(first ? [first.question.prompt] : []); setCurrent(first); setSelected(""); setChecked(false); setFinished(null); setRunning(true);
  };

  const submit = () => {
    if (!current || !selected || checked) return;
    const ok = selected === current.question.answer;
    setChecked(true);
    if (ok) { setCorrect((value) => value + 1); setStreak((value) => value + 1); }
    else { setWrong((value) => value + 1); setStreak(0); }
  };

  const advance = () => {
    if (!current) return;
    const ok = selected === current.question.answer;
    const nextLevel = (ok && streak + 1 >= 2 ? Math.min(3, level + 1) : !ok ? Math.max(1, level - 1) : level) as 1 | 2 | 3;
    if (number >= 10) {
      const finalCorrect = correct + (ok ? 1 : 0);
      const result: Attempt = { score: Math.round((finalCorrect / 10) * 100), total: 10, level: nextLevel, completedAt: new Date().toISOString() };
      setFinished(result); setRunning(false); setCurrent(null); onSaveResult(result); return;
    }
    const nextUsed = [...used, current.question.prompt];
    const next = pick(nextLevel, nextUsed);
    setLevel(nextLevel); setUsed(nextUsed); setCurrent(next); setNumber((value) => value + 1); setSelected(""); setChecked(false);
  };

  const finalScore = finished?.score ?? 0;
  const best = progress.adaptiveBest;

  return (
    <section className="page-content phase-five">
      <div className="section-heading">
        <span className="eyebrow">TAHAP 5 · SKILL ASSESSMENT</span>
        <h1>Tes adaptif</h1>
        <p>Tingkat kesulitan menyesuaikan jawabanmu. Dua jawaban benar berturut-turut menaikkan level, jawaban salah menurunkannya.</p>
      </div>

      {!running && !finished && <div className="adaptive-test-intro panel">
        <div className="adaptive-test-art"><Brain size={52}/><Sparkles size={20}/></div>
        <div className="adaptive-test-copy"><span className="eyebrow">10 SOAL · 3 FORMAT · LEVEL DINAMIS</span><h2>Ukur kemampuan Bahasa Sundamu</h2><p>Bank soal memadukan arti kosakata, terjemahan kalimat, dan pemilihan ungkapan. Tes dimulai dari level rekomendasi, lalu menyesuaikan tingkat kesulitan berdasarkan jawabanmu.</p>
          <div className="adaptive-test-facts"><span><CircleHelp size={15}/> 10 pertanyaan acak</span><span><Gauge size={15}/> 3 tingkat kesulitan</span><span><Brain size={15}/> 3 format soal</span></div>
          <button className="primary-btn" onClick={start}>Mulai tes adaptif <ArrowRight size={17}/></button>
        </div>
        {best && <div className="adaptive-last-result"><small>HASIL TERAKHIR TERSIMPAN</small><b>{best.score}/100</b><span>Level akhir: {levelLabel(best.level)}</span></div>}
      </div>}

      {running && current && <div className="adaptive-test-shell panel">
        <div className="adaptive-test-top"><span>PERTANYAAN {number} / 10</span><span>Level <b>{levelLabel(level)}</b></span></div>
        <div className="adaptive-test-progress"><i style={{width:(number/10*100)+"%"}}/></div>
        <div className="adaptive-test-scoreline"><span>✓ {correct} benar</span><span>✕ {wrong} salah</span><span>🔥 {streak} beruntun</span></div>
        <div className="adaptive-question"><span className="eyebrow">{current.lessonTitle} · LEVEL {current.level}</span><h2>{current.question.prompt}</h2><p>Pilih jawaban yang paling tepat.</p></div>
        <div className="adaptive-options">{current.question.options.map((option, index) => <button key={option} disabled={checked} className={checked && option===current.question.answer ? "correct" : checked && option===selected ? "incorrect" : selected===option ? "selected" : ""} onClick={()=>setSelected(option)}><span>{String.fromCharCode(65+index)}</span>{option}{checked && option===current.question.answer && <CheckCircle2 size={17}/>} {checked && option===selected && option!==current.question.answer && <XCircle size={17}/>}</button>)}</div>
        {checked && <div className={"adaptive-explanation "+(selected===current.question.answer?"right":"wrong")}><b>{selected===current.question.answer?"Jawaban benar!":"Belum tepat."}</b><p>{current.question.explanation}</p></div>}
        <div className="adaptive-test-actions">{!checked ? <button className="primary-btn" disabled={!selected} onClick={submit}>Periksa jawaban <CheckCircle2 size={16}/></button> : <button className="primary-btn" onClick={advance}>{number===10?"Lihat hasil":"Pertanyaan berikutnya"} <ArrowRight size={16}/></button>}</div>
      </div>}

      {finished && <div className="adaptive-test-result panel">
        <div className="adaptive-test-result-icon"><Trophy size={38}/></div><span className="eyebrow">HASIL TES ADAPTIF</span><h2>{finalScore>=80?"Hebat! Kemampuanmu kuat.":finalScore>=60?"Fondasinya mulai terbentuk.":"Terus berlatih, kamu sedang berkembang."}</h2>
        <div className="adaptive-test-final-score">{finalScore}<small>/100</small></div>
        <div className="adaptive-test-result-stats"><div><b>{finished.score/10}</b><span>Jawaban benar</span></div><div><b>{10-finished.score/10}</b><span>Jawaban salah</span></div><div><b>{levelLabel(finished.level)}</b><span>Level akhir</span></div></div>
        <p>Level akhir menunjukkan tingkat kesulitan yang berhasil dicapai selama tes, bukan sertifikasi kemampuan resmi. Nilai dihitung dari seluruh 10 jawaban, termasuk jawaban terakhir.</p>
        <button className="primary-btn" onClick={start}><RotateCcw size={16}/> Ulangi tes</button>
      </div>}
    </section>
  );
}
