"use client";

import { useMemo } from "react";
import { Activity, ArrowRight, BookOpen, Brain, CalendarCheck, ChartNoAxesColumnIncreasing, Flame, Lightbulb, RotateCcw, Target, Trophy } from "lucide-react";
import { lessons, type Lesson, type Vocab } from "@/lib/curriculum";
import type { Progress } from "@/lib/progress";

type LearningVocab = Vocab & { lessonId: number };
type Props = {
  progress: Progress;
  vocabulary: LearningVocab[];
  onStartLesson: (lesson: Lesson) => void;
  onReview: () => void;
  onPractice: () => void;
};

const localDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
};

export default function PhaseFour({ progress, vocabulary, onStartLesson, onReview, onPractice }: Props) {
  const insights = useMemo(() => {
    const mistakeSet = new Set(progress.mistakes);
    const masteredSet = new Set(progress.mastered);
    const weakLessons = lessons.map((lesson) => ({
      lesson,
      mistakes: lesson.questions.filter((question) => mistakeSet.has(question.prompt)).length,
    })).filter((item) => item.mistakes > 0).sort((a, b) => b.mistakes - a.mistakes);
    const masteredCount = vocabulary.filter((item) => masteredSet.has(`Apa arti “${item.sunda}”?`) || masteredSet.has(item.sunda)).length;
    const mastery = Math.round((masteredCount / Math.max(vocabulary.length, 1)) * 100);
    const targetLevel = progress.placement?.level ?? (progress.completed.length >= 20 ? 3 : progress.completed.length >= 10 ? 2 : 1);
    const nextLesson = lessons.find((lesson) => lesson.level === targetLevel && !progress.completed.includes(lesson.id))
      ?? lessons.find((lesson) => !progress.completed.includes(lesson.id))
      ?? lessons[0];
    const lastSeven = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      const key = localDateKey(date);
      return { key, label: date.toLocaleDateString("id-ID", { weekday: "short" }), active: (progress.studyDates ?? []).includes(key) };
    });
    const activeDays = lastSeven.filter((day) => day.active).length;
    const recommendation = weakLessons[0]?.lesson ?? nextLesson;
    return { weakLessons, masteredCount, mastery, targetLevel, nextLesson, lastSeven, activeDays, recommendation };
  }, [progress, vocabulary]);

  const levelName = ["", "Dasar", "Menengah", "Lanjutan"][insights.targetLevel];

  return (
    <section className="page-content phase-four">
      <div className="section-heading">
        <span className="eyebrow">TAHAP 4 · ADAPTIVE LEARNING</span>
        <h1>Rencana belajar personal</h1>
        <p>Rekomendasi disusun dari hasil tes, jawaban yang keliru, penguasaan kosakata, dan aktivitas belajarmu.</p>
      </div>

      <div className="adaptive-hero">
        <div className="adaptive-hero-copy">
          <span><Lightbulb size={15} /> REKOMENDASI UTAMA</span>
          <h2>{insights.weakLessons.length ? "Perkuat materi yang masih sulit" : "Lanjutkan langkah berikutnya"}</h2>
          <p>{insights.weakLessons.length
            ? `Ada ${insights.weakLessons.reduce((sum, item) => sum + item.mistakes, 0)} catatan jawaban keliru pada ${insights.weakLessons.length} lesson. Mulai dari materi dengan kesalahan terbanyak.`
            : `Belum ada pola kesalahan yang tercatat. Lanjutkan kurikulum pada level ${levelName.toLowerCase()} untuk membangun kemampuan secara bertahap.`}</p>
          <button className="primary-btn" onClick={() => onStartLesson(insights.recommendation)}>
            {insights.weakLessons.length ? "Latih ulang materi prioritas" : "Lanjutkan lesson"} <ArrowRight size={17} />
          </button>
        </div>
        <div className="adaptive-hero-art"><Brain size={56} /><span>AI-INSPIRED</span><small>Aturan adaptif lokal</small></div>
      </div>

      <div className="adaptive-metrics">
        <div><span className="adaptive-metric-icon"><Target /></span><small>Penguasaan kosakata</small><b>{insights.mastery}%</b><em>{insights.masteredCount} / {vocabulary.length} kata</em></div>
        <div><span className="adaptive-metric-icon"><Activity /></span><small>Aktif 7 hari terakhir</small><b>{insights.activeDays}/7</b><em>Hari dengan aktivitas belajar</em></div>
        <div><span className="adaptive-metric-icon"><BookOpen /></span><small>Level rekomendasi</small><b>{levelName}</b><em>{progress.placement ? "Berdasarkan placement test" : "Estimasi dari progres lesson"}</em></div>
        <div><span className="adaptive-metric-icon"><Flame /></span><small>Streak saat ini</small><b>{progress.streak} hari</b><em>Belajar berturut-turut</em></div>
      </div>

      <div className="adaptive-grid">
        <div className="panel adaptive-panel">
          <div className="adaptive-panel-heading"><div><span className="eyebrow">FOCUS AREA</span><h2>Materi yang perlu diperkuat</h2></div><ChartNoAxesColumnIncreasing /></div>
          {insights.weakLessons.length ? <div className="adaptive-weak-list">{insights.weakLessons.slice(0, 5).map(({ lesson, mistakes }) => (
            <div className="adaptive-weak-row" key={lesson.id}>
              <div><b>{lesson.title}</b><small>{lesson.unit} · Level {lesson.level}</small></div>
              <span>{mistakes} salah</span>
              <button onClick={() => onStartLesson(lesson)} aria-label={"Latih ulang " + lesson.title}><ArrowRight size={17} /></button>
            </div>
          ))}</div> : <div className="adaptive-empty"><Trophy size={25} /><b>Belum ada fokus kesalahan</b><span>Catatan akan muncul setelah ada jawaban lesson yang keliru.</span></div>}
          <button className="outline-btn" onClick={onReview}><RotateCcw size={16} /> Buka Smart Review</button>
        </div>

        <div className="panel adaptive-panel">
          <div className="adaptive-panel-heading"><div><span className="eyebrow">WEEKLY CONSISTENCY</span><h2>Aktivitas mingguan</h2></div><CalendarCheck /></div>
          <div className="adaptive-week">{insights.lastSeven.map((day) => <div key={day.key} className={day.active ? "active" : ""}><span>{day.active ? "✓" : "·"}</span><small>{day.label}</small></div>)}</div>
          <div className="adaptive-week-summary"><b>{insights.activeDays} hari aktif</b><span>dari 7 hari terakhir</span></div>
          <p className="adaptive-note">Aktivitas dihitung saat lesson diselesaikan. Membuka aplikasi saja belum dihitung sebagai sesi belajar.</p>
        </div>
      </div>

      <div className="adaptive-next panel">
        <div><span className="eyebrow">NEXT BEST STEP</span><h2>{insights.nextLesson.title}</h2><p>{insights.nextLesson.objective}</p><small>Level {insights.nextLesson.level} · {insights.nextLesson.unit}</small></div>
        <button className="primary-btn" onClick={() => onStartLesson(insights.nextLesson)}>Mulai lesson <ArrowRight size={17} /></button>
      </div>

      <div className="adaptive-practice">
        <div><b>Belajar lewat konteks percakapan</b><span>Latih pemilihan ungkapan dalam situasi sehari-hari.</span></div>
        <button className="outline-btn" onClick={onPractice}>Buka simulasi percakapan <ArrowRight size={16} /></button>
      </div>
    </section>
  );
}
