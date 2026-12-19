import type { DateBudget, DateCategory, DateDuration, DateSetting } from "@/config/labels";

export type DateIdea = {
  id: string;
  title: string;
  description: string | null;
  category: DateCategory;
  budget: DateBudget;
  setting: DateSetting;
  duration: DateDuration;
  /** Escrita por vocês. As ideias iniciais do livro vêm com `false`. */
  custom: boolean;
};
