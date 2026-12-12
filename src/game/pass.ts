export const passTierCount=20;

// The first five rewards arrive every three player levels. Later rewards
// remain meaningful as the player's level curve grows.
export function passRequiredLevel(tier:number){
  return tier<=5?tier*3:15+(tier-5)*5;
}

export function unlockedPassTiers(level:number){
  let unlocked=0;
  for(let tier=1;tier<=passTierCount;tier++){
    if(level>=passRequiredLevel(tier))unlocked=tier;
  }
  return unlocked;
}
