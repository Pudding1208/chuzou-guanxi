// 首頁開場底圖：團隊提供照片前，先用這張手繪水彩風的東安古橋場景當「從紙下浮現」的畫面。
// 團隊照片到位後，放到 public/images/hero-kansai.jpg 就會自動改用照片（見 TeaStainHero）。

export const HERO_PHOTO = 'images/region/dongan-bridge.jpg'

export function sceneSvg() {
  const arches = [0, 1, 2, 3, 4, 5, 6]
    .map((i) => {
      const x = 120 + i * 200
      return `
      <path d="M${x} 560 L${x} 700 L${x + 200} 700 L${x + 200} 560 Z" fill="#C8B596"/>
      <path d="M${x + 26} 700 C${x + 30} 616 ${x + 70} 586 ${x + 100} 586 C${x + 130} 586 ${x + 170} 616 ${x + 174} 700 Z" fill="#5C4934" opacity="0.78"/>
      <path d="M${x + 26} 700 C${x + 30} 616 ${x + 70} 586 ${x + 100} 586 C${x + 130} 586 ${x + 170} 616 ${x + 174} 700" fill="none" stroke="#231F20" stroke-width="3"/>
      <path d="M${x} 600 l20 0 M${x} 640 l20 0 M${x} 680 l20 0 M${x + 180} 600 l20 0 M${x + 180} 640 l20 0" stroke="#7A6448" stroke-width="2"/>`
    })
    .join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F6D7A8"/>
      <stop offset="0.55" stop-color="#FBE8CC"/>
      <stop offset="1" stop-color="#F7E3C3"/>
    </linearGradient>
    <linearGradient id="river" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8E9C6E"/>
      <stop offset="1" stop-color="#5E6B3C"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#sky)"/>
  <circle cx="1240" cy="220" r="80" fill="#F2B866" opacity="0.55"/>
  <path d="M0 420 C160 330 300 360 440 320 C600 274 720 350 880 316 C1040 282 1180 340 1340 300 C1460 270 1540 300 1600 290 L1600 620 L0 620 Z" fill="#AEB27C" opacity="0.75"/>
  <path d="M0 500 C200 430 380 470 560 440 C760 406 900 470 1100 440 C1300 410 1460 450 1600 430 L1600 640 L0 640 Z" fill="#788128" opacity="0.9"/>
  <g fill="#5B6B2C">
    <circle cx="80" cy="470" r="60"/><circle cx="150" cy="440" r="70"/><circle cx="1480" cy="430" r="80"/><circle cx="1560" cy="470" r="60"/>
  </g>
  <rect x="0" y="690" width="1600" height="210" fill="url(#river)"/>
  <path d="M0 540 L1600 530 L1600 560 L0 570 Z" fill="#B8A483"/>
  <path d="M0 520 L1600 510 L1600 532 L0 542 Z" fill="#D7C6A6"/>
  ${arches}
  <path d="M0 520 L1600 510" stroke="#231F20" stroke-width="3"/>
  <path d="M0 568 L1600 558" stroke="#231F20" stroke-width="3"/>
  <g stroke="#FBEBD2" stroke-width="4" opacity="0.55" stroke-linecap="round">
    <path d="M80 760 l140 -4 M420 800 l180 -6 M820 760 l160 -4 M1180 820 l200 -6 M260 860 l140 -4"/>
  </g>
  <g fill="#5C4934" opacity="0.5">
    <path d="M100 720 C300 740 520 712 760 730 C980 746 1240 716 1600 734 L1600 760 C1240 744 980 772 760 756 C520 740 300 768 100 748 Z" opacity="0.25"/>
  </g>
</svg>`
}

export function sceneDataUrl() {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sceneSvg())
}
