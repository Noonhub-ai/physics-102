'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const BANK=JSON.parse($('bank').textContent);
 const KEY='physics102_ch'+document.body.dataset.chapter+'_practice_v1', recentKey=KEY+'_recent';
 const tolerance=Number(document.body.dataset.tolerance)||.01;
 const diagram=window.PHYSICS102_DIAGRAM||(()=>''), topics=[...new Set(BANK.map(q=>q.topic))].sort();
 let mode='practice', session=[], pos=0, selected=Object.create(null), checked=new Set(), timer=null, deadline=0, running=false;
 function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}}
 function write(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
 let recent=read(recentKey,{});
 function hist(){let h=read(KEY,{});return {sessions:Number(h.sessions)||0,correct:Number(h.correct)||0,attempts:Number(h.attempts)||0}}
 function showHistory(){const h=hist();$('sessions').textContent=h.sessions;$('correctTotal').textContent=h.correct;$('attemptTotal').textContent=h.attempts}
 for(const t of topics){const o=document.createElement('option');o.value=t;o.textContent=t;$('topic').append(o)}
 showHistory();
 $('clear').onclick=()=>{if(confirm('Clear locally saved session history?')){recent={};try{localStorage.removeItem(KEY);localStorage.removeItem(recentKey)}catch{}showHistory()}};
 const normalize=s=>String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 function unique(items){const ids=new Set(),stems=new Set(),families=new Set();return items.filter(q=>{const s=normalize(q.q);if(!q.id||!s||ids.has(q.id)||stems.has(s)||(q.family&&families.has(q.family)))return false;ids.add(q.id);stems.add(s);if(q.family)families.add(q.family);return true})}
 function eligibleItems(){return BANK.filter(q=>($('topic').value==='all'||q.topic===$('topic').value)&&(mode==='exam'?q.type==='mc':$('kind').value==='all'||q.type===$('kind').value||($('kind').value==='numeric'&&q.type==='written')))}
 function size(){return Math.min(unique(eligibleItems()).length,$('count').value==='all'?Infinity:Number($('count').value))}
 function updateEligible(){const total=unique(eligibleItems()).length,n=size();$('start').textContent=(mode==='exam'?'Start exam':'Start practice')+' · '+n+' question'+(n===1?'':'s');$('eligible').textContent=total+' unique eligible question'+(total===1?'':'s')+(mode==='exam'?' · '+n+' minute'+(n===1?'':'s'):'')+(n<Number($('count').value)?' · All available, no repeats.':'');$('start').disabled=n===0}
 function setMode(m){if(running)return;mode=m;$('practiceTab').classList.toggle('selected',m==='practice');$('examTab').classList.toggle('selected',m==='exam');$('practiceTab').setAttribute('aria-pressed',String(m==='practice'));$('examTab').setAttribute('aria-pressed',String(m==='exam'));$('kind').value=m==='exam'?'mc':'all';$('kind').disabled=m==='exam';$('modeNote').textContent=m==='exam'?'One minute per question · Multiple choice only. Change answers before submitting; solutions appear afterward.':'Practice one question at a time. Check your answer to see the worked solution.';updateEligible()}
 for(const id of ['topic','kind','count','order'])$(id).addEventListener('change',updateEligible);
 $('practiceTab').onclick=()=>setMode('practice');$('examTab').onclick=()=>setMode('exam');setMode(new URLSearchParams(location.search).get('mode')==='exam'?'exam':'practice');
 function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function pick(){
  const n=size(),items=eligibleItems(),key=[mode,$('topic').value,$('kind').value,n].join('|'),history=Array.isArray(recent[key])?recent[key]:[];
  if($('order').value!=='random')return unique(items).slice(0,n);
  let ranked=unique(shuffle(items).sort((a,b)=>history.indexOf(a.id)-history.indexOf(b.id)));let chosen=[];
  if($('topic').value==='all'){
   const queues=shuffle(topics).map(t=>ranked.filter(q=>q.topic===t));
   while(chosen.length<n&&queues.some(x=>x.length))for(const queue of queues){if(chosen.length<n&&queue.length)chosen.push(queue.shift())}
   chosen=shuffle(chosen);
  }else chosen=ranked.slice(0,n);
  const used=chosen.map(q=>q.id);recent[key]=history.filter(id=>!used.includes(id)).concat(used);write(recentKey,recent);return chosen;
 }
 function newAttempt(){
  if(running||!size())return;
  session=pick().map(q=>{if(q.type!=='mc')return q;const choices=shuffle(q.options.map((text,i)=>({text,i})));return {...q,options:choices.map(o=>o.text),correct:choices.findIndex(o=>o.i===q.correct)}});
  if(!session.length)return;pos=0;selected=Object.create(null);checked=new Set();running=true;
  clearInterval(timer);$('layout').classList.add('busy');$('welcome').hidden=true;$('summary').hidden=true;$('active').hidden=false;$('examNote').hidden=mode!=='exam';
  if(mode==='exam'){deadline=Date.now()+session.length*60000;timer=setInterval(tick,500);tick()}else $('clock').textContent='';
  render();top$('active');
 }
 function top$(id){$(id).scrollIntoView({block:'start'});}
 function tick(){if(!running)return;const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));$('clock').textContent='Time '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(left===0)finish()}
 const fields=q=>q.type==='numeric'?(q.fields?.length?q.fields:[['Final answer ('+q.unit+')',q.value]]):[];
 const numeric=s=>{const raw=String(s??'').trim().replace(/−/g,'-').replace(/^([0-9]{1,3}),([0-9]{3})$/,'$1$2');return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)&&Number.isFinite(Number(raw))?Number(raw):null};
 function entry(q){return selected[q.id]??={values:[],work:''}}
 function answered(q){const a=selected[q.id];if(q.type==='mc')return Number.isInteger(a?.choice);if(q.type==='written')return !!a?.work?.trim();return fields(q).every((_,i)=>numeric(a?.values?.[i])!==null)}
 function touched(q){const a=selected[q.id];return q.type==='numeric'&&a?.values?.some(v=>String(v??'').trim()!=='')||answered(q)}
 function isCorrect(q){if(q.type==='written'||!answered(q))return false;const a=selected[q.id];if(q.type==='mc')return a.choice===q.correct;return fields(q).every((f,i)=>{const x=numeric(a.values[i]),target=f[1];return target===0?x===0:Math.abs(x-target)<=Math.abs(target)*tolerance+Number.EPSILON*Math.abs(target)})}
 function updateProgress(){const n=session.filter(answered).length;$('bar').style.width=(100*n/session.length)+'%';$('bar').parentElement.setAttribute('aria-valuenow',String(n));$('bar').parentElement.setAttribute('aria-valuemax',String(session.length));$('answeredCount').textContent=n+' of '+session.length+' answered'}
 function render(){
  const q=session[pos];$('tag').textContent=q.id+' · '+(q.level||q.type);$('meta').textContent='Question '+(pos+1)+' of '+session.length+' · '+q.topic;
  $('fig').innerHTML=q.fig?diagram(q.fig):'';$('fig').hidden=!q.fig||!$('fig').innerHTML;$('question').textContent=q.q;
  $('choices').replaceChildren();$('answers').replaceChildren();$('written').hidden=q.type==='mc';$('answers').hidden=q.type!=='numeric';
  $('work').value=selected[q.id]?.work||'';$('work').disabled=false;$('work').placeholder=q.type==='written'?'Write your derivation before comparing with the solution.':'Write your method or direction here.';
  $('workLabel').textContent=q.type==='written'?'Your derivation (self-check)':'Your working / direction (optional)';
  $('feedback').hidden=true;$('feedback').classList.remove('bad');$('answerNotice').textContent='';$('check').hidden=mode==='exam';$('check').disabled=false;$('check').textContent=q.type==='written'?'Reveal worked solution':'Check answer';
  $('prev').disabled=pos===0;$('next').textContent=pos===session.length-1?(mode==='exam'?'Submit exam':'Finish session'):'Next →';
  if(q.type==='mc'){
   q.options.forEach((opt,i)=>{const b=document.createElement('button');b.type='button';b.className='choice';b.textContent=String.fromCharCode(97+i)+') '+opt;const on=selected[q.id]?.choice===i;b.classList.toggle('chosen',on);b.setAttribute('aria-pressed',String(on));b.onclick=()=>{entry(q).choice=i;for(const el of $('choices').children){el.classList.toggle('chosen',el===b);el.setAttribute('aria-pressed',String(el===b))}$('answerNotice').textContent='';updateProgress()};$('choices').append(b)})
  }else{
   for(const [i,f] of fields(q).entries()){const label=document.createElement('label'),input=document.createElement('input');label.className='field';label.textContent=f[0];input.type='text';input.inputMode='text';input.placeholder='e.g. 1.2e-4';input.value=selected[q.id]?.values?.[i]??'';input.oninput=()=>{entry(q).values[i]=input.value;$('answerNotice').textContent='';updateProgress()};label.append(input);$('answers').append(label)}
   $('work').oninput=()=>{entry(q).work=$('work').value;updateProgress()}
  }
  if(mode==='practice'&&checked.has(q.id))feedback(q);updateProgress();
 }
 function feedback(q){
  $('check').disabled=true;$('work').disabled=true;for(const el of document.querySelectorAll('#choices button,#answers input'))el.disabled=true;
  const ok=isCorrect(q);$('feedback').hidden=false;$('feedback').classList.toggle('bad',q.type!=='written'&&!ok);
  $('feedback').textContent=(q.type==='written'?'Compare your derivation with the worked solution.':ok?'✓ Final answer correct.':'Review your answer.')+'\n\n'+(q.type==='mc'?'Correct choice: '+q.options[q.correct]+'\n\n':'')+q.solution+(q.type==='numeric'?'\n\nCompare your reasoning and directions with the solution.':'');
  if(q.type==='mc')[...$('choices').children].forEach((b,i)=>{b.classList.toggle('correct',i===q.correct);b.classList.toggle('wrong',selected[q.id]?.choice===i&&i!==q.correct)});
 }
 $('check').onclick=()=>{if(!running||mode==='exam')return;const q=session[pos];if(q.type!=='written'&&!answered(q)){$('answerNotice').textContent='Please enter every numerical value or select an answer first.';return}checked.add(q.id);feedback(q);$('feedback').scrollIntoView({block:'nearest'})};
 $('prev').onclick=()=>{if(running&&pos>0){pos--;render();top$('active')}};
 function requestFinish(){const missed=session.filter(q=>!answered(q)).length;if(missed&&!confirm('Finish with '+missed+' unanswered question(s)? Cancel to review.'))return;finish()}
 $('next').onclick=()=>{if(!running)return;if(pos===session.length-1)requestFinish();else{pos++;render();top$('active')}};
 $('end').onclick=()=>{if(running&&confirm('End this attempt and show results? Unanswered questions will remain unanswered.'))finish()};
 function yourAnswer(q){const a=selected[q.id];if(q.type==='mc')return answered(q)?q.options[a.choice]:'Unanswered';if(q.type==='written')return a?.work?.trim()||'Not written';
  return fields(q).map((f,i)=>f[0]+': '+(String(a?.values?.[i]??'').trim()||'Unanswered')).join('\n')+(a?.work?.trim()?'\nYour working — '+a.work:'')}
 function finish(){
  if(!running)return;running=false;clearInterval(timer);$('layout').classList.remove('busy');$('active').hidden=true;$('summary').hidden=false;
  const gradable=session.filter(q=>q.type!=='written'),correct=gradable.filter(isCorrect).length,marked=gradable.filter(touched).length,missed=gradable.filter(q=>!answered(q)).length,written=session.length-gradable.length;
  $('summaryTitle').textContent=mode==='exam'?'Timed exam results':'Practice session complete';$('summaryLine').textContent=correct+' / '+gradable.length+' correct · '+missed+' unanswered or incomplete'+(gradable.length?' · '+Math.round(100*correct/gradable.length)+'%':'')+(written?' · '+written+' written self-check (not graded)':'');
  $('results').replaceChildren();for(const q of session){const item=document.createElement('details'),head=document.createElement('summary'),fig=document.createElement('div'),your=document.createElement('p'),sol=document.createElement('p');
   item.className='result';head.textContent=q.id+' · '+(q.type==='written'?'Self-check derivation':!answered(q)?'Not answered or incomplete':isCorrect(q)?'✓ Correct':'Review')+' · '+q.q;
   fig.innerHTML=q.fig?diagram(q.fig):'';your.textContent='Your answer — '+yourAnswer(q);
   sol.textContent=(q.type==='mc'?'Correct answer: '+q.options[q.correct]+'\n\n':'')+q.solution;item.append(head);if(fig.innerHTML)item.append(fig);item.append(your,sol);$('results').append(item)
  }
  const h=hist();h.sessions++;h.correct+=correct;h.attempts+=marked;write(KEY,h);showHistory();top$('summary');
 }
 $('start').onclick=newAttempt;$('again').onclick=()=>{$('summary').hidden=true;$('welcome').hidden=false;top$('layout')};
 $('print').onclick=()=>{document.querySelectorAll('#results details').forEach(d=>d.open=true);window.print()};
})();
