export type GalleryEntry = {
  /** The block's id in @levuche/ui, as in a component link. */
  id: string;
  /** Its name in the editor. */
  name: string;
  group: GalleryGroup;
  /** What the sample shows: the block's settings. */
  sample: Record<string, unknown>;
};
