/* 全局键盘与窗口事件 */
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a){e.preventDefault();go(a.hash.slice(1));return}
 const b=e.target.closest('[data-action]'),p=$('#popover'),same=p.ref===b;
 if(!e.target.closest('#popover')||b)hidePop();
 if(!b||b.disabled||same)return;
 const act=actions[b.dataset.action];
 if(act)act(b.dataset.id||'',b,e);
});
let downModal=null;
document.addEventListener('pointerdown',e=>{downModal=e.target.closest('.dialog-layer')===e.target?e.target:null});
document.addEventListener('pointerup',e=>{if(downModal&&downModal===e.target&&downModal===modalStack.at(-1))closeDialog();downModal=null});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
   if(!$('#popover').hidden)hidePop();else if(modalStack.length)closeDialog();else document.body.classList.remove('nav-open');return;
 }
 if(modalStack.length){
   if(e.key==='Tab'){
    const items=$$('input,button,textarea,select,[tabindex="0"]',modalStack.at(-1)).filter(x=>!x.disabled&&x.offsetWidth);
    if(items.length&&(e.shiftKey&&(document.activeElement===items[0]||!items.includes(document.activeElement))||!e.shiftKey&&document.activeElement===items.at(-1))){
     e.preventDefault();items[e.shiftKey?items.length-1:0].focus()
    }
   }
   return;
 }
 if(e.key==='F2'){e.preventDefault();if(page!=='pos')go('pos');$('#pos-find')?.focus()}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchModal()}
});
window.addEventListener('popstate',()=>go(route()));
window.addEventListener('resize',()=>{hidePop();hideTip();if(!compact())document.body.classList.remove('nav-open');if(page==='home')drawTrend();if(page==='pos')updateJump()});
window.addEventListener('scroll',()=>{hidePop();hideTip();if(page==='pos')updateJump()},{passive:true});
window.addEventListener('storage',e=>{if(localOK&&(e.key===KEY||!e.key)&&localStorage.getItem(KEY)!==persisted)$('#warning').innerHTML='其他窗口已更新数据，为避免覆盖，本页已暂停写入。 '+link('重新加载','reload')});
actions.reload=()=>location.reload();
let currentDay=today();
setInterval(()=>{if(today()!==currentDay&&!modalStack.length){currentDay=today();if(page==='home'||page==='reports')render()}},30000);
$('#sprites').innerHTML=imageDefs();
initDB();
go(route());
