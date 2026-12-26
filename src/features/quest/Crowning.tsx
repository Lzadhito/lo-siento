import { Avatar } from "../../app/Avatar";
import { crownOf } from "../../content/crowns";
import type { Profile } from "../../data/types";

/** FB-054: a newly earned crown lands on the person's avatar, over a turning sunburst. Reduced motion shows it in place. */
export function Crowning(props: { profile: Profile; stage: number }) {
  const crown = () => crownOf(props.stage)!;
  return (
    <div class="crowning" role="img" aria-label={crown().label}>
      <div class="reward-burst" />
      <Avatar name={props.profile.display_name} avatar={props.profile.avatar} size="large" crown={props.stage} />
    </div>
  );
}
