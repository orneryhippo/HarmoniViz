
import React, { useMemo } from 'react';
import { Note } from '../types';
import { CHROMATIC_SCALE, NOTE_COLORS } from '../constants';

interface TheoryCircleProps {
  activeNotes: string[];
}

const TheoryCircle: React.FC<TheoryCircleProps> = ({ activeNotes }) => {
  const radius = 120;
  const center = 150;
  
  const points = useMemo(() => {
    return CHROMATIC_SCALE.map((note, i) => {
      const angle = (i * 30 - 90) * (Math.PI / 180);
      return {
        note,
        x: center + radius * Math.cos(angle),
        y: center + radius * Math.sin(angle),
      };
    });
  }, []);

  const normalizedActive = activeNotes.map(n => n.replace('b', '#'));

  return (
    <div className="flex justify-center items-center p-4">
      <svg width="300" height="300" viewBox="0 0 300 300">
        {/* Background Circle */}
        <circle cx={center} cy={center} r={radius} fill="none" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="4 4" />
        
        {/* Connections */}
        {normalizedActive.length > 1 && (
           <polygon
            points={normalizedActive.map(n => {
                const p = points.find(pt => pt.note === n);
                return p ? `${p.x},${p.y}` : '';
            }).join(' ')}
            fill="rgba(99, 102, 241, 0.1)"
            stroke="#6366f1"
            strokeWidth="2"
            strokeLinejoin="round"
           />
        )}

        {/* Note Nodes */}
        {points.map((p) => {
          const isActive = normalizedActive.includes(p.note as Note);
          return (
            <g key={p.note}>
              <circle
                cx={p.x}
                cy={p.y}
                r={isActive ? 12 : 6}
                fill={isActive ? NOTE_COLORS[p.note as Note] : '#cbd5e1'}
                className="transition-all duration-500"
              />
              <text
                x={p.x}
                y={p.y - 18}
                textAnchor="middle"
                className={`text-[10px] font-bold ${isActive ? 'fill-slate-900' : 'fill-slate-400'}`}
              >
                {p.note}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default TheoryCircle;
