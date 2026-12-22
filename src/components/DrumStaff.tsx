import type { BeatStep, DrumPiece, Hand, Handedness } from '../types/paradiddle';

interface DrumStaffProps {
  exerciseNumber: number;
  pattern: BeatStep[];
  currentStep: number;
  handedness: Handedness;
  showDrumLegend?: boolean;
  showMediumTomLegend?: boolean;
  legendMode?: 'toms3' | 'toms4' | 'groove';
  isPlaying?: boolean;
  onTogglePlay?: () => void;
}

function formatHand(hand: Hand, handedness: Handedness): string {
  if (handedness === 'canhoto') {
    return hand === 'R' ? 'E' : 'D';
  }
  return hand === 'R' ? 'D' : 'E';
}

const LINE_YS = [44, 56, 68, 80, 92];

function getDrumY(drum: DrumPiece = 'SD'): number {
  switch (drum) {
    case 'HH':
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
  noteStepX: number;
  steps: { step: BeatStep; globalIndex: number }[];
  currentStep: number;
  handedness: Handedness;
  showStartClef: boolean;
  showEndRepeat: boolean;
  showDrumLegend: boolean;
  showMediumTomLegend: boolean;
  legendMode: 'toms3' | 'toms4' | 'groove';
  exerciseNumber?: number;
}

function StaffSystem({
  yOffset,
  staffLeft,
  staffRight,
  groupStartXs,
  noteStepX,
  steps,
  currentStep,
  handedness,
  showStartClef,
  showEndRepeat,
  showDrumLegend,
  showMediumTomLegend,
  legendMode,
  exerciseNumber,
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
                x={staffLeft - (showMediumTomLegend ? 18 : 8)}
                y="53"
                textAnchor="end"
              >
                ST
              </text>
              {showMediumTomLegend && (
                <text x={staffLeft - 6} y="59" textAnchor="end">
                  MT
                </text>
              )}
              <text
                x={staffLeft - (showMediumTomLegend ? 18 : 8)}
                y="65"
                textAnchor="end"
              >
                SD
              </text>
              <text
                x={staffLeft - (showMediumTomLegend ? 18 : 8)}
                y="77"
                textAnchor="end"
              >
                LT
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
          <text x={staffLeft + 36} y="77" className="sheet-time-sig">
            C
          </text>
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

      {/* 16th-note Beams */}
      {groupStartXs.map((startX, gIdx) => {
        const firstStemX = startX + 5.2;
        const lastStemX = startX + 3 * noteStepX + 5.2;
        return (
          <g key={gIdx}>
            <line
              x1={firstStemX - 0.6}
              y1={beamTopY}
              x2={lastStemX + 0.6}
              y2={beamTopY}
              stroke="#0f172a"
              strokeWidth="4.4"
            />
            <line
              x1={firstStemX - 0.6}
              y1={beamSecondY}
              x2={lastStemX + 0.6}
              y2={beamSecondY}
              stroke="#0f172a"
              strokeWidth="4.4"
            />
          </g>
        );
      })}

      {/* Notes, Stems, Markers & Sticking Letters */}
      {steps.map(({ step, globalIndex }, localIdx) => {
        const groupIdx = Math.floor(localIdx / 4);
        const inGroupIdx = localIdx % 4;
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
              {formatHand(step.hand, handedness)}
            </text>
          </g>
        );
      })}

      {/* Grouping Brackets */}
      {groupStartXs.map((startX, gIdx) => {
        const leftX = startX - 6;
        const rightX = startX + 3 * noteStepX + 6;
        return (
          <path
            key={gIdx}
            d={`M ${leftX} 128 L ${leftX} 135 L ${rightX} 135 L ${rightX} 128`}
            fill="none"
            stroke="#334155"
            strokeWidth="1.4"
          />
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
  isPlaying = false,
  onTogglePlay,
}: DrumStaffProps) {
  const indexedSteps = pattern.map((step, idx) => ({ step, globalIndex: idx }));
  const firstHalf = indexedSteps.slice(0, 8);
  const secondHalf = indexedSteps.slice(8, 16);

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
      {/* Desktop: 1 wide measure (16 notes) */}
      <svg
        viewBox="34 2 772 146"
        className="sheet-svg sheet-desktop"
        role="img"
        aria-label={`Partitura do Exercício ${exerciseNumber}`}
      >
        <StaffSystem
          yOffset={0}
          staffLeft={48}
          staffRight={796}
          groupStartXs={[142, 304, 466, 628]}
          noteStepX={34}
          steps={indexedSteps}
          currentStep={currentStep}
          handedness={handedness}
          showStartClef={true}
          showEndRepeat={true}
          showDrumLegend={showDrumLegend}
          showMediumTomLegend={showMediumTomLegend}
          legendMode={legendMode}
          exerciseNumber={exerciseNumber}
        />
      </svg>

      {/* Mobile: 2 large systems (8 notes per line) */}
      <svg
        viewBox="28 2 430 288"
        className="sheet-svg sheet-mobile"
        role="img"
        aria-label={`Partitura do Exercício ${exerciseNumber}`}
      >
        <StaffSystem
          yOffset={0}
          staffLeft={42}
          staffRight={446}
          groupStartXs={[136, 294]}
          noteStepX={34}
          steps={firstHalf}
          currentStep={currentStep}
          handedness={handedness}
          showStartClef={true}
          showEndRepeat={false}
          showDrumLegend={showDrumLegend}
          showMediumTomLegend={showMediumTomLegend}
          legendMode={legendMode}
          exerciseNumber={exerciseNumber}
        />

        <StaffSystem
          yOffset={142}
          staffLeft={42}
          staffRight={446}
          groupStartXs={[84, 260]}
          noteStepX={34}
          steps={secondHalf}
          currentStep={currentStep}
          handedness={handedness}
          showStartClef={false}
          showEndRepeat={true}
          showDrumLegend={showDrumLegend}
          showMediumTomLegend={showMediumTomLegend}
          legendMode={legendMode}
        />
      </svg>
    </div>
  );
}
