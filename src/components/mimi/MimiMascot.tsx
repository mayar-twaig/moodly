import React from 'react';
import { MimiMood } from '../../types/moodly';

interface MimiMascotProps {
  mood?: MimiMood;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  speaking?: boolean;
  bubble?: string;
  className?: string;
  dir?: 'rtl' | 'ltr';
}

const SIZE_MAP = {
  xs: 48,
  sm: 72,
  md: 112,
  lg: 156,
  xl: 196,
};

/**
 * Mimi — Moodly's original, consistent pastel kitten mascot.
 * Uses pure inline SVG + CSS compositor animations (blink, ear wiggle, tail wag, float, talk).
 */
export const MimiMascot: React.FC<MimiMascotProps> = ({
  mood = 'neutral',
  size = 'md',
  speaking = false,
  bubble,
  className = '',
  dir = 'rtl',
}) => {
  const px = SIZE_MAP[size];
  const isSafety = mood === 'safety';

  const containerAnim = isSafety
    ? ''
    : mood === 'excited' || mood === 'celebrating'
      ? 'animate-mimi-bounce'
      : mood === 'caring'
        ? 'animate-mimi-sway'
        : 'animate-mimi-float';

  const tailAnim = isSafety
    ? ''
    : mood === 'excited' || mood === 'angry' || mood === 'celebrating'
      ? 'animate-mimi-tail-fast'
      : 'animate-mimi-tail';

  const earLAnim = isSafety ? '' : 'animate-mimi-ear-l';
  const earRAnim = isSafety ? '' : 'animate-mimi-ear-r';

  const cheekColor =
    mood === 'angry'
      ? '#F29BB0'
      : mood === 'sad' || mood === 'worried'
        ? '#F6C2D4'
        : '#F8B5CE';

  const cheekOpacity = mood === 'safety' ? 0.35 : 0.72;

  // Slightly lowered ear droop for sad/worried moods
  const earRotation =
    mood === 'sad' ? 8 : mood === 'worried' ? 5 : mood === 'angry' ? 4 : 0;

  // Head tilt for thinking / caring
  const headTransform =
    mood === 'thinking'
      ? 'rotate(-5 100 96)'
      : mood === 'caring'
        ? 'rotate(4 100 96)'
        : undefined;

  return (
    <div className={`inline-flex flex-col items-center gap-3 ${className}`}>
      {bubble && (
        <div
          dir={dir}
          className={`relative max-w-sm rounded-3xl px-5 py-3.5 text-sm leading-relaxed shadow-[0_8px_24px_-12px_rgba(122,88,189,0.2)] border ${
            isSafety
              ? 'bg-[#FDF6F8] border-[#E7C6D2] text-[#4E3744]'
              : 'bg-white/95 border-[#EADFF0] text-[#352747]'
          }`}
        >
          <p className="font-medium">{bubble}</p>
          <span
            aria-hidden="true"
            className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45 border-b border-r ${
              isSafety
                ? 'bg-[#FDF6F8] border-[#E7C6D2]'
                : 'bg-white border-[#EADFF0]'
            }`}
          />
        </div>
      )}

      <div
        className={`relative select-none ${containerAnim}`}
        style={{ width: px, height: px }}
        role="img"
        aria-label={`Mimi cat mascot feeling ${mood}`}
      >
        <svg
          viewBox="0 0 200 200"
          width={px}
          height={px}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          <defs>
            <radialGradient id="mimiFur" cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#FDF6F0" />
              <stop offset="100%" stopColor="#F5E9E4" />
            </radialGradient>
            <linearGradient id="mimiCollar" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C8B6F0" />
              <stop offset="50%" stopColor="#F0B5D0" />
              <stop offset="100%" stopColor="#C8B6F0" />
            </linearGradient>
            <filter id="mimiShadow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#8F73B5" floodOpacity="0.16" />
            </filter>
          </defs>

          {/* Ground soft shadow */}
          <ellipse cx="100" cy="184" rx="46" ry="8" fill="#E3D7EE" opacity="0.55" />

          {/* Wagging fluffy tail */}
          <g className={tailAnim}>
            <path
              d="M138 158 C164 156, 178 134, 166 116 C160 107, 148 112, 152 122 C155 130, 149 144, 134 146"
              fill="url(#mimiFur)"
              stroke="#6B5580"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Cozy little body */}
          <g filter="url(#mimiShadow)">
            <path
              d="M66 138 C58 152, 58 176, 74 179 L126 179 C142 176, 142 152, 134 138 C126 124, 74 124, 66 138 Z"
              fill="url(#mimiFur)"
              stroke="#6B5580"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* Soft belly patch */}
            <ellipse cx="100" cy="160" rx="22" ry="15" fill="#FBEAF2" opacity="0.7" />
          </g>

          {/* Little paws */}
          {mood === 'celebrating' ? (
            <>
              <ellipse
                cx="58"
                cy="128"
                rx="11"
                ry="14"
                transform="rotate(-35 58 128)"
                fill="url(#mimiFur)"
                stroke="#6B5580"
                strokeWidth="3.2"
              />
              <ellipse
                cx="142"
                cy="128"
                rx="11"
                ry="14"
                transform="rotate(35 142 128)"
                fill="url(#mimiFur)"
                stroke="#6B5580"
                strokeWidth="3.2"
              />
              <circle cx="56" cy="124" r="3" fill="#F5A6C2" />
              <circle cx="144" cy="124" r="3" fill="#F5A6C2" />
            </>
          ) : mood === 'thinking' ? (
            <>
              <ellipse
                cx="82"
                cy="176"
                rx="13"
                ry="8"
                fill="url(#mimiFur)"
                stroke="#6B5580"
                strokeWidth="3.2"
              />
              <ellipse
                cx="118"
                cy="176"
                rx="13"
                ry="8"
                fill="url(#mimiFur)"
                stroke="#6B5580"
                strokeWidth="3.2"
              />
              {/* Cute paw near chin */}
              <ellipse
                cx="119"
                cy="128"
                rx="10"
                ry="12"
                transform="rotate(24 119 128)"
                fill="url(#mimiFur)"
                stroke="#6B5580"
                strokeWidth="3"
              />
            </>
          ) : (
            <>
              <ellipse
                cx="82"
                cy="176"
                rx="13"
                ry="8"
                fill="url(#mimiFur)"
                stroke="#6B5580"
                strokeWidth="3.2"
              />
              <ellipse
                cx="118"
                cy="176"
                rx="13"
                ry="8"
                fill="url(#mimiFur)"
                stroke="#6B5580"
                strokeWidth="3.2"
              />
            </>
          )}

          {/* Collar & tiny lavender heart charm */}
          <path
            d="M72 132 Q100 144 128 132"
            stroke="url(#mimiCollar)"
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M72 132 Q100 144 128 132"
            stroke="#6B5580"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            opacity="0.45"
          />
          <path
            d="M100 146 C94 140, 91 135, 96 133 C98.5 132, 100 134, 100 135 C100 134, 101.5 132, 104 133 C109 135, 106 140, 100 146 Z"
            fill="#EA7DAA"
            stroke="#6B5580"
            strokeWidth="1.8"
          />

          {/* Head + ears */}
          <g transform={headTransform} filter="url(#mimiShadow)">
            {/* Left Ear */}
            <g
              className={earLAnim}
              transform={earRotation ? `rotate(-${earRotation} 68 72)` : undefined}
            >
              <path
                d="M52 76 L46 34 C45 27, 54 24, 60 28 L84 48 Z"
                fill="url(#mimiFur)"
                stroke="#6B5580"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path d="M56 68 L53 40 L74 52 Z" fill="#F9C5D9" />
            </g>

            {/* Right Ear */}
            <g
              className={earRAnim}
              transform={earRotation ? `rotate(${earRotation} 132 72)` : undefined}
            >
              <path
                d="M148 76 L154 34 C155 27, 146 24, 140 28 L116 48 Z"
                fill="url(#mimiFur)"
                stroke="#6B5580"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path d="M144 68 L147 40 L126 52 Z" fill="#F9C5D9" />
            </g>

            {/* Round adorable head */}
            <ellipse
              cx="100"
              cy="92"
              rx="58"
              ry="46"
              fill="url(#mimiFur)"
              stroke="#6B5580"
              strokeWidth="3.2"
            />

            {/* Soft lavender forehead tuft marks (consistent signature of Mimi) */}
            <path d="M90 52 Q93 61 95 53" stroke="#D5C6F0" strokeWidth="4" strokeLinecap="round" />
            <path d="M100 49 Q100 62 100 50" stroke="#F4BDD6" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M110 52 Q107 61 105 53" stroke="#D5C6F0" strokeWidth="4" strokeLinecap="round" />

            {/* Blush cheeks */}
            <ellipse cx="64" cy="102" rx="11" ry="6.5" fill={cheekColor} opacity={cheekOpacity} />
            <ellipse cx="136" cy="102" rx="11" ry="6.5" fill={cheekColor} opacity={cheekOpacity} />

            {/* Little whiskers */}
            <g stroke="#8E7BA3" strokeWidth="2" strokeLinecap="round" opacity="0.7">
              <line x1="36" y1="96" x2="50" y2="98" />
              <line x1="38" y1="106" x2="51" y2="104" />
              <line x1="164" y1="96" x2="150" y2="98" />
              <line x1="162" y1="106" x2="149" y2="104" />
            </g>

            {/* EYES by mood */}
            {mood === 'happy' || mood === 'caring' ? (
              <g stroke="#4E3775" strokeWidth="3.6" strokeLinecap="round" fill="none">
                <path d="M68 92 Q78 81 88 92" />
                <path d="M112 92 Q122 81 132 92" />
              </g>
            ) : mood === 'excited' || mood === 'celebrating' ? (
              <g className={isSafety ? '' : 'animate-mimi-blink'}>
                <circle cx="78" cy="89" r="9.5" fill="#4E3775" />
                <circle cx="122" cy="89" r="9.5" fill="#4E3775" />
                {/* Star sparkle catchlights */}
                <circle cx="75" cy="85.5" r="3.4" fill="#FFFFFF" />
                <circle cx="81" cy="92" r="1.7" fill="#FAD2E4" />
                <circle cx="119" cy="85.5" r="3.4" fill="#FFFFFF" />
                <circle cx="125" cy="92" r="1.7" fill="#FAD2E4" />
              </g>
            ) : mood === 'sad' ? (
              <g>
                <g stroke="#8B76A4" strokeWidth="2.8" strokeLinecap="round">
                  <line x1="68" y1="77" x2="84" y2="73" />
                  <line x1="132" y1="77" x2="116" y2="73" />
                </g>
                <circle cx="78" cy="91" r="8.5" fill="#4E3775" />
                <circle cx="122" cy="91" r="8.5" fill="#4E3775" />
                <circle cx="75" cy="88" r="3" fill="#FFFFFF" />
                <circle cx="119" cy="88" r="3" fill="#FFFFFF" />
                <circle cx="81" cy="94" r="1.5" fill="#C9E2FF" />
                <circle cx="125" cy="94" r="1.5" fill="#C9E2FF" />
                {/* Gentle teardrop */}
                <path
                  d="M68 100 C65 106, 65 111, 68 112 C71 111, 71 106, 68 100 Z"
                  fill="#94C5F7"
                  opacity="0.9"
                />
              </g>
            ) : mood === 'angry' ? (
              <g>
                <g stroke="#6B3E5E" strokeWidth="3.2" strokeLinecap="round">
                  <line x1="66" y1="76" x2="87" y2="83" />
                  <line x1="134" y1="76" x2="113" y2="83" />
                </g>
                <circle cx="78" cy="92" r="7.5" fill="#4E3775" />
                <circle cx="122" cy="92" r="7.5" fill="#4E3775" />
                <circle cx="76" cy="89.5" r="2.2" fill="#FFFFFF" />
                <circle cx="120" cy="89.5" r="2.2" fill="#FFFFFF" />
              </g>
            ) : mood === 'worried' ? (
              <g>
                <g stroke="#7C659A" strokeWidth="2.8" strokeLinecap="round">
                  <line x1="67" y1="76" x2="85" y2="71" />
                  <line x1="133" y1="76" x2="115" y2="71" />
                </g>
                <g className="animate-mimi-blink">
                  <circle cx="78" cy="90" r="9" fill="#4E3775" />
                  <circle cx="122" cy="90" r="9" fill="#4E3775" />
                  <circle cx="76" cy="87" r="3" fill="#FFFFFF" />
                  <circle cx="120" cy="87" r="3" fill="#FFFFFF" />
                </g>
                {/* Tiny sweat drop */}
                <path
                  d="M142 66 C139 71, 139 75, 142 76 C145 75, 145 71, 142 66 Z"
                  fill="#B4DAF8"
                />
              </g>
            ) : mood === 'thinking' ? (
              <g className="animate-mimi-blink">
                <circle cx="80" cy="87" r="8" fill="#4E3775" />
                <circle cx="124" cy="87" r="8" fill="#4E3775" />
                <circle cx="82" cy="84" r="2.8" fill="#FFFFFF" />
                <circle cx="126" cy="84" r="2.8" fill="#FFFFFF" />
              </g>
            ) : (
              /* neutral or safety */
              <g className={isSafety ? '' : 'animate-mimi-blink'}>
                <circle cx="78" cy="89" r="8.2" fill="#4E3775" />
                <circle cx="122" cy="89" r="8.2" fill="#4E3775" />
                <circle cx="75.5" cy="86" r="2.8" fill="#FFFFFF" />
                <circle cx="119.5" cy="86" r="2.8" fill="#FFFFFF" />
                <circle cx="80.5" cy="92" r="1.2" fill="#FFFFFF" opacity="0.8" />
                <circle cx="124.5" cy="92" r="1.2" fill="#FFFFFF" opacity="0.8" />
              </g>
            )}

            {/* Cute pink triangle nose */}
            <path d="M95.5 98 L104.5 98 Q100 104 95.5 98 Z" fill="#EB84AE" />

            {/* Mouth by mood (+ subtle talk animation when speaking) */}
            <g className={speaking && !isSafety ? 'animate-mimi-talk' : ''}>
              {mood === 'happy' || mood === 'excited' || mood === 'celebrating' ? (
                <path
                  d="M89 104 Q95 113 100 104 Q105 113 111 104"
                  stroke="#6B5580"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill={mood === 'excited' || mood === 'celebrating' ? '#F5A6C2' : 'none'}
                />
              ) : mood === 'sad' ? (
                <path
                  d="M92 110 Q100 103 108 110"
                  stroke="#6B5580"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : mood === 'worried' ? (
                <path
                  d="M91 109 Q95.5 105 100 109 Q104.5 105 109 109"
                  stroke="#6B5580"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
              ) : mood === 'angry' ? (
                <path
                  d="M93 110 L100 105 L107 110"
                  stroke="#6B5580"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              ) : mood === 'thinking' ? (
                <circle cx="101" cy="108" r="3" fill="none" stroke="#6B5580" strokeWidth="2.4" />
              ) : (
                <path
                  d="M91 105 Q95.5 111 100 104 Q104.5 111 109 105"
                  stroke="#6B5580"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
              )}
            </g>
          </g>

          {/* Mood accents (never shown in calm safety mode) */}
          {mood === 'thinking' && (
            <g className="animate-mimi-thought">
              <circle cx="156" cy="56" r="4" fill="#DCD2F5" stroke="#8F73B5" strokeWidth="1.8" />
              <circle cx="168" cy="42" r="6.5" fill="#F1ECFA" stroke="#8F73B5" strokeWidth="1.8" />
              <circle cx="180" cy="24" r="9.5" fill="#FFFFFF" stroke="#8F73B5" strokeWidth="1.8" />
              <circle cx="176" cy="24" r="1.4" fill="#8F73B5" />
              <circle cx="180" cy="24" r="1.4" fill="#8F73B5" />
              <circle cx="184" cy="24" r="1.4" fill="#8F73B5" />
            </g>
          )}

          {(mood === 'happy' || mood === 'caring') && (
            <g className="animate-mimi-thought">
              <path
                d="M164 46 C158 40, 155 34, 160 32 C163 31, 164 33, 164 35 C164 33, 165 31, 168 32 C173 34, 170 40, 164 46 Z"
                fill="#F08EB7"
              />
            </g>
          )}

          {(mood === 'excited' || mood === 'celebrating') && (
            <g className="animate-mimi-thought">
              <path
                d="M32 42 L35 50 L43 53 L35 56 L32 64 L29 56 L21 53 L29 50 Z"
                fill="#F7C96B"
              />
              <path
                d="M168 36 L170 42 L176 44 L170 46 L168 52 L166 46 L160 44 L166 42 Z"
                fill="#F08EB7"
              />
            </g>
          )}

          {mood === 'angry' && (
            <g stroke="#E06D7E" strokeWidth="2.8" strokeLinecap="round" fill="none">
              <path d="M150 42 Q156 44 156 38" />
              <path d="M162 42 Q156 44 156 38" />
              <path d="M150 52 Q156 50 156 56" />
              <path d="M162 52 Q156 50 156 56" />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
