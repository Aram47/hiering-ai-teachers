(function(){
'use strict';
var $=id=>document.getElementById(id);
  /* ---------- floating CTA: hide while the application section is on screen ---------- */
  var floatCta = $('float-cta');
  if (floatCta) {
    var visible = function (el) {
      var r = el.getBoundingClientRect();
      return r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.3;
    };
    var updateFloat = function () {
      floatCta.classList.toggle('is-hidden', visible($('top')) || visible($('apply')));
    };
    window.addEventListener('scroll', updateFloat, { passive: true });
    window.addEventListener('resize', updateFloat);
    updateFloat();
  }

  /* ---------- motion helpers ---------- */
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  function retrigger(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  /* scroll progress, compact nav, current-section highlight */
  var progress = $('progress');
  var navWrap = document.querySelector('.nav-wrap');
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll('nav a[href^="#"]'));
  var spyTargets = spyLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  function updateChrome() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
    if (navWrap) navWrap.classList.toggle('scrolled', window.scrollY > 40);
    var current = -1, line = window.innerHeight * 0.35;
    spyTargets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= line) current = i; });
    var applyTop = $('apply').getBoundingClientRect().top;
    if (applyTop <= line) current = -1;
    spyLinks.forEach(function (a, i) {
      if (i === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', updateChrome, { passive: true });
  window.addEventListener('resize', updateChrome);
  updateChrome();

  /* scroll reveal, with a fail-safe so content is never left hidden */
  (function () {
    if (reduceMotion || !('IntersectionObserver' in window)) { root.classList.remove('js'); return; }
    var items = document.querySelectorAll('.section .eyebrow, .section h2, .section-lede, .visual-tile, .direction-new > div, .journey li, .role-line, .facts-panel dl > div, .video-block, .investment, .mission, .stats > div');
    var fired = false;
    function countUp(el) {
      var num = el.querySelector && el.querySelector('.num');
      if (!num || !/^\d+$/.test(num.textContent)) return;
      var end = parseInt(num.textContent, 10), n = 0, steps = 24;
      num.textContent = '0';
      var timer = setInterval(function () {
        n++;
        num.textContent = String(Math.round(end * (1 - Math.pow(1 - n / steps, 3))));
        if (n >= steps) clearInterval(timer);
      }, 40);
    }
    var io = new IntersectionObserver(function (entries) {
      fired = true;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        el.classList.add('in');
        countUp(el);
        // once shown, drop the reveal class so hover transitions are not delayed
        setTimeout(function () { el.classList.remove('reveal', 'in'); }, 1600 + (parseFloat(el.style.getPropertyValue('--d')) || 0) * 90);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) {
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--d', Math.min(idx, 5));
      el.classList.add('reveal');
      io.observe(el);
    });
    // If the observer never reports back (unusual embedded browsers), show everything.
    setTimeout(function () { if (!fired) root.classList.remove('js'); }, 1500);
  })();


const form=$('apply-form'), steps=[...document.querySelectorAll('.form-step')], indicators=[...document.querySelectorAll('[data-indicator]')];
const options={experience:['Մինչև 1 տարի','1–3 տարի','3–5 տարի','5+ տարի'],interests:['Generative AI և Prompt Engineering','Հետազոտություն և տվյալների վերլուծություն','AI և դիզայն','AI և բովանդակության ստեղծում','AI և տեսանյութերի ստեղծում','Vibe Coding','Ավտոմատացում և AI ագենտներ','AI և բիզնես','AI և կրթություն','Այլ'],teaching:['Այո, ունեմ դասավանդման փորձ։','Ունեմ մենթորության կամ գիտելիքով կիսվելու ոչ ֆորմալ փորձ։','Դեռ չունեմ, բայց ցանկանում եմ զարգանալ այս ուղղությամբ։']};
Object.entries(options).forEach(([name,items])=>{const host=document.querySelector(`[data-options="${name}"]`);items.forEach((item,i)=>{const l=document.createElement('label');l.className='opt';const input=document.createElement('input');input.type=name==='interests'?'checkbox':'radio';input.name=name;input.value=item;input.id=`${name}-${i}`;const text=document.createElement('span');text.textContent=item;l.append(input,text);host.append(l);});});
let step=0; const selected=name=>[...form.querySelectorAll(`input[name="${name}"]:checked`)].map(e=>e.value);
function updateOther(){ $('other-field').hidden=!selected('interests').includes('Այլ'); }
form.addEventListener('change',updateOther);
function clearErrors(){ $('error-summary').hidden=true;$('error-summary').textContent='';form.querySelectorAll('[aria-invalid]').forEach(e=>e.removeAttribute('aria-invalid'));form.querySelectorAll('.invalid-group').forEach(e=>e.classList.remove('invalid-group')); }
function setStep(i,focus=true){step=i;steps.forEach((e,j)=>e.hidden=j!==i);indicators.forEach((e,j)=>{e.classList.toggle('active',j===i);e.classList.toggle('completed',j<i);if(j===i)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current');});if(focus&&!reduceMotion){steps[i].classList.remove('step-in');void steps[i].offsetWidth;steps[i].classList.add('step-in');}$('back-btn').hidden=i===0;$('next-btn').textContent=i===2?'Ստուգել հայտը →':'Շարունակել →';clearErrors();if(focus){$('form-progress').scrollIntoView({block:'start',behavior:reduceMotion?'auto':'smooth'});const h=steps[i].querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true});}}
const trim=id=>$(id).value.trim();
function errors(i){const out=[];const needed=(id,label)=>{if(!trim(id))out.push([$(id),label]);};const group=(name,label)=>{if(!selected(name).length)out.push([document.querySelector(`[data-options="${name}"]`),label]);};if(i===0){needed('name','Անուն, ազգանուն');needed('email','Էլեկտրոնային հասցե');if(trim('email')&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trim('email')))out.push([$('email'),'Մուտքագրիր վավեր էլ. հասցե']);needed('phone','Հեռախոսահամար');if(trim('phone')&&trim('phone').replace(/\D/g,'').length<7)out.push([$('phone'),'Մուտքագրիր վավեր հեռախոսահամար']);needed('profession','Մասնագիտություն');group('experience','Մասնագիտական փորձ');if(trim('link')){try{const u=new URL(trim('link'));if(!['https:','http:'].includes(u.protocol))throw Error();}catch{out.push([$('link'),'Մուտքագրիր ամբողջական https:// հղում']);}}}else if(i===1){group('interests','AI ուղղություն');if(selected('interests').includes('Այլ'))needed('other','Այլ ուղղություն');needed('practice','AI-ի գործնական կիրառում');needed('discovery','Վերջին AI բացահայտում');}else{group('teaching','Դասավանդման փորձ');needed('motivation','Մոտիվացիա');needed('concept','Ընտրված հասկացություն');needed('explanation','Բացատրություն');if(!$('consent').checked)out.push([$('consent'),'Համաձայնություն']);}return out;}
function showErrors(list){clearErrors();const summary=$('error-summary');const title=document.createElement('strong');title.textContent='Խնդրում ենք լրացնել կամ ստուգել հետևյալ դաշտերը։';const ul=document.createElement('ul');list.forEach(([el,label])=>{el.setAttribute('aria-invalid','true');if(el.classList.contains('options'))el.classList.add('invalid-group');const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.className='link';b.textContent=label;b.onclick=()=>{const target=el.querySelector('input')||el;target.focus();target.scrollIntoView({block:'center'});};li.append(b);ul.append(li);});summary.append(title,ul);summary.hidden=false;summary.focus();}
function review(){const rows=[['Անուն, ազգանուն',trim('name')],['Էլեկտրոնային հասցե',trim('email')],['Հեռախոսահամար',trim('phone')],['Մասնագիտություն',trim('profession')],['Փորձ',selected('experience')[0]],['Հղում',trim('link')||'Չի նշվել'],['AI ուղղություններ',selected('interests').map(v=>v==='Այլ'?`Այլ՝ ${trim('other')}`:v).join(' · ')],['AI կիրառում',trim('practice')],['Վերջին բացահայտում',trim('discovery')],['Դասավանդման փորձ',selected('teaching')[0]],['Մոտիվացիա',trim('motivation')],['Ընտրված հասկացություն',trim('concept')],['Բացատրություն',trim('explanation')]];const dl=$('review-list');dl.replaceChildren();rows.forEach(([label,value])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;dl.append(dt,dd);});form.hidden=true;$('form-progress').hidden=true;$('review').hidden=false;$('review-title').focus();$('review-title').scrollIntoView({block:'center'});}
form.addEventListener('submit',e=>{e.preventDefault();const errs=errors(step);if(errs.length){showErrors(errs);$('error-summary').scrollIntoView({block:'center',behavior:reduceMotion?'auto':'smooth'});return;}if(step<2)setStep(step+1);else{const first=steps.findIndex((_,i)=>errors(i).length);if(first!==-1){setStep(first);showErrors(errors(first));return;}review();}});$('back-btn').onclick=()=>{if(step>0)setStep(step-1);};$('edit-btn').onclick=()=>{$('review').hidden=true;form.hidden=false;$('form-progress').hidden=false;setStep(0);};$('send-btn').onclick=()=>{$('review').hidden=true;$('done').hidden=false;form.reset();$('review-list').replaceChildren();updateOther();$('done-title').focus();$('done-title').scrollIntoView({block:'center'});};$('restart-btn').onclick=()=>{$('done').hidden=true;form.hidden=false;$('form-progress').hidden=false;setStep(0);};
$('fill-sample').onclick=()=>{if(!$('done').hidden||!$('review').hidden){$('done').hidden=true;$('review').hidden=true;form.hidden=false;$('form-progress').hidden=false;}const sample={name:'Անի Օրինակյան',email:'ani@example.com',phone:'+374 00 000000',profession:'Մարքեթինգի մասնագետ',link:'https://example.com',practice:'AI-ով վերլուծում եմ հաճախորդների արձագանքները, կազմում բովանդակության գաղափարներ և ավտոմատացնում կրկնվող աշխատանքը։',discovery:'Վերջերս փորձարկեցի NotebookLM-ը և հասկացա, թե որքան օգտակար է աղբյուրների հիման վրա հետազոտություն կատարելը։',motivation:'Ցանկանում եմ իմ փորձով օգնել մասնագետներին ավելի արդյունավետ աշխատել։',concept:'AI prompt',explanation:'Պատկերացրու, որ ռեստորանում պատվեր ես տալիս։ Եթե պարզապես ասես՝ համեղ բան բերեք, արդյունքը կարող է չհամապատասխանել ակնկալիքիդ։ Եթե նշես բաղադրիչները, չափը և նախասիրություններդ, խոհարարը ավելի հստակ կհասկանա քեզ։ AI-ի հետ էլ նույնն է։'};Object.entries(sample).forEach(([id,value])=>$(id).value=value);form.querySelectorAll('input[type=radio],input[type=checkbox]').forEach(e=>e.checked=false);$('experience-2').checked=true;$('interests-0').checked=true;$('interests-6').checked=true;$('teaching-1').checked=true;$('consent').checked=true;updateOther();setStep(0);};
$('share').onclick=async()=>{const status=$('share-status');if(location.protocol==='file:'){status.textContent='Այս նախադիտումը տեղային ֆայլ է։ Կիսվելու հղումը կաշխատի կայքը հրապարակելուց հետո։';return;}try{if(navigator.share){await navigator.share({title:document.title,url:location.href.split('#')[0]});}else if(navigator.clipboard){await navigator.clipboard.writeText(location.href.split('#')[0]);status.textContent='Հղումը պատճենված է։';}else{status.textContent=location.href.split('#')[0];}}catch(e){if(e.name!=='AbortError')status.textContent=location.href.split('#')[0];}};
setStep(0,false);
})();
