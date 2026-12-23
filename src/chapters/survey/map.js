// Hand-drawn survey in one coordinate space, so the same ink marks are hit
// targets on the desktop, on touch screens and when the map is letterboxed.
const grove = (x,y,scale) => Array.from({length:9},(_,i)=>
  `<use href="#tree" transform="translate(${x+(i%3)*24+(i*13%10)} ${y+Math.floor(i/3)*19+i%4*5}) scale(${scale*(.75+(i%4)/8)})"/>`).join('');
const hills = Array.from({length:10},(_,i)=>`<path d="M80 ${150+i*6} q45 -34 120 -7 t126 -17 t170 2 t195 -30" opacity="${.17+.035*i}"/>`).join('');
const rings = [[431,201],[461,169],[470,130]];
export const surveySVG = `<svg viewBox="0 0 760 470" aria-label="Raghava’s survey of Velaneri. The hill is above the fork. Three dots climb up and right." xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="paper" x2=".8" y2="1"><stop stop-color="#bc8343"/><stop offset=".16" stop-color="#f8de9a"/><stop offset=".66" stop-color="#ecd095"/><stop offset="1" stop-color="#c49053"/></linearGradient>
 <pattern id="grain" width="160" height="160" patternUnits="userSpaceOnUse"><rect width="160" height="160" filter="url(#fleck)" opacity=".24"/></pattern>
 <filter id="fleck"><feTurbulence baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/></filter>
 <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0l6 6" stroke="#98492a" opacity=".55"/></pattern>
 <path id="branch" d="M-86 -37Q-45 -21 0 0Q40 -8 90 -49M0 0q-17 35 8 77"/>
 <g id="tree" fill="#858139" stroke="#44351d" stroke-width="1.6"><path d="M-4 4l-2 18 4 -4 4 4L1 4M-4 10q-15 1 -11 -12q-2 -10 9 -11q12 -10 16 1q13 2 6 12q1 11 -13 9z"/><path d="M-9 1l4 4 4 -4 6 4 6 -5" fill="none"/></g>
 <g id="hut" stroke="#663a20" stroke-width="1.8" fill="#ebc588"><path d="M-16 1h33v18h-33z"/><path fill="#b4552f" d="M-22 3l12 -15h22l11 15z"/><path fill="#72401f" d="M-3 19v-10h6v10z"/></g>
 <g id="banyan">
 <path fill="#836139" d="M-7 -26Q-6 -6 -24 10L0 6L19 11Q6 -1 5 -24Z"/>
 <path fill="#7a813a" d="M-38 -12q-19 -10 -2 -26q-3 -16 20 -13q3 -14 24 -9q10 -8 21 10q32 3 22 23q12 12 -13 18q-6 5 -18 -2q-18 13 -25 -1q-17 12 -29 0Z"/>
 <path d="M-38 -10v28m10 -25v19m7 -22v24m33 -18v19m8 -23v19m13 -19v25M-35 -25l7 5 8 -8 4 4M7 -42l8 6 6 -7"/>
 </g>
</defs>
<path fill="url(#paper)" d="M6 5L161 2l21 5 162 -3 12 6 7 -6 198 1 16 8 7 -9 167 3 -3 121 -11 3 11 5 5 209 -5 15 4 99 -198 5 -52 -9 -17 7 -335 -2 -10 -6 -135 5 4 -106 10 -4 -9 -19 1 -200 -7 -9Z"/>
<g stroke="#674420" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
 <rect x="20" y="20" width="716" height="425" stroke-width="2.5"/><rect x="25" y="25" width="706" height="415"/>
 <path d="M361 7L350 459M5 241L752 238" opacity=".22"/><path d="M364 7L353 459M5 244L752 241" stroke="#fff8de" opacity=".35"/>
 <g opacity=".62">${hills}</g>
 <g transform="translate(163 96)"><use href="#tree" transform="scale(1.7)"/><path fill="#ad8058" d="M-36 21l17 -18 28 5 19 16Z"/></g>
 <g transform="translate(489 84)"><use href="#banyan"/><path fill="#b98b5e" d="M-44 24l18 -21 21 -3 4 11 -10 6 5 9zM3 1l18 4 18 22 -36 -1 -6 -7 12 -9z"/></g>
 <g transform="translate(635 301)"><use href="#banyan"/><ellipse cy="17" rx="30" ry="12" fill="#e4bb77"/><ellipse cy="17" rx="21" ry="7" fill="#428481"/></g>
 ${grove(234,89,.85)}${grove(540,182,.85)}${grove(69,312,.75)}${grove(598,373,.8)}
 <path stroke-dasharray="5 6" stroke-width="3" d="M135 115Q233 197 314 210T536 269T636 325"/>
 <path stroke="#97522e" stroke-width="2.5" d="M221 348l76 -43 21 46 -70 43Z M231 369l75 -43 M257 328l26 46 M505 311l-29 74 64 13 34 -83zM481 365l68 12M513 390l32 -76" fill="url(#hatch)"/>
 <g stroke="#2f6662" stroke-width="5">
 <path d="M46 217Q169 277 216 241T324 238M500 226q51 -15 109 2t104 -33M418 352q10 43 -73 75"/>
 <use href="#branch" x="410" y="275" stroke-width="9"/>
 </g>
 <g transform="translate(410 275)" stroke="#86351f" stroke-width="3" fill="#ffe4a4"><circle r="13"/><circle r="6"/></g>
 ${rings.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#ffe4a4" stroke="#a73e22" stroke-width="3"/>`).join('')}
 <use href="#hut" x="359" y="362"/><use href="#hut" x="332" y="386"/><use href="#hut" x="380" y="388"/>
 <g transform="translate(669 81)"><circle r="26"/><circle r="30"/><path d="M0 -38L7 -6 34 0 7 6 0 34 -7 6 -34 0 -7 -6Z" fill="#a7391f"/><path d="M0 -36V0L6 -6Z" fill="#efd499"/></g>
 <g id="route" stroke="#b43515" stroke-width="5" visibility="hidden"><path d="M410 275Q415 202 431 201T461 169L470 130 490 97" stroke-dasharray="5 9"/><ellipse cx="490" cy="82" rx="61" ry="49"/></g>
 <g id="pot" visibility="hidden" stroke="#60291a" stroke-width="2" transform="translate(405 92)"><path d="M-13 -11h26l-3 8Q31 10 11 26h-22Q-31 10 -10 -3Z" fill="#b8552f"/><path stroke="#ffe1a3" d="M-16 5h32m-32 7h32"/><path d="M-15 -11h30" stroke-width="4"/></g>
</g>
<g font-family="Macondo,serif" fill="#663415" text-anchor="middle"><text x="105" y="62" font-size="24">Nº 13</text><text x="167" y="426" font-size="27">Velaneri</text><text x="671" y="47" font-size="17">N</text><text x="473" y="426" font-size="20">R.   /   Field survey</text></g>
<rect x="8" y="6" width="739" height="451" fill="url(#grain)" style="mix-blend-mode:multiply"/>
<g id="rubbing" style="cursor:grab">
 <path fill="#59341a" opacity=".19" transform="translate(5 7)" d="M-98 -45l51 9 28 -17 63 -120 45 19 -12 76 34 25 -20 35 -52 23 -4 80 -62 8 -1 -76 -76 -43Z"/>
 <path fill="#fffbed" fill-opacity=".73" stroke="#895d34" stroke-width="1.6" d="M-98 -45l51 9 28 -17 63 -120 45 19 -12 76 34 25 -20 35 -52 23 -4 80 -62 8 -1 -76 -76 -43Z"/>
 <use href="#branch" stroke="#41332d" stroke-width="6" fill="none" stroke-linecap="round"/>
 <path d="M0 0Q5 -68 21 -74T51 -106L60 -145" stroke="#41332d" stroke-width="2.7" stroke-dasharray="4 4" fill="none"/>
 ${rings.map(([x,y])=>`<circle cx="${x-410}" cy="${y-275}" r="6.6" fill="#262222"/>`).join('')}
 <circle r="12" stroke="#392513" stroke-width="3" fill="#fdce54"/><circle r="5" fill="#673415"/>
</g>
</svg>`;
