
import React from 'react';
import { Note } from '../types';
import { CHROMATIC_SCALE, NOTE_COLORS } from '../constants';

interface PianoRollProps {
  activeNotes: string[];
}

const PianoRoll: React.FC<PianoRollProps> = ({ activeNotes }) => {
  // Normalize notes for comparison (e.g., handle flats if needed, though we use sharps)
  const normalizedActive = activeNotes.map(n => n.replace('b', '#'));

  const renderKey = (note: Note, index: number) => {
    const isBlack = note.includes('#');
    const isActive = normalizedActive.includes(note);
    const color = isActive ? NOTE_COLORS[note] : (isBlack ? '#1e293b' : '#ffffff');

    return (
      <div
        key={`${note}-${index}`}
        className={`relative flex-1 h-48 border border-slate-300 transition-colors duration-300 ${isBlack ? 'bg-slate-800 -mx-3 z-10 h-28' : 'bg-white z-0'}`}
        style={{ backgroundColor: color }}
      >
        <span className={`absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-bold ${isBlack ? 'text-white' : 'text-slate-500'}`}>
          {note}
        </span>
      </div>
    );
  };

  return (
    <div className="flex w-full overflow-x-auto p-4 bg-slate-100 rounded-xl shadow-inner border border-slate-200">
      <div className="flex min-w-full">
        {CHROMATIC_SCALE.map((note, i) => renderKey(note, i))}
        {CHROMATIC_SCALE.map((note, i) => renderKey(note, i + 12))}
      </div>
    </div>
  );
};

export default PianoRoll;
