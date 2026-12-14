import type {PropId} from './catalog';

// Only islands with a matching collectible grant a bomb or flag.
export const islandCollectibleRewards:Partial<Record<number,{bomb?:PropId;flag?:PropId}>>={
  0:{bomb:'meadow',flag:'meadow'},
  1:{bomb:'obsidian',flag:'obsidian'},
  2:{bomb:'georgia',flag:'georgia'},
  3:{bomb:'frost',flag:'frost'},
  4:{bomb:'ruby',flag:'violet_crown'},
  7:{bomb:'flower_seed',flag:'pink_flower'},
  11:{bomb:'mycelium',flag:'mycelium'},
  12:{bomb:'clockwork',flag:'clockwork'},
  13:{bomb:'cloud',flag:'cloud'},
};
