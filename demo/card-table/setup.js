export function newMemory(engine,level){
 const {pairs}=engine.getGridDimensions(level);
 return {cards:engine.createDeck(pairs),moves:0};
}
export function stockAction({stock,waste}){
 return stock.length?'Draw stock':waste.length?'Recycle waste':'Empty stock';
}
export function difficulties(id,engine){
 const levels=['easy','normal','adept'];
 if(id==='memory')return ['easy','medium','hard'].map(key=>{
  const {rows,cols}=engine.getGridDimensions(key);
  return [key,key+' · '+cols+' × '+rows];
 });
 if(id==='blackjack')return [['easy','Easy'],['hard','Hard']];
 return ['speed','spoons'].includes(id)?levels.map(key=>[key,key]):[];
}
