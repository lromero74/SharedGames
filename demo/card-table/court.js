// Paths centered on a 32-unit square keep the deck independent of suit fonts.
const suits = {
  hearts:'M0 15C-3 9-16 1-16-7C-16-17-5-18 0-10C5-18 16-17 16-7C16 1 3 9 0 15',
  diamonds:'M0-16Q5-7 13 0Q5 7 0 16Q-5 7-13 0Q-5-7 0-16',
  spades:'M0-16C4-9 15-4 15 4C15 12 6 14 1 7Q2 13 7 16H-7Q-2 13-1 7C-6 14-15 12-15 4C-15-4-4-9 0-16',
  clubs:'M-3-3A7 7 0 1 1 3-3L2 0A7.4 7.4 0 1 1 1 7Q2 13 7 16H-7Q-2 13-1 7A7.4 7.4 0 1 1-2 0Z'
};
export function pip(suit,x,y,size,flip=false) {
  return `<path transform="translate(${x} ${y}) scale(${size/32}) rotate(${flip?180:0})" d="${suits[suit]}"/>`;
}

export function court({rank,suit},ink) {
  const queen=rank===12, king=rank===13;
  const red='#c11c31', blue='#164883', gold='#efb939', black='#121e2c';
  const robe=queen?red:blue;
  const hat=rank===11
    ? `<path fill="${red}" d="M70 59Q54 38 86 38Q106 32 117 51L106 57Z"/><path fill="${blue}" d="M75 53Q73 31 103 41L110 52Z"/><path fill="${gold}" d="M67 53L116 49L118 57L66 62Z"/><path fill="white" d="M79 53Q54 52 58 34Q73 34 79 53Z"/>`
    : `<path fill="${gold}" d="M69 58L62 34L76 44L81 32L90 43L100 30L105 45L119 35L112 59Z"/><path fill="${red}" d="M68 49H114L112 57H70Z"/>`;
  const staff=queen
    ? `<path d="M125 124L130 77M127 102Q111 93 115 85Q126 88 127 102" fill="${gold}"/>${Array.from({length:6},(_,i)=>`<circle transform="rotate(${60*i} 130 69)" cx="130" cy="61" r="5" fill="${red}"/>`).join('')}<circle cx="130" cy="69" r="6" fill="${gold}"/>`
    : `<path fill="${king?'#dae3ed':gold}" d="M125 114V51L131 34L137 51V114Z"/><path d="M131 48V104"/><path fill="${gold}" d="M118 107H144V113H118ZM127 113H135V126H127Z"/>`;
  const hair=queen?gold:black;
  const portrait=`<g stroke="${black}" stroke-width="1.6" stroke-linejoin="round">
    <path fill="${hair}" d="M72 54Q53 62 63 78L54 91L62 100L112 104Q126 94 115 78Q123 57 103 49Z"/>
    <path fill="#ffedcf" d="M78 54L105 55L102 90L91 103L80 86L72 83L71 76L65 74L72 64L72 58Z"/>
    <path fill="${hair}" d="M90 54Q89 65 98 68Q89 80 105 93L116 88Q108 80 114 69Q118 56 106 52Z"/>
    <path fill="none" stroke="${queen?black:gold}" d="M98 56Q110 64 103 74T110 89M104 57Q114 62 109 74T114 84M67 61Q61 67 66 78L60 89"/>
    <path fill="none" d="M73 63Q78 59 85 64M74 67L83 66M77 67V70M70 78L78 77"/>
    <circle fill="${gold}" cx="98" cy="74" r="3"/>
    ${king?`<path fill="${black}" d="M69 75Q76 71 86 77L94 68L96 88L81 104L72 91L70 82L78 84L84 80Z"/><path stroke="${gold}" d="M76 87L81 97L88 84M90 77L89 89"/>`:''}
    ${hat}
    <path fill="${robe}" d="M37 126V107L61 87L91 105L110 85L143 110V126Z"/>
    <path fill="${gold}" d="M44 126L59 88L98 111L110 126H96L65 105L56 126Z"/>
    <path fill="${queen?blue:red}" d="M66 126L109 85L121 93L88 126Z"/>
    <path stroke="${gold}" stroke-width="3" d="M76 124L112 91M95 125L119 101M104 125L123 108"/>
    ${[0,1,2,3,4].map(i=>`<path transform="translate(${59+i*7} ${96+i*4})" fill="${black}" d="M0-3L3 0L0 3L-3 0Z"/>`).join('')}
    ${staff}
    </g>`;
  const half=`${portrait}<g fill="${ink}">${pip(suit,49,69,18)}</g>`;
  return `<rect x="36" y="27" width="108" height="198" stroke="${black}" stroke-width="2" fill="#fffaf0"/>${half}<g transform="rotate(180 90 126)">${half}</g>`;
}
