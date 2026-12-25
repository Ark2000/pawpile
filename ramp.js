// How hard a pile is. `tight` goes to `deal`: how strictly one pair leads to the
// next. `spare` is the share of pairs that repeat a face. They leave a choice,
// and a wrong one can end in a cat rolling over. Every place starts a little
// easier than the last one ended, and the moonlit bay is the hardest.
export function ramp(place,n){
  const at=Math.min(1,(place-5)*.085+n*.054)
  return {tight:Math.min(.96,.35+at*.7),spare:place===5&&n<3?.2:.1,want:openness(place,n)}
}
export const kindsOf=(pairs,{spare})=>Math.max(4,Math.round(pairs*(1-spare)))
// How many pairs should lie open at a time, on average.
export const openness=(place,n)=>2.9-1.1*Math.min(1,(place-5)*.085+n*.054)
