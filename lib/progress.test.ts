import { describe, expect, it } from "vitest";
import { awardLesson, initialProgress, isAccepted } from "./progress";
describe("progress helpers",()=>{
 it("normalizes punctuation and case",()=>expect(isAccepted("Hatur Nuhun!",["hatur nuhun"])).toBe(true));
 it("awards XP and completes lesson once",()=>{const p=awardLesson(initialProgress,1,15,new Date("2026-12-10T12:00:00+07:00"));expect(p.xp).toBe(15);expect(p.completed).toContain(1);});
 it("increments streak on consecutive local dates",()=>{const first=awardLesson(initialProgress,1,15,new Date("2026-12-09T12:00:00+07:00"));const next=awardLesson(first,2,15,new Date("2026-12-10T12:00:00+07:00"));expect(next.streak).toBe(2);});
});