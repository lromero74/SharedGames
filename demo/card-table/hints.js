// Choose the largest usable strip outside the highlighted control.
export function placement(rect,w,h){
 const gap=12;
 const spaces=[
  [gap,gap,w-2*gap,rect.top-2*gap],
  [gap,rect.bottom+gap,w-2*gap,h-rect.bottom-2*gap],
  [gap,gap,rect.left-2*gap,h-2*gap],
  [rect.right+gap,gap,w-rect.right-2*gap,h-2*gap]
 ];
 const score=([,,x,y])=>Math.min(x,340)*Math.min(y,190);
 return spaces.filter(a=>a[2]>=145&&a[3]>=70).sort((a,b)=>score(b)-score(a))[0];
}

export function installHints(shell,layout,pace){
 const toggle=shell.querySelector('#hints'),box=shell.querySelector('.hint');
 const game=shell.closest('dialog'),manual=shell.querySelector('.manual');
 if(layout.multiplayer||layout.isGuest||!layout.hint){
  toggle.parentElement.hidden=true;
  return ()=>{};
 }
 const key='sharedgames:hints';
 try{toggle.checked=localStorage.getItem(key)==='on'}catch{}
 let current,shown,timeout;
 function hide(){
  clearTimeout(timeout);
  current?.target.classList.remove('hinted');
  if(box.open)box.close();
  current=null;
 }
 function position(){
  if(!current)return;
  const slot=placement(current.target.getBoundingClientRect(),innerWidth,innerHeight);
  if(!slot){hide();return}
  const [x,y,w,h]=slot;
  Object.assign(box.style,{left:x+Math.max(0,(w-340)/2)+'px',top:y+Math.max(0,(h-190)/2)+'px',width:Math.min(w,340)+'px',maxHeight:h+'px'});
 }
 function refresh(immediate=false){
  const requested=immediate===true;
  if(!toggle.checked&&!requested){hide();return}
  const next=layout.hint();
  if(current&&next?.key!==current.key)hide();
  clearTimeout(timeout);
  if(!next||(!requested&&shown===next.key)||!game.open||manual.open||document.hidden||!shell.querySelector('#appearance-panel').hidden)return;
  timeout=setTimeout(()=>{
   const hint=layout.hint();
   if(!hint||hint.key!==next.key||!hint.target?.isConnected||hint.target.disabled||!game.open||manual.open)return;
   current=hint;
   hint.target.scrollIntoView?.({block:'nearest',inline:'nearest'});
   hint.target.classList.add('hinted');
   box.querySelector('h3').textContent=hint.title;
   box.querySelector('p').textContent=hint.why;
   position();
   if(!current)return;
   shown=hint.key;pace.cancel();box.showModal();
  },requested?0:10000);
 }
 toggle.onchange=()=>{
  try{localStorage.setItem(key,toggle.checked?'on':'off')}catch{}
  if(!toggle.checked)hide();
  refresh();
 };
 box.querySelector('[data-dismiss]').onclick=hide;
 box.querySelector('[data-accept]').onclick=()=>{
  const hint=layout.hint();
  const valid=current&&hint?.key===current.key&&hint.target.isConnected&&!hint.target.disabled;
  hide();
  if(valid)hint.act();
 };
 box.oncancel=ev=>{ev.preventDefault();hide()};
 box.onclose=()=>{pace.update();refresh()};
 game.addEventListener('close',hide);
 manual.addEventListener('close',refresh);
 new MutationObserver(refresh).observe(shell.querySelector('#appearance-panel'),{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('resize',position);
 return refresh;
}
