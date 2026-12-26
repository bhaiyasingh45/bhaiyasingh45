export type StageOptions = {
  /** Holds one button per task (data-task), positioned by the renderer. */
  labels: HTMLElement;
  /** CSS font-family used on in-scene screens and signs. */
  font: string;
  reduced?: boolean;
  onProgress?: (fraction: number) => void;
  onSplit?: (fraction: number) => void;
  onInteract?: () => void;
  /** Called while touring; null means the industry has no further task. */
  onTourStep?: (task: string | null) => void;
};
export type StageHandle = {
  /** Resolves false when a newer request replaced this one. */
  show(industry: string, tasks: string[], firstTask?: string | null): Promise<boolean>;
  select(task: string | null): void;
  setSplit(fraction: number): void;
  hint(): void;
  glide(fraction: number): void;
  setHeld(held: boolean, soon?: boolean): void;
  setMode(mode: "slide" | "split"): void;
  setInset(pixels: number): void;
  setPlaying(playing: boolean): void;
  setTouring(touring: boolean): void;
  stats(): { quality: number; scenes: number; ratio: number };
  dispose(): void;
};
export function createStage(host: HTMLElement, options: StageOptions): StageHandle;
