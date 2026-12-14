import React from 'react';
import { GrowthTier, PlantSpeciesId } from '../types';

interface PlantArtworkProps {
  species: PlantSpeciesId;
  /** 0..1 live growth progress */
  growth?: number;
  /** If provided, derives visual maturity from saved tier */
  tier?: GrowthTier;
  size?: number;
  animate?: boolean;
  className?: string;
}

function growthFromTier(tier: GrowthTier): number {
  switch (tier) {
    case 'sprout':
      return 0.32;
    case 'budding':
      return 0.58;
    case 'blooming':
      return 0.84;
    case 'radiant':
      return 1;
  }
}

export const PlantArtwork: React.FC<PlantArtworkProps> = ({
  species,
  growth,
  tier,
  size = 160,
  animate = true,
  className = '',
}) => {
  const g =
    typeof growth === 'number'
      ? Math.max(0.08, Math.min(1, growth))
      : tier
        ? growthFromTier(tier)
        : 0.8;

  const isRadiant = tier === 'radiant' || g >= 0.95;
  const isBlooming = tier === 'blooming' || isRadiant || g >= 0.68;
  const scale = 0.42 + g * 0.58;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      className={`overflow-visible select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`glow-${species}`} cx="50%" cy="45%" r="50%">
          <stop
            offset="0%"
            stopColor={isRadiant ? '#f5cb86' : '#8ec49e'}
            stopOpacity={isRadiant ? '0.42' : '0.22'}
          />
          <stop offset="100%" stopColor="#8ec49e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="soilGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#523f32" />
          <stop offset="100%" stopColor="#2e221b" />
        </linearGradient>
        <linearGradient id="potGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c97a63" />
          <stop offset="100%" stopColor="#8c4b39" />
        </linearGradient>
      </defs>

      {/* Soft ambient botanical aura */}
      {g > 0.25 && (
        <circle
          cx="90"
          cy="86"
          r={48 + g * 24}
          fill={`url(#glow-${species})`}
          className={animate ? 'animate-breathe' : ''}
        />
      )}

      {/* Terracotta planter & mossy soil mound */}
      <g>
        <path
          d="M52 138 L128 138 L119 166 C118 169 115 171 111 171 L69 171 C65 171 62 169 61 166 Z"
          fill="url(#potGrad)"
        />
        <rect
          x="46"
          y="130"
          width="88"
          height="11"
          rx="5.5"
          fill="#d98971"
        />
        <ellipse cx="90" cy="131" rx="38" ry="7" fill="url(#soilGrad)" />
        {/* Tiny moss tufts on soil */}
        <ellipse cx="68" cy="130" rx="8" ry="3.2" fill="#518063" opacity="0.85" />
        <ellipse cx="112" cy="130" rx="9" ry="3" fill="#639675" opacity="0.75" />
      </g>

      {/* Living plant group anchored at soil center (90, 130) */}
      <g
        transform={`translate(90, 130) scale(${scale.toFixed(3)}) translate(-90, -130)`}
        style={{
          transformOrigin: '90px 130px',
          transition: 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <g
          className={animate ? 'animate-sway' : ''}
          style={{ transformOrigin: '90px 130px' }}
        >
          {g < 0.22 ? (
            /* Universal tender baby sprout for early minutes */
            <g>
              <path
                d="M90 130 Q89 112 90 98"
                fill="none"
                stroke="#85ba94"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M90 105 C76 102 68 90 76 83 C84 82 90 94 90 105 Z"
                fill="#729e81"
              />
              <path
                d="M90 102 C104 99 112 87 104 80 C96 79 90 91 90 102 Z"
                fill="#9cbda7"
              />
            </g>
          ) : (
            renderSpecies(species, isBlooming, isRadiant)
          )}
        </g>
      </g>

      {/* Floating warm fireflies / dew motes for blooming & radiant plants */}
      {isBlooming && (
        <g className={animate ? 'animate-floatSlow' : ''}>
          <circle cx="48" cy="68" r="2.4" fill="#f5cb86" opacity="0.85" />
          <circle cx="134" cy="58" r="2.8" fill="#f5cb86" opacity="0.75" />
          {isRadiant && (
            <>
              <circle cx="90" cy="24" r="3" fill="#fff2cc" opacity="0.9" />
              <circle cx="58" cy="40" r="2" fill="#9cbda7" opacity="0.85" />
              <circle cx="124" cy="90" r="2.2" fill="#f5cb86" opacity="0.8" />
            </>
          )}
        </g>
      )}
    </svg>
  );
};

function renderSpecies(
  species: PlantSpeciesId,
  isBlooming: boolean,
  isRadiant: boolean
): React.ReactNode {
  switch (species) {
    case 'fern':
      return (
        <g>
          {/* Central arched fronds */}
          <path
            d="M90 130 Q86 85 62 46"
            fill="none"
            stroke="#6ea17f"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M90 130 Q94 82 118 44"
            fill="none"
            stroke="#85b896"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M90 130 Q90 80 90 36"
            fill="none"
            stroke="#9cbda7"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Leaflets */}
          {[
            [78, 102, -32],
            [72, 82, -35],
            [66, 62, -40],
            [102, 102, 32],
            [108, 82, 35],
            [114, 62, 40],
            [90, 92, -18],
            [90, 72, 18],
            [90, 54, -14],
          ].map(([cx, cy, rot], i) => (
            <ellipse
              key={i}
              cx={cx}
              cy={cy}
              rx="13"
              ry="5.5"
              transform={`rotate(${rot} ${cx} ${cy})`}
              fill={i % 2 === 0 ? '#729e81' : '#95bfa3'}
            />
          ))}
          {isBlooming && (
            <circle cx="90" cy="36" r={isRadiant ? 7 : 5} fill="#f5cb86" />
          )}
        </g>
      );

    case 'glowcap':
      return (
        <g>
          {/* Side baby mushroom */}
          <path
            d="M68 130 Q67 112 69 102"
            fill="none"
            stroke="#e6dccb"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M52 104 C52 88 86 88 86 104 Z"
            fill="#d99338"
          />
          {/* Main mushroom stem */}
          <path
            d="M94 130 Q92 98 95 72"
            fill="none"
            stroke="#f3ede3"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Glowing cap */}
          <path
            d="M56 76 C56 38 134 38 134 76 C122 83 68 83 56 76 Z"
            fill="#e8b05c"
          />
          <ellipse cx="95" cy="76" rx="34" ry="7" fill="#c78332" opacity="0.65" />
          {/* Luminous spots */}
          <circle cx="78" cy="58" r="5" fill="#fff4d6" opacity="0.9" />
          <circle cx="102" cy="51" r="6.5" fill="#fff4d6" opacity="0.9" />
          <circle cx="116" cy="64" r="4" fill="#fff4d6" opacity="0.85" />
          {isBlooming && (
            <>
              <path
                d="M118 130 Q120 116 118 108"
                fill="none"
                stroke="#e6dccb"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M105 110 C105 97 131 97 131 110 Z"
                fill="#f5cb86"
              />
            </>
          )}
          {isRadiant && (
            <ellipse
              cx="95"
              cy="60"
              rx="42"
              ry="20"
              fill="#f5cb86"
              opacity="0.18"
            />
          )}
        </g>
      );

    case 'moonflower':
      return (
        <g>
          {/* Succulent rosette petals */}
          {[-48, -24, 0, 24, 48].map((deg, idx) => (
            <path
              key={deg}
              d="M90 128 C76 110 78 86 90 76 C102 86 104 110 90 128 Z"
              fill={idx % 2 === 0 ? '#729e81' : '#9cbda7'}
              transform={`rotate(${deg} 90 128)`}
            />
          ))}
          {isBlooming && (
            <g>
              <path
                d="M90 96 Q90 66 90 48"
                fill="none"
                stroke="#9cbda7"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Glowing moonflower bloom */}
              <circle cx="90" cy="44" r="14" fill="#f5cb86" opacity="0.92" />
              <circle cx="90" cy="44" r="7.5" fill="#fff7e0" />
              {isRadiant && (
                <circle
                  cx="90"
                  cy="44"
                  r="22"
                  fill="none"
                  stroke="#f5cb86"
                  strokeWidth="1.5"
                  strokeDasharray="3 4"
                  opacity="0.7"
                />
              )}
            </g>
          )}
        </g>
      );

    case 'monstera':
      return (
        <g>
          <path
            d="M90 130 Q78 96 64 76"
            fill="none"
            stroke="#518063"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M90 130 Q104 94 118 72"
            fill="none"
            stroke="#518063"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M90 130 Q90 88 90 54"
            fill="none"
            stroke="#639675"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Left leaf */}
          <path
            d="M64 76 C40 68 38 40 64 42 C82 44 82 68 64 76 Z"
            fill="#5c946e"
          />
          {/* Right leaf */}
          <path
            d="M118 72 C142 64 142 36 116 38 C98 40 98 64 118 72 Z"
            fill="#729e81"
          />
          {/* Center large leaf */}
          <path
            d="M90 56 C62 48 64 16 90 22 C116 16 118 48 90 56 Z"
            fill="#85b896"
          />
          {/* Characteristic fenestration cutouts */}
          <line x1="76" y1="36" x2="86" y2="39" stroke="#18261f" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="104" y1="36" x2="94" y2="39" stroke="#18261f" strokeWidth="2.5" strokeLinecap="round" />
          {isBlooming && (
            <circle cx="90" cy="36" r={isRadiant ? 6 : 4} fill="#f5cb86" opacity="0.9" />
          )}
        </g>
      );

    case 'lavender':
      return (
        <g>
          {[
            { x2: 68, y2: 46, cx: 76 },
            { x2: 90, y2: 34, cx: 90 },
            { x2: 112, y2: 48, cx: 104 },
          ].map((stem, idx) => (
            <g key={idx}>
              <path
                d={`M90 130 Q${stem.cx} 86 ${stem.x2} ${stem.y2}`}
                fill="none"
                stroke="#6b9679"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Lavender florets */}
              {[0, 1, 2, 3].map((step) => {
                const t = step * 0.14;
                const fx = stem.x2 + (90 - stem.x2) * t;
                const fy = stem.y2 + (130 - stem.y2) * t;
                return (
                  <g key={step}>
                    <ellipse
                      cx={fx - 4}
                      cy={fy}
                      rx="4.2"
                      ry="6.5"
                      fill={isRadiant ? '#d5c0f0' : '#b39cd0'}
                      transform={`rotate(-18 ${fx - 4} ${fy})`}
                    />
                    <ellipse
                      cx={fx + 4}
                      cy={fy + 2}
                      rx="4.2"
                      ry="6.5"
                      fill="#9b82bd"
                      transform={`rotate(18 ${fx + 4} ${fy + 2})`}
                    />
                  </g>
                );
              })}
            </g>
          ))}
          {isBlooming && (
            <circle cx="90" cy="30" r="4.5" fill="#f5cb86" opacity="0.9" />
          )}
        </g>
      );

    case 'bonsai':
      return (
        <g>
          {/* Sculpted trunk */}
          <path
            d="M90 130 C82 110 104 94 88 74 C80 64 84 52 94 46"
            fill="none"
            stroke="#6e503d"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M88 86 Q68 82 60 72"
            fill="none"
            stroke="#6e503d"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M90 74 Q112 70 120 62"
            fill="none"
            stroke="#6e503d"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Canopy clouds */}
          <ellipse cx="60" cy="68" rx="22" ry="12" fill="#5c946e" />
          <ellipse cx="120" cy="58" rx="22" ry="12" fill="#729e81" />
          <ellipse cx="92" cy="42" rx="30" ry="16" fill="#86b896" />
          {isBlooming && (
            <>
              <circle cx="80" cy="39" r="4" fill="#f5cb86" />
              <circle cx="104" cy="44" r="3.8" fill="#e08b74" />
              <circle cx="58" cy="65" r="3.5" fill="#f5cb86" />
              {isRadiant && <circle cx="122" cy="55" r="4.2" fill="#fff2cc" />}
            </>
          )}
        </g>
      );

    case 'cactus':
      return (
        <g>
          {/* Main column */}
          <rect x="76" y="48" width="28" height="84" rx="14" fill="#639675" />
          {/* Left arm */}
          <path
            d="M76 92 L62 92 C56 92 54 88 54 82 L54 68"
            fill="none"
            stroke="#729e81"
            strokeWidth="13"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Right arm */}
          <path
            d="M104 82 L116 82 C122 82 124 78 124 72 L124 60"
            fill="none"
            stroke="#729e81"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Ribs */}
          <line x1="90" y1="54" x2="90" y2="124" stroke="#4c785c" strokeWidth="2" opacity="0.55" />
          {/* Cactus flower */}
          {isBlooming && (
            <g>
              <circle cx="90" cy="44" r="9" fill="#e08b74" />
              <circle cx="90" cy="44" r="4.5" fill="#f5cb86" />
              {isRadiant && <circle cx="124" cy="52" r="5.5" fill="#f5cb86" />}
            </g>
          )}
        </g>
      );

    case 'pothos':
      return (
        <g>
          {/* Graceful trailing vines */}
          <path
            d="M90 130 Q72 86 52 58"
            fill="none"
            stroke="#639675"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M90 130 Q108 88 128 64"
            fill="none"
            stroke="#639675"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M90 130 Q90 80 94 42"
            fill="none"
            stroke="#7eb589"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          {/* Heart-shaped leaves */}
          {[
            [52, 58, -28, '#729e81'],
            [70, 88, -36, '#86b896'],
            [128, 64, 28, '#729e81'],
            [110, 92, 34, '#9cbda7'],
            [94, 42, 4, '#8ec49e'],
            [86, 68, -14, '#7eb589'],
          ].map(([x, y, rot, fill], i) => (
            <path
              key={i}
              d="M0 0 C-14 -8 -12 -24 0 -18 C12 -24 14 -8 0 0 Z"
              fill={fill as string}
              transform={`translate(${x}, ${y}) rotate(${rot})`}
            />
          ))}
          {isBlooming && (
            <circle cx="94" cy="34" r={isRadiant ? 6 : 4} fill="#f5cb86" />
          )}
        </g>
      );
  }
}
