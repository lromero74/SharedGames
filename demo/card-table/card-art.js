import { pip, court } from './court.js';
import { getRankDisplay, getCardColor } from '../../dist/utils/cards.js';

// Self-contained vector artwork: no remote card assets, fonts, or textures.
// The public card model and rank/suit helpers remain engine-owned.
export function cardArt(card) {
  const rank = getRankDisplay(card.rank), suit = card.suit;
  const red = getCardColor(card) === 'red';
  const ink = red ? '#aa2737' : '#172b36';
  let art = '';
  if (card.rank === 1) {
    art = pip(suit,90,126,84);
  } else if (card.rank <= 10) {
    const layouts = {2:[[90,62],[90,190]],3:[[90,58],[90,126],[90,194]],4:[[59,62],[121,62],[59,190],[121,190]],5:[[59,62],[121,62],[90,126],[59,190],[121,190]],6:[[59,62],[121,62],[59,126],[121,126],[59,190],[121,190]],7:[[59,62],[121,62],[90,94],[59,126],[121,126],[59,190],[121,190]],8:[[59,62],[121,62],[90,94],[59,126],[121,126],[90,158],[59,190],[121,190]],9:[[59,53],[121,53],[59,101],[121,101],[90,126],[59,151],[121,151],[59,199],[121,199]],10:[[59,53],[121,53],[90,77],[59,101],[121,101],[59,151],[121,151],[90,175],[59,199],[121,199]]};
    art = layouts[card.rank].map(([x,y])=>pip(suit,x,y,33,y>126)).join('');
  } else {
    art = court(card,ink);
  }
  const corner = `<text x="0" y="32" transform="translate(19 0) scale(${rank==='10'?.68:1} 1)" font-size="33" font-weight="bold" text-anchor="middle">${rank}</text>${pip(suit,19,50,22)}`;
  return `<svg viewBox="0 0 180 252" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="card-svg">
    <rect width="180" height="252" rx="10" fill="#fffcf4"/>
    <g fill="${ink}" font-family="Georgia,serif">${corner}<g transform="rotate(180 90 126)">${corner}</g>${art}</g></svg>`;
}
export function cardLabel(card) { return `${getRankDisplay(card.rank)} of ${card.suit}`; }
