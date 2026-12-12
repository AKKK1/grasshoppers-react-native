// Version 2 moves Caucasus Mountain from island 11 to island 3.
export const islandOrderVersion = 2;

export function oldIslandIndex(currentIndex:number):number {
  if(currentIndex===2)return 10;
  if(currentIndex>=3&&currentIndex<=10)return currentIndex-1;
  return currentIndex;
}

export function currentIslandIndex(oldIndex:number):number {
  if(oldIndex===10)return 2;
  if(oldIndex>=2&&oldIndex<=9)return oldIndex+1;
  return oldIndex;
}
