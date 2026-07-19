export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardGold?: number;
  rewardXp?: number;
}

/** Full catalog is server-side; client shows unlock toasts by id. */
export const ACHIEVEMENTS: AchievementDef[] = [];
