"use client";

import { useEffect, useState } from "react";
import { Headphones, Volume2, RotateCcw, ArrowRight, CheckCircle2, XCircle, Gauge, MessageCircle, Sparkles } from "lucide-react";

type Clip = { title:string; level:string; situation:string; lines:{speaker:string;text:string}[]; question:string; options:string[]; answer:string; explanation:string };
const clips:Clip[]=[
 {title:"Saling menyapa",level:"Dasar",situation:"Dua orang bertemu pada pagi hari.",lines:[{speaker:"Rina",text:"Wilujeng enjing, Dini. Kumaha damang?"},{speaker:"Dini",text:"Wilujeng enjing. Alhamdulillah, abdi saé. Hatur nuhun."},{speaker:"Rina",text:"Badé angkat ka mana ayeuna?"},{speaker:"Dini",text:"Abdi badé ka sakola."}],question:"Ke mana Dini akan pergi?",options:["Ka pasar","Ka sakola","Ka kantor","Ka perpustakaan"],answer:"Ka sakola",explanation:"Dini mengatakan, “Abdi badé ka sakola”, artinya ia akan pergi ke sekolah."},
 {title:"Membeli makanan",level:"Dasar",situation:"Pembeli memesan makanan di warung.",lines:[{speaker:"Padagang",text:"Mangga, badé mésér naon?"},{speaker:"Dedi",text:"Abdi badé mésér sangu sareng endog."},{speaker:"Padagang",text:"Badé sabaraha bungkus?"},{speaker:"Dedi",text:"Hiji bungkus waé. Sabaraha sadayana?"},{speaker:"Padagang",text:"Dalapan rébu rupiah."}],question:"Apa yang dibeli Dedi?",options:["Sangu sareng endog","Sangu sareng lauk","Mie sareng endog","Cai sareng roti"],answer:"Sangu sareng endog",explanation:"Dedi menyebutkan secara langsung bahwa ia membeli nasi dan telur."},
 {title:"Mencari arah",level:"Menengah",situation:"Seseorang bertanya lokasi halte kepada warga.",lines:[{speaker:"Tamu",text:"Punten, halte beus aya di mana nya?"},{speaker:"Warga",text:"Aya di payun, caket toko warna biru."},{speaker:"Tamu",text:"Ti dieu kedah leumpang sabaraha lami?"},{speaker:"Warga",text:"Kira-kira lima menit, teras belok ka katuhu."}],question:"Berapa lama waktu berjalan menuju halte?",options:["Dua menit","Lima menit","Sapuluh menit","Lima belas menit"],answer:"Lima menit",explanation:"Warga menjawab, “Kira-kira lima menit”."},
 {title:"Rencana akhir pekan",level:"Menengah",situation:"Dua teman membicarakan rencana hari Minggu.",lines:[{speaker:"Asep",text:"Minggu ieu rék ka mana?"},{speaker:"Nia",text:"Abdi badé ngiring ibu ka pasar."},{speaker:"Asep",text:"Badé mésér naon?"},{speaker:"Nia",text:"Mésér sayuran sareng buah kanggo di bumi."}],question:"Dengan siapa Nia akan pergi ke pasar?",options:["Dengan kakaknya","Dengan temannya","Dengan ibunya","Sendirian"],answer:"Dengan ibunya",explanation:"Nia mengatakan, “ngiring ibu ka pasar”, yaitu ikut ibunya ke pasar."},
 {title:"Menerima tamu",level:"Lanjutan",situation:"Seorang tamu datang ke rumah keluarga.",lines:[{speaker:"Tuan rumah",text:"Wilujeng sumping, mangga lebet."},{speaker:"Tamu",text:"Hatur nuhun. Punten parantos ngaganggu."},{speaker:"Tuan rumah",text:"Teu nanaon. Mangga calik heula."},{speaker:"Tamu",text:"Muhun, hatur nuhun kana kasumpinganana."}],question:"Apa yang dipersilakan tuan rumah kepada tamu?",options:["Untuk pulang","Untuk masuk dan duduk","Untuk makan di luar","Untuk menunggu di jalan"],answer:"Untuk masuk dan duduk",explanation:"Tuan rumah mengatakan “mangga lebet” dan “mangga calik”, yaitu mempersilakan masuk dan duduk."},
 {title:"Gotong royong warga",level:"Lanjutan",situation:"Warga membahas kegiatan kebersihan lingkungan.",lines:[{speaker:"Ketua RT",text:"Saptu payun urang ngayakeun gotong royong."},{speaker:"Warga",text:"Naon waé anu kedah diberesihan?"},{speaker:"Ketua RT",text:"Jalan lembur sareng solokan. Urang ogé misahkeun runtah organik sareng anorganik."},{speaker:"Warga",text:"Muhun, abdi badé nyiapkeun pakakas beberesih."}],question:"Apa saja yang akan dibersihkan warga?",options:["Pasar dan sekolah","Jalan kampung dan selokan","Rumah dan kebun","Sungai dan sawah"],answer:"Jalan kampung dan selokan",explanation:"Ketua RT menyebut “jalan lembur sareng solokan” sebagai bagian yang akan dibersihkan."}
];

export default function PhaseSeven(){
 const [index,setIndex]=useState(0);
 const [choice,setChoice]=useState("");
 const [checked,setChecked]=useState(false);
 const [answers,setAnswers]=useState<boolean[]>([]);
 const [done,setDone]=useState(false);
 const [rate,setRate]=useState<"slow"|"normal">("normal");
 const [audioSupported,setAudioSupported]=useState(true);
 const clip=clips[index];
 const score=answers.filter(Boolean).length;
 useEffect(()=>()=>{if(typeof window!=="undefined"&&"speechSynthesis"in window)window.speechSynthesis.cancel();},[]);
 const play=()=>{
  if(typeof window==="undefined"||!("speechSynthesis"in window)){setAudioSupported(false);return;}
  window.speechSynthesis.cancel();
  const text=clip.lines.map(line=>line.speaker+". "+line.text).join(". ");
  const utterance=new SpeechSynthesisUtterance(text);
  const voices=window.speechSynthesis.getVoices();
  const voice=voices.find(v=>v.lang.toLowerCase().startsWith("su"))||voices.find(v=>v.lang.toLowerCase().startsWith("id"));
  if(voice)utterance.voice=voice;
  utterance.lang=voice?.lang||"id-ID";
  utterance.rate=rate==="slow"?.78:0.92;
  utterance.onstart=()=>setAudioSupported(true);
  utterance.onerror=()=>setAudioSupported(false);
  window.speechSynthesis.speak(utterance);
 };
 const submit=()=>{if(!choice||checked)return;setChecked(true);setAnswers(old=>[...old,choice===clip.answer]);};
 const next=()=>{if(index===clips.length-1){setDone(true);return;}setIndex(i=>i+1);setChoice("");setChecked(false);};
 const reset=()=>{window.speechSynthesis?.cancel();setIndex(0);setChoice("");setChecked(false);setAnswers([]);setDone(false);};
 return <section className="page-content phase-seven">
  <div className="section-heading"><span className="eyebrow">TAHAP 7 · LISTENING COMPREHENSION</span><h1>Asah kemampuan menyimak</h1><p>Dengarkan percakapan Bahasa Sunda, tangkap informasi penting, lalu jawab pertanyaan tanpa mengandalkan teks.</p></div>
  <div className="listening-hero"><div className="listening-hero-icon"><Headphones size={38}/><Sparkles size={17}/></div><div><span className="eyebrow">DENGARKAN · PAHAMI · JAWAB</span><h2>Latih telinga memahami percakapan.</h2><p>Enam dialog bertingkat dari situasi sederhana hingga percakapan sehari-hari yang lebih panjang.</p><div className="listening-facts"><span><MessageCircle size={15}/> 6 dialog</span><span><Gauge size={15}/> 3 tingkat</span><span><CheckCircle2 size={15}/> Evaluasi langsung</span></div></div></div>
  {!done?<div className="listening-card panel">
   <div className="listening-top"><span>DIALOG {index+1} / {clips.length}</span><span className={"listening-level level-"+clip.level.toLowerCase()}>{clip.level}</span></div>
   <div className="listening-progress"><i style={{width:((index+1)/clips.length*100)+"%"}}/></div>
   <div className="listening-context"><span className="eyebrow">SITUASI</span><h2>{clip.title}</h2><p>{clip.situation}</p></div>
   <div className="listening-player"><div className="listening-disc"><Headphones size={30}/></div><div className="listening-player-copy"><b>Audio percakapan</b><small>Dengarkan sebelum membuka transkrip.</small></div><button className="listen-button" onClick={play}><Volume2 size={18}/> Putar audio</button></div>
   <div className="listening-speed"><span>Kecepatan suara</span><div><button className={rate==="slow"?"active":""} onClick={()=>setRate("slow")}>Pelan</button><button className={rate==="normal"?"active":""} onClick={()=>setRate("normal")}>Normal</button></div></div>
   {!audioSupported&&<p className="listening-warning">Browser ini tidak mendukung pemutaran suara. Coba browser lain atau aktifkan fitur text-to-speech perangkat.</p>}
   <div className="listening-question"><b>{clip.question}</b><div className="listening-options">{clip.options.map((option,i)=><button key={option} disabled={checked} className={checked&&option===clip.answer?"right":checked&&option===choice?"wrong":choice===option?"selected":""} onClick={()=>setChoice(option)}><span>{String.fromCharCode(65+i)}</span>{option}{checked&&option===clip.answer&&<CheckCircle2 size={17} />}{checked&&option===choice&&option!==clip.answer&&<XCircle size={17}/>}</button>)}</div></div>
   {checked&&<div className={"listening-feedback "+(choice===clip.answer?"right":"wrong")}><b>{choice===clip.answer?"Jawaban benar!":"Belum tepat."}</b><p>{clip.explanation}</p><details><summary>Lihat transkrip percakapan</summary><div className="listening-transcript">{clip.lines.map((line,i)=><p key={i}><b>{line.speaker}:</b> {line.text}</p>)}</div></details></div>}
   <div className="listening-actions">{!checked?<button className="primary-btn" disabled={!choice} onClick={submit}>Periksa jawaban <CheckCircle2 size={16}/></button>:<button className="primary-btn" onClick={next}>{index===clips.length-1?"Lihat hasil":"Dialog berikutnya"} <ArrowRight size={16}/></button>}</div>
  </div>:<div className="listening-result panel"><div className="listening-result-icon"><Headphones size={34}/></div><span className="eyebrow">HASIL LATIHAN MENYIMAK</span><h2>{score>=5?"Hadé pisan!":"Terus latih kemampuan menyimakmu."}</h2><div className="listening-score">{score}<small>/{clips.length}</small></div><p>{Math.round(score/clips.length*100)}% jawaban tepat. Coba ulangi dialog yang masih sulit dan perhatikan kata kunci dalam percakapan.</p><div className="listening-review">{clips.map((item,i)=><div key={item.title}><span>{answers[i]?"✓":"×"}</span><b>{item.title}</b><small>{item.level}</small></div>)}</div><button className="primary-btn" onClick={reset}><RotateCcw size={16}/> Ulangi latihan</button></div>}
  <div className="listening-note"><Headphones size={17}/><p>Audio dibuat menggunakan fitur text-to-speech pada browser/perangkat. Ketersediaan suara Bahasa Sunda tidak dijamin; jika tidak tersedia, browser dapat menggunakan suara Bahasa Indonesia sehingga pelafalan mungkin kurang alami.</p></div>
 </section>;
}
