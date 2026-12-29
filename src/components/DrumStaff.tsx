import type { BeatStep, DrumPiece, Hand, Handedness } from '../types/paradiddle';

interface DrumStaffProps {
  exerciseNumber: number;
  pattern: BeatStep[];
  currentStep: number;
  handedness: Handedness;
  showDrumLegend?: boolean;
  showMediumTomLegend?: boolean;
  legendMode?: 'toms3' | 'toms4' | 'groove';
  isFillExercise?: boolean;
  fillIntroMode?: 'rock' | 'jazz' | 'shuffle';
  timeSignature?: string;
  bracketGroupSize?: number;
  language?: 'pt' | 'en';
  isPlaying?: boolean;
  onTogglePlay?: () => void;
}

function formatHand(hand: Hand, handedness: Handedness, language: 'pt' | 'en' = 'pt'): string {
  if (language === 'en') {
    if (handedness === 'canhoto') {
      return hand === 'R' ? 'L' : 'R';
    }
    return hand;
  }
  if (handedness === 'canhoto') {
    return hand === 'R' ? 'E' : 'D';
  }
  return hand === 'R' ? 'D' : 'E';
}

const LINE_YS = [44, 56, 68, 80, 92];

function getDrumY(drum: DrumPiece = 'SD'): number {
  switch (drum) {
    case 'HH':
    case 'RIDE':
      return 38; // Above Line 5
    case 'ST':
      return 50; // Space 4
    case 'MT':
      return 56; // Line 4
    case 'SD':
      return 62; // Space 3
    case 'LT':
      return 74; // Space 2 (2º espaço de baixo para cima)
  }
}

interface StaffSystemProps {
  yOffset: number;
  staffLeft: number;
  staffRight: number;
  groupStartXs: number[];
  groupSize?: number;
  bracketGroupSize?: number;
  singleBeam?: boolean;
  showTripletNumber?: boolean;
  noteStepX: number;
  steps: { step: BeatStep; globalIndex: number }[];
  currentStep: number;
  handedness: Handedness;
  language?: 'pt' | 'en';
  showStartClef: boolean;
  showEndRepeat: boolean;
  showDrumLegend: boolean;
  showMediumTomLegend: boolean;
  legendMode: 'toms3' | 'toms4' | 'groove';
  timeSignature?: string;
  exerciseNumber?: number;
  bracketOffset?: number;
}

function StaffSystem({
  yOffset,
  staffLeft,
  staffRight,
  groupStartXs,
  groupSize = 4,
  bracketGroupSize,
  singleBeam = false,
  showTripletNumber = false,
  noteStepX,
  steps,
  currentStep,
  handedness,
  language = 'pt',
  showStartClef,
  showEndRepeat,
  showDrumLegend,
  showMediumTomLegend,
  legendMode,
  timeSignature,
  exerciseNumber,
  bracketOffset,
}: StaffSystemProps) {
  const beamTopY = 20;
  const beamSecondY = 27;

  return (
    <g transform={`translate(0, ${yOffset})`}>
      {exerciseNumber !== undefined && (
        <text x={staffLeft} y="24" className="sheet-ex-num">
          {exerciseNumber}
        </text>
      )}

      {showDrumLegend && (
        <g className="sheet-legend">
          {legendMode === 'groove' ? (
            <>
              <text x={staffLeft - 8} y="41" textAnchor="end">
                HH
              </text>
              <text x={staffLeft - 8} y="65" textAnchor="end">
                SD
              </text>
              <text x={staffLeft - 8} y="89" textAnchor="end">
                BD
              </text>
            </>
          ) : (
            <>
              <text
                x={staffLeft - 6}
                y={showMediumTomLegend ? '51' : '53'}
                textAnchor="end"
              >
                {language === 'en' ? 'High Tom' : 'Tom agudo'}
              </text>
              {showMediumTomLegend && (
                <text x={staffLeft - 6} y="58.5" textAnchor="end">
                  {language === 'en' ? 'Mid Tom' : 'Tom médio'}
                </text>
              )}
              <text
                x={staffLeft - 6}
                y={showMediumTomLegend ? '66' : '65'}
                textAnchor="end"
              >
                SD
              </text>
              <text
                x={staffLeft - 6}
                y="77"
                textAnchor="end"
              >
                {language === 'en' ? 'Floor Tom' : 'Surdo'}
              </text>
            </>
          )}
        </g>
      )}

      {/* 5 Staff Lines */}
      {LINE_YS.map((y) => (
        <line
          key={y}
          x1={staffLeft}
          y1={y}
          x2={staffRight}
          y2={y}
          stroke="#1e293b"
          strokeWidth="1.35"
        />
      ))}

      {/* Left Barline */}
      <line
        x1={staffLeft}
        y1={44}
        x2={staffLeft}
        y2={92}
        stroke="#0f172a"
        strokeWidth="1.6"
      />

      {showStartClef && (
        <>
          <rect x={staffLeft + 12} y={56} width="3.5" height="24" fill="#0f172a" />
          <rect x={staffLeft + 19} y={56} width="3.5" height="24" fill="#0f172a" />
          {timeSignature && timeSignature.includes('/') ? (
            <>
              <text
                x={staffLeft + 43}
                y="65"
                textAnchor="middle"
                style={{ fontSize: '21px', fontWeight: 800, fill: '#0f172a', fontFamily: 'Georgia, serif' }}
              >
                {timeSignature.split('/')[0]}
              </text>
              <text
                x={staffLeft + 43}
                y="87"
                textAnchor="middle"
                style={{ fontSize: '21px', fontWeight: 800, fill: '#0f172a', fontFamily: 'Georgia, serif' }}
              >
                {timeSignature.split('/')[1]}
              </text>
            </>
          ) : (
            <text x={staffLeft + 36} y="77" className="sheet-time-sig">
              C
            </text>
          )}
          <rect x={staffLeft + 62} y={44} width="3.5" height="48" fill="#0f172a" />
          <line
            x1={staffLeft + 68.5}
            y1={44}
            x2={staffLeft + 68.5}
            y2={92}
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          <circle cx={staffLeft + 74} cy={62} r="2.2" fill="#0f172a" />
          <circle cx={staffLeft + 74} cy={74} r="2.2" fill="#0f172a" />
        </>
      )}

      {showEndRepeat ? (
        <>
          <circle cx={staffRight - 16} cy={62} r="2.2" fill="#0f172a" />
          <circle cx={staffRight - 16} cy={74} r="2.2" fill="#0f172a" />
          <line
            x1={staffRight - 9.5}
            y1={44}
            x2={staffRight - 9.5}
            y2={92}
            stroke="#0f172a"
            strokeWidth="1.2"
          />
          <rect x={staffRight - 5} y={44} width="4.5" height="48" fill="#0f172a" />
        </>
      ) : (
        <line
          x1={staffRight}
          y1={44}
          x2={staffRight}
          y2={92}
          stroke="#0f172a"
          strokeWidth="1.5"
        />
      )}

      {/* Beams (double for 16th notes, single + '3' for triplets) */}
      {groupStartXs.map((startX, gIdx) => {
        const firstStemX = startX + 5.2;
        const lastStemX = startX + (groupSize - 1) * noteStepX + 5.2;
        const midX = (firstStemX + lastStemX) / 2;
        return (
          <g key={gIdx}>
            {showTripletNumber && (
              <text
                x={midX}
                y={14}
                textAnchor="middle"
                style={{ fontSize: '11px', fontWeight: 700, fill: '#0f172a' }}
              >
                3
              </text>
            )}
            <line
              x1={firstStemX - 0.6}
              y1={beamTopY}
              x2={lastStemX + 0.6}
              y2={beamTopY}
              stroke="#0f172a"
              strokeWidth="4.4"
            />
            {!singleBeam &&
              steps
                .slice(gIdx * groupSize, (gIdx + 1) * groupSize)
                .some((s) => s.step.durationBeats === 0.125) && (
                <line
                  x1={firstStemX - 0.6}
                  y1={beamSecondY + 6.0}
                  x2={lastStemX + 0.6}
                  y2={beamSecondY + 6.0}
                  stroke="#0f172a"
                  strokeWidth="3.0"
                />
              )}
            {!singleBeam && (
              <line
                x1={firstStemX - 0.6}
                y1={beamSecondY}
                x2={lastStemX + 0.6}
                y2={beamSecondY}
                stroke="#0f172a"
                strokeWidth="4.4"
              />
            )}
          </g>
        );
      })}

      {/* Notes, Stems, Markers & Sticking Letters */}
      {steps.map(({ step, globalIndex }, localIdx) => {
        const groupIdx = Math.floor(localIdx / groupSize);
        const inGroupIdx = localIdx % groupSize;
        const x = (groupStartXs[groupIdx] ?? groupStartXs[0]) + inGroupIdx * noteStepX;
        const y = getDrumY(step.drum);
        const stemX = x + 5.2;
        const isActive = globalIndex === currentStep;
        const color = isActive
          ? step.hand === 'R'
            ? '#d97706'
            : '#0891b2'
          : '#0f172a';

        return (
          <g key={globalIndex}>
            {isActive && (
              <circle
                cx={x}
                cy={y}
                r="11.5"
                fill={
                  step.hand === 'R'
                    ? 'rgba(245, 158, 11, 0.25)'
                    : 'rgba(6, 182, 212, 0.25)'
                }
              />
            )}

            {/* Open Hi-Hat (o) */}
            {step.openHat && (
              <circle
                cx={x}
                cy={11}
                r="3.2"
                fill="none"
                stroke={color}
                strokeWidth="1.4"
              />
            )}

            {/* Accent (>) */}
            {step.accent && (
              <path
                d={`M ${x - 4.5} 8 L ${x + 4.5} 11.5 L ${x - 4.5} 15`}
                fill="none"
                stroke={color}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            )}

            {/* Grace Note Ornament (Flam / Drag) */}
            {step.ornament === 'flam' && (
              <g>
                <ellipse
                  cx={x - 10.5}
                  cy={y + 2.5}
                  rx={3.4}
                  ry={2.4}
                  transform={`rotate(-18 ${x - 10.5} ${y + 2.5})`}
                  fill={color}
                />
                <line
                  x1={x - 7.5}
                  y1={y + 2}
                  x2={x - 7.5}
                  y2={y - 11}
                  stroke={color}
                  strokeWidth="1.15"
                />
                <line
                  x1={x - 10.5}
                  y1={y - 6}
                  x2={x - 4.5}
                  y2={y - 9.5}
                  stroke={color}
                  strokeWidth="1.15"
                />
                <path
                  d={`M ${x - 10.5} ${y + 5.5} Q ${x - 5.5} ${y + 9} ${x - 2} ${y + 5}`}
                  fill="none"
                  stroke={color}
                  strokeWidth="1.05"
                />
              </g>
            )}
            {step.ornament === 'drag' && (
              <g>
                <ellipse
                  cx={x - 15.5}
                  cy={y + 2.5}
                  rx={3.0}
                  ry={2.1}
                  transform={`rotate(-18 ${x - 15.5} ${y + 2.5})`}
                  fill={color}
                />
                <ellipse
                  cx={x - 9.5}
                  cy={y + 2.5}
                  rx={3.0}
                  ry={2.1}
                  transform={`rotate(-18 ${x - 9.5} ${y + 2.5})`}
                  fill={color}
                />
                <line x1={x - 12.8} y1={y + 2} x2={x - 12.8} y2={y - 10} stroke={color} strokeWidth="1.05" />
                <line x1={x - 6.8} y1={y + 2} x2={x - 6.8} y2={y - 10} stroke={color} strokeWidth="1.05" />
                <line x1={x - 12.8} y1={y - 10} x2={x - 6.8} y2={y - 10} stroke={color} strokeWidth="2.0" />
                <line x1={x - 12.8} y1={y - 7} x2={x - 6.8} y2={y - 7} stroke={color} strokeWidth="2.0" />
                <path
                  d={`M ${x - 15} ${y + 5.5} Q ${x - 8} ${y + 9.5} ${x - 2} ${y + 5}`}
                  fill="none"
                  stroke={color}
                  strokeWidth="1.05"
                />
              </g>
            )}

            {/* Upper Voice Stem */}
            <line
              x1={stemX}
              y1={y - 1}
              x2={stemX}
              y2={beamTopY}
              stroke={color}
              strokeWidth="1.6"
            />

            {/* Notehead: Hi-Hat X, Cross-Sticking (⊗), or Standard/Ghost Oval */}
            {step.drum === 'HH' ? (
              <g>
                <line
                  x1={x - 4.2}
                  y1={y - 4.2}
                  x2={x + 4.2}
                  y2={y + 4.2}
                  stroke={color}
                  strokeWidth="1.8"
                />
                <line
                  x1={x - 4.2}
                  y1={y + 4.2}
                  x2={x + 4.2}
                  y2={y - 4.2}
                  stroke={color}
                  strokeWidth="1.8"
                />
              </g>
            ) : step.cross ? (
              <g>
                <circle
                  cx={x}
                  cy={y}
                  r="5.3"
                  fill="#f8fafc"
                  stroke={color}
                  strokeWidth="1.55"
                />
                <line
                  x1={x - 3.3}
                  y1={y - 3.3}
                  x2={x + 3.3}
                  y2={y + 3.3}
                  stroke={color}
                  strokeWidth="1.45"
                />
                <line
                  x1={x - 3.3}
                  y1={y + 3.3}
                  x2={x + 3.3}
                  y2={y - 3.3}
                  stroke={color}
                  strokeWidth="1.45"
                />
              </g>
            ) : (
              <g>
                {step.ghost && (
                  <>
                    <path
                      d={`M ${x - 7.5} ${y - 5.5} Q ${x - 10.5} ${y} ${x - 7.5} ${y + 5.5}`}
                      fill="none"
                      stroke={color}
                      strokeWidth="1.3"
                    />
                    <path
                      d={`M ${x + 7.5} ${y - 5.5} Q ${x + 10.5} ${y} ${x + 7.5} ${y + 5.5}`}
                      fill="none"
                      stroke={color}
                      strokeWidth="1.3"
                    />
                  </>
                )}
                <ellipse
                  cx={x}
                  cy={y}
                  rx={step.ghost ? 5.2 : 6.2}
                  ry={step.ghost ? 3.8 : 4.5}
                  transform={`rotate(-18 ${x} ${y})`}
                  fill={color}
                />
              </g>
            )}

            {/* Bass Drum (BD) bottom voice */}
            {step.bassDrum && (
              <g>
                {isActive && (
                  <circle
                    cx={x}
                    cy={86}
                    r="10"
                    fill="rgba(16, 185, 129, 0.25)"
                  />
                )}
                <ellipse
                  cx={x}
                  cy={86}
                  rx="5.8"
                  ry="4.2"
                  transform={`rotate(-18 ${x} 86)`}
                  fill={isActive ? '#059669' : '#0f172a'}
                />
                <line
                  x1={x - 5}
                  y1={86}
                  x2={x - 5}
                  y2={105}
                  stroke={isActive ? '#059669' : '#0f172a'}
                  strokeWidth="1.5"
                />
              </g>
            )}

            {/* Sticking Letter */}
            <text
              x={x}
              y={123}
              textAnchor="middle"
              className={`sheet-sticking ${isActive ? 'active' : ''}`}
              fill={color}
            >
              {formatHand(step.hand, handedness, language)}
            </text>
          </g>
        );
      })}

      {/* Grouping Brackets */}
      {(() => {
        const bSize = bracketGroupSize ?? groupSize;
        if (bSize === groupSize) {
          return groupStartXs.map((startX, gIdx) => {
            const leftX = startX - 6;
            const rightX = startX + (groupSize - 1) * noteStepX + 6;
            return (
              <path
                key={gIdx}
                d={`M ${leftX} 128 L ${leftX} 135 L ${rightX} 135 L ${rightX} 128`}
                fill="none"
                stroke="#334155"
                strokeWidth="1.4"
              />
            );
          });
        }
        // 6+6+4 bracket for 16th-note double paradiddle (RLRLRR LRLRLL RLRL)
        if (bSize === 6 && groupSize === 4) {
          if (groupStartXs.length === 4) {
            const b1Left = groupStartXs[0] - 6;
            const b1Right = groupStartXs[1] + 1 * noteStepX + 6;
            const b2Left = groupStartXs[1] + 2 * noteStepX - 6;
            const b2Right = groupStartXs[2] + 3 * noteStepX + 6;
            return (
              <>
                <path
                  d={`M ${b1Left} 128 L ${b1Left} 135 L ${b1Right} 135 L ${b1Right} 128`}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="1.4"
                />
                <path
                  d={`M ${b2Left} 128 L ${b2Left} 135 L ${b2Right} 135 L ${b2Right} 128`}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="1.4"
                />
              </>
            );
          }
          if (groupStartXs.length === 2) {
            const isFirstRow = !showEndRepeat;
            if (isFirstRow) {
              const b1Left = groupStartXs[0] - 6;
              const b1Right = groupStartXs[1] + 1 * noteStepX + 6;
              const b2Left = groupStartXs[1] + 2 * noteStepX - 6;
              const b2Right = groupStartXs[1] + 3 * noteStepX + 6;
              return (
                <>
                  <path
                    d={`M ${b1Left} 128 L ${b1Left} 135 L ${b1Right} 135 L ${b1Right} 128`}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.4"
                  />
                  <path
                    d={`M ${b2Left} 128 L ${b2Left} 135 L ${b2Right} 135`}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.4"
                  />
                </>
              );
            }
            const b2Left = groupStartXs[0] - 6;
            const b2Right = groupStartXs[0] + 3 * noteStepX + 6;
            return (
              <path
                d={`M ${b2Left} 135 L ${b2Right} 135 L ${b2Right} 128`}
                fill="none"
                stroke="#334155"
                strokeWidth="1.4"
              />
            );
          }
        }
        // 4+4+4 bracket for triplet single paradiddle (RLRR LRLL RLRL)
        if (bSize === 4 && groupSize === 3) {
          if (groupStartXs.length === 4) {
            const b1Left = groupStartXs[0] - 6;
            const b1Right = groupStartXs[1] + 0 * noteStepX + 6;
            const b2Left = groupStartXs[1] + 1 * noteStepX - 6;
            const b2Right = groupStartXs[2] + 1 * noteStepX + 6;
            return (
              <>
                <path
                  d={`M ${b1Left} 128 L ${b1Left} 135 L ${b1Right} 135 L ${b1Right} 128`}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="1.4"
                />
                <path
                  d={`M ${b2Left} 128 L ${b2Left} 135 L ${b2Right} 135 L ${b2Right} 128`}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="1.4"
                />
              </>
            );
          }
          if (groupStartXs.length === 2) {
            const isFirstRow = !showEndRepeat;
            if (isFirstRow) {
              const b1Left = groupStartXs[0] - 6;
              const b1Right = groupStartXs[1] + 0 * noteStepX + 6;
              const b2Left = groupStartXs[1] + 1 * noteStepX - 6;
              const b2Right = groupStartXs[1] + 2 * noteStepX + 6;
              return (
                <>
                  <path
                    d={`M ${b1Left} 128 L ${b1Left} 135 L ${b1Right} 135 L ${b1Right} 128`}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.4"
                  />
                  <path
                    d={`M ${b2Left} 128 L ${b2Left} 135 L ${b2Right} 135`}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.4"
                  />
                </>
              );
            }
            const b2Left = groupStartXs[0] - 6;
            const b2Right = groupStartXs[0] + 1 * noteStepX + 6;
            return (
              <path
                d={`M ${b2Left} 135 L ${b2Right} 135 L ${b2Right} 128`}
                fill="none"
                stroke="#334155"
                strokeWidth="1.4"
              />
            );
          }
        }
        // 8+8+8 bracket for 24-note triplet triple paradiddle (RLRLRLRR LRLRLRLL RLRLRLRL)
        if (bSize === 8 && groupSize === 3) {
          if (groupStartXs.length === 4) {
            const isBar1 = !showEndRepeat;
            if (isBar1) {
              const b1Left = groupStartXs[0] - 6;
              const b1Right = groupStartXs[2] + 1 * noteStepX + 6;
              const b2Left = groupStartXs[2] + 2 * noteStepX - 6;
              const b2Right = groupStartXs[3] + 2 * noteStepX + 6;
              return (
                <>
                  <path
                    d={`M ${b1Left} 128 L ${b1Left} 135 L ${b1Right} 135 L ${b1Right} 128`}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.4"
                  />
                  <path
                    d={`M ${b2Left} 128 L ${b2Left} 135 L ${b2Right} 135`}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.4"
                  />
                </>
              );
            }
            const b2Left = groupStartXs[0] - 6;
            const b2Right = groupStartXs[1] + 0 * noteStepX + 6;
            return (
              <path
                d={`M ${b2Left} 135 L ${b2Right} 135 L ${b2Right} 128`}
                fill="none"
                stroke="#334155"
                strokeWidth="1.4"
              />
            );
          }
          if (groupStartXs.length === 2) {
            const idxIn24 = (bracketOffset ?? steps[0]?.globalIndex ?? 0) % 24;
            if (idxIn24 === 0) {
              // notes 0..5 (first 6 of 8)
              const b1Left = groupStartXs[0] - 6;
              const b1Right = groupStartXs[1] + 2 * noteStepX + 6;
              return (
                <path
                  d={`M ${b1Left} 128 L ${b1Left} 135 L ${b1Right} 135`}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="1.4"
                />
              );
            }
            if (idxIn24 === 6) {
              // notes 6..7 close b1, notes 8..11 open b2
              const b1Left = groupStartXs[0] - 6;
              const b1Right = groupStartXs[0] + 1 * noteStepX + 6;
              const b2Left = groupStartXs[0] + 2 * noteStepX - 6;
              const b2Right = groupStartXs[1] + 2 * noteStepX + 6;
              return (
                <>
                  <path
                    d={`M ${b1Left} 135 L ${b1Right} 135 L ${b1Right} 128`}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.4"
                  />
                  <path
                    d={`M ${b2Left} 128 L ${b2Left} 135 L ${b2Right} 135`}
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.4"
                  />
                </>
              );
            }
            if (idxIn24 === 12) {
              // notes 12..15 close b2, notes 16..17 unbracketed
              const b2Left = groupStartXs[0] - 6;
              const b2Right = groupStartXs[1] + 0 * noteStepX + 6;
              return (
                <path
                  d={`M ${b2Left} 135 L ${b2Right} 135 L ${b2Right} 128`}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="1.4"
                />
              );
            }
            return null;
          }
        }
        // Merged bracket across two triplet beams (e.g. 6-note double paradiddle)
        const brackets: { leftX: number; rightX: number }[] = [];
        const groupsPerBracket = Math.max(1, Math.round(bSize / groupSize));
        for (let i = 0; i < groupStartXs.length; i += groupsPerBracket) {
          const firstStart = groupStartXs[i];
          const lastStart = groupStartXs[Math.min(i + groupsPerBracket - 1, groupStartXs.length - 1)];
          brackets.push({
            leftX: firstStart - 6,
            rightX: lastStart + (groupSize - 1) * noteStepX + 6,
          });
        }
        return brackets.map((b, idx) => (
          <path
            key={idx}
            d={`M ${b.leftX} 128 L ${b.leftX} 135 L ${b.rightX} 135 L ${b.rightX} 128`}
            fill="none"
            stroke="#334155"
            strokeWidth="1.4"
          />
        ));
      })()}
    </g>
  );
}

interface RockGrooveIntroProps {
  yOffset: number;
  startX: number;
  currentStep: number;
  exerciseNumber: number;
  compact?: boolean;
}

function RockGrooveIntro({
  yOffset,
  startX,
  currentStep,
  exerciseNumber,
  compact = false,
}: RockGrooveIntroProps) {
  const bar1Left = startX;
  const beatW = compact ? 50 : 40;
  const bar1Right = bar1Left + (compact ? 255 : 220);
  const bar2Right = bar1Right + (compact ? 82 : 68);
  const bar3Right = bar2Right + (compact ? 82 : 68);

  const eighthXs = compact
    ? [bar1Left + 68, bar1Left + 91, bar1Left + 118, bar1Left + 141, bar1Left + 168, bar1Left + 191, bar1Left + 216, bar1Left + 238]
    : [bar1Left + 62, bar1Left + 81, bar1Left + 104, bar1Left + 123, bar1Left + 146, bar1Left + 165, bar1Left + 186, bar1Left + 205];

  const isBar2Active = currentStep >= 16 && currentStep < 32;
  const isBar3Active = currentStep >= 32 && currentStep < 48;

  return (
    <g transform={`translate(0, ${yOffset})`}>
      <text x={bar1Left} y="24" className="sheet-ex-num">
        {exerciseNumber}
      </text>

      {/* 5 Staff Lines across Bars 1-3 */}
      {LINE_YS.map((y) => (
        <line
          key={y}
          x1={bar1Left}
          y1={y}
          x2={bar3Right}
          y2={y}
          stroke="#1e293b"
          strokeWidth="1.35"
        />
      ))}

      {/* Left Barline + Clef + C */}
      <line x1={bar1Left} y1={44} x2={bar1Left} y2={92} stroke="#0f172a" strokeWidth="1.6" />
      <rect x={bar1Left + 10} y={56} width="3.5" height="24" fill="#0f172a" />
      <rect x={bar1Left + 17} y={56} width="3.5" height="24" fill="#0f172a" />
      <text x={bar1Left + 32} y="77" className="sheet-time-sig">
        C
      </text>

      {/* 8th-note beams for Bar 1 */}
      {[0, 4].map((startIdx) => (
        <line
          key={startIdx}
          x1={eighthXs[startIdx] + 4.2}
          y1={20}
          x2={eighthXs[startIdx + 3] + 4.8}
          y2={20}
          stroke="#0f172a"
          strokeWidth="3.8"
        />
      ))}

      {/* Accents on Beats 2 and 4 */}
      {[2, 6].map((idx) => {
        const x = eighthXs[idx];
        return (
          <path
            key={idx}
            d={`M ${x - 4} 8 L ${x + 4} 11.5 L ${x - 4} 15`}
            fill="none"
            stroke="#0f172a"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        );
      })}

      {/* 8th-note Hi-Hats + Snare on 2 & 4 */}
      {eighthXs.map((x, idx) => {
        const stepStart = idx * 2;
        const isActive = currentStep >= stepStart && currentStep <= stepStart + 1;
        const color = isActive ? '#d97706' : '#0f172a';
        const isSnare = idx === 2 || idx === 6;

        return (
          <g key={idx}>
            {isActive && (
              <circle cx={x} cy={38} r="9" fill="rgba(245, 158, 11, 0.24)" />
            )}
            <line x1={x + 4.5} y1={38} x2={x + 4.5} y2={20} stroke={color} strokeWidth="1.4" />
            <line x1={x - 3.8} y1={34.2} x2={x + 3.8} y2={41.8} stroke={color} strokeWidth="1.7" />
            <line x1={x - 3.8} y1={41.8} x2={x + 3.8} y2={34.2} stroke={color} strokeWidth="1.7" />

            {isSnare && (
              <>
                <line x1={x + 4.5} y1={62} x2={x + 4.5} y2={38} stroke={color} strokeWidth="1.4" />
                <ellipse
                  cx={x}
                  cy={62}
                  rx="5.4"
                  ry="4"
                  transform={`rotate(-18 ${x} 62)`}
                  fill={color}
                />
              </>
            )}
          </g>
        );
      })}

      {/* Bass Drum notes on 1, 2a, 3, 4& */}
      {[
        { x: eighthXs[0], active: currentStep === 0 || currentStep === 1 },
        { x: eighthXs[3] + (compact ? 11 : 9), active: currentStep === 7 },
        { x: eighthXs[4], active: currentStep === 8 || currentStep === 9 },
        { x: eighthXs[7], active: currentStep === 14 || currentStep === 15 },
      ].map((bd, i) => (
        <g key={i}>
          <ellipse
            cx={bd.x}
            cy={86}
            rx="5.2"
            ry="3.8"
            transform={`rotate(-18 ${bd.x} 86)`}
            fill={bd.active ? '#059669' : '#0f172a'}
          />
          <line
            x1={bd.x - 4.4}
            y1={86}
            x2={bd.x - 4.4}
            y2={104}
            stroke={bd.active ? '#059669' : '#0f172a'}
            strokeWidth="1.4"
          />
        </g>
      ))}

      {/* Barlines */}
      <line x1={bar1Right} y1={44} x2={bar1Right} y2={92} stroke="#0f172a" strokeWidth="1.4" />
      <line x1={bar2Right} y1={44} x2={bar2Right} y2={92} stroke="#0f172a" strokeWidth="1.4" />
      <line x1={bar3Right} y1={44} x2={bar3Right} y2={92} stroke="#0f172a" strokeWidth="1.4" />

      {/* Repeat Measure 2 & 3 (%) */}
      {[
        { num: '2', left: bar1Right, right: bar2Right, active: isBar2Active },
        { num: '3', left: bar2Right, right: bar3Right, active: isBar3Active },
      ].map((rep) => {
        const cx = (rep.left + rep.right) / 2;
        const col = rep.active ? '#d97706' : '#0f172a';
        return (
          <g key={rep.num}>
            <text
              x={cx}
              y="36"
              textAnchor="middle"
              className="sheet-ex-num"
              style={{ fontSize: '13px', fill: col }}
            >
              {rep.num}
            </text>
            {rep.active && (
              <rect
                x={rep.left + 4}
                y={46}
                width={rep.right - rep.left - 8}
                height={44}
                rx="6"
                fill="rgba(245, 158, 11, 0.14)"
              />
            )}
            <line x1={cx - 9} y1={80} x2={cx + 9} y2={56} stroke={col} strokeWidth="2.4" />
            <circle cx={cx - 7} cy={60} r="2.6" fill={col} />
            <circle cx={cx + 7} cy={76} r="2.6" fill={col} />
          </g>
        );
      })}

      {/* Keep beatW referenced cleanly */}
      <rect x={bar1Left} y={0} width={beatW * 0} height={0} fill="none" />
    </g>
  );
}

function JazzGrooveIntro({
  yOffset,
  startX,
  currentStep,
  exerciseNumber,
  compact = false,
}: RockGrooveIntroProps) {
  const bar1Left = startX;
  const bar1Right = bar1Left + (compact ? 255 : 220);
  const bar2Right = bar1Right + (compact ? 82 : 68);
  const bar3Right = bar2Right + (compact ? 82 : 68);

  // Jazz ride bar has 6 steps (0..5), Bar 2 has 6..11, Bar 3 has 12..17
  const beatXs = compact
    ? [bar1Left + 68, bar1Left + 112, bar1Left + 138, bar1Left + 166, bar1Left + 208, bar1Left + 234]
    : [bar1Left + 62, bar1Left + 98, bar1Left + 122, bar1Left + 146, bar1Left + 182, bar1Left + 204];

  const isBar2Active = currentStep >= 6 && currentStep < 12;
  const isBar3Active = currentStep >= 12 && currentStep < 18;

  const rideHits = [
    { x: beatXs[0], stepIdx: 0, quarter: true, accent: false },
    { x: beatXs[1], stepIdx: 1, quarter: false, accent: true },
    { x: beatXs[2], stepIdx: 2, quarter: false, accent: false },
    { x: beatXs[3], stepIdx: 3, quarter: true, accent: false },
    { x: beatXs[4], stepIdx: 4, quarter: false, accent: true },
    { x: beatXs[5], stepIdx: 5, quarter: false, accent: false, star: true },
  ];

  const kickXs = [
    { x: beatXs[0], stepIdx: 0, hhf: false },
    { x: beatXs[1], stepIdx: 1, hhf: true },
    { x: beatXs[3], stepIdx: 3, hhf: false },
    { x: beatXs[4], stepIdx: 4, hhf: true },
  ];

  return (
    <g transform={`translate(0, ${yOffset})`}>
      <text x={bar1Left} y="24" className="sheet-ex-num">
        {exerciseNumber}
      </text>

      {LINE_YS.map((y) => (
        <line
          key={y}
          x1={bar1Left}
          y1={y}
          x2={bar3Right}
          y2={y}
          stroke="#1e293b"
          strokeWidth="1.35"
        />
      ))}

      {/* Left Barline + Clef + C */}
      <line x1={bar1Left} y1={44} x2={bar1Left} y2={92} stroke="#0f172a" strokeWidth="1.6" />
      <rect x={bar1Left + 10} y={56} width="3.5" height="24" fill="#0f172a" />
      <rect x={bar1Left + 17} y={56} width="3.5" height="24" fill="#0f172a" />
      <text x={bar1Left + 32} y="77" className="sheet-time-sig">
        C
      </text>

      {/* Triplet beams & > 3 markings on beats 2 and 4 */}
      {[
        { x1: beatXs[1], x2: beatXs[2], star: false },
        { x1: beatXs[4], x2: beatXs[5], star: true },
      ].map((tr, i) => {
        const midX = (tr.x1 + tr.x2) / 2;
        return (
          <g key={i}>
            <line
              x1={tr.x1 + 4}
              y1={20}
              x2={tr.x2 + 4.5}
              y2={20}
              stroke="#0f172a"
              strokeWidth="3.4"
            />
            <path
              d={`M ${tr.x1 - 3.5} 7 L ${tr.x1 + 3.5} 10.5 L ${tr.x1 - 3.5} 14`}
              fill="none"
              stroke="#0f172a"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <text
              x={midX + 3}
              y="14"
              textAnchor="middle"
              style={{ fontSize: '10px', fontWeight: 700, fill: '#0f172a' }}
            >
              3{tr.star ? ' *' : ''}
            </text>
          </g>
        );
      })}

      {/* Ride Cymbal X notes */}
      {rideHits.map((r) => {
        const active = currentStep === r.stepIdx;
        const col = active ? '#d97706' : '#0f172a';
        return (
          <g key={r.stepIdx}>
            {active && (
              <circle cx={r.x} cy={38} r="9" fill="rgba(245, 158, 11, 0.24)" />
            )}
            <line x1={r.x + 4.2} y1={38} x2={r.x + 4.2} y2={20} stroke={col} strokeWidth="1.4" />
            <line x1={r.x - 3.8} y1={34.2} x2={r.x + 3.8} y2={41.8} stroke={col} strokeWidth="1.7" />
            <line x1={r.x - 3.8} y1={41.8} x2={r.x + 3.8} y2={34.2} stroke={col} strokeWidth="1.7" />
          </g>
        );
      })}

      {/* Bass Drum on 1,2,3,4 + HHF X on 2 & 4 */}
      {kickXs.map((k) => {
        const active = currentStep === k.stepIdx;
        const col = active ? '#059669' : '#0f172a';
        return (
          <g key={k.stepIdx}>
            <ellipse
              cx={k.x}
              cy={86}
              rx="5.2"
              ry="3.8"
              transform={`rotate(-18 ${k.x} 86)`}
              fill={col}
            />
            <line x1={k.x - 4.4} y1={86} x2={k.x - 4.4} y2={106} stroke={col} strokeWidth="1.4" />
            {k.hhf && (
              <>
                <line x1={k.x - 3.5} y1={96.5} x2={k.x + 3.5} y2={103.5} stroke={col} strokeWidth="1.5" />
                <line x1={k.x - 3.5} y1={103.5} x2={k.x + 3.5} y2={96.5} stroke={col} strokeWidth="1.5" />
              </>
            )}
          </g>
        );
      })}

      {/* Barlines */}
      <line x1={bar1Right} y1={44} x2={bar1Right} y2={92} stroke="#0f172a" strokeWidth="1.4" />
      <line x1={bar2Right} y1={44} x2={bar2Right} y2={92} stroke="#0f172a" strokeWidth="1.4" />
      <line x1={bar3Right} y1={44} x2={bar3Right} y2={92} stroke="#0f172a" strokeWidth="1.4" />

      {/* Repeat Measure 2 & 3 (%) */}
      {[
        { num: '2', left: bar1Right, right: bar2Right, active: isBar2Active },
        { num: '3', left: bar2Right, right: bar3Right, active: isBar3Active },
      ].map((rep) => {
        const cx = (rep.left + rep.right) / 2;
        const col = rep.active ? '#d97706' : '#0f172a';
        return (
          <g key={rep.num}>
            <text
              x={cx}
              y="36"
              textAnchor="middle"
              className="sheet-ex-num"
              style={{ fontSize: '13px', fill: col }}
            >
              {rep.num}
            </text>
            {rep.active && (
              <rect
                x={rep.left + 4}
                y={46}
                width={rep.right - rep.left - 8}
                height={44}
                rx="6"
                fill="rgba(245, 158, 11, 0.14)"
              />
            )}
            <line x1={cx - 9} y1={80} x2={cx + 9} y2={56} stroke={col} strokeWidth="2.4" />
            <circle cx={cx - 7} cy={60} r="2.6" fill={col} />
            <circle cx={cx + 7} cy={76} r="2.6" fill={col} />
          </g>
        );
      })}
    </g>
  );
}

function ShuffleGrooveIntro({
  yOffset,
  startX,
  currentStep,
  exerciseNumber,
  compact = false,
}: RockGrooveIntroProps) {
  const bar1Left = startX;
  const bar1Right = bar1Left + (compact ? 255 : 220);
  const bar2Right = bar1Right + (compact ? 82 : 68);
  const bar3Right = bar2Right + (compact ? 82 : 68);

  // Shuffle bar has 12 triplet notes (0..11)
  const noteXs = compact
    ? Array.from({ length: 12 }, (_, i) => bar1Left + 60 + i * 16.5)
    : Array.from({ length: 12 }, (_, i) => bar1Left + 56 + i * 13.8);

  const isBar2Active = currentStep >= 12 && currentStep < 24;
  const isBar3Active = currentStep >= 24 && currentStep < 36;

  return (
    <g transform={`translate(0, ${yOffset})`}>
      <text x={bar1Left} y="24" className="sheet-ex-num">
        {exerciseNumber}
      </text>

      {LINE_YS.map((y) => (
        <line
          key={y}
          x1={bar1Left}
          y1={y}
          x2={bar3Right}
          y2={y}
          stroke="#1e293b"
          strokeWidth="1.35"
        />
      ))}

      <line x1={bar1Left} y1={44} x2={bar1Left} y2={92} stroke="#0f172a" strokeWidth="1.6" />
      <rect x={bar1Left + 10} y={56} width="3.5" height="24" fill="#0f172a" />
      <rect x={bar1Left + 17} y={56} width="3.5" height="24" fill="#0f172a" />
      <text x={bar1Left + 32} y="77" className="sheet-time-sig">
        C
      </text>

      {/* 4 triplet beams + '3' */}
      {[0, 3, 6, 9].map((startIdx) => {
        const x1 = noteXs[startIdx] + 3.8;
        const x2 = noteXs[startIdx + 2] + 4.2;
        return (
          <g key={startIdx}>
            <text
              x={(x1 + x2) / 2}
              y="14"
              textAnchor="middle"
              style={{ fontSize: '9.5px', fontWeight: 700, fill: '#0f172a' }}
            >
              3
            </text>
            <line x1={x1} y1={20} x2={x2} y2={20} stroke="#0f172a" strokeWidth="3.4" />
          </g>
        );
      })}

      {/* Open HH on index 2, Accents on 3 & 9 */}
      <circle cx={noteXs[2]} cy={11} r="2.6" fill="none" stroke="#0f172a" strokeWidth="1.2" />
      {[3, 9].map((idx) => (
        <path
          key={idx}
          d={`M ${noteXs[idx] - 3.5} 7 L ${noteXs[idx] + 3.5} 10.5 L ${noteXs[idx] - 3.5} 14`}
          fill="none"
          stroke="#0f172a"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      ))}

      {noteXs.map((x, idx) => {
        const active = currentStep === idx;
        const col = active ? '#d97706' : '#0f172a';
        const isSnare = idx === 3 || idx === 9;
        const isKick = idx === 0 || idx === 5 || idx === 6 || idx === 8 || idx === 11;

        return (
          <g key={idx}>
            {active && <circle cx={x} cy={38} r="7" fill="rgba(245, 158, 11, 0.24)" />}
            <line x1={x + 4} y1={isSnare ? 62 : 38} x2={x + 4} y2={20} stroke={col} strokeWidth="1.2" />
            {isSnare ? (
              <ellipse cx={x} cy={62} rx="4.4" ry="3.2" transform={`rotate(-18 ${x} 62)`} fill={col} />
            ) : (
              <>
                <line x1={x - 3} y1={35} x2={x + 3} y2={41} stroke={col} strokeWidth="1.4" />
                <line x1={x - 3} y1={41} x2={x + 3} y2={35} stroke={col} strokeWidth="1.4" />
              </>
            )}
            {isKick && (
              <>
                <ellipse
                  cx={x}
                  cy={86}
                  rx="4.2"
                  ry="3"
                  transform={`rotate(-18 ${x} 86)`}
                  fill={active ? '#059669' : '#0f172a'}
                />
                <line
                  x1={x - 3.6}
                  y1={86}
                  x2={x - 3.6}
                  y2={102}
                  stroke={active ? '#059669' : '#0f172a'}
                  strokeWidth="1.2"
                />
              </>
            )}
          </g>
        );
      })}

      {/* Barlines + % repeat bars */}
      <line x1={bar1Right} y1={44} x2={bar1Right} y2={92} stroke="#0f172a" strokeWidth="1.4" />
      <line x1={bar2Right} y1={44} x2={bar2Right} y2={92} stroke="#0f172a" strokeWidth="1.4" />
      <line x1={bar3Right} y1={44} x2={bar3Right} y2={92} stroke="#0f172a" strokeWidth="1.4" />

      {[
        { num: '2', left: bar1Right, right: bar2Right, active: isBar2Active },
        { num: '3', left: bar2Right, right: bar3Right, active: isBar3Active },
      ].map((rep) => {
        const cx = (rep.left + rep.right) / 2;
        const col = rep.active ? '#d97706' : '#0f172a';
        return (
          <g key={rep.num}>
            <text x={cx} y="36" textAnchor="middle" className="sheet-ex-num" style={{ fontSize: '13px', fill: col }}>
              {rep.num}
            </text>
            {rep.active && (
              <rect x={rep.left + 4} y={46} width={rep.right - rep.left - 8} height={44} rx="6" fill="rgba(245, 158, 11, 0.14)" />
            )}
            <line x1={cx - 9} y1={80} x2={cx + 9} y2={56} stroke={col} strokeWidth="2.4" />
            <circle cx={cx - 7} cy={60} r="2.6" fill={col} />
            <circle cx={cx + 7} cy={76} r="2.6" fill={col} />
          </g>
        );
      })}
    </g>
  );
}

export function DrumStaff({
  exerciseNumber,
  pattern,
  currentStep,
  handedness,
  showDrumLegend = false,
  showMediumTomLegend = false,
  legendMode = 'toms3',
  isFillExercise = false,
  fillIntroMode,
  timeSignature,
  bracketGroupSize,
  language = 'pt',
  isPlaying = false,
  onTogglePlay,
}: DrumStaffProps) {
  const effectiveFillMode = fillIntroMode ?? (isFillExercise ? 'rock' : undefined);
  const isTwoBarTriple = !effectiveFillMode && pattern.length === 24;
  const isTwoBarTripleFill =
    Boolean(effectiveFillMode) &&
    bracketGroupSize === 8 &&
    (pattern.length === 48 || pattern.length === 36);
  const isFiveEight = !effectiveFillMode && pattern.length === 10;
  const isSevenEight = !effectiveFillMode && pattern.length === 14;
  const isSixEight = !effectiveFillMode && pattern.length === 12 && timeSignature === '6/8';
  const isThreeFour = !effectiveFillMode && pattern.length === 12 && timeSignature === '3/4';
  const isDoubleParadiddle = !effectiveFillMode && pattern.length === 12 && !isSixEight && !isThreeFour;
  const isDoubleFill =
    !isTwoBarTripleFill &&
    Boolean(effectiveFillMode) &&
    (pattern.length === 48 || pattern.length === 30);
  const indexedSteps = pattern.map((step, idx) => ({ step, globalIndex: idx }));
  const firstHalf = isDoubleParadiddle || isSixEight
    ? indexedSteps.slice(0, 6)
    : isFiveEight
      ? indexedSteps.slice(0, 6)
      : isSevenEight
        ? indexedSteps.slice(0, 8)
        : indexedSteps.slice(0, 8);
  const secondHalf = isDoubleParadiddle || isSixEight
    ? indexedSteps.slice(6, 12)
    : isFiveEight
      ? indexedSteps.slice(6, 10)
      : isSevenEight
        ? indexedSteps.slice(8, 14)
        : indexedSteps.slice(8, 16);
  const fillSteps = effectiveFillMode
    ? indexedSteps.slice(isTwoBarTripleFill ? -24 : isDoubleFill ? -12 : -16)
    : [];
  const fillFirstHalf = isDoubleFill
    ? fillSteps.slice(0, 6)
    : fillSteps.slice(0, 8);
  const fillSecondHalf = isDoubleFill
    ? fillSteps.slice(6, 12)
    : fillSteps.slice(8, 16);

  return (
    <div
      className={`sheet-paper ${onTogglePlay ? 'clickable' : ''} ${
        isPlaying ? 'playing' : ''
      }`}
      onClick={onTogglePlay}
      role={onTogglePlay ? 'button' : undefined}
      tabIndex={onTogglePlay ? 0 : undefined}
      onKeyDown={(e) => {
        if (onTogglePlay && e.key === 'Enter') {
          e.preventDefault();
          onTogglePlay();
        }
      }}
      title={
        onTogglePlay
          ? isPlaying
            ? 'Clique na partitura para pausar'
            : 'Clique na partitura para tocar'
          : undefined
      }
      aria-label={
        onTogglePlay
          ? isPlaying
            ? 'Pausar partitura'
            : 'Tocar partitura'
          : undefined
      }
    >
      {isTwoBarTripleFill ? (
        <>
          {/* Desktop: Row 1 = Groove Intro, Row 2 = Fill Bar 1 (12), Row 3 = Fill Bar 2 (12) */}
          <svg
            viewBox="0 2 806 420"
            className="sheet-svg sheet-desktop"
            role="img"
            aria-label={`Partitura do Exercício ${exerciseNumber}`}
          >
            {effectiveFillMode === 'jazz' ? (
              <JazzGrooveIntro
                yOffset={0}
                startX={48}
                currentStep={currentStep}
                exerciseNumber={exerciseNumber}
              />
            ) : (
              <ShuffleGrooveIntro
                yOffset={0}
                startX={48}
                currentStep={currentStep}
                exerciseNumber={exerciseNumber}
              />
            )}
            <StaffSystem
              yOffset={138}
              staffLeft={48}
              staffRight={792}
              groupStartXs={[76, 256, 436, 616]}
              groupSize={3}
              bracketGroupSize={8}
              singleBeam={true}
              showTripletNumber={true}
              noteStepX={46}
              steps={fillSteps.slice(0, 12)}
              currentStep={currentStep}
              handedness={handedness}
              language={language}
              showStartClef={false}
              showEndRepeat={false}
              showDrumLegend={false}
              showMediumTomLegend={showMediumTomLegend}
              legendMode={legendMode}
            />
            <StaffSystem
              yOffset={276}
              staffLeft={48}
              staffRight={792}
              groupStartXs={[76, 256, 436, 616]}
              groupSize={3}
              bracketGroupSize={8}
              singleBeam={true}
              showTripletNumber={true}
              noteStepX={46}
              steps={fillSteps.slice(12, 24)}
              currentStep={currentStep}
              handedness={handedness}
              language={language}
              showStartClef={false}
              showEndRepeat={true}
              showDrumLegend={false}
              showMediumTomLegend={showMediumTomLegend}
              legendMode={legendMode}
            />
          </svg>

          {/* Mobile: Row 1 = Groove Intro, Rows 2-5 = 4 x 6-note lines */}
          <svg
            viewBox="-8 2 466 696"
            className="sheet-svg sheet-mobile"
            role="img"
            aria-label={`Partitura do Exercício ${exerciseNumber}`}
          >
            {effectiveFillMode === 'jazz' ? (
              <JazzGrooveIntro
                yOffset={0}
                startX={28}
                currentStep={currentStep}
                exerciseNumber={exerciseNumber}
                compact={true}
              />
            ) : (
              <ShuffleGrooveIntro
                yOffset={0}
                startX={28}
                currentStep={currentStep}
                exerciseNumber={exerciseNumber}
                compact={true}
              />
            )}
            {[0, 6, 12, 18].map((offset, rowIdx) => (
              <StaffSystem
                key={offset}
                yOffset={130 + rowIdx * 138}
                staffLeft={42}
                staffRight={446}
                groupStartXs={[96, 268]}
                groupSize={3}
                bracketGroupSize={8}
                singleBeam={true}
                showTripletNumber={true}
                noteStepX={44}
                steps={fillSteps.slice(offset, offset + 6)}
                currentStep={currentStep}
                handedness={handedness}
              language={language}
                showStartClef={false}
                showEndRepeat={rowIdx === 3}
                showDrumLegend={false}
                showMediumTomLegend={showMediumTomLegend}
                legendMode={legendMode}
                bracketOffset={offset}
              />
            ))}
          </svg>
        </>
      ) : effectiveFillMode ? (
        <>
          {/* Desktop: Bars 1-3 + Bar 4 (Fill) */}
          <svg
            viewBox="24 2 844 146"
            className="sheet-svg sheet-desktop"
            role="img"
            aria-label={`Partitura do Exercício ${exerciseNumber}`}
          >
            {effectiveFillMode === 'jazz' ? (
              <JazzGrooveIntro
                yOffset={0}
                startX={34}
                currentStep={currentStep}
                exerciseNumber={exerciseNumber}
              />
            ) : effectiveFillMode === 'shuffle' ? (
              <ShuffleGrooveIntro
                yOffset={0}
                startX={34}
                currentStep={currentStep}
                exerciseNumber={exerciseNumber}
              />
            ) : (
              <RockGrooveIntro
                yOffset={0}
                startX={34}
                currentStep={currentStep}
                exerciseNumber={exerciseNumber}
              />
            )}
            <StaffSystem
              yOffset={0}
              staffLeft={390}
              staffRight={860}
              groupStartXs={
                isDoubleFill ? [410, 522, 634, 746] : [404, 520, 636, 752]
              }
              groupSize={isDoubleFill ? 3 : 4}
              bracketGroupSize={bracketGroupSize ?? (isDoubleFill ? 6 : 4)}
              singleBeam={isDoubleFill}
              showTripletNumber={isDoubleFill}
              noteStepX={isDoubleFill ? 34 : 26}
              steps={fillSteps}
              currentStep={currentStep}
              handedness={handedness}
              language={language}
              showStartClef={false}
              showEndRepeat={true}
              showDrumLegend={false}
              showMediumTomLegend={showMediumTomLegend}
              legendMode={legendMode}
            />
          </svg>

          {/* Mobile: Row 1 = Groove + % + %, Rows 2-3 = Fill in 2 large 8-note lines */}
          <svg
            viewBox="18 2 444 416"
            className="sheet-svg sheet-mobile"
            role="img"
            aria-label={`Partitura do Exercício ${exerciseNumber}`}
          >
            {effectiveFillMode === 'jazz' ? (
              <JazzGrooveIntro
                yOffset={0}
                startX={28}
                currentStep={currentStep}
                exerciseNumber={exerciseNumber}
                compact={true}
              />
            ) : effectiveFillMode === 'shuffle' ? (
              <ShuffleGrooveIntro
                yOffset={0}
                startX={28}
                currentStep={currentStep}
                exerciseNumber={exerciseNumber}
                compact={true}
              />
            ) : (
              <RockGrooveIntro
                yOffset={0}
                startX={28}
                currentStep={currentStep}
                exerciseNumber={exerciseNumber}
                compact={true}
              />
            )}
            <StaffSystem
              yOffset={130}
              staffLeft={28}
              staffRight={448}
              groupStartXs={isDoubleFill ? [64, 260] : [56, 256]}
              groupSize={isDoubleFill ? 3 : 4}
              bracketGroupSize={bracketGroupSize ?? (isDoubleFill ? 6 : 4)}
              singleBeam={isDoubleFill}
              showTripletNumber={isDoubleFill}
              noteStepX={isDoubleFill ? 54 : 42}
              steps={fillFirstHalf}
              currentStep={currentStep}
              handedness={handedness}
              language={language}
              showStartClef={false}
              showEndRepeat={false}
              showDrumLegend={false}
              showMediumTomLegend={showMediumTomLegend}
              legendMode={legendMode}
            />
            <StaffSystem
              yOffset={270}
              staffLeft={28}
              staffRight={448}
              groupStartXs={isDoubleFill ? [64, 260] : [56, 256]}
              groupSize={isDoubleFill ? 3 : 4}
              bracketGroupSize={bracketGroupSize ?? (isDoubleFill ? 6 : 4)}
              singleBeam={isDoubleFill}
              showTripletNumber={isDoubleFill}
              noteStepX={isDoubleFill ? 54 : 42}
              steps={fillSecondHalf}
              currentStep={currentStep}
              handedness={handedness}
              language={language}
              showStartClef={false}
              showEndRepeat={true}
              showDrumLegend={false}
              showMediumTomLegend={showMediumTomLegend}
              legendMode={legendMode}
            />
          </svg>
        </>
      ) : isTwoBarTriple ? (
        <>
          {/* Desktop: 2 stacked 12-note bars */}
          <svg
            viewBox="0 2 806 288"
            className="sheet-svg sheet-desktop"
            role="img"
            aria-label={`Partitura do Exercício ${exerciseNumber}`}
          >
            <StaffSystem
              yOffset={0}
              staffLeft={48}
              staffRight={792}
              groupStartXs={[144, 308, 472, 636]}
              groupSize={3}
              bracketGroupSize={8}
              singleBeam={true}
              showTripletNumber={true}
              noteStepX={44}
              steps={indexedSteps.slice(0, 12)}
              currentStep={currentStep}
              handedness={handedness}
              language={language}
              showStartClef={true}
              showEndRepeat={false}
              showDrumLegend={showDrumLegend}
              showMediumTomLegend={showMediumTomLegend}
              legendMode={legendMode}
              exerciseNumber={exerciseNumber}
            />
            <StaffSystem
              yOffset={142}
              staffLeft={48}
              staffRight={792}
              groupStartXs={[76, 256, 436, 616]}
              groupSize={3}
              bracketGroupSize={8}
              singleBeam={true}
              showTripletNumber={true}
              noteStepX={46}
              steps={indexedSteps.slice(12, 24)}
              currentStep={currentStep}
              handedness={handedness}
              language={language}
              showStartClef={false}
              showEndRepeat={true}
              showDrumLegend={showDrumLegend}
              showMediumTomLegend={showMediumTomLegend}
              legendMode={legendMode}
            />
          </svg>

          {/* Mobile: 4 stacked 6-note lines */}
          <svg
            viewBox="-8 2 466 568"
            className="sheet-svg sheet-mobile"
            role="img"
            aria-label={`Partitura do Exercício ${exerciseNumber}`}
          >
            {[0, 6, 12, 18].map((offset, rowIdx) => (
              <StaffSystem
                key={offset}
                yOffset={rowIdx * 138}
                staffLeft={42}
                staffRight={446}
                groupStartXs={rowIdx === 0 ? [146, 302] : [96, 268]}
                groupSize={3}
                bracketGroupSize={8}
                singleBeam={true}
                showTripletNumber={true}
                noteStepX={44}
                steps={indexedSteps.slice(offset, offset + 6)}
                currentStep={currentStep}
                handedness={handedness}
              language={language}
                showStartClef={rowIdx === 0}
                showEndRepeat={rowIdx === 3}
                showDrumLegend={showDrumLegend}
                showMediumTomLegend={showMediumTomLegend}
                legendMode={legendMode}
                exerciseNumber={rowIdx === 0 ? exerciseNumber : undefined}
              />
            ))}
          </svg>
        </>
      ) : (
        <>
          {/* Desktop: 1 wide measure (16 notes, 12 notes, 10 notes 5/8, or 14 notes 7/8) */}
          <svg
            viewBox="0 2 806 146"
            className="sheet-svg sheet-desktop"
            role="img"
            aria-label={`Partitura do Exercício ${exerciseNumber}`}
          >
            <StaffSystem
              yOffset={0}
              staffLeft={48}
              staffRight={796}
              groupStartXs={
                isFiveEight
                  ? [144, 268, 392, 516, 640]
                  : isSevenEight
                    ? [136, 228, 320, 412, 504, 596, 688]
                    : isThreeFour
                      ? [156, 362, 568]
                      : isDoubleParadiddle || isSixEight
                        ? [154, 312, 476, 634]
                        : [142, 304, 466, 628]
              }
              groupSize={isFiveEight || isSevenEight ? 2 : isDoubleParadiddle || isSixEight ? 3 : 4}
              bracketGroupSize={bracketGroupSize ?? (isDoubleParadiddle || isSixEight ? 6 : 4)}
              singleBeam={isDoubleParadiddle}
              showTripletNumber={isDoubleParadiddle}
              noteStepX={isFiveEight ? 36 : isSevenEight ? 28 : isThreeFour ? 38 : isDoubleParadiddle || isSixEight ? 44 : 34}
              steps={indexedSteps}
              currentStep={currentStep}
              handedness={handedness}
              language={language}
              showStartClef={true}
              showEndRepeat={true}
              showDrumLegend={showDrumLegend}
              showMediumTomLegend={showMediumTomLegend}
              legendMode={legendMode}
              timeSignature={timeSignature}
              exerciseNumber={exerciseNumber}
            />
          </svg>

          {/* Mobile: 2 large systems */}
          <svg
            viewBox="-8 2 466 288"
            className="sheet-svg sheet-mobile"
            role="img"
            aria-label={`Partitura do Exercício ${exerciseNumber}`}
          >
            <StaffSystem
              yOffset={0}
              staffLeft={42}
              staffRight={446}
              groupStartXs={
                isFiveEight
                  ? [138, 240, 342]
                  : isSevenEight
                    ? [132, 208, 284, 360]
                    : isDoubleParadiddle || isSixEight
                      ? [146, 302]
                      : [136, 294]
              }
              groupSize={isFiveEight || isSevenEight ? 2 : isDoubleParadiddle || isSixEight ? 3 : 4}
              bracketGroupSize={bracketGroupSize ?? (isDoubleParadiddle || isSixEight ? 6 : 4)}
              singleBeam={isDoubleParadiddle}
              showTripletNumber={isDoubleParadiddle}
              noteStepX={isFiveEight ? 34 : isSevenEight ? 28 : isDoubleParadiddle || isSixEight ? 44 : 34}
              steps={firstHalf}
              currentStep={currentStep}
              handedness={handedness}
              language={language}
              showStartClef={true}
              showEndRepeat={false}
              showDrumLegend={showDrumLegend}
              showMediumTomLegend={showMediumTomLegend}
              legendMode={legendMode}
              timeSignature={timeSignature}
              exerciseNumber={exerciseNumber}
            />

            <StaffSystem
              yOffset={142}
              staffLeft={42}
              staffRight={446}
              groupStartXs={
                isFiveEight
                  ? [116, 260]
                  : isSevenEight
                    ? [92, 204, 316]
                    : isThreeFour
                      ? [168]
                      : isDoubleParadiddle || isSixEight
                        ? [96, 268]
                        : [84, 260]
              }
              groupSize={isFiveEight || isSevenEight ? 2 : isDoubleParadiddle || isSixEight ? 3 : 4}
              bracketGroupSize={bracketGroupSize ?? (isDoubleParadiddle || isSixEight ? 6 : 4)}
              singleBeam={isDoubleParadiddle}
              showTripletNumber={isDoubleParadiddle}
              noteStepX={isFiveEight ? 36 : isSevenEight ? 30 : isDoubleParadiddle || isSixEight ? 44 : 34}
              steps={secondHalf}
              currentStep={currentStep}
              handedness={handedness}
              language={language}
              showStartClef={false}
              showEndRepeat={true}
              showDrumLegend={showDrumLegend}
              showMediumTomLegend={showMediumTomLegend}
              legendMode={legendMode}
            />
          </svg>
        </>
      )}
    </div>
  );
}
