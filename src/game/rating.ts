// Standard Elo expected-score curve, with K=32 for short practice matches.
export function rankedEloDelta(playerRating:number,opponentRating:number,won:boolean){
  const expected=1/(1+Math.pow(10,(opponentRating-playerRating)/400));
  return Math.round(32*((won?1:0)-expected));
}
