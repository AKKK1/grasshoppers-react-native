export type GameMode = 'journey' | 'classic' | 'ranked' | '2v2';
export type ClassicDifficulty = 'easy' | 'medium' | 'hard';
export type Bonus = 'life' | 'reveal' | 'mark';

export const islands = [
  { name: 'Meadow Sanctuary', art: '01', material: 'forest', glow: '#62e8b9' },
  { name: 'Ember Crucible', art: '03', material: 'magma', glow: '#ff993d' },
  { name: 'Frostfall Peaks', art: '02', material: 'frost', glow: '#87e5ff' },
  { name: 'Amethyst Hollow', art: '04', material: 'amethyst', glow: '#cd91ff' },
  { name: 'Coral Lagoon', art: '05', material: 'coral', glow: '#68ead5' },
  { name: 'Sunspire Oasis', art: '06', material: 'sahara', glow: '#ffda85' },
  { name: 'Sakura Grove', art: '07', material: 'royal', glow: '#ff9ecf' },
  { name: 'Storm Peak', art: '08', material: 'moonstone', glow: '#7fcbff' },
  { name: 'Amberwood Grove', art: '09', material: 'copper', glow: '#ffc36f' },
  { name: 'Celestial Observatory', art: '10', material: 'obsidian', glow: '#a4aaff' },
] as const;

export const characters = [
  { id: 'david', name: 'David IV', role: 'Default champion', price: 0, currency:'gems' },
  { id: 'gogo', name: 'Gogo', role: 'Woodland explorer', price: 0, currency:'gems' },
  { id: 'khvicha', name: 'Khvicha', role: 'Wind runner', price: 2750, currency:'coins' },
  { id: 'firefighter', name: 'Firefighter', role: 'Brave protector', price: 3600, currency:'coins' },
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
] as const;
export type PropId = typeof bombProps[number]['id'] | typeof flagProps[number]['id'];
export const characterById = (id: CharacterId) => characters.find(c => c.id === id) ?? characters[0];
export const maxIslandUnlocked = (completedStages: number) => Math.min(9, Math.floor(Math.max(0, completedStages) / 30));
export const canEnterIsland = (completedStages: number, island: number) =>
  island >= 0 && island < islands.length && (island <= maxIslandUnlocked(completedStages) || island === 1);
export const canEnterStage = (completedStages: number, island: number, stage: number, islandProgress?:number[]) =>
  canEnterIsland(completedStages, island) && stage >= 1 && stage <= 30 &&
  (islandProgress?stage<=Math.min(30,(islandProgress[island]??0)+1):
    island === 1 && completedStages < 30 ? stage === 1 : island * 30 + stage <= completedStages + 1);

export const classicMines: Record<ClassicDifficulty, number> = { easy: 18, medium: 32, hard: 48 };
export const rewardMultiplier = (bonusCount: number) => [2, 1.7, 1.3, 1][Math.min(3, Math.max(0, bonusCount))];
