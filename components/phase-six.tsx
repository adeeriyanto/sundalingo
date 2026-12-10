"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, MessageCircle, RotateCcw, ShieldCheck, Sparkles, XCircle } from "lucide-react";

type Option = { text: string; correct: boolean; feedback: string };
type Scenario = { title: string; context: string; relationship: string; prompt: string; target: string; options: Option[]; note: string };

const scenarios: Scenario[] = [
 { title:"Bertemu dosen", context:"Kamu bertemu dosen di kampus pada pagi hari.", relationship:"Lawan bicara: dosen yang belum terlalu akrab", prompt:"Pilih sapaan dan jawaban yang paling santun.", target:"Salam sopan dan penggunaan abdi.", options:[
  {text:"“Wilujeng enjing, Pa. Abdi badé ka perpustakaan.”",correct:true,feedback:"Pilihan ini menggunakan salam dan abdi untuk konteks formal."},
  {text:"“Isuk, euy! Aing rék ka perpustakaan.”",correct:false,feedback:"Isuk dan aing bernuansa sangat akrab/loma, kurang sesuai untuk dosen yang belum akrab."},
  {text:"“Heh, rék ka mana?”",correct:false,feedback:"Sapaan ini terlalu langsung dan tidak menunjukkan kesantunan."}
 ],note:"Dalam praktik, sapaan Pa atau Bu dapat disesuaikan dengan kebiasaan kampus dan hubungan personal."},
 { title:"Meminta bantuan orang yang lebih tua", context:"Kamu meminta seseorang yang lebih tua membantu menunjukkan alamat.", relationship:"Lawan bicara: orang yang belum dikenal", prompt:"Ungkapan pembuka mana yang paling tepat?", target:"Punten sebagai pembuka yang santun.", options:[
  {text:"“Punten, tiasa nyuhunkeun bantosan?”",correct:true,feedback:"Punten dan tiasa nyuhunkeun bantosan membentuk permintaan yang santun."},
  {text:"“Manéh, tulungan kuring!”",correct:false,feedback:"Manéh dan bentuk perintah langsung terlalu akrab untuk orang yang belum dikenal."},
  {text:"“Sia apal alamat ieu?”",correct:false,feedback:"Sia berisiko terdengar kasar dalam konteks ini."}
 ],note:"Tingkat kesantunan juga dipengaruhi intonasi, ekspresi, dan kebiasaan setempat."},
 { title:"Berbicara dengan teman dekat", context:"Kamu mengajak teman sebaya pergi makan setelah kelas.", relationship:"Lawan bicara: teman dekat", prompt:"Pilih ungkapan loma yang wajar untuk teman dekat.", target:"Ragam loma dalam hubungan akrab.", options:[
  {text:"“Hayu urang dahar bareng sanggeus kelas.”",correct:true,feedback:"Ungkapan ini santai dan sesuai untuk mengajak teman dekat."},
  {text:"“Sim kuring badé neda sareng anjeun.”",correct:false,feedback:"Bentuk ini lebih formal/lemes dan terasa tidak alami untuk ajakan santai antarteman dekat."},
  {text:"“Punten, mangga tuang heula, Bapa.”",correct:false,feedback:"Ungkapan ini ditujukan untuk situasi lebih santun dan tidak sesuai konteks teman dekat."}
 ],note:"Loma bukan berarti kasar. Gunakan ragam akrab dengan orang yang memang memiliki hubungan dekat."},
 { title:"Mempersilakan tamu", context:"Seorang tamu yang lebih tua datang ke rumahmu.", relationship:"Lawan bicara: tamu yang dihormati", prompt:"Bagaimana mempersilakan tamu masuk dan duduk?", target:"Mangga lebet dan mangga calik.", options:[
  {text:"“Mangga lebet, Pa. Mangga calik heula.”",correct:true,feedback:"Mangga lebet dan mangga calik merupakan ungkapan mempersilakan yang santun."},
  {text:"“Asup jeung diuk dinya!”",correct:false,feedback:"Bentuk perintah langsung ini kurang halus untuk menyambut tamu yang dihormati."},
  {text:"“Sok asup, diuk waé.”",correct:false,feedback:"Sok dan waé bernuansa lebih akrab, kurang sesuai untuk konteks formal ini."}
 ],note:"Pilihan sapaan Pa/Bu mengikuti identitas dan kebiasaan yang berlaku dalam interaksi."},
 { title:"Membicarakan orang yang dihormati", context:"Kamu menceritakan bahwa ayah temanmu sudah pulang.", relationship:"Orang yang dibicarakan: orang yang dihormati", prompt:"Pilih kalimat yang menggunakan kata kerja lemes untuk orang yang dihormati.", target:"Mulang dibandingkeun sareng wangsul.", options:[
  {text:"“Bapa parantos wangsul.”",correct:true,feedback:"Wangsul merupakan bentuk lemes yang lazim dipakai untuk menyebut kepulangan orang yang dihormati."},
  {text:"“Bapa geus mulang.”",correct:false,feedback:"Mulang merupakan bentuk loma dalam pasangan kosakata yang dipelajari."},
  {text:"“Aing geus balik.”",correct:false,feedback:"Aing tidak sesuai untuk membicarakan orang yang dihormati dan kalimat ini mengubah subjek."}
 ],note:"Undak-usuk dapat membedakan kata untuk diri sendiri dan untuk orang yang dihormati. Perhatikan siapa pelaku tindakannya."},
 { title:"Mengucapkan terima kasih", context:"Tetanggamu yang lebih tua membantu membawa barang.", relationship:"Lawan bicara: tetangga yang lebih tua", prompt:"Pilih ungkapan terima kasih yang santun.", target:"Hatur nuhun sebagai ungkapan terima kasih.", options:[
  {text:"“Hatur nuhun pisan kana bantosanana, Pa.”",correct:true,feedback:"Ungkapan ini menyampaikan terima kasih dengan santun dan jelas."},
  {text:"“Nuhun, bro.”",correct:false,feedback:"Nuhun bisa digunakan secara akrab, tetapi bro tidak cocok untuk konteks ini."},
  {text:"“Heueuh, geus.”",correct:false,feedback:"Ungkapan ini tidak menyampaikan terima kasih."}
 ],note:"Nuhun juga digunakan luas dalam percakapan sehari-hari. Pilihan frasa lengkap dapat menambah kesantunan."}
];

export default function PhaseSix(){
 const [index,setIndex]=useState(0);
 const [selected,setSelected]=useState<number|null>(null);
 const [answers,setAnswers]=useState<boolean[]>([]);
 const [complete,setComplete]=useState(false);
 const current=scenarios[index];
 const score=answers.filter(Boolean).length;
 const choose=(choice:number)=>{if(selected!==null)return;setSelected(choice);setAnswers(old=>[...old,current.options[choice].correct]);};
 const next=()=>{if(index===scenarios.length-1){setComplete(true);return;}setIndex(i=>i+1);setSelected(null);};
 const reset=()=>{setIndex(0);setSelected(null);setAnswers([]);setComplete(false);};
 return <section className="page-content phase-six">
  <div className="section-heading"><span className="eyebrow">TAHAP 6 · UNDAK-USUK BASA</span><h1>Bahasa Sunda sesuai situasi</h1><p>Latih pilihan kata berdasarkan hubungan dengan lawan bicara, tujuan, dan suasana percakapan.</p></div>
  <div className="register-hero"><div className="register-hero-icon"><MessageCircle size={34}/><Sparkles size={17}/></div><div><span className="eyebrow">CONTEXTUAL SPEAKING</span><h2>Bukan sekadar hafal kata, pahami konteksnya.</h2><p>Enam situasi sehari-hari untuk berlatih memilih ragam loma atau lemes secara lebih tepat.</p><div className="register-facts"><span><ShieldCheck size={15}/> 6 situasi</span><span><CheckCircle2 size={15}/> Umpan balik langsung</span><span><MessageCircle size={15}/> Konteks nyata</span></div></div></div>
  {!complete ? <div className="register-quiz panel">
   <div className="register-progress-head"><span>SITUASI {index+1} DARI {scenarios.length}</span><span>{score} benar</span></div>
   <div className="register-progress"><i style={{width:((index+1)/scenarios.length*100)+"%"}}/></div>
   <div className="register-context"><span className="eyebrow">KONTEKS</span><h2>{current.title}</h2><p>{current.context}</p><small>{current.relationship}</small></div>
   <div className="register-question"><b>{current.prompt}</b><div className="register-options">{current.options.map((option,i)=><button key={option.text} disabled={selected!==null} className={selected===i?(option.correct?"right":"wrong"):selected!==null&&option.correct?"right":""} onClick={()=>choose(i)}><span>{String.fromCharCode(65+i)}</span>{option.text}{selected!==null&&option.correct&&<CheckCircle2 size={17}/ >}{selected===i&&!option.correct&&<XCircle size={17}/>}</button>)}</div></div>
   {selected!==null&&<div className={"register-feedback "+(current.options[selected].correct?"right":"wrong")}><b>{current.options[selected].correct?"Leres! Pilihan tepat.":"Can kirang merenah."}</b><p>{current.options[selected].feedback}</p><small><strong>Catatan konteks:</strong> {current.note}</small></div>}
   <div className="register-actions">{selected!==null&&<button className="primary-btn" onClick={next}>{index===scenarios.length-1?"Lihat hasil":"Situasi berikutnya"} <ArrowRight size={16}/></button>}</div>
  </div>:<div className="register-result panel"><div className="register-result-icon"><TrophyIcon/></div><span className="eyebrow">HASIL LATIHAN KONTEKSTUAL</span><h2>{score>=5?"Hadé pisan!":"Terus latihan, kamampuhan bakal ningkat."}</h2><div className="register-score">{score}<small>/{scenarios.length}</small></div><p>{Math.round(score/scenarios.length*100)}% jawaban tepat. Fokus berikutnya: pahami siapa yang berbicara, kepada siapa, dan dalam situasi apa.</p><div className="register-review">{scenarios.map((item,i)=><div key={item.title}><span>{answers[i]?"✓":"×"}</span><b>{item.title}</b><small>{item.target}</small></div>)}</div><button className="primary-btn" onClick={reset}><RotateCcw size={16}/> Ulangi latihan</button></div>}
  <div className="register-note"><ShieldCheck size={17}/><p>Materi ini merupakan contoh pembelajaran Sunda Priangan. Pemakaian loma/lemes dapat bervariasi menurut daerah, usia, kedekatan, dan kebiasaan keluarga. Gunakan penilaian konteks, bukan aturan mutlak.</p></div>
 </section>;
}

function TrophyIcon(){return <Sparkles size={34}/>;}
