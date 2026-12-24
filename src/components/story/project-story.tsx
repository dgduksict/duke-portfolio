import { gogoScene } from "@/components/story/gogo-scene";
import { monitorScene } from "@/components/story/monitor-scene";
import { newsletterScene } from "@/components/story/newsletter-scene";
import { type SceneArt, StoryStage } from "@/components/story/story-stage";
import { ticketsScene } from "@/components/story/tickets-scene";
import { projectBeats } from "@/data/stories";

interface ProjectScene {
  readonly art: SceneArt;
  /** Where the ball of yarn hides, in cells. */
  readonly yarn: { readonly x: number; readonly y: number };
}

const SCENES: Readonly<Record<string, ProjectScene>> = {
  gogo: { art: gogoScene, yarn: { x: 14, y: 65 } },
  newsletter: { art: newsletterScene, yarn: { x: 132, y: 23 } },
  "article-monitor": { art: monitorScene, yarn: { x: 27, y: 21 } },
  "sonsy-tickets": { art: ticketsScene, yarn: { x: 74, y: 7 } },
};

/** The scroll story of a project, when one has been drawn; any other project keeps just its pipeline. */
export function ProjectStory({ projectId }: { readonly projectId: string }) {
  const scene = SCENES[projectId];
  if (scene === undefined) return null;
  return <StoryStage id={projectId} art={scene.art} beats={projectBeats(projectId)} yarn={scene.yarn} />;
}
