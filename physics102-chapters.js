'use strict';
(() => {
  const home=document.querySelector('.chapter-page');if(!home)return;
  const cards=[...home.querySelectorAll('.card[data-lab]')], search=home.querySelector('#labSearch'), filter=home.querySelector('#labTopic'), count=home.querySelector('#labCount'), empty=home.querySelector('#labEmpty');
  function render(){
    const q=search.value.trim().toLowerCase(), topic=filter?.value||'all';let visible=0;
    for(const card of cards){const match=(!q||card.textContent.toLowerCase().includes(q))&&(topic==='all'||topic===card.dataset.topic);card.hidden=!match;if(match)visible++}
    count.textContent=visible+' of '+cards.length+' laboratories';empty.hidden=visible!==0;
  }
  search.addEventListener('input',render);filter?.addEventListener('change',render);render();
})();
