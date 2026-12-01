'use strict';
window.EQControls = (() => {
  const scope=document.querySelector('#view');
  const dialog=document.querySelector('#select-dialog');
  const search=dialog.querySelector('input');
  const list=dialog.querySelector('.select-options');
  let active, trigger, scrollLock;
  function lockBackground() {
    scrollLock={y:window.scrollY,url:location.href};
    document.body.style.setProperty('--dialog-scroll-top',-scrollLock.y+'px');
    document.documentElement.classList.add('select-modal-open');
  }
  function unlockBackground() {
    if(!scrollLock) return;
    document.documentElement.classList.remove('select-modal-open');
    document.body.style.removeProperty('--dialog-scroll-top');
    if(location.href===scrollLock.url) window.scrollTo(0,scrollLock.y);
    scrollLock=null;
  }
  function sync(select) {
    const button=select.nextElementSibling;
    if (!button?.classList.contains('select-trigger')) return;
    button.disabled=select.disabled;
    button.textContent=select.selectedOptions[0]?.textContent || 'Seçin';
  }
  function renderOptions() {
    const query=search.value.trim().toLocaleLowerCase('az');
    const rows=[];
    for (const option of active?.options || []) {
      const label=option.dataset.details || option.textContent;
      if (option.disabled || !query.split(/\s+/).every(term=>label.toLocaleLowerCase('az').includes(term))) continue;
      const button=document.createElement('button');
      button.type='button';
      button.className='ghost';
      button.textContent=label;
      if (option.dataset.details) button.classList.add('select-user-row');
      button.setAttribute('aria-pressed',String(option.selected));
      button.onclick=()=>{
        active.value=option.value;
        active.dispatchEvent(new Event('input',{bubbles:true}));
        active.dispatchEvent(new Event('change',{bubbles:true}));
        refresh();
        dialog.close();
      };
      rows.push(button);
    }
    list.replaceChildren(...rows);
    if (!rows.length) list.textContent='Nəticə tapılmadı.';
  }
  function refresh() {
    scope.querySelectorAll('select').forEach(select=>{
      if (!select.nextElementSibling?.classList.contains('select-trigger')) {
        const button=document.createElement('button');
        button.type='button';
        button.className='select-trigger';
        button.setAttribute('aria-haspopup','dialog');
        button.onclick=()=>{
          active=select;
          trigger=button;
          const label=select.closest('label')?.firstChild?.textContent.trim() || 'Seçin';
          dialog.querySelector('h2').textContent=label.replace(/\s*\*$/,'');
          const userPicker=select.name==='user';
          dialog.classList.toggle('select-users',userPicker);
          search.hidden=!userPicker && select.options.length<9;
          search.value='';
          renderOptions();
          lockBackground();
          dialog.showModal();
          dialog.querySelector('[data-close]').focus();
        };
        if (typeof dialog.showModal==='function') {
          select.classList.add('select-native');
          select.tabIndex=-1;
          select.setAttribute('aria-hidden','true');
          select.after(button);
        }
      }
      sync(select);
    });
  }
  new MutationObserver(records=>{
    if (active && !active.isConnected && dialog.open) dialog.close();
    if (records.some(r=>r.target.matches?.('select, option') ||
        [...r.addedNodes].some(n=>n.nodeType===1 && (n.matches('select') || n.querySelector('select'))))) refresh();
  }).observe(scope,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled']});
  scope.addEventListener('change',refresh);
  scope.addEventListener('reset',()=>setTimeout(refresh,0));
  search.addEventListener('input',renderOptions);
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{unlockBackground(); trigger?.focus({preventScroll:true}); active=null; trigger=null;});
  dialog.addEventListener('click',event=>{if(event.target===dialog) dialog.close();});
  return {refresh};
})();
