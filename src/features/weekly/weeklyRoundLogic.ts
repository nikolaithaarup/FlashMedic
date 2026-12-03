export function elapsedRoundSeconds(startedAt: number, now: number): number {
  return Math.max(0, Math.floor((now - startedAt) / 1000));
}
export function remainingRoundSeconds(startedAt: number, duration: number, now: number): number {
  return Math.max(0, duration - elapsedRoundSeconds(startedAt, now));
}
export function quizAnswerPoints(correct: boolean, remaining: number, duration: number): number {
  if (!correct || remaining <= 0) return 0;
  return Math.max(200, 1000 - Math.max(0, duration - remaining - 5) * 32);
}
export function matchRoundPoints(correct: number, elapsed: number): number {
  return Math.max(0, correct * 1000 - elapsed * 50);
}
export type MatchBoard = { left: string | null; right: string | null; matches: Record<string,string> };
export function emptyMatchBoard(): MatchBoard { return { left: null, right: null, matches: {} }; }
export function selectMatchTile(board: MatchBoard, side: 'left'|'right', id: string): MatchBoard {
  const left = side==='left'?id:board.left;
  const right = side==='right'?id:board.right;
  if(!left || !right) return {...board,[side]:board[side]===id?null:id};
  const matches={...board.matches};
  if(matches[left]===right) delete matches[left];
  else {
    for(const key of Object.keys(matches)) if(matches[key]===right) delete matches[key];
    matches[left]=right;
  }
  return {left:null,right:null,matches};
}

export function wordAnswerPoints(correct:boolean,remaining:number,duration:number):number {
  if(!correct||remaining<=0)return 0;
  return Math.max(1000,5000-Math.max(0,duration-remaining-5)*160);
}
