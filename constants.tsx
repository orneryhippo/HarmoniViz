
import React from 'react';
import { Note } from './types';

export const CHROMATIC_SCALE: Note[] = [
  Note.C, Note.Cs, Note.D, Note.Ds, Note.E, Note.F, 
  Note.Fs, Note.G, Note.Gs, Note.A, Note.As, Note.B
];

export const NOTE_COLORS: Record<Note, string> = {
  [Note.C]: '#ef4444', // Red
  [Note.Cs]: '#f97316', // Orange
  [Note.D]: '#f59e0b', // Amber
  [Note.Ds]: '#eab308', // Yellow
  [Note.E]: '#84cc16', // Lime
  [Note.F]: '#22c55e', // Green
  [Note.Fs]: '#10b981', // Emerald
  [Note.G]: '#06b6d4', // Cyan
  [Note.Gs]: '#3b82f6', // Blue
  [Note.A]: '#6366f1', // Indigo
  [Note.As]: '#a855f7', // Purple
  [Note.B]: '#ec4899', // Pink
};
