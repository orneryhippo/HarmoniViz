
export enum Note {
  C = 'C', Cs = 'C#', D = 'D', Ds = 'D#', E = 'E', F = 'F', 
  Fs = 'F#', G = 'G', Gs = 'G#', A = 'A', As = 'A#', B = 'B'
}

export interface ScaleData {
  name: string;
  notes: Note[];
  intervals: string[];
  description: string;
}

export interface ChordData {
  name: string;
  notes: Note[];
  formula: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  image?: string;
}

export type ImageSize = '1K' | '2K' | '4K';
