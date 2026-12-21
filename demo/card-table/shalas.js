import { getActiveSource } from '../../dist/engines/shalas/index.js';

// Positions are stable even when a pile is exhausted. Only the top card
// is a target, including when a seven opens rows out of sequence.
export function shalasRows(state) {
  const active = getActiveSource(state);
  const row = (type, name, piles) => ({
    type, name, piles,
    active: state.phase === 'choose_selector' || (state.phase === 'playing' && active === type)
  });
  return [
    row('pairRow', 'Pairs', state.pairRow.map(({faceDown, faceUp}, stackIndex) => ({
      cards: [faceDown, faceUp].filter(Boolean),
      source: {type:'pairRow', stackIndex, card:faceUp ? 'faceUp' : 'faceDown'}
    }))),
    row('stackRow', 'Blind', state.stackRow.map((cards, stackIndex) => ({
      cards, source:{type:'stackRow', stackIndex}
    }))),
    row('secondRow', 'Singles', Array.from({length:4}, (_, index) => ({
      cards: state.secondRow[index] ? [state.secondRow[index]] : [],
      source:{type:'secondRow', index}
    })))
  ];
}
