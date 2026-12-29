import { questsOf, toggleQuest } from "../../content";
import { update } from "../../data/repo";
import type { Profile } from "../../data/types";
import { QuestTiles } from "./QuestTiles";

/** FB-077: change what Home offers. Saved on tap, like the avatar. The last pick stays on, so Home always has one. */
export function SideQuestPicker(props: { profile: Profile; onAdd?: (id: string) => void }) {
  const picked = () => questsOf(props.profile.side_quests).map((q) => q.id);
  const toggle = (id: string) => {
    const next = toggleQuest(picked(), id);
    if (next.length === 0) return;
    if (next.includes(id)) props.onAdd?.(id);
    void update("profiles", props.profile.id, { side_quests: next });
  };
  return (
    <fieldset class="fieldset min-w-0">
      <legend class="fieldset-legend">Your side quests</legend>
      <QuestTiles picked={picked()} onToggle={toggle} />
      <p class="text-sm opacity-70">Home follows these. Keep at least one.</p>
    </fieldset>
  );
}
