import { BookOpen, Dices, Headphones, MessageCircle, PenLine, SpellCheck, type LucideIcon } from "lucide-react";
import type { SkillId } from "./catalog";

export const SKILL_ICONS: Record<SkillId, LucideIcon> = {
  reading: BookOpen,
  writing: PenLine,
  listening: Headphones,
  speaking: MessageCircle,
  "grammar-vocabulary": SpellCheck,
  "games-warmers": Dices,
};
