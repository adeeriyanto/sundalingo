export type ReviewCard = { due:string; interval:number; repetitions:number; lastReviewed?:string };
export type PlacementResult = { score:number; level:1|2|3; total:number; completedAt:string };
export type AdaptiveResult = { score:number; total:number; level:1|2|3; completedAt:string };
export type Progress = { xp:number; completed:number[]; mistakes:string[]; mastered:string[]; streak:number; lastStudy:string|null; dailyGoal:number; dailyCount:number; name:string; studyDates:string[]; reviewCards:Record<string,ReviewCard>; placement:PlacementResult|null; adaptiveBest:AdaptiveResult|null };
export const initialProgress: Progress = { xp:0, completed:[], mistakes:[], mastered:[], streak:0, lastStudy:null, dailyGoal:1, dailyCount:0, name:"Sahabat Sunda", studyDates:[], reviewCards:{}, placement:null, adaptiveBest:null };
export function awardLesson(p:Progress, lessonId:number, xp:number, date=new Date()):Progress {
  const today = date.toLocaleDateString("en-CA");
  const yesterday = new Date(date.getTime()-86400000).toLocaleDateString("en-CA");
  const sameDay = p.lastStudy===today;
  const streak = sameDay ? p.streak : p.lastStudy===yesterday ? p.streak+1 : 1;
  const completed = p.completed.includes(lessonId) ? p.completed : [...p.completed,lessonId];
  return {...p,xp:p.xp+xp,completed,streak,lastStudy:today,dailyCount:sameDay?p.dailyCount+1:1,studyDates:[...new Set([...(p.studyDates||[]),today])]};
}
export function normalizeAnswer(value:string){return value.toLocaleLowerCase("id").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[.,!?;:]/g,"").replace(/\s+/g," ").trim();}
export function isAccepted(value:string, answers:string[]){return answers.some(a=>normalizeAnswer(value)===normalizeAnswer(a));}
