const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const store = {
  get(key, fallback){try{return JSON.parse(localStorage.getItem("quietValley_"+key)) ?? fallback}catch{return fallback}},
  set(key,value){try{localStorage.setItem("quietValley_"+key,JSON.stringify(value));return true}catch{return false}}
};
let toastTimer;
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2600)}
function safeText(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function dateLabel(){return new Date().toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}
$("#todayDate").textContent=dateLabel();

$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$$(".nav-link").forEach(link=>link.addEventListener("click",()=>{$$("#mainNav .nav-link").forEach(a=>a.classList.remove("active"));link.classList.add("active");$("#mainNav").classList.remove("open")}));
const surpriseMessages=[
  "You don't need to bloom every day. Some days are for growing roots.",
  "A little progress is still progress, even when nobody else can see it.",
  "You deserve the same patience you so easily give to others.",
  "The sky makes room for every kind of weather. You can, too.",
  "You are more than what you achieve on your hardest days.",
  "One gentle step is enough for this moment."
];
$("#surpriseBtn").addEventListener("click",()=>toast(surpriseMessages[Math.floor(Math.random()*surpriseMessages.length)]));

const moodResponses={
  "Peaceful":"I'm glad there's a little peace around you today. You can enjoy it without needing to earn it.",
  "Okay-ish":"Okay-ish is a perfectly real place to be. You don't have to turn it into anything else.",
  "Heavy":"That sounds like a lot to hold. You don't need to solve all of it in one sitting. What's one thing that might make the next hour gentler?",
  "Unsure":"Not having a name for a feeling is okay. You can give yourself time before trying to understand it."
};
$$(".mood-card").forEach(btn=>btn.addEventListener("click",()=>{
  $$(".mood-card").forEach(b=>b.classList.remove("selected"));btn.classList.add("selected");
  const mood=btn.dataset.mood;store.set("mood",{mood,date:dateLabel()});$("#moodMessage").textContent=moodResponses[mood];
}));
const previousMood=store.get("mood",null);
if(previousMood?.date===dateLabel()){$$(".mood-card").find(b=>b.dataset.mood===previousMood.mood)?.classList.add("selected");$("#moodMessage").textContent=moodResponses[previousMood.mood]||"";}

const responses=[
  {keys:["overwhelm","too much","stress","pressure","heavy"],reply:"When everything arrives at once, it can help to make the moment smaller. You don't have to solve the whole situation right now. Is there one part that needs your attention first—and one part that can wait?"},
  {keys:["future","career","study","work","direction","lost"],reply:"The future can feel very loud when you try to answer every question at once. You are allowed to explore before you decide. What is one small thing you can learn or try, without making it a forever decision?"},
  {keys:["alone","lonely","friend","people"],reply:"Feeling alone can be difficult, even when people are around. You deserve real company and support. Is there someone safe you could send a simple 'Can we talk for a bit?' message to?"},
  {keys:["confidence","failure","not good","worthless","useless"],reply:"A difficult moment is not a full description of who you are. You don't have to prove your worth today. Could you name one thing you've handled before, even if it was small?"},
  {keys:["tired","exhausted","sleep","rest"],reply:"It sounds like you might need some room to pause. If you can, choose one basic kindness for yourself—water, food, a little fresh air, or a proper break. Rest is allowed."},
  {keys:["thank","thanks"],reply:"You're welcome. Take what helps and leave the rest. You don't need to have everything figured out."}
];
function companionReply(message){
  const lower=message.toLowerCase();
  const found=responses.find(item=>item.keys.some(key=>lower.includes(key)));
  if(found)return found.reply;
  return "Thank you for putting that into words. I can't know the whole story from a few lines, but I can help you slow it down. What feels like the smallest piece of this that we could look at together?";
}
function addBubble(text,who){const div=document.createElement("div");div.className="bubble "+who;div.textContent=text;$("#chatMessages").append(div);$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight}
function sendChat(text){const message=text.trim();if(!message)return;addBubble(message,"user");$("#chatInput").value="";setTimeout(()=>addBubble(companionReply(message),"assistant"),350)}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();sendChat($("#chatInput").value)});
$$(".quick-prompts button").forEach(b=>b.addEventListener("click",()=>sendChat(b.dataset.prompt)));

let steps=store.get("steps",[]);
function renderSteps(){
  $("#stepCount").textContent=steps.length;
  $("#plantRow").innerHTML=steps.slice(-8).map((_,i)=>`<span>${["🌱","🌿","🌼","🌷","🍀","🌻","🪴","🌸"][i%8]}</span>`).join("");
  $("#stepsList").innerHTML=steps.length?steps.map((s,i)=>`<li><span>🌱 ${safeText(s.text)} <small>· ${safeText(s.date)}</small></span><button data-remove-step="${i}" aria-label="Remove step">×</button></li>`).join(""):'<li class="empty-state">Your first little step can go here.</li>';
  $$("[data-remove-step]").forEach(b=>b.addEventListener("click",()=>{steps.splice(Number(b.dataset.removeStep),1);store.set("steps",steps);renderSteps()}));
}
renderSteps();
$("#stepForm").addEventListener("submit",e=>{e.preventDefault();const value=$("#stepInput").value.trim();if(!value)return;steps.unshift({text:value,date:dateLabel()});store.set("steps",steps);$("#stepInput").value="";renderSteps();toast("A little step has been planted 🌱")});

let journals=store.get("journals",[]);
function renderJournals(){
  $("#journalEntries").innerHTML=journals.length?journals.slice(0,5).map((j,i)=>`<div class="entry-item"><b>${safeText(j.date)}</b><p>${safeText(j.text.slice(0,180))}${j.text.length>180?"…":""}</p><button data-delete-journal="${i}" class="text-button">Delete page</button></div>`).join(""):"Your saved pages will appear here.";
  $$("[data-delete-journal]").forEach(b=>b.addEventListener("click",()=>{journals.splice(Number(b.dataset.deleteJournal),1);store.set("journals",journals);renderJournals();toast("Page deleted from this browser.")}));
}
renderJournals();
$("#saveJournal").addEventListener("click",()=>{const text=$("#journalText").value.trim();if(!text){toast("Write a little something first, if you'd like.");return}journals.unshift({date:dateLabel(),text});store.set("journals",journals);$("#journalText").value="";$("#journalStatus").textContent="Your page is saved on this device.";renderJournals();toast("Your page is saved ✧")});

let letters=store.get("letters",[]);
function renderLetters(){
  $("#lettersList").innerHTML=letters.length?letters.map((l,i)=>`<article class="letter-item"><h4>${safeText(l.title)}</h4><p>${safeText(l.text)}</p><button data-delete-letter="${i}">Remove letter</button></article>`).join(""):"";
  $$("[data-delete-letter]").forEach(b=>b.addEventListener("click",()=>{letters.splice(Number(b.dataset.deleteLetter),1);store.set("letters",letters);renderLetters();toast("Letter removed.")}));
}
renderLetters();
$("#letterForm").addEventListener("submit",e=>{e.preventDefault();const title=$("#letterTitle").value.trim(),text=$("#letterText").value.trim();if(!title||!text){toast("Add a title and a few words first.");return}letters.unshift({title,text});store.set("letters",letters);e.target.reset();renderLetters();toast("A kind reminder saved for later ✉")});

const gamePanel=$("#gamePanel"),gameContent=$("#gameContent");
function openGame(name){gamePanel.hidden=false;gamePanel.scrollIntoView({behavior:"smooth",block:"center"});gameContent.innerHTML="";if(name==="breath")breathingGame();if(name==="fireflies")fireflyGame();if(name==="memory")memoryGame();if(name==="jar")jarGame();if(name==="word")wordGame();if(name==="notice")noticeGame()}
$$("[data-game]").forEach(b=>b.addEventListener("click",()=>openGame(b.dataset.game)));
$("#closeGame").addEventListener("click",()=>{gamePanel.hidden=true;gameContent.innerHTML=""});

function breathingGame(){
 gameContent.innerHTML=`<div class="game-center"><p class="eyebrow">A MOMENT TO PAUSE</p><h3>Follow the floating leaf.</h3><p>Breathe in gently as it grows, then breathe out as it settles. Keep it comfortable—there's no need to force or hold your breath.</p><div class="breath-orb" id="breathOrb">Ready?</div><p id="breathText">Choose start when you're ready.</p><button class="game-action" id="breathStart">Start gentle rhythm</button></div>`;
 let timer=null,phase=0;const orb=$("#breathOrb"),label=$("#breathText"),btn=$("#breathStart");
 btn.onclick=()=>{if(timer){clearInterval(timer);timer=null;btn.textContent="Start gentle rhythm";orb.classList.remove("expand");orb.textContent="Rest";label.textContent="You can stop whenever you like.";return}
   const phases=[["Breathe in",true],["Breathe out",false]];function tick(){const p=phases[phase%2];label.textContent=p[0]+" · at your own comfortable pace";orb.textContent=p[0];orb.classList.toggle("expand",p[1]);phase++}tick();timer=setInterval(tick,4000);btn.textContent="Pause"};
}
function fireflyGame(){
 gameContent.innerHTML=`<div class="game-center"><p class="eyebrow">A LITTLE MOMENT OF PLAY</p><h3>Catch the fireflies.</h3><p>Tap as many glowing fireflies as you can. There is no high score to beat—just play for a moment.</p><div class="firefly-field" id="fireflyField"></div><p id="flyScore">Fireflies noticed: 0</p><button class="game-action" id="flyStart">Start</button></div>`;
 let count=0,interval=null;const field=$("#fireflyField"),score=$("#flyScore"),start=$("#flyStart");
 start.onclick=()=>{clearInterval(interval);count=0;score.textContent="Fireflies noticed: 0";field.innerHTML="";start.textContent="Restart";function spawn(){const f=document.createElement("button");f.className="firefly";f.textContent="✦";f.style.left=(5+Math.random()*85)+"%";f.style.top=(8+Math.random()*72)+"%";f.onclick=()=>{count++;score.textContent="Fireflies noticed: "+count;f.remove()};field.append(f);setTimeout(()=>f.remove(),1500)}spawn();interval=setInterval(spawn,700);setTimeout(()=>{clearInterval(interval);toast("That was a little moment just for you ✨")},15000)};
}
function memoryGame(){
 const symbols=["🌼","🍃","🌙","🦋","🌼","🍃","🌙","🦋"];for(let i=symbols.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[symbols[i],symbols[j]]=[symbols[j],symbols[i]]}
 gameContent.innerHTML=`<div class="game-center"><p class="eyebrow">A SMALL PUZZLE</p><h3>Find the garden pairs.</h3><p>Turn over two cards at a time and find the matching symbols.</p><div class="pair-grid" id="pairGrid"></div><p id="pairStatus">Pairs found: 0 / 4</p><button class="game-action" id="pairAgain">Shuffle again</button></div>`;
 let first=null,lock=false,matched=0;const grid=$("#pairGrid"),status=$("#pairStatus");
 symbols.forEach((symbol,i)=>{const b=document.createElement("button");b.className="pair-tile";b.textContent="✧";b.dataset.symbol=symbol;b.dataset.index=i;b.onclick=()=>{if(lock||b.classList.contains("revealed"))return;b.textContent=symbol;b.classList.add("revealed");if(!first){first=b;return}if(first.dataset.symbol===b.dataset.symbol){matched++;first=null;status.textContent=`Pairs found: ${matched} / 4`;if(matched===4)status.textContent="All pairs found. Lovely little work."; }else{lock=true;const old=first;first=null;setTimeout(()=>{old.textContent="✧";b.textContent="✧";old.classList.remove("revealed");b.classList.remove("revealed");lock=false},750)}};grid.append(b)});
 $("#pairAgain").onclick=()=>memoryGame();
}
function jarGame(){
 gameContent.innerHTML=`<div class="game-center"><p class="eyebrow">ONE GOOD THING</p><h3>Put a little light in the jar.</h3><p>It doesn't have to be a big achievement. Maybe a warm cup of tea, a funny moment, or simply making it through a busy day.</p><form class="jar-form" id="jarForm"><input class="game-input" id="jarInput" maxlength="120" placeholder="One small good thing..." required><button class="game-action">Add to jar</button></form><div id="jarList"></div></div>`;
 let items=store.get("jar",[]);const render=()=>$("#jarList").innerHTML=items.map(x=>`<p>✧ ${safeText(x)}</p>`).join("");render();
 $("#jarForm").onsubmit=e=>{e.preventDefault();const v=$("#jarInput").value.trim();if(v){items.unshift(v);store.set("jar",items);$("#jarInput").value="";render();toast("A little good thing has been kept.")}};
}
function wordGame(){
 const words=["Patience","Courage","Rest","Hope","Curiosity","Kindness","Steadiness","Possibility","Enough","Begin"];
 gameContent.innerHTML=`<div class="game-center"><p class="eyebrow">WORD GARDEN</p><h3>Choose a word to carry.</h3><p>Pick whichever word feels kind or useful today. You can choose a different one another day.</p><div class="word-options">${words.map(w=>`<button data-word="${w}">${w}</button>`).join("")}</div><p id="chosenWord"></p></div>`;
 $$("[data-word]").forEach(b=>b.onclick=()=>{$$("#gameContent [data-word]").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");$("#chosenWord").textContent=`Today, let “${b.dataset.word}” be enough.`});
}
function noticeGame(){
 const items=["Something you can see that is green","A sound in the distance","Something that feels comfortable","A shape or pattern around you","One thing you appreciate about this moment"];
 gameContent.innerHTML=`<div class="game-center"><p class="eyebrow">COME BACK TO THIS MOMENT</p><h3>Notice five little things.</h3><p>Take your time. Look around gently. You don't need to rush or get every box checked.</p><div class="notice-list">${items.map(x=>`<label><input type="checkbox"> ${x}</label>`).join("")}</div><p id="noticeCount">0 of 5 noticed</p></div>`;
 $$("#gameContent input[type=checkbox]").forEach(c=>c.onchange=()=>{const n=$$("#gameContent input:checked").length;$("#noticeCount").textContent=`${n} of 5 noticed`;if(n===5)toast("You made a little space for this moment.")});
}

// Privacy dialog: footer link opens it without adding another navigation page.
const privacyLink=$('footer a[href="#privacy"]');
privacyLink.addEventListener("click",e=>{e.preventDefault();$("#privacyDialog").showModal()});
$("#closePrivacy").onclick=()=>$("#privacyDialog").close();
$("#privacyOkay").onclick=()=>$("#privacyDialog").close();
