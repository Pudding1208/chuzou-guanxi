// 單色黑線手繪風插畫（自繪，不使用外部素材）
// 每張插畫都可以帶一塊淡淡的水彩色塊（wash），呼應簡報的暖色調。

const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

function Svg({ viewBox, children, className = '', title, ...rest }) {
  return (
    <svg viewBox={viewBox} className={`illo ${className}`} role={title ? 'img' : 'presentation'} aria-hidden={title ? undefined : true} {...rest}>
      {title && <title>{title}</title>}
      {children}
    </svg>
  )
}

const Wash = ({ d, color = '#D29E4B', opacity = 0.22 }) => <path d={d} fill={color} opacity={opacity} stroke="none" />

/* 東安古橋：多孔石拱橋、河、遠山 */
export function Bridge({ className, wash = true }) {
  return (
    <Svg viewBox="0 0 520 260" className={className} title="東安古橋手繪插畫">
      {wash && (
        <>
          <Wash d="M20 120 C90 70 160 95 230 80 C310 62 380 90 500 70 L500 140 L20 150 Z" color="#788128" opacity={0.16} />
          <Wash d="M30 200 C140 188 260 214 380 198 C430 192 470 200 500 196 L500 240 L30 240 Z" color="#D29E4B" opacity={0.2} />
        </>
      )}
      <g {...line}>
        {/* 遠山 */}
        <path d="M10 118 C60 88 92 96 128 84 C170 70 196 92 236 80 C282 66 318 86 352 76 C400 62 446 84 510 70" />
        <path d="M60 104 C80 98 96 100 112 94" strokeWidth="1" />
        <path d="M300 82 C318 80 330 84 344 80" strokeWidth="1" />
        {/* 橋面 */}
        <path d="M24 132 L496 128" />
        <path d="M24 142 L496 138" />
        {/* 欄杆 */}
        <path d="M24 132 L24 120 L496 116 L496 128" />
        {Array.from({ length: 24 }).map((_, i) => (
          <path key={i} d={`M${44 + i * 19} ${131 - i * 0.17} L${44 + i * 19} ${119.5 - i * 0.17}`} strokeWidth="1" />
        ))}
        {/* 橋拱與橋墩 */}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 30 + i * 94
          return (
            <g key={i}>
              <path d={`M${x} 142 L${x} 206`} />
              <path d={`M${x + 12} 142 C${x + 16} 176 ${x + 34} 192 ${x + 52} 192 C${x + 70} 192 ${x + 86} 176 ${x + 88} 142`} />
              <path d={`M${x + 18} 150 C${x + 24} 176 ${x + 40} 186 ${x + 52} 186`} strokeWidth="0.9" />
              {/* 石塊紋 */}
              <path d={`M${x + 2} 156 l8 0 M${x + 2} 170 l8 0 M${x + 2} 184 l8 0 M${x + 2} 198 l8 0`} strokeWidth="0.9" />
            </g>
          )
        })}
        <path d="M500 142 L500 206" />
        {/* 河水 */}
        <path d="M14 210 C80 204 120 214 180 208 C250 201 300 214 370 207 C420 202 470 210 508 206" />
        <path d="M50 224 C90 220 120 226 160 222" strokeWidth="1" />
        <path d="M230 230 C270 226 300 232 340 228" strokeWidth="1" />
        <path d="M400 222 C430 219 452 224 480 221" strokeWidth="1" />
        {/* 樹 */}
        <path d="M470 116 L470 92 M462 100 C450 92 456 74 470 76 C482 66 498 78 492 90 C500 100 484 108 476 100" />
        <path d="M44 120 L44 100 M36 106 C26 96 36 82 46 86 C56 78 66 92 58 102" />
      </g>
    </Svg>
  )
}

/* 三合院：羅屋書院 */
export function House({ className, wash = true }) {
  return (
    <Svg viewBox="0 0 420 260" className={className} title="三合院手繪插畫">
      {wash && (
        <>
          <Wash d="M40 210 C120 196 260 220 390 204 L390 244 L40 244 Z" color="#788128" opacity={0.18} />
          <Wash d="M120 60 C170 40 250 44 300 64 L300 120 L120 122 Z" color="#D29E4B" opacity={0.2} />
        </>
      )}
      <g {...line}>
        {/* 正身 */}
        <path d="M110 112 L140 70 L280 70 L310 112" />
        <path d="M128 92 L292 92" strokeWidth="1" />
        <path d="M100 112 L320 112" />
        <path d="M118 112 L118 188 L302 188 L302 112" />
        <path d="M188 188 L188 140 C188 128 232 128 232 140 L232 188" />
        <path d="M210 130 L210 188" strokeWidth="1" />
        <path d="M140 132 L170 132 L170 156 L140 156 Z M155 132 L155 156" strokeWidth="1.1" />
        <path d="M250 132 L280 132 L280 156 L250 156 Z M265 132 L265 156" strokeWidth="1.1" />
        {/* 燕尾 */}
        <path d="M140 70 C134 62 128 60 122 62" />
        <path d="M280 70 C286 62 292 60 298 62" />
        {/* 左右護龍 */}
        <path d="M30 132 L56 110 L118 110" />
        <path d="M40 132 L40 196 L118 196" />
        <path d="M60 150 L84 150 L84 172 L60 172 Z" strokeWidth="1.1" />
        <path d="M390 132 L364 110 L302 110" />
        <path d="M380 132 L380 196 L302 196" />
        <path d="M336 150 L360 150 L360 172 L336 172 Z" strokeWidth="1.1" />
        {/* 禾埕 */}
        <path d="M20 214 C110 206 300 222 400 210" />
        <path d="M80 230 l40 -2 M190 234 l50 -1 M300 228 l46 -2" strokeWidth="1" />
        {/* 大樹 */}
        <path d="M356 106 L356 70 M356 84 L344 74 M356 78 L368 66" />
        <path d="M330 70 C318 52 336 32 354 40 C364 22 394 28 392 48 C408 56 398 80 380 76 C372 88 344 86 338 76 C328 80 322 74 330 70 Z" />
      </g>
    </Svg>
  )
}

/* 陶杯 */
export function Cup({ className, wash = true }) {
  return (
    <Svg viewBox="0 0 200 200" className={className} title="手作陶杯手繪插畫">
      {wash && <Wash d="M40 70 C70 50 140 52 160 78 C176 120 150 170 100 168 C50 166 28 116 40 70 Z" />}
      <g {...line}>
        <path d="M52 66 C54 112 62 150 72 160 C86 172 120 172 132 160 C142 148 148 110 150 66" />
        <ellipse cx="101" cy="66" rx="49" ry="12" />
        <path d="M62 66 C76 72 128 72 140 66" strokeWidth="1" />
        <path d="M148 88 C172 84 178 118 156 128 C152 130 148 130 144 130" />
        <path d="M150 98 C162 98 164 114 152 118" strokeWidth="1" />
        <path d="M66 100 C80 104 96 98 110 104 C120 108 132 104 142 100" strokeWidth="1" />
        <path d="M70 118 l4 2 M90 124 l3 1 M120 120 l4 -1" strokeWidth="1" />
        {/* 熱氣 */}
        <path d="M86 46 C78 36 94 28 86 16" strokeWidth="1.2" />
        <path d="M106 44 C98 34 114 26 106 12" strokeWidth="1.2" />
        <path d="M56 176 C80 182 124 182 150 176" />
      </g>
    </Svg>
  )
}

/* 茶葉 */
export function TeaLeaf({ className, wash = true }) {
  return (
    <Svg viewBox="0 0 200 200" className={className} title="茶葉手繪插畫">
      {wash && <Wash d="M50 150 C40 90 90 40 160 40 C160 110 120 160 50 150 Z" color="#788128" opacity={0.22} />}
      <g {...line}>
        <path d="M44 160 C38 96 86 44 162 38 C164 108 118 160 44 160 Z" />
        <path d="M44 160 C80 120 110 90 150 52" />
        <path d="M76 128 C80 112 78 100 72 92 M96 108 C102 96 102 82 96 72 M116 88 C124 80 126 68 122 58" strokeWidth="1" />
        <path d="M76 128 C92 126 104 130 114 136 M96 108 C112 108 124 112 132 118 M116 88 C128 88 138 90 146 94" strokeWidth="1" />
        <path d="M44 160 C36 170 30 176 22 180" />
      </g>
    </Svg>
  )
}

/* 小人物：背包旅人 */
export function Walker({ className }) {
  return (
    <Svg viewBox="0 0 120 200" className={className}>
      <g {...line}>
        <circle cx="60" cy="34" r="14" />
        <path d="M44 30 C44 16 76 14 78 30 C86 30 90 26 92 22" />
        <path d="M52 34 l2 0 M64 34 l2 0" strokeWidth="2" />
        <path d="M56 42 C58 44 62 44 64 42" strokeWidth="1" />
        <path d="M60 48 L60 112" />
        <path d="M46 56 L74 56 L78 106 L42 106 Z" />
        <path d="M76 60 L92 64 L94 100 L78 100" />
        <path d="M46 62 L30 90 L36 94" />
        <path d="M74 64 L86 84" />
        <path d="M50 106 L44 154 L36 168 L50 170" />
        <path d="M70 106 L78 152 L90 164 L100 160" />
        {/* 手杖 */}
        <path d="M34 92 L20 176" />
      </g>
    </Svg>
  )
}

/* 小人物：坐著喝茶 */
export function Sitter({ className }) {
  return (
    <Svg viewBox="0 0 160 160" className={className}>
      <g {...line}>
        <circle cx="64" cy="34" r="13" />
        <path d="M50 28 C52 16 76 16 78 28" />
        <path d="M64 47 C60 64 58 84 62 100" />
        <path d="M50 58 L80 56 L84 100 L50 102 Z" />
        <path d="M80 62 L100 76 L108 70" />
        <path d="M104 60 C104 74 118 74 118 60 Z" />
        <path d="M108 56 C106 50 110 46 108 40" strokeWidth="1" />
        <path d="M52 102 L36 112 L60 128 L96 124" />
        <path d="M84 100 L110 118 L130 116" />
        <path d="M10 134 C50 130 110 136 150 132" />
      </g>
    </Svg>
  )
}

/* 印章裝飾：星星 */
export function Spark({ className }) {
  return (
    <Svg viewBox="0 0 60 60" className={className}>
      <path d="M30 4 L34 26 L56 30 L34 34 L30 56 L26 34 L4 30 L26 26 Z" fill="#D29E4B" opacity="0.9" />
      <path d="M30 4 L34 26 L56 30 L34 34 L30 56 L26 34 L4 30 L26 26 Z" {...line} strokeWidth="1.2" />
    </Svg>
  )
}

/* 關西手繪地圖（地區頁用） */
export function KansaiMap({ className }) {
  return (
    <Svg viewBox="0 0 600 420" className={className} title="新竹關西手繪地圖">
      <Wash d="M40 90 C120 40 260 30 380 50 C480 66 560 120 566 220 C572 320 470 384 330 388 C190 392 70 350 40 260 C24 210 20 130 40 90 Z" color="#D29E4B" opacity={0.12} />
      <Wash d="M60 300 C140 270 220 330 300 300 C380 270 460 310 560 280 L560 360 L60 360 Z" color="#788128" opacity={0.14} />
      <g {...line}>
        {/* 鎮界 */}
        <path d="M40 90 C120 40 260 30 380 50 C480 66 560 120 566 220 C572 320 470 384 330 388 C190 392 70 350 40 260 C24 210 20 130 40 90 Z" strokeDasharray="2 7" strokeWidth="1.4" />
        {/* 牛欄河 */}
        <path d="M30 196 C110 172 170 206 240 190 C300 176 340 150 400 172 C450 190 500 170 580 186" strokeWidth="2.4" />
        <path d="M30 206 C110 182 170 216 240 200 C300 186 340 160 400 182 C450 200 500 180 580 196" strokeWidth="1" />
        {/* 東安古橋 */}
        <path d="M368 158 L392 200 M378 156 L402 198" strokeWidth="1.4" />
        <path d="M372 166 l12 -4 M378 178 l12 -4 M384 190 l12 -4" strokeWidth="1" />
        {/* 台三線 */}
        <path d="M120 70 C160 140 180 220 200 380" strokeDasharray="10 6" strokeWidth="1.3" />
        {/* 山 */}
        <path d="M430 70 l24 -30 l24 30 M460 80 l20 -24 l22 24" />
        <path d="M80 330 l20 -24 l20 24 M110 340 l16 -18 l16 18" />
        {/* 稻田 */}
        <path d="M150 260 l90 0 l0 50 l-90 0 Z M150 285 l90 0 M195 260 l0 50" strokeWidth="1" />
        {/* 老街 */}
        <path d="M300 110 l70 -10 M300 120 l70 -10" strokeWidth="1" />
        <path d="M306 102 l0 -10 l10 0 l0 10 M330 98 l0 -12 l12 0 l0 12 M352 96 l0 -10 l10 0 l0 10" strokeWidth="1" />
        {/* 指北 */}
        <path d="M536 60 L536 24 M528 36 L536 24 L544 36" />
      </g>
      <g fill="currentColor" fontFamily="'LXGW WenKai TC', serif" fontSize="15">
        <text x="532" y="16">N</text>
        <text x="470" y="160">牛欄河</text>
        <text x="404" y="226">東安古橋</text>
        <text x="96" y="64">台三線</text>
        <text x="160" y="330">上南片稻田</text>
        <text x="296" y="140">石店子老街</text>
      </g>
    </Svg>
  )
}

/* 選物示意圖 */
export function ProductArt({ kind, className }) {
  const art = {
    tea: (
      <g {...line}>
        <path d="M60 50 L140 50 L148 150 L52 150 Z" />
        <path d="M60 50 L70 40 L130 40 L140 50" />
        <path d="M100 40 L100 20 L120 14" strokeWidth="1" />
        <rect x="114" y="6" width="20" height="14" rx="2" />
        <path d="M76 96 C80 78 104 74 116 86 C108 102 88 108 76 96 Z" />
        <path d="M76 96 C90 90 102 86 116 86" strokeWidth="1" />
      </g>
    ),
    cup: (
      <g {...line}>
        <path d="M56 60 C58 104 66 136 76 144 C88 154 116 154 126 144 C136 134 142 104 144 60" />
        <ellipse cx="100" cy="60" rx="44" ry="11" />
        <path d="M60 96 C80 102 100 92 140 98" strokeWidth="1" />
        <path d="M60 160 C84 166 120 166 142 160" />
      </g>
    ),
    dish: (
      <g {...line}>
        <ellipse cx="100" cy="104" rx="70" ry="24" />
        <ellipse cx="100" cy="100" rx="52" ry="14" />
        <path d="M56 126 C76 136 126 136 146 126" strokeWidth="1" />
        <path d="M80 98 C86 92 96 94 100 100 C106 94 116 94 120 100" strokeWidth="1" />
      </g>
    ),
    bottle: (
      <g {...line}>
        <path d="M86 20 L114 20 L114 40 C130 52 132 64 132 80 L132 162 C132 170 126 176 118 176 L82 176 C74 176 68 170 68 162 L68 80 C68 64 70 52 86 40 Z" />
        <path d="M84 20 L116 20 M86 28 L114 28" strokeWidth="1" />
        <rect x="76" y="96" width="48" height="50" rx="4" />
        <path d="M90 128 C88 116 100 108 110 112 C110 124 100 132 90 128 Z" strokeWidth="1" />
      </g>
    ),
    jelly: (
      <g {...line}>
        <path d="M44 90 L100 64 L156 90 L100 116 Z" />
        <path d="M44 90 L44 140 L100 166 L156 140 L156 90" />
        <path d="M100 116 L100 166" />
        <path d="M60 112 l20 9 M120 124 l20 -9" strokeWidth="1" />
        <path d="M86 82 l10 4 M108 78 l8 4" strokeWidth="1" />
      </g>
    ),
    can: (
      <g {...line}>
        <ellipse cx="100" cy="44" rx="40" ry="10" />
        <path d="M60 44 L60 160 C60 172 140 172 140 160 L140 44" />
        <path d="M60 62 C60 72 140 72 140 62" strokeWidth="1" />
        <path d="M84 96 C80 118 100 132 114 120 C124 108 116 92 100 88" />
        <path d="M100 88 C96 100 100 112 114 120" strokeWidth="1" />
      </g>
    ),
    fruit: (
      <g {...line}>
        <path d="M30 100 L170 100 L160 166 L40 166 Z" />
        <path d="M30 100 L50 88 L150 88 L170 100" strokeWidth="1" />
        <circle cx="70" cy="82" r="22" />
        <circle cx="112" cy="78" r="24" />
        <circle cx="146" cy="88" r="16" />
        <path d="M70 60 C72 52 80 50 84 52 M112 54 C112 46 120 42 126 44" />
        <path d="M60 130 l80 0" strokeWidth="1" />
      </g>
    ),
    kit: (
      <g {...line}>
        <path d="M40 60 L150 50 L160 150 L50 162 Z" />
        <path d="M60 78 C80 90 100 70 120 86 C130 94 140 88 146 84" strokeDasharray="3 5" />
        <circle cx="120" cy="86" r="4" />
        <path d="M66 110 L134 104 M68 126 L120 122 M70 142 L104 139" strokeWidth="1" />
        <path d="M128 130 L150 132 L148 160" strokeWidth="1" />
      </g>
    ),
  }[kind]

  const washColor = { tea: '#788128', jelly: '#5C4934', can: '#D29E4B', bottle: '#788128', fruit: '#D29E4B' }[kind] || '#D29E4B'
  return (
    <Svg viewBox="0 0 200 190" className={className}>
      <Wash d="M30 120 C30 60 80 40 120 46 C170 54 184 100 170 140 C156 176 90 186 56 168 C38 158 30 140 30 120 Z" color={washColor} opacity={0.18} />
      {art}
    </Svg>
  )
}

export function ShopIllustration({ kind, className }) {
  return kind === 'house' ? <House className={className} /> : <Cup className={className} />
}
