const root=document.querySelector("#experience");
let screen="hero",step=0;
const selected=Array(QUIZ.length).fill(null);
const drawings={
  bubbles:'<rect x="54" y="39" width="128" height="72" rx="22" class="soft curve"/><path d="m87 110-13 13 6-22" class="soft curve"/><circle cx="91" cy="76" r="4" class="ink"/><circle cx="112" cy="76" r="4" class="ink"/><circle cx="133" cy="76" r="4" class="ink"/><rect x="132" y="103" width="131" height="68" rx="25" class="light curve"/><path d="m231 169 14 13-4-21" class="light curve"/><path d="M184 129q2-19 18-15 12 4 10 13-1 8-12 13-5 3-5 8m0 10h.1" class="curve" stroke-width="3"/>',
  phone:'<rect x="95" y="30" width="114" height="163" rx="17" class="soft curve"/><path d="M130 45h44m-30 131h20" class="curve"/><rect x="123" y="74" width="131" height="57" rx="17" class="light curve"/><path d="m151 130-11 12 3-17m2-29h82m-82 14h56" class="curve"/><path d="M78 129q-17-4-20-21m158 37q16 5 21 19" class="dash"/>',
  table:'<ellipse cx="156" cy="122" rx="99" ry="48" class="soft curve"/><ellipse cx="156" cy="122" rx="46" ry="24" class="light curve"/><ellipse cx="156" cy="122" rx="27" ry="13" class="soft curve"/><path d="M77 103v34m-10-34 2 16q8 11 16 0l2-16m143 1q-6-12-10-2v37m29-61q10-9 20-7m-8-13 11 10m-5 12 14-6" class="curve"/><circle cx="156" cy="122" r="3" class="accent"/>',
  chat:'<rect x="55" y="69" width="192" height="80" rx="24" class="soft curve"/><path d="m86 145-10 19 25-14" class="soft curve"/><circle cx="92" cy="109" r="15" class="light curve"/><path d="m89 103 9 6-9 6z" class="ink"/><path d="M128 103v12m11-23v34m11-25v16m11-19v22m11-29v36m11-25v14m11-19v24m11-15v6m11-9v12" class="curve"/>',
  cup:'<path d="M101 100h96v29c0 22-20 35-47 35s-49-13-49-35z" class="soft curve"/><path d="M197 108h14c21 0 17 31-14 29M86 166h131c-9 15-28 18-64 18s-58-6-67-18z" class="light curve"/><path d="M129 81c-17-12 17-19 0-33m29 32c-14-13 16-19 1-35m24 37c-13-9 10-16 0-24" class="curve"/><path d="M69 76v21m-10-11h20m162 51v19m-9-10h18" class="dash"/>',
  bag:'<path d="M111 91c0-40 69-40 69 0m-63 0c0-30 55-30 55 0" class="curve"/><path d="M87 89h120l14 105H73z" class="soft curve"/><path d="M106 122q40 27 80 0m-80 16q40 27 80 0m-66 20q24 13 51 0" class="curve"/><path d="m218 67 22-7m-10 23 17 2M97 60l-10-21" class="dash"/>',
  door:'<path d="M106 181V48h100v133M86 181h143" class="curve"/><path d="M111 48 179 64v118l-68 17z" class="soft curve"/><circle cx="165" cy="126" r="3" class="accent"/><path d="M198 138q30 7 45-9m-12-3 15 2-7 13M74 73v17m-9-9h19" class="dash"/>',
  photo:'<rect x="66" y="43" width="148" height="128" rx="15" class="soft curve"/><circle cx="103" cy="80" r="11" class="light curve"/><path d="m82 149 42-37 19 17 29-30 25 28v23H82z" class="light curve"/><rect x="180" y="125" width="55" height="52" rx="9" class="soft curve"/><path d="M191 125v-6a16 16 0 0 1 32 0v6m-16 21v11" class="curve"/><path d="m244 97 14-8m-6 20 17-1" class="dash"/>',
  result:'<rect x="82" y="50" width="138" height="134" rx="9" class="soft curve"/><path d="M99 76h95m-95 22h95m-95 22h95m-95 22h70" class="dash"/><path d="m112 132 17 17 55-55" class="curve" stroke-width="4"/><path d="m225 69 12-12m-11 31 17-2M69 145l-14 6" class="curve"/>'
};
function typeLine(p,text){
  p.textContent="";p.setAttribute("aria-label",text);
  const spans=[...text].map(ch=>{const s=document.createElement("span");s.className="tw";s.setAttribute("aria-hidden","true");s.textContent=ch;p.append(s);return s;});
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){spans.forEach(s=>s.classList.add("on"));return;}
  const caret=document.createElement("span");caret.className="tw-caret";caret.setAttribute("aria-hidden","true");p.insertBefore(caret,spans[0]);
  let i=0;setTimeout(function tick(){
    if(!p.isConnected)return;
    spans[i].classList.add("on");i++;
    if(i<spans.length){p.insertBefore(caret,spans[i]);setTimeout(tick,spans[i-1].textContent===" "?40:60);}
    else{p.append(caret);setTimeout(()=>caret.remove(),2000);}
  },700);
}
function art(icon,label){
  const node=document.createElement("div");
  node.className="art";node.dataset.icon=icon;node.setAttribute("aria-hidden","true");
  node.innerHTML='<svg viewBox="0 0 304 218" focusable="false"><path d="M45 155C11 121 43 47 96 33c53-14 92-8 146 14 43 17 45 76 11 116-36 42-110 45-159 28-20-7-34-21-49-36z" fill="#ffffff" opacity=".32"/>'+drawings[icon]+'</svg><small></small>';
  node.querySelector("small").textContent=label;return node;
}
const questionPhotos={
  phone:["01-work","Жінка вдома дивиться на телефон; поруч лежить закритий ноутбук."],
  table:["02-family","За родинним столом старша родичка звертається до молодої жінки."],
  chat:["03-friendship","Втомлена жінка на дивані дивиться на голосове повідомлення в телефоні."],
  cup:["04-relationship","Жінка з книжкою в кріслі слухає близьку людину."],
  bag:["05-favor","Знайома простягає жінці невелику коробку й просить про послугу."],
  door:["06-leaving","Гостя в пальті біля виходу повертається до господині."],
  photo:["07-privacy","Жінка бачить у сторіс на телефоні спільне фото з подругою."]
};
function photoFor(question){
  const [file,alt]=questionPhotos[question.icon];
  const figure=document.createElement("figure");
  figure.className="question-photo";
  const img=document.createElement("img");
  img.alt=alt;
  img.decoding="async";
  img.src=`./scenes/${file}.webp`;
  const caption=document.createElement("figcaption");
  caption.textContent=question.stamp;
  figure.append(img,caption);
  return figure;
}
function render(focus=true){
  root.replaceChildren();root.className="experience "+screen;
  if(screen==="hero"){
    root.append(document.querySelector("#hero").content.cloneNode(true));
  }else if(screen==="question"){
    const q=QUIZ[step], section=document.createElement("section");
    section.className="question-copy";
    section.innerHTML='<div class="progress-line"><span><span id="position"></span></span><span id="area"></span></div><div class="progress" aria-hidden="true"><span></span></div><h1 class="context" tabindex="-1"></h1><p class="prompt" id="question-prompt"></p><div class="answers" role="group" aria-labelledby="question-prompt"></div><button class="other" data-choice="other" aria-pressed="false">Інакше / залежить від ситуації</button><div class="controls"><button type="button" class="back" data-action="back">Назад</button><button type="button" class="primary" data-action="next" disabled></button></div>';
    section.querySelector("#position").textContent=`Ситуація ${step+1} з ${QUIZ.length}`;
    section.querySelector("#area").textContent=q.area;section.querySelector(".progress span").style.width=(100*(step+1)/QUIZ.length)+"%";
    section.querySelector("h1").textContent=q.context;section.querySelector(".prompt").textContent=q.question;
    for(const [key,line] of q.answers){
      const b=document.createElement("button");b.className="choice";b.type="button";b.dataset.choice=key;b.setAttribute("aria-pressed","false");
      const dot=document.createElement("span");dot.className="dot";dot.setAttribute("aria-hidden","true");b.append(dot,document.createTextNode(line));section.querySelector(".answers").append(b);
    }
    section.querySelector('[data-action="next"]').textContent=step===QUIZ.length-1?"Мій результат":"Далі";
    root.append(photoFor(q),section);updateChoices();
  }else{
    const x=RESULTS[resultKey(selected)],section=document.createElement("section");section.className="result-copy";
    section.innerHTML='<div class="result-lite"><h1 tabindex="-1"></h1><div class="gift gift-lite"><img src="zoshyt-cover.webp" width="360" height="509" alt="Обкладинка зошита «Межі без почуття провини»"><div><p class="gift-title">Зошит у подарунок</p><a class="primary" href="https://t.me/ilona_psychology_reminders_bot?start=zoshyt" target="_blank" rel="noopener noreferrer" data-track="c_quiz_zoshyt">Отримати в Telegram</a><p class="gift-how">Бот надішле зошит одразу</p></div></div><div class="book-lite"><p class="book-title">Перша консультація <span class="book-off">−27%</span></p><a class="book-btn" href="https://t.me/ilona_psychology_reminders_bot?start=site" target="_blank" rel="noopener noreferrer" data-track="c_quiz_consult">Записатися на консультацію</a></div><div class="try"><b>Спробуй сказати</b><p></p></div></div>';
    section.querySelector("h1").textContent=x.title;typeLine(section.querySelector(".try p"),x.line);
    root.append(section,art("result","ОДНА ФРАЗА ДЛЯ СЕБЕ"));fitResult();
  }
  if(focus){const h=root.querySelector("h1");h.tabIndex=-1;h.focus({preventScroll:true});window.scrollTo(0,0);}
}
function updateChoices(){
  for(const b of root.querySelectorAll("[data-choice]"))b.setAttribute("aria-pressed",String(b.dataset.choice===selected[step]));
  root.querySelector('[data-action="next"]').disabled=selected[step]===null;
}
root.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.choice){selected[step]=b.dataset.choice;updateChoices();return;}
 const action=b.dataset.action;
 if(action==="start"){screen="question";step=0;}
 else if(action==="back"){if(step===0){screen="hero";}else step--;}
 else if(action==="next"&&selected[step]!==null){if(step===QUIZ.length-1)screen="result";else step++;}
 else if(action==="restart"){selected.fill(null);screen="hero";step=0;}
 else return;
 render();
});
render(false);

/* Якщо підсумок не вміщується на екран телефона, трохи зменшуємо шрифт. */
function fitResult(){
  const r=document.querySelector(".experience.result .result-copy");if(!r)return;
  r.style.removeProperty("--k");if(innerWidth>720)return;
  let k=1;while(document.documentElement.scrollHeight>innerHeight+1&&k>0.8){k=Math.round((k-0.02)*100)/100;r.style.setProperty("--k",k);}
}
addEventListener("resize",fitResult);
