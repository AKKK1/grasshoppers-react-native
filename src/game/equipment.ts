import {images} from './assets';
import {PropId} from './catalog';

export const bombArt:Partial<Record<PropId,number>>={
  meadow:images.ui_bomb_meadow_v4,
  obsidian:images.board_bomb_01_classic_obsidian,
  frost:images.board_bomb_02_frost_crystal,
  jade:images.board_bomb_03_jungle_jade,
  ruby:images.board_bomb_04_royal_spiked,
  neon_orb:images.equipment_bomb_neon_orb_v2,
  frost_orb:images.equipment_bomb_frost_orb_v2,
  flower_seed:images.equipment_bomb_flower_seed_v2,
  golden_crown:images.equipment_bomb_golden_crown_v2,
  royal_vault:images.equipment_bomb_royal_vault_v2,
  moss_relic:images.equipment_bomb_moss_relic_v2,
  georgia:images.equipment_bomb_georgia,
  mycelium:images.equipment_bomb_mycelium,
  clockwork:images.equipment_bomb_clockwork,
  cloud:images.equipment_bomb_cloud,
};

export const flagArt:Partial<Record<PropId,number>>={
  meadow:images.ui_flag_meadow_v4,
  obsidian:images.board_flag_01_royal_ruby,
  frost:images.board_flag_02_cyan_crystal,
  jade:images.board_flag_03_jungle_leaf,
  ruby:images.board_flag_04_violet_arcane,
  violet_crown:images.equipment_flag_violet_crown_v2,
  frost_snowflake:images.equipment_flag_frost_snowflake_v2,
  pink_flower:images.equipment_flag_pink_flower_v2,
  gold_champion:images.equipment_flag_gold_champion_v2,
  royal_crown:images.equipment_flag_royal_crown_v2,
  explorer_compass:images.equipment_flag_explorer_compass_v2,
  georgia:images.equipment_flag_georgia,
  mycelium:images.equipment_flag_mycelium,
  clockwork:images.equipment_flag_clockwork,
  cloud:images.equipment_flag_cloud,
};

export const selectedBombArt=(id:PropId)=>bombArt[id]??bombArt.obsidian!;
export const selectedFlagArt=(id:PropId)=>flagArt[id]??flagArt.obsidian!;
