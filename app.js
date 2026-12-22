(() => {
'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const config = window.shopConfig || {};
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/* ---------- tema ---------- */
const themeButton = $('#theme-toggle');
let switching = false;

function syncTheme() {
  const light = root.dataset.theme === 'light';
  themeButton.setAttribute('aria-label', light ? 'Ativar modo escuro' : 'Ativar modo claro');
  themeButton.setAttribute('aria-pressed', String(light));
  $('meta[name="theme-color"]').content = light ? '#f4ede1' : '#0d1628';
}
syncTheme();

themeButton.addEventListener('click', async () => {
  if (switching) return;
  switching = true;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const apply = () => {
    root.dataset.theme = next;
    try { localStorage.setItem('cn.theme', next); } catch (e) { /* navegação privada */ }
    syncTheme();
  };
  try {
    if (document.startViewTransition && !reduced()) await document.startViewTransition(apply).finished;
    else apply();
  } catch (e) {
    apply();
  } finally {
    switching = false;
  }
});

/* ---------- menu do celular ---------- */
const nav = $('#navigation');
const menuButton = $('#menu-toggle');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuButton.focus(); }
});
matchMedia('(min-width:761px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

/* ---------- janela de detalhes ---------- */
const dialog = $('#detail-dialog');
const action = $('#dialog-action');
dialog.setAttribute('aria-labelledby', 'dialog-title');
dialog.setAttribute('aria-describedby', 'dialog-description');
let trigger = null;
let bodyOverflow = '';

function openDialog({ title, description, kicker, meta = '', canBook = false, source }) {
  trigger = source;
  $('#dialog-title').textContent = title;
  $('#dialog-description').textContent = description;
  $('#dialog-kicker').textContent = kicker;
  $('#dialog-meta').textContent = meta;
  action.hidden = !canBook;
  dialog.showModal();
  bodyOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
}
dialog.addEventListener('close', () => {
  document.body.style.overflow = bodyOverflow;
  if (trigger && trigger.isConnected) trigger.focus();
});
$('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
});
action.addEventListener('click', () => dialog.close());

/* ---------- comanda: preço e tempo vêm do próprio cardápio ---------- */
const service = $('#service');
const barber = $('#barber');
const ticket = $('#ticket');
const stamp = $('#stamp');
const catalog = new Map($$('.service').map(item => [
  item.querySelector('h3').textContent,
  { price: item.querySelector('.price').textContent, time: item.querySelector('.time').textContent }
]));

function printTicket() {
  const values = { service: service.value, barber: barber.value, ...catalog.get(service.value) };
  stamp.hidden = true;
  for (const slot of ticket.querySelectorAll('[data-slot]')) {
    const value = values[slot.dataset.slot];
    if (slot.textContent === value) continue;
    slot.textContent = value;
    slot.classList.remove('reprint');
    void slot.offsetWidth; // reinicia a animação de impressão
    slot.classList.add('reprint');
  }
}
service.addEventListener('change', printTicket);
barber.addEventListener('change', printTicket);
printTicket(); // o navegador pode restaurar a escolha anterior ao recarregar

$$('.service-open').forEach(button => button.addEventListener('click', () => {
  const { title, description } = button.dataset;
  const { price, time } = catalog.get(title);
  service.value = title;
  printTicket();
  openDialog({ title, description, kicker: 'Serviço da casa', meta: price + ', ' + time, canBook: true, source: button });
}));
$$('.pick').forEach(link => link.addEventListener('click', () => {
  barber.value = link.dataset.barber;
  printTicket();
}));

/* ---------- reserva ---------- */
const phone = String(config.whatsapp || '').replace(/\D/g, '');
const liveContact = config.demo === false && /^\d{10,15}$/.test(phone);
if (liveContact) $('#contact-note').textContent = 'Você será direcionado ao WhatsApp da barbearia.';

$('#booking-form').addEventListener('submit', async e => {
  e.preventDefault();
  const source = e.submitter;
  if (liveContact) {
    const message = (config.message || 'Olá! Quero reservar um horário.') + ' Serviço: ' + service.value + '. Barbeiro: ' + barber.value + '.';
    window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
    return;
  }
  if (dialog.open || !stamp.hidden && ticket.dataset.busy) return;
  ticket.dataset.busy = 'true';
  stamp.hidden = false;
  if (!reduced()) await wait(650); // tempo de ver o carimbo bater na comanda
  delete ticket.dataset.busy;
  openDialog({
    title: 'Reserva simulada',
    description: 'Serviço: ' + service.value + '\nBarbeiro: ' + barber.value + '\n\nEsta é uma demonstração. Nenhuma mensagem foi enviada e nenhum dado foi coletado.',
    kicker: 'Demonstração',
    source
  });
});

$('#year').textContent = new Date().getFullYear();

/* ---------- letreiro: repete as palavras até passar da largura da tela, sem buraco no fim da volta ---------- */
const track = $('.marquee-track');
const words = track.innerHTML;
function fillMarquee() {
  track.classList.remove('rolling');
  track.innerHTML = words;
  const copies = Math.ceil(innerWidth / track.scrollWidth) || 1;
  track.innerHTML = words.repeat(copies * 2);
  track.style.setProperty('--lap', copies * 24 + 's');
  track.classList.add('rolling');
}
let filledFor = 0;
function refillIfWider() {
  if (innerWidth <= filledFor) return;
  filledFor = innerWidth;
  fillMarquee();
}

/* ---------- movimento ---------- */
// O título é cortado na diagonal, as metades escorregam e voltam. O texto real nunca sai do lugar.
async function cutHeadline() {
  const headline = $('#headline');
  const halves = ['top', 'bottom'].map(side => {
    const copy = document.createElement('span');
    copy.className = 'half-cut ' + side;
    copy.setAttribute('aria-hidden', 'true');
    copy.innerHTML = headline.innerHTML;
    return copy;
  });
  const line = document.createElement('span');
  line.className = 'blade-line';
  line.setAttribute('aria-hidden', 'true');
  const box = headline.getBoundingClientRect();
  const angle = -Math.atan2(box.height * .22, box.width * 1.24);
  const turn = 'rotate(' + angle + 'rad)';
  headline.append(line);
  await line.animate(
    [{ transform: turn + ' scaleX(0)', transformOrigin: 'left' }, { transform: turn + ' scaleX(1)', transformOrigin: 'left' }],
    { duration: 300, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' }
  ).finished;
  const slide = box.width * .045;
  const dx = slide * Math.cos(angle), dy = slide * Math.sin(angle);
  const real = [...headline.childNodes].filter(node => node !== line);
  const text = document.createElement('span');
  text.style.opacity = 0; // some da vista, mas continua lido por leitor de tela
  text.append(...real);
  headline.prepend(text);
  headline.append(...halves);
  const cut = (el, direction) => el.animate([
    { transform: 'none', easing: 'cubic-bezier(.1,.8,.3,1)' },
    { transform: `translate(${dx * direction}px,${dy * direction - direction * 4}px)`, offset: .3 },
    { transform: `translate(${dx * direction * .92}px,${dy * direction * .92 - direction * 4}px)`, offset: .48, easing: 'cubic-bezier(.7,0,.2,1)' },
    { transform: 'none' }
  ], { duration: 1150 }).finished;
  line.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' });
  await Promise.all([cut(halves[0], 1), cut(halves[1], -1)]);
  text.replaceWith(...text.childNodes);
  halves.forEach(half => half.remove());
  line.remove();
}

// O poste arranca rápido e assenta na velocidade normal.
function spinUp() {
  const [spin] = $('.pole-glass i').getAnimations?.() ?? [];
  if (!spin) return;
  const start = performance.now();
  (function slowDown(now) {
    const t = Math.min((now - start) / 1900, 1);
    spin.playbackRate = 1 + 8 * (1 - t) ** 3;
    if (t < 1) requestAnimationFrame(slowDown);
  })(start);
}

if ('IntersectionObserver' in window && !reduced()) {
  root.classList.add('js');
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('seen');
    reveal.unobserve(entry.target);
  }), { threshold: .25 });
  $$('[data-reveal]').forEach(el => reveal.observe(el));

  const pause = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('offscreen', !entry.isIntersecting)));
  [$('.pole'), $('.marquee')].forEach(el => pause.observe(el));

  document.fonts.ready.then(() => {
    refillIfWider();
    addEventListener('resize', refillIfWider);
    spinUp();
    setTimeout(cutHeadline, 350);
  });
}
})();
