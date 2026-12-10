"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Flame, Trophy, Target, Sparkles, LockKeyhole, CheckCircle2, BookOpen, Star } from "lucide-react";
import type { Progress } from "@/lib/progress";

type Props = { progress: Progress; onLearn: () => void; onReview: () => void };

const badgeRules = [
  { id:"first-step", title:"Léngkah Kahiji", desc:"Selesaikan lesson pertama.", icon:"🌱", test:(p:Progress)=>p.completed.length>=1 },
  { id:"five-lessons", title:"Rajin Diajar", desc:"Selesaikan 5 lesson.", icon:"📚", test:(p:Progress)=>p.completed.length>=5 },
  { id:"ten-lessons", title:"Pangumbara", desc:"Selesaikan 10 lesson.", icon:"🧭", test:(p:Progress)=>p.completed.length>=10 },
  { id:"twenty-lessons", title:"Pangaweruh", desc:"Selesaikan 20 lesson.", icon:"🎓", test:(p:Progress)=>p.completed.length>=20 },
  { id:"all-lessons", title:"Ahli Basa Sunda", desc:"Selesaikan seluruh 45 lesson.", icon:"🏆", test:(p:Progress)=>p.completed.length>=45 },
  { id:"vocab-25", title:"Koléktor Kecap", desc:"Kuasai 25 kosakata.", icon:"💎", test:(p:Progress)=>p.mastered.length>=25 },
  { id:"vocab-100", title:"Kamus Hirup", desc:"Kuasai 100 kosakata.", icon:"📖", test:(p:Progress)=>p.mastered.length>=100 },
  { id:"streak-3", title:"Konsisten", desc:"Capai streak 3 hari.", icon:"🔥", test:(p:Progress)=>p.streak>=3 },
  { id:"streak-7", title:"Tujuh Poé", desc:"Capai streak 7 hari.", icon:"⚡", test:(p:Progress)=>p.streak>=7 },
  { id:"xp-500", title:"Pangumpul XP", desc:"Kumpulkan 500 XP.", icon:"✨", test:(p:Progress)=>p.xp>=500 },
];

function dateKey(date:Date) {
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
}

export default function PhaseThree({ progress, onLearn, onReview }:Props) {
  const [monthOffset,setMonthOffset] = useState(0);
  const calendar = useMemo(() => {
    const today = new Date();
    const month = new Date(today.getFullYear(),today.getMonth()+monthOffset,1);
    const start = new Date(month.getFullYear(),month.getMonth(),1);
    const mondayOffset = (start.getDay()+6)%7;
    const days = new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
    return { title:month.toLocaleDateString("id-ID",{month:"long",year:"numeric"}), cells:Array.from({length:Math.ceil((mondayOffset+days)/7)*7},(_,i)=> {
      const day=i-mondayOffset+1;
      if(day<1||day>days)return null;
      const date=new Date(month.getFullYear(),month.getMonth(),day);
      const key=dateKey(date);
      return {day,key,active:(progress.studyDates||[]).includes(key),today:key===dateKey(today)};
    }) };
  },[monthOffset,progress.studyDates]);
  const unlocked = badgeRules.filter(b=>b.test(progress)).length;
  const dailyDone = progress.dailyCount>=progress.dailyGoal;
  const weekDays = useMemo(()=>Array.from({length:7},(_,i)=>{
    const d=new Date();d.setDate(d.getDate()-(6-i));const key=dateKey(d);
    return {label:d.toLocaleDateString("id-ID",{weekday:"short"}),active:(progress.studyDates||[]).includes(key),today:i===6};
  }),[progress.studyDates]);
  const nextMilestone = [100,250,500,1000,2000].find(x=>progress.xp<x) || 2000;
  return <section className="page-content">
    <div className="section-heading"><span className="eyebrow">LEVEL UP PERJALANANMU</span><h1>Gamifikasi & perjalanan</h1><p>Konsistensi lebih penting daripada belajar maraton sekali lalu menghilang tiga minggu. 🌿</p></div>
    <div className="phase-three-stats">
      <div><span className="phase-three-icon"><Flame/></span><small>Streak saat ini</small><b>{progress.streak} hari</b><em>Terus jaga ritmenya</em></div>
      <div><span className="phase-three-icon"><Trophy/></span><small>Badge terbuka</small><b>{unlocked}/{badgeRules.length}</b><em>{Math.round(unlocked/badgeRules.length*100)}% koleksi</em></div>
      <div><span className="phase-three-icon"><Sparkles/></span><small>Total XP</small><b>{progress.xp} XP</b><em>{nextMilestone-progress.xp} XP ke milestone berikutnya</em></div>
    </div>
    <div className="phase-three-grid">
      <div className="phase-three-panel">
        <div className="phase-three-heading"><div><span className="eyebrow">KALENDER BELAJAR</span><h2>Jejak belajarmu</h2></div><CalendarDays/></div>
        <div className="calendar-toolbar"><button onClick={()=>setMonthOffset(v=>v-1)} aria-label="Bulan sebelumnya">‹</button><b>{calendar.title}</b><button disabled={monthOffset>=0} onClick={()=>setMonthOffset(v=>Math.min(0,v+1))} aria-label="Bulan berikutnya">›</button></div>
        <div className="learning-calendar">{["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map(x=><span className="calendar-weekday" key={x}>{x}</span>)}{calendar.cells.map((cell,i)=>cell?<span key={cell.key} className={"calendar-day "+(cell.active?"active":"")+(cell.today?" today":"")}>{cell.day}</span>:<span key={"blank-"+i}/>)}</div>
        <div className="calendar-legend"><span><i/> Hari belajar tercatat</span><small>Data berdasarkan aktivitas sejak fitur kalender aktif.</small></div>
      </div>
      <div className="phase-three-panel">
        <div className="phase-three-heading"><div><span className="eyebrow">TARGET HARIAN</span><h2>Tantangan poé ieu</h2></div><Target/></div>
        <div className="daily-challenge-art">🎯</div>
        <h3>{dailyDone?"Tantangan selesai!":"Sakedik unggal dinten."}</h3>
        <p>{dailyDone?"Target harianmu tercapai. Pertahankan kebiasaan baik ini.":"Selesaikan lesson sesuai target harian untuk menjaga konsistensi belajar."}</p>
        <div className="daily-progress-label"><span>Progres hari ini</span><b>{Math.min(progress.dailyCount,progress.dailyGoal)}/{progress.dailyGoal} lesson</b></div>
        <div className="daily-progress-track"><i style={{width:Math.min(100,progress.dailyCount/progress.dailyGoal*100)+"%"}}/></div>
        <button className="primary-btn" onClick={onLearn}><BookOpen size={17}/>{dailyDone?"Belajar lagi":"Mulai lesson"}</button>
        <div className="weekly-strip">{weekDays.map((d,i)=><div key={i} className={d.active?"done":""}><span>{d.active?<CheckCircle2 size={16}/>:<i/>}</span><small>{d.label}</small></div>)}</div>
      </div>
    </div>
    <div className="phase-three-panel path-panel">
      <div className="phase-three-heading"><div><span className="eyebrow">PETA KURIKULUM</span><h2>Perjalanan 3 tahap</h2></div><Star/></div>
      <div className="gamified-path">
        {[{n:"01",name:"Dasar",desc:"Sapaan, perkenalan, angka, dan percakapan harian.",count:12},{n:"02",name:"Menengah",desc:"Situasi sosial, aktivitas, waktu, dan cerita.",count:13},{n:"03",name:"Lanjutan",desc:"Undak-usuk basa, babasan, budaya, dan percakapan mahir.",count:10},{n:"04",name:"Mahir",desc:"Partikel Priangan, ekspresi spontan, humor, narasi, dan argumentasi.",count:5},{n:"05",name:"Gaul Priangan",desc:"Bahasa tongkrongan, percakapan natural, variasi tutur, dan bahasa digital.",count:5}].map((unit,i)=>{
          const ranges=[[1,12],[13,25],[26,35],[36,40],[41,45]]; const [from,to]=ranges[i]; const complete=progress.completed.filter(id=>id>=from&&id<=to).length;
          return <div className="gamified-unit" key={unit.n}><div className={"gamified-unit-number unit-"+i}>{complete===10?<CheckCircle2/>:unit.n}</div><div className="gamified-unit-copy"><div><b>{unit.name}</b><small>{complete}/{unit.count} lesson selesai</small></div><p>{unit.desc}</p><div className="daily-progress-track"><i style={{width:complete/unit.count*100+"%"}}/></div></div><span className="unit-status">{complete===10?"Tuntas":complete>0?"Berjalan":i===0?"Mulai":"Terkunci"}</span></div>
        })}
      </div>
      <button className="outline-btn" onClick={onLearn}>Buka semua lesson <BookOpen size={16}/></button>
    </div>
    <div className="phase-three-panel badge-panel">
      <div className="phase-three-heading"><div><span className="eyebrow">KOLEKSI PENCAPAIAN</span><h2>Badge dan penghargaan</h2></div><Trophy/></div>
      <div className="badge-progress"><span>{unlocked} dari {badgeRules.length} badge terbuka</span><b>{Math.round(unlocked/badgeRules.length*100)}%</b><div className="daily-progress-track"><i style={{width:unlocked/badgeRules.length*100+"%"}}/></div></div>
      <div className="gamified-badges">{badgeRules.map(b=>{const open=b.test(progress);return <div key={b.id} className={"gamified-badge "+(open?"open":"")}><span>{open?b.icon:<LockKeyhole size={20}/>}</span><div><b>{b.title}</b><small>{b.desc}</small></div>{open&&<CheckCircle2 size={17}/>}</div>})}</div>
    </div>
    <div className="phase-three-review"><div><b>Perlu menguatkan materi?</b><span>Ulangi kosakata dan soal yang pernah keliru agar makin melekat.</span></div><button className="outline-btn" onClick={onReview}>Buka Smart Review</button></div>
  </section>;
}
