/** A pin is positioned in the original 360 × 180 drawing, independent of screen size.
 * @ references a licensed illustration. # references a teaching drawing by step id. */
export type Scene = {
  art: string;
  title: string;
  readings?: readonly (readonly [string, string])[];
  pins?: readonly (readonly [string, number, number])[];
};
