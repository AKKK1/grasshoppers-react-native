export type GameMode = 'journey' | 'classic' | 'ranked' | '2v2' | 'event';
export type ClassicDifficulty = 'easy' | 'medium' | 'hard';
export type Bonus = 'life' | 'reveal' | 'mark';

export const islands = [
  { name: 'Meadow Sanctuary', art: '01', material: 'forest', glow: '#62e8b9' },
  { name: 'Ember Crucible', art: '03', material: 'magma', glow: '#ff993d' },
  { name: 'Caucasus Mountain', art: '11', material: 'georgia', glow: '#6fe3d5' },
  { name: 'Frostfall Peaks', art: '02', material: 'frost', glow: '#87e5ff' },
  { name: 'Amethyst Hollow', art: '04', material: 'amethyst', glow: '#cd91ff' },
  { name: 'Coral Lagoon', art: '05', material: 'coral', glow: '#68ead5' },
  { name: 'Sunspire Oasis', art: '06', material: 'sahara', glow: '#ffda85' },
  { name: 'Sakura Grove', art: '07', material: 'royal', glow: '#ff9ecf' },
  { name: 'Storm Peak', art: '08', material: 'moonstone', glow: '#7fcbff' },
  { name: 'Amberwood Grove', art: '09', material: 'copper', glow: '#ffc36f' },
  { name: 'Celestial Observatory', art: '10', material: 'obsidian', glow: '#a4aaff' },
  { name: 'Mycelium Lanterns', art: '12', material: 'mycelium', glow: '#b786ff' },
  { name: 'Clockwork Citadel', art: '13', material: 'clockwork', glow: '#ffcc70' },
  { name: 'Cloud Monastery', art: '14', material: 'cloud', glow: '#8deeea' },
] as const;

export const characters = [
  { id: 'firefighter', name: 'Firefighter', role: 'Brave protector', price: 0, currency:'coins' },
  { id: 'khvicha', name: 'Khvicha', role: 'Wind runner', price: 2750, currency:'coins' },
  { id: 'tennis', name: 'Tennis', role: 'Swift champion', price: 1450, currency:'gems' },
  { id: 'santa', name: 'Santa', role: 'Gift keeper', price: 4850, currency:'gems' },
  { id: 'dancer', name: 'Dancer', role: 'Rhythm jumper', price: 4250, currency:'coins' },
  { id: 'musician', name: 'Musician', role: 'Electric performer', price: 2300, currency:'gems' },
  { id: 'painter', name: 'Painter', role: 'Color maker', price: 2150, currency:'coins' },
  { id: 'pilot', name: 'Pilot', role: 'Sky explorer', price: 4750, currency:'coins' },
  { id: 'shadow_hacker', name: 'Shadow Hacker', role: 'Neon strategist', price: 3700, currency:'gems' },
  { id: 'doctor', name: 'Doctor', role: 'Field healer', price: 3050, currency:'coins' },
  { id: 'explorer', name: 'Explorer', role: 'Relic seeker', price: 3350, currency:'coins' },
  { id: 'champion', name: 'Champion', role: 'Royal guardian', price: 4600, currency:'gems' },
  { id: 'warden', name: 'Ruin Warden', role: 'Ancient sanctuary', price: 1200, currency:'gems' },
  { id: 'cartographer', name: 'Cartographer', role: 'Sky routes', price: 900, currency:'gems' },
  { id: 'botanist', name: 'Cloud Botanist', role: 'Garden sanctuary', price: 1000, currency:'gems' },
  { id: 'engineer', name: 'Crystal Engineer', role: 'Artisan island', price: 1100, currency:'gems' },
  { id: 'courier', name: 'Wind Courier', role: 'Island messenger', price: 800, currency:'gems' },
  { id: 'david_builder', name: 'David the Builder', role: 'Royal guardian', price: 4500, currency:'coins' },
  { id: 'shota_rustaveli', name: 'Shota Rustaveli', role: 'Court poet', price: 3500, currency:'coins' },
  { id: 'vazha_pshavela', name: 'Vazha-Pshavela', role: 'Mountain storyteller', price: 3500, currency:'coins' },
  { id: 'tide_listener', name: 'Tide Listener', role: 'Keeper of sea paths', price: 2450, currency:'coins' },
  { id: 'ash_forger', name: 'Ash Forger', role: 'Ember craftsperson', price: 2950, currency:'coins' },
  { id: 'frost_keeper', name: 'Frost Keeper', role: 'Guardian of winter', price: 3250, currency:'coins' },
  { id: 'storm_sailor', name: 'Storm Sailor', role: 'Sky route explorer', price: 1950, currency:'gems' },
  { id: 'moon_scribe', name: 'Moon Scribe', role: 'Collector of stories', price: 2250, currency:'gems' },
  { id: 'sunbeam_tailor', name: 'Sunbeam Tailor', role: 'Maker of bright cloaks', price: 2650, currency:'coins' },
  { id: 'lantern_keeper', name: 'Lantern Keeper', role: 'Forest pathfinder', price: 3100, currency:'coins' },
  { id: 'dune_navigator', name: 'Dune Navigator', role: 'Desert wayfinder', price: 2850, currency:'coins' },
  { id: 'crystal_diver', name: 'Crystal Diver', role: 'Relic seeker', price: 2000, currency:'gems' },
  { id: 'rain_alchemist', name: 'Rain Alchemist', role: 'Weather maker', price: 2300, currency:'gems' },
] as const;

export type CharacterId = typeof characters[number]['id'];
export const bombProps = [
  {id:'meadow',name:'Meadow Relic',price:0},
  {id:'obsidian',name:'Obsidian',price:0},
  {id:'frost',name:'Frost Crystal',price:1000},
  {id:'jade',name:'Jungle Jade',price:1000},
  {id:'ruby',name:'Royal Ruby',price:1000},
  {id:'neon_orb',name:'Neon Orb',price:1000},
  {id:'frost_orb',name:'Frost Orb',price:1000},
  {id:'flower_seed',name:'Flower Seed',price:1000},
  {id:'golden_crown',name:'Golden Crown',price:1000},
  {id:'royal_vault',name:'Royal Vault',price:1000},
  {id:'moss_relic',name:'Moss Relic',price:1000},
  {id:'georgia',name:'Caucasus Relic',price:1000},
  {id:'mycelium',name:'Spore Lantern',price:1000},
  {id:'clockwork',name:'Clockwork Charge',price:1000},
  {id:'cloud',name:'Cloud Crystal',price:1000},
] as const;
export const flagProps = [
  {id:'meadow',name:'Meadow Banner',price:0},
  {id:'obsidian',name:'Royal Ruby',price:0},
  {id:'frost',name:'Cyan Crystal',price:1000},
  {id:'jade',name:'Jungle Leaf',price:1000},
  {id:'ruby',name:'Violet Arcane',price:1000},
  {id:'violet_crown',name:'Violet Crown',price:1000},
  {id:'frost_snowflake',name:'Frost Snowflake',price:1000},
  {id:'pink_flower',name:'Pink Flower',price:1000},
  {id:'gold_champion',name:'Gold Champion',price:1000},
  {id:'royal_crown',name:'Royal Crown',price:1000},
  {id:'explorer_compass',name:'Explorer Compass',price:1000},
  {id:'georgia',name:'Caucasus Banner',price:1000},
  {id:'mycelium',name:'Spore Banner',price:1000},
  {id:'clockwork',name:'Clockwork Banner',price:1000},
  {id:'cloud',name:'Cloud Banner',price:1000},
] as const;
export type PropId = typeof bombProps[number]['id'] | typeof flagProps[number]['id'];
export const characterById = (id: CharacterId) => characters.find(c => c.id === id) ?? characters[0];
export const maxIslandUnlocked = (completedStages: number) => Math.min(islands.length-1, Math.floor(Math.max(0, completedStages) / 30));
export const currentJourneyIsland = (progress:number[]) => {
  const firstIncomplete=progress.findIndex(stages=>stages<30);
  return firstIncomplete<0?Math.min(islands.length-1,progress.length-1):
    Math.min(islands.length-1,firstIncomplete);
};
export const canEnterIsland = (completedStages: number, island: number, islandProgress?:number[]) =>
  island >= 0 && island < islands.length && (island===0 || island===1 ||
    (islandProgress?((islandProgress[island]??0)>0 ||
      islandProgress.slice(0,island).every(stages=>stages>=30)):
      island <= maxIslandUnlocked(completedStages)));
export const canEnterStage = (completedStages: number, island: number, stage: number, islandProgress?:number[]) =>
  canEnterIsland(completedStages, island, islandProgress) && stage >= 1 && stage <= 30 &&
  (islandProgress?stage<=Math.min(30,(islandProgress[island]??0)+1):
    island === 1 && completedStages < 30 ? stage === 1 : island * 30 + stage <= completedStages + 1);

export const classicMines: Record<ClassicDifficulty, number> = { easy: 22, medium: 40, hard: 60 };
export const rewardMultiplier = (bonusCount: number) => [2, 1.7, 1.3, 1][Math.min(3, Math.max(0, bonusCount))];
