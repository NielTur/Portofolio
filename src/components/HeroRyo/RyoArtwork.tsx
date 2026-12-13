import { useEffect, useState } from 'react';

interface RyoArtworkProps {
  portraitImage?: string;
  alt: string;
  className?: string;
  onImageError?: () => void;
}

/**
 * Foreground anime-editorial portrait for the Ryo Yamada-inspired hero.
 * If `portfolioConfig.hero.portraitImage` is configured and loads cleanly,
 * it renders that transparent PNG cleanly; otherwise it renders a bespoke,
 * cel-shaded blue-haired anime portrait SVG matching the editorial poster aesthetic.
 */
export function RyoArtwork({
  portraitImage,
  alt,
  className = '',
  onImageError,
}: RyoArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const customSrc = portraitImage?.trim();

  useEffect(() => {
    setImgFailed(false);
  }, [customSrc]);

  if (customSrc && !imgFailed) {
    return (
      <div className={`ryo-artwork ryo-artwork--photo ${className}`}>
        <img
          src={customSrc}
          alt={alt}
          className="ryo-artwork__img"
          loading="eager"
          decoding="async"
          onError={() => {
            setImgFailed(true);
            onImageError?.();
          }}
        />
      </div>
    );
  }

  return (
    <div className={`ryo-artwork ryo-artwork--vector ${className}`}>
      <svg
        viewBox="0 0 560 720"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="ryo-artwork__svg"
        role="img"
        aria-label={alt}
      >
        <defs>
          {/* Cel-shaded cobalt & royal blue hair gradients */}
          <linearGradient id="ryoHairBase" x1="210" y1="62" x2="430" y2="365" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4f88e8" />
            <stop offset="32%" stopColor="#2b59bc" />
            <stop offset="76%" stopColor="#1c4095" />
            <stop offset="100%" stopColor="#132b6b" />
          </linearGradient>

          <linearGradient id="ryoHairCrownSheen" x1="185" y1="70" x2="425" y2="195" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8ed4ff" stopOpacity="0.88" />
            <stop offset="45%" stopColor="#4e8fff" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#2654ba" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="ryoHairShadow" x1="250" y1="185" x2="365" y2="355" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#153278" />
            <stop offset="100%" stopColor="#0c1d4b" />
          </linearGradient>

          <linearGradient id="ryoSideStrand" x1="125" y1="205" x2="225" y2="315" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3c73d6" />
            <stop offset="55%" stopColor="#234ca8" />
            <stop offset="100%" stopColor="#17357d" />
          </linearGradient>

          {/* Porcelain anime skin + cool editorial shadow */}
          <linearGradient id="ryoSkinTone" x1="190" y1="150" x2="310" y2="345" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fff5ef" />
            <stop offset="65%" stopColor="#fce8df" />
            <stop offset="100%" stopColor="#f2d5cb" />
          </linearGradient>

          <linearGradient id="ryoSkinShadow" x1="215" y1="245" x2="315" y2="340" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e5bfb9" />
            <stop offset="100%" stopColor="#d9aea9" />
          </linearGradient>

          {/* Crisp light ice-white collared shirt */}
          <linearGradient id="ryoShirtBase" x1="200" y1="315" x2="430" y2="600" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f2f7ff" />
            <stop offset="52%" stopColor="#d9e7fa" />
            <stop offset="100%" stopColor="#c4d6f1" />
          </linearGradient>

          <linearGradient id="ryoShirtShadow" x1="165" y1="430" x2="410" y2="605" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#aec3e6" />
            <stop offset="100%" stopColor="#92add9" />
          </linearGradient>

          {/* Subtle diagonal anime screentone hatch on the shirt */}
          <pattern id="ryoShirtHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(42)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#2f56b8" strokeOpacity="0.13" strokeWidth="1.2" />
          </pattern>

          {/* Dark charcoal-navy undersleeves */}
          <linearGradient id="ryoSleeveDark" x1="255" y1="470" x2="385" y2="710" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#20283d" />
            <stop offset="55%" stopColor="#141a2b" />
            <stop offset="100%" stopColor="#0c101d" />
          </linearGradient>

          {/* Midnight Persona navy pleated lower garment */}
          <linearGradient id="ryoNavyPleats" x1="70" y1="560" x2="415" y2="720" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1d2f61" />
            <stop offset="48%" stopColor="#132147" />
            <stop offset="100%" stopColor="#0b1430" />
          </linearGradient>

          {/* Golden-amber Ryo iris contrast */}
          <linearGradient id="ryoEyeGold" x1="210" y1="188" x2="215" y2="218" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4f3a11" />
            <stop offset="38%" stopColor="#b98a22" />
            <stop offset="78%" stopColor="#f1cc58" />
            <stop offset="100%" stopColor="#ffe58c" />
          </linearGradient>
        </defs>

        {/* === LAYER 1: BACK HAIR VOLUME & LONG LEFT SIDE-STRAND === */}
        <g id="ryo-back-hair">
          {/* Deep shadow hair behind nape and back of head */}
          <path
            d="M 272 252 C 304 300, 355 344, 412 346 C 434 328, 444 300, 446 270 C 425 288, 396 292, 368 278 Z"
            fill="url(#ryoHairShadow)"
            stroke="#0e1836"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />

          {/* Signature slender front-left side-strand draping naturally downward with tapered tips & 2 dark hair clips */}
          <path
            d="M 184 172
               C 168 198, 154 228, 144 264
               C 139 282, 135 300, 130 318
               C 138 308, 144 298, 148 288
               C 147 301, 147 312, 150 324
               C 159 304, 166 282, 171 258
               C 175 236, 180 214, 192 192 Z"
            fill="url(#ryoSideStrand)"
            stroke="#0e1836"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Subtle vertical sheen along draped side strand */}
          <path
            d="M 180 184 C 167 208, 156 236, 148 270 C 145 280, 143 290, 140 298 C 147 284, 154 264, 160 242 C 166 220, 173 202, 184 188 Z"
            fill="#5f99ff"
            fillOpacity="0.34"
          />
          {/* Two iconic sleek dark navy hairpins clipped neatly across the tapered strand */}
          <path
            d="M 145 246 L 172 252 L 170 258 L 143 252 Z"
            fill="#141e3a"
            stroke="#0b1124"
            strokeWidth="1.35"
          />
          <path
            d="M 141 263 L 168 269 L 166 275 L 139 269 Z"
            fill="#141e3a"
            stroke="#0b1124"
            strokeWidth="1.35"
          />
          {/* Fine tapered hair split accent near tip */}
          <path
            d="M 148 288 C 152 276, 156 264, 159 250"
            stroke="#0e1836"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </g>

        {/* === LAYER 2: NECK, PROFILE FACE, EYE & EAR === */}
        <g id="ryo-face-and-neck">
          {/* Neck & upper nape */}
          <path
            d="M 250 278 C 254 304, 256 322, 246 346 L 332 346 C 321 312, 316 286, 314 260 Z"
            fill="url(#ryoSkinTone)"
            stroke="#0e1836"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Cast shadow under jaw on neck */}
          <path
            d="M 252 282 C 266 294, 286 300, 308 292 L 314 268 L 252 274 Z"
            fill="url(#ryoSkinShadow)"
          />

          {/* Side-three-quarter anime face profile looking left */}
          <path
            d="M 206 146
               C 199 170, 198 194, 198 210
               L 186 225
               C 184 228, 187 231, 193 232
               L 196 244
               C 194 248, 196 252, 200 255
               L 202 269
               C 205 280, 214 288, 232 292
               C 256 297, 284 282, 300 252
               L 304 176
               Z"
            fill="url(#ryoSkinTone)"
            stroke="#0e1836"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />

          {/* Subtle cool-pink cheek & jawline shading */}
          <path
            d="M 202 264 C 212 280, 234 288, 258 282 C 276 277, 288 262, 294 246 C 282 268, 256 279, 224 277 C 213 276, 206 271, 202 264 Z"
            fill="url(#ryoSkinShadow)"
            fillOpacity="0.82"
          />
          {/* Subtle blush tint near cheek */}
          <ellipse cx="222" cy="238" rx="13" ry="6" fill="#f3a8aa" fillOpacity="0.28" />

          {/* Calm composed mouth line */}
          <path
            d="M 197 254 C 202 255, 207 254, 211 252"
            stroke="#1b2238"
            strokeWidth="1.7"
            strokeLinecap="round"
          />

          {/* Expressive cool side-profile anime eye */}
          <g id="ryo-eye">
            {/* Eye crease */}
            <path
              d="M 200 183 C 208 178, 220 179, 227 185"
              stroke="#19223e"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            {/* Sclera */}
            <path
              d="M 202 195 C 209 189, 221 190, 227 197 C 225 212, 217 221, 208 221 C 202 221, 200 209, 202 195 Z"
              fill="#ffffff"
            />
            {/* Golden-amber iris */}
            <ellipse cx="212" cy="206" rx="7.6" ry="12.5" fill="url(#ryoEyeGold)" />
            {/* Dark upper iris shade & pupil */}
            <path
              d="M 204.5 201 C 208 193, 216 193, 219.5 201 C 215 203, 209 203, 204.5 201 Z"
              fill="#3c2b0d"
              fillOpacity="0.72"
            />
            <ellipse cx="211.5" cy="207" rx="3.2" ry="5.5" fill="#18151d" />
            {/* Crisp white catchlight */}
            <ellipse cx="208.5" cy="201" rx="2.3" ry="3.2" fill="#ffffff" />
            <circle cx="215.5" cy="212.5" r="1.4" fill="#fff6cf" />
            {/* Sharp upper lash line */}
            <path
              d="M 199 195 C 207 186, 221 187, 230 197 C 223 193, 211 192, 201 198 Z"
              fill="#0e162e"
              stroke="#0e162e"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Subtle lower lash */}
            <path
              d="M 205 221 C 211 223, 217 221, 222 217"
              stroke="#1b243f"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
          </g>

          {/* Sculpted ear with minimalist twin silver piercings */}
          <path
            d="M 268 198 C 276 188, 290 191, 291 208 C 292 224, 282 242, 269 243 C 263 243, 260 236, 262 226"
            fill="url(#ryoSkinTone)"
            stroke="#0e1836"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 271 207 C 278 202, 284 208, 281 219 C 279 226, 273 230, 268 228"
            stroke="#c99e98"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Minimalist silver studs */}
          <circle cx="271" cy="236" r="2.2" fill="#dce8ff" stroke="#182342" strokeWidth="1.1" />
          <circle cx="277" cy="231" r="1.6" fill="#00b8ff" stroke="#182342" strokeWidth="0.9" />
        </g>

        {/* === LAYER 3: MAIN SCULPTED COBALT-BLUE HAIR CROWN & BANGS === */}
        <g id="ryo-main-hair">
          {/* Outer crown & flowing bob silhouette */}
          <path
            d="M 155 170
               C 155 124, 188 86, 236 68
               C 295 45, 372 48, 424 94
               C 468 134, 488 198, 476 266
               C 468 308, 444 338, 412 356
               C 424 328, 428 300, 422 276
               C 406 306, 384 328, 355 344
               C 365 316, 366 290, 358 268
               C 340 296, 316 312, 294 318
               C 304 294, 306 270, 300 248
               C 289 258, 274 265, 258 265
               C 268 242, 272 214, 266 190
               C 254 205, 240 218, 224 226
               C 230 202, 230 178, 222 158
               C 208 178, 192 194, 174 202
               C 178 182, 180 164, 178 148
               C 168 158, 160 166, 155 170 Z"
            fill="url(#ryoHairBase)"
            stroke="#0e1836"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Sculpted asymmetric front bangs swooping across forehead */}
          <path
            d="M 152 178
               C 164 134, 198 102, 246 88
               C 234 116, 225 148, 228 192
               C 214 176, 206 160, 203 142
               C 192 164, 184 188, 182 214
               C 171 198, 166 184, 166 170
               C 160 174, 155 177, 152 178 Z"
            fill="#2c5cc2"
            stroke="#0e1836"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Crisp cheek-framing blue hair lock in front of ear */}
          <path
            d="M 244 128
               C 235 162, 230 204, 230 246
               L 254 242
               C 258 206, 264 170, 274 136 Z"
            fill="#2654ba"
            stroke="#0e1836"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Deep cel-shaded shadow locks along lower back bob */}
          <path
            d="M 332 198
               C 362 222, 386 258, 396 300
               C 376 320, 358 332, 344 338
               C 356 306, 356 276, 344 250
               C 326 278, 308 296, 292 308
               C 306 278, 308 242, 298 206 Z"
            fill="url(#ryoHairShadow)"
            fillOpacity="0.65"
          />
          <path
            d="M 412 152
               C 444 196, 456 256, 434 316
               C 424 330, 412 342, 400 350
               C 418 312, 424 270, 414 232
               C 430 250, 444 238, 442 204
               C 440 182, 428 164, 412 152 Z"
            fill="url(#ryoHairShadow)"
            fillOpacity="0.58"
          />

          {/* Luminous cerulean sky-blue crown halo highlight */}
          <path
            d="M 192 126
               C 236 74, 326 62, 392 98
               C 424 116, 446 146, 456 178
               C 434 142, 396 112, 342 100
               C 282 86, 228 98, 192 126 Z"
            fill="url(#ryoHairCrownSheen)"
          />

          {/* Internal hair-strand contour lines for anime precision */}
          <path
            d="M 284 82 C 314 118, 330 168, 330 226
               M 326 78 C 368 116, 394 176, 392 246
               M 368 88 C 414 128, 438 186, 432 254"
            stroke="#102354"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeOpacity="0.72"
          />

          {/* Signature crisp anime white specular highlight flecks along crown */}
          <path
            d="M 250 118 C 254 109, 261 107, 263 116 C 261 124, 253 124, 250 118 Z"
            fill="#e9f6ff"
          />
          <ellipse cx="305" cy="102" rx="4.2" ry="7.5" transform="rotate(-14 305 102)" fill="#e9f6ff" />
          <ellipse cx="318" cy="100" rx="2.8" ry="5.5" transform="rotate(-10 318 100)" fill="#dff3ff" />
          <ellipse cx="348" cy="105" rx="3.4" ry="4.8" transform="rotate(8 348 105)" fill="#dff3ff" />
          <circle cx="378" cy="116" r="2.8" fill="#d5f0ff" />
          <ellipse cx="412" cy="142" rx="2.6" ry="5.2" transform="rotate(28 412 142)" fill="#c9ecff" fillOpacity="0.88" />
          <path
            d="M 218 148 C 222 140, 227 138, 229 146"
            stroke="#c5ebff"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Delicate wind-swept stray anime hair strands drifting left */}
          <path
            d="M 196 102 C 166 110, 140 108, 122 96"
            stroke="#2756be"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M 176 128 C 150 132, 134 126, 124 118"
            stroke="#1d449c"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M 164 218 C 146 234, 130 242, 114 244"
            stroke="#142d6d"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>

        {/* === LAYER 4: FLOWING RIBBON, CRISP COLLARED SHIRT, SLEEVES & PLEATED NAVY LOWER === */}
        <g id="ryo-outfit">
          {/* Fluttering dark ribbon bow at front collar (reference #1 signature silhouette) */}
          <path
            d="M 218 358 C 194 336, 174 334, 172 346 C 170 356, 192 366, 214 366 Z"
            fill="none"
            stroke="#151d36"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 216 364 C 192 362, 166 372, 144 386"
            stroke="#151d36"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
          <path
            d="M 218 368 C 198 386, 176 404, 152 402"
            stroke="#1d2848"
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* Back dark undersleeve (far right arm tucked cleanly behind) */}
          <path
            d="M 426 534 L 468 524 L 434 656 L 408 720 L 368 720 L 388 648 Z"
            fill="url(#ryoSleeveDark)"
            stroke="#0b1020"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />

          {/* Main collared light-blue/white shirt torso & back-shoulder */}
          <path
            d="M 244 336
               C 268 320, 304 316, 336 322
               L 354 338
               C 394 352, 434 388, 456 446
               L 474 522
               L 418 548
               L 408 618
               L 172 586
               C 162 572, 154 558, 152 544
               C 166 516, 184 484, 194 446
               C 202 414, 208 378, 224 352 Z"
            fill="url(#ryoShirtBase)"
            stroke="#0e1836"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Subtle anime diagonal screentone hatch overlaid on shirt */}
          <path
            d="M 244 336
               C 268 320, 304 316, 336 322
               L 354 338
               C 394 352, 434 388, 456 446
               L 474 522
               L 418 548
               L 408 618
               L 172 586
               C 162 572, 154 558, 152 544
               C 166 516, 184 484, 194 446
               C 202 414, 208 378, 224 352 Z"
            fill="url(#ryoShirtHatch)"
          />

          {/* Cel-shaded cool blue folds across shirt back and lower hem */}
          <path
            d="M 162 552
               C 192 528, 220 492, 240 448
               L 254 472
               C 242 512, 226 544, 204 574
               L 172 586 Z"
            fill="url(#ryoShirtShadow)"
            fillOpacity="0.62"
          />
          <path
            d="M 332 396
               C 356 436, 376 488, 384 544
               L 418 548
               L 408 616
               L 348 606
               C 346 550, 338 492, 314 434 Z"
            fill="url(#ryoShirtShadow)"
            fillOpacity="0.45"
          />

          {/* Crisp collar fold around neck */}
          <path
            d="M 244 336 C 272 346, 314 344, 344 330 L 356 346 C 322 362, 274 364, 232 350 Z"
            fill="#e8f1ff"
            stroke="#0e1836"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Structured wide short-sleeve outer fold (foreground shoulder & arm) */}
          <path
            d="M 250 356
               C 278 368, 304 396, 326 436
               L 354 512
               L 238 474
               L 216 404
               C 220 380, 234 364, 250 356 Z"
            fill="#eef5ff"
            stroke="#0e1836"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Crisp white highlight edge along top of shoulder sleeve */}
          <path
            d="M 232 372 C 254 388, 276 416, 294 452 L 260 444 C 244 414, 232 392, 226 376 Z"
            fill="#ffffff"
            fillOpacity="0.88"
          />
          {/* Under-sleeve cast shadow */}
          <path
            d="M 284 426 L 348 504 L 318 496 L 266 420 Z"
            fill="#9cb6df"
            fillOpacity="0.58"
          />

          {/* Main foreground dark charcoal-navy long sleeve extending down */}
          <path
            d="M 246 478 L 320 502 L 368 656 L 386 720 L 320 720 L 296 646 L 260 546 Z"
            fill="url(#ryoSleeveDark)"
            stroke="#0b1020"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Subtle cool highlight edge on long sleeve */}
          <path
            d="M 256 492 L 274 498 L 316 642 L 338 716 L 326 716 L 302 644 Z"
            fill="#324168"
            fillOpacity="0.45"
          />

          {/* Midnight Persona navy pleated lower garment anchoring cleanly to bottom edge */}
          <path
            d="M 176 582
               C 226 572, 294 574, 344 592
               L 404 614
               L 382 720
               L 16 720
               C 32 688, 52 664, 82 648
               C 116 630, 148 614, 176 582 Z"
            fill="url(#ryoNavyPleats)"
            stroke="#091026"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Architectural sharp skirt/garment pleat highlights & shadow planes */}
          <path
            d="M 176 584 L 222 580 L 182 720 L 116 720 Z"
            fill="#1f3469"
            stroke="#0a1229"
            strokeWidth="1.7"
          />
          <path
            d="M 234 580 L 284 584 L 262 720 L 198 720 Z"
            fill="#162752"
            stroke="#0a1229"
            strokeWidth="1.7"
          />
          <path
            d="M 294 586 L 344 596 L 340 720 L 278 720 Z"
            fill="#0e1b3c"
            stroke="#0a1229"
            strokeWidth="1.7"
          />
          {/* Left cascading fold */}
          <path
            d="M 88 646 C 122 662, 160 684, 198 720 L 128 720 C 102 698, 76 680, 56 672 Z"
            fill="#243c78"
            stroke="#0a1229"
            strokeWidth="1.7"
          />
          <path
            d="M 46 680 C 78 692, 106 704, 130 720 L 42 720 Z"
            fill="#111d3f"
            stroke="#0a1229"
            strokeWidth="1.5"
          />
          {/* Crisp waistband seam */}
          <path
            d="M 168 602 C 220 594, 286 598, 344 614"
            stroke="#091026"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Subtle electric-blue Persona edge rim highlight on collar & cuff */}
          <path
            d="M 248 336 C 276 322, 308 318, 336 324"
            stroke="#3b62ff"
            strokeOpacity="0.4"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}

interface RyoGhostSilhouetteProps {
  portraitImage?: string;
  onImageError?: () => void;
}

/**
 * Subtle faint ghosted silhouette positioned behind/left of the giant
 * royal-blue typography, echoing the layered depth of the editorial poster.
 * Uses a faint ghosted copy of `portraitImage` when configured, falling back
 * cleanly to a matching monochrome vector silhouette.
 */
export function RyoGhostSilhouette({
  portraitImage,
  onImageError,
}: RyoGhostSilhouetteProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const customSrc = portraitImage?.trim();

  useEffect(() => {
    setImgFailed(false);
  }, [customSrc]);

  if (customSrc && !imgFailed) {
    return (
      <img
        src={customSrc}
        alt=""
        aria-hidden="true"
        className="hero-ryo__ghost-img"
        loading="eager"
        decoding="async"
        onError={() => {
          setImgFailed(true);
          onImageError?.();
        }}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 420 580"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="hero-ryo__ghost-svg"
      aria-hidden="true"
    >
      <path
        d="M 150 96
           C 192 52, 276 54, 326 102
           C 368 144, 384 214, 366 286
           C 356 320, 336 346, 308 362
           L 336 392
           C 368 424, 386 472, 396 540
           L 398 580
           L 86 580
           L 96 476
           C 106 420, 122 376, 144 342
           L 132 320
           C 108 308, 92 292, 80 278
           C 98 244, 124 216, 146 196
           C 140 166, 138 124, 150 96 Z"
        fill="#0e162e"
      />
    </svg>
  );
}

/**
 * Crisp minimalist monochrome line-art emblem for the bottom-left floating card.
 * Echoes the iconic tilted monochrome bass guitar line-art card in the Ryo poster
 * while subtly blending geometric dev-craft linework.
 */
export function RyoCardEmblem() {
  return (
    <svg
      viewBox="0 0 120 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="hero-ryo__emblem-svg"
      aria-hidden="true"
    >
      <g transform="translate(60 44) rotate(-38) translate(-60 -44)" stroke="#121726" strokeLinecap="round" strokeLinejoin="round">
        {/* Stylized precision bass body contour */}
        <path
          d="M 16 44
             C 16 32, 26 24, 38 25
             C 45 26, 48 31, 54 31
             C 59 31, 61 25, 65 25
             C 68 25, 69 30, 67 34
             L 64 38
             L 64 50
             L 67 54
             C 69 57, 67 61, 63 61
             C 58 61, 56 57, 51 57
             C 45 57, 42 63, 34 63
             C 24 63, 16 55, 16 44 Z"
          strokeWidth="1.65"
          fill="#ffffff"
        />
        {/* Pickguard detail */}
        <path
          d="M 35 30 C 44 30, 50 35, 58 36 L 58 51 C 50 52, 43 56, 35 55 C 32 50, 32 36, 35 30 Z"
          strokeWidth="1.15"
        />
        {/* Bridge & pickups */}
        <rect x="23" y="38.5" width="6" height="11" rx="1" strokeWidth="1.2" />
        <rect x="38" y="37" width="4.5" height="6.5" rx="0.8" strokeWidth="1.15" />
        <rect x="43" y="44.5" width="4.5" height="6.5" rx="0.8" strokeWidth="1.15" />
        {/* Control knobs */}
        <circle cx="44" cy="54.5" r="1.5" strokeWidth="1.1" />
        <circle cx="49" cy="53.5" r="1.5" strokeWidth="1.1" />
        <circle cx="54" cy="52" r="1.3" strokeWidth="1.1" />
        {/* Long neck & frets */}
        <path d="M 60 40.5 L 104 41.2 L 104 46.8 L 60 47.5 Z" strokeWidth="1.45" fill="#ffffff" />
        <line x1="68" y1="40.8" x2="68" y2="47.2" strokeWidth="0.9" />
        <line x1="74" y1="40.9" x2="74" y2="47.1" strokeWidth="0.9" />
        <line x1="80" y1="41" x2="80" y2="47" strokeWidth="0.9" />
        <line x1="86" y1="41.1" x2="86" y2="46.9" strokeWidth="0.9" />
        <line x1="92" y1="41.2" x2="92" y2="46.8" strokeWidth="0.9" />
        <line x1="98" y1="41.2" x2="98" y2="46.8" strokeWidth="0.9" />
        {/* Headstock & 4 tuning pegs */}
        <path
          d="M 104 40.2 C 110 38, 117 39, 118 42.5 C 119 46, 113 48.5, 104 47.5 Z"
          strokeWidth="1.45"
          fill="#ffffff"
        />
        <line x1="107" y1="39.6" x2="107" y2="36.2" strokeWidth="1.2" />
        <line x1="110.5" y1="39.2" x2="110.5" y2="35.8" strokeWidth="1.2" />
        <line x1="114" y1="39.5" x2="114" y2="36.3" strokeWidth="1.2" />
        <line x1="116.5" y1="40.4" x2="117.5" y2="37.4" strokeWidth="1.2" />
        {/* Subtle strings */}
        <line x1="25" y1="42" x2="104" y2="42.5" strokeWidth="0.65" strokeOpacity="0.65" />
        <line x1="25" y1="44" x2="104" y2="44" strokeWidth="0.65" strokeOpacity="0.65" />
        <line x1="25" y1="46" x2="104" y2="45.5" strokeWidth="0.65" strokeOpacity="0.65" />
      </g>
    </svg>
  );
}
