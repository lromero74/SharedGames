// The host chooses the mode and supplies the original launch callback and
// arguments. Never turn a race or room launch into a local solo deal.
export function launchCallbacks({play, args = [], leave, source}) {
  let settled = false;
  return result => {
    if (settled) return;
    settled = true;
    if (result === 'play') return play(...args);
    source?.focus({preventScroll:true});
    return leave?.();
  };
}

export function confirmLaunch(options){
 const {name,goal}=options;
 const finish=launchCallbacks(options);
 const dialog=document.createElement('dialog');
 dialog.className='launch-card';
 dialog.setAttribute('aria-labelledby','launch-name');
 dialog.innerHTML='<div class="eyebrow">SHAREDGAMES / CARD ROOM</div><h2 id="launch-name"></h2><p></p><form method="dialog"><button value="leave">Leave</button><button value="play" autofocus>Play →</button></form>';
 dialog.querySelector('h2').textContent=name;
 dialog.querySelector('p').textContent=goal;
 document.body.append(dialog);
 dialog.onclose=()=>{
  dialog.remove();
  finish(dialog.returnValue);
 };
 dialog.showModal();
}
