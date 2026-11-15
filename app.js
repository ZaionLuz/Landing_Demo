(() => {
'use strict';
const root=document.documentElement, config=window.clinicConfig||{}, themeButton=document.querySelector('#theme-toggle');
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let switching=false;
function syncTheme(){const light=root.dataset.theme==='light';themeButton.setAttribute('aria-label',light?'Ativar modo escuro':'Ativar modo claro');themeButton.setAttribute('aria-pressed',String(light));themeButton.querySelector('span').textContent=light?'☾':'☼';document.querySelector('meta[name="theme-color"]').content=light?'#c5e0f4':'#083b46';}
syncTheme();
themeButton.addEventListener('click',async()=>{if(switching)return;switching=true;const next=root.dataset.theme==='dark'?'light':'dark';root.classList.add('theme-changing');const apply=()=>{root.dataset.theme=next;try{localStorage.setItem('seudente.theme',next)}catch(e){}syncTheme();void root.offsetWidth;};try{if(document.startViewTransition&&!reduced()){await document.startViewTransition(apply).finished;}else{apply();}}catch(e){apply();}finally{root.classList.remove('theme-changing');switching=false;}});
const nav=document.querySelector('#navigation'),menu=document.querySelector('#menu-toggle');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir menu');}
menu.addEventListener('click',()=>{const open=!nav.classList.contains('open');nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');});
nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});
matchMedia('(min-width:761px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
const dialog=document.querySelector('#detail-dialog'),title=document.querySelector('#dialog-title'),description=document.querySelector('#dialog-description'),action=document.querySelector('#dialog-action');
dialog.setAttribute('aria-labelledby','dialog-title');dialog.setAttribute('aria-describedby','dialog-description');
let trigger=null,scrollLock='';
function openDialog(heading,body,kicker,showAction,source){trigger=source;title.textContent=heading;description.textContent=body;document.querySelector('#dialog-kicker').textContent=kicker;action.hidden=!showAction;dialog.showModal();scrollLock=document.body.style.overflow;document.body.style.overflow='hidden';}
dialog.addEventListener('close',()=>{document.body.style.overflow=scrollLock;if(trigger&&trigger.isConnected)trigger.focus();});
document.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
action.addEventListener('click',()=>dialog.close());
document.querySelectorAll('.treatment-open').forEach(button=>button.addEventListener('click',()=>{const interest=document.querySelector('#interest');const option=Array.from(interest.options).find(o=>button.dataset.title.toLowerCase().includes(o.textContent.split(' ')[0].toLowerCase()));if(option)interest.value=option.value;openDialog(button.dataset.title,button.dataset.description,'CONHEÇA ESSE CUIDADO',true,button);}));
const phone=String(config.whatsapp||'').replace(/\D/g,'');
const liveContact=config.demo===false&&/^\d{10,15}$/.test(phone);
if(liveContact)document.querySelector('#contact-note').textContent='Você será direcionado ao WhatsApp da recepção. O envio depende da sua confirmação.';
document.querySelector('#booking-form').addEventListener('submit',e=>{e.preventDefault();const subject=document.querySelector('#interest').value;if(liveContact){const message=(config.message||'Olá! Gostaria de conversar com a recepção.')+' Assunto: '+subject+'.';window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer');}else{openDialog('Vamos conversar?','Você escolheu: '+subject+'.\n\nEsta é uma demonstração da experiência de agendamento. Nenhuma mensagem foi enviada e nenhum dado pessoal foi coletado. Na versão de uma clínica real, este passo abre o WhatsApp da recepção.','AGENDAMENTO DEMONSTRATIVO',false,e.submitter);}});
document.querySelector('#year').textContent=new Date().getFullYear();
if(config.cro&&config.professionalName){const p=document.querySelector('#professional');p.textContent=config.professionalName+' · '+config.cro;p.hidden=false;}
if('IntersectionObserver' in window&&!reduced()){root.classList.add('js');const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}})},{threshold:.08});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));}
})();