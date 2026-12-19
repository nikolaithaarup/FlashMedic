/** The original file is always fitted proportionally. Inline pins use a
 * normalized 360 by 180 coordinate space, independent of the file's aspect.
 * @ names a licensed image, # inherits the image of another teaching step. */
export type Scene = {
  art: string;
  title: string;
  readings?: readonly (readonly [string, string])[];
  pins?: readonly (readonly [string, number, number])[];
  /** Reuse the reviewed landmarks of an existing anatomy plate. */
  focus?: readonly string[];
};

export type MedicalPlate = {
  image: number;
  width: number;
  height: number;
  canvasColor?: string;
  attribution: {
    creator: string;
    title: string;
    sourceUrl: string;
    license: string;
    licenseUrl: string;
    changes: string;
  };
};
