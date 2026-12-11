const $ = (id) => document.getElementById(id);
const screens = ["homeScreen","worldScreen","gameScreen","resultScreen"];
let lang = "en", soundOn = true, currentWorld = "abc", round = 0, correctCount = 0;
let stars = Number(localStorage.getItem("littleExplorerStars") || 0);
let audioCtx = null;

const translations = {
 en:{welcome:"A LITTLE WORLD OF BIG DISCOVERIES",tagline:"Learn, Play & Explore!",intro:"Come along on a colourful learning adventure. Are you ready, little explorer?",play:"Let's Play!",how:"How to Play",reset:"Reset Stars",starsCollected:"stars collected",age:"Made for little learners aged 4–6",home:"Home",chooseAdventure:"CHOOSE YOUR ADVENTURE",pickWorld:"Which world shall we explore?",abcSub:"Letters & words",numSub:"Count & learn",animalSub:"Meet the animals",colourSub:"Colours & shapes",explore:"Explore →",worldNote:"Choose a world, complete a little challenge and earn stars!",worlds:"Worlds",wellDone:"Wonderful work!",totalStars:"total stars",playAgain:"Play Again",backWorlds:"Back to Worlds",howTitle:"How to Play",how1:"Choose one of the four learning worlds.",how2:"Read or listen to the question.",how3:"Tap the answer you think is correct.",how4:"Collect stars and have fun learning!",correct:"Amazing! That's correct! ⭐",wrong:"Good try! Let's try again. 💛",finished:"You completed this world! You earned {n} stars.",hint:"Tap the correct answer.",challenge:"CHALLENGE"},
 bm:{welcome:"DUNIA KECIL PENUH PENEMUAN",tagline:"Belajar, Bermain & Teroka!",intro:"Jom sertai pengembaraan pembelajaran yang berwarna-warni. Adik sudah bersedia, explorer kecil?",play:"Jom Bermain!",how:"Cara Bermain",reset:"Set Semula Bintang",starsCollected:"bintang dikumpul",age:"Direka untuk kanak-kanak berumur 4–6 tahun",home:"Laman Utama",chooseAdventure:"PILIH PENGEMBARAAN",pickWorld:"Dunia mana kita nak teroka?",abcSub:"Huruf & perkataan",numSub:"Kira & belajar",animalSub:"Kenali haiwan",colourSub:"Warna & bentuk",explore:"Teroka →",worldNote:"Pilih dunia, selesaikan cabaran dan kumpul bintang!",worlds:"Dunia",wellDone:"Hebat sekali!",totalStars:"jumlah bintang",playAgain:"Main Lagi",backWorlds:"Kembali ke Dunia",howTitle:"Cara Bermain",how1:"Pilih satu daripada empat dunia pembelajaran.",how2:"Baca atau dengar soalan.",how3:"Tekan jawapan yang adik rasa betul.",how4:"Kumpul bintang sambil belajar!",correct:"Bagus! Jawapan betul! ⭐",wrong:"Cuba lagi! Adik boleh buat! 💛",finished:"Adik sudah habiskan dunia ini! Adik dapat {n} bintang.",hint:"Tekan jawapan yang betul.",challenge:"CABARAN"}
};

const worlds = {
 abc:{name:"ABC Garden",icon:"🔤",rounds:[
  {q:{en:"Which letter does Apple start with?",bm:"Apel bermula dengan huruf apa?"},visual:"🍎",a:["A","B","C"],correct:"A"},
  {q:{en:"Find the letter B",bm:"Cari huruf B"},visual:"🦋",a:["D","B","P"],correct:"B"},
  {q:{en:"Which letter does Cat start with?",bm:"Cat bermula dengan huruf apa?"},visual:"🐱",a:["K","S","C"],correct:"C"},
  {q:{en:"Find the letter D",bm:"Cari huruf D"},visual:"🐶",a:["D","O","G"],correct:"D"},
  {q:{en:"Which letter does Elephant start with?",bm:"Elephant bermula dengan huruf apa?"},visual:"🐘",a:["F","E","L"],correct:"E"}]},
 numbers:{name:"Number Valley",icon:"🔢",rounds:[
  {q:{en:"How many apples can you see?",bm:"Ada berapa biji epal?"},visual:"🍎 🍎",a:["1","2","3"],correct:"2"},
  {q:{en:"Count the stars",bm:"Kira bintang"},visual:"⭐ ⭐ ⭐",a:["2","3","4"],correct:"3"},
  {q:{en:"What comes after 4?",bm:"Nombor selepas 4 ialah?"},visual:"4️⃣ ❓",a:["3","5","6"],correct:"5"},
  {q:{en:"How many flowers?",bm:"Ada berapa bunga?"},visual:"🌸 🌸 🌸 🌸",a:["3","4","5"],correct:"4"},
  {q:{en:"Find number 1",bm:"Cari nombor 1"},visual:"🎈",a:["2","1","3"],correct:"1"}]},
 animals:{name:"Animal Forest",icon:"🦁",rounds:[
  {q:{en:"Which animal says 'Moo'?",bm:"Haiwan apa berbunyi 'Moo'?"},visual:"🐮",a:["🐱 Cat","🐮 Cow","🐶 Dog"],correct:"🐮 Cow"},
  {q:{en:"Which animal can hop?",bm:"Haiwan apa boleh melompat?"},visual:"🌳",a:["🐰 Rabbit","🐟 Fish","🐘 Elephant"],correct:"🐰 Rabbit"},
  {q:{en:"Which animal lives in water?",bm:"Haiwan apa tinggal di air?"},visual:"💦",a:["🦁 Lion","🐵 Monkey","🐟 Fish"],correct:"🐟 Fish"},
  {q:{en:"Which animal is very tall?",bm:"Haiwan apa sangat tinggi?"},visual:"🌿",a:["🐸 Frog","🦒 Giraffe","🐔 Hen"],correct:"🦒 Giraffe"},
  {q:{en:"Which animal gives us eggs?",bm:"Haiwan apa menghasilkan telur?"},visual:"🥚",a:["🐔 Hen","🐱 Cat","🐴 Horse"],correct:"🐔 Hen"}]},
 colours:{name:"Colour Island",icon:"🎨",rounds:[
  {q:{en:"Find the RED colour",bm:"Cari warna MERAH"},visual:"❤️",a:["🟢","🔴","🔵"],correct:"🔴"},
  {q:{en:"Which shape is a CIRCLE?",bm:"Bentuk yang manakah BULATAN?"},visual:"⭕",a:["🔺 Triangle","🟦 Square","⭕ Circle"],correct:"⭕ Circle"},
  {q:{en:"Find the YELLOW colour",bm:"Cari warna KUNING"},visual:"🌞",a:["🟡","🟣","🟤"],correct:"🟡"},
  {q:{en:"Which shape has 3 sides?",bm:"Bentuk yang mempunyai 3 sisi?"},visual:"📐",a:["🟦 Square","🔺 Triangle","⚪ Circle"],correct:"🔺 Triangle"},
  {q:{en:"Find the BLUE colour",bm:"Cari warna BIRU"},visual:"🌊",a:["🟠","🔵","🟢"],correct:"🔵"}]}
};

function showScreen(id){screens.forEach(s=>$(s).classList.toggle("hidden",s!==id));window.scrollTo(0,0)}
function t(key){return translations[lang][key] || key}
function updateStars(){$("homeStars").textContent=stars;$("worldStars").textContent=stars;$("gameStars").textContent=stars;$("resultTotal").textContent=stars;localStorage.setItem("littleExplorerStars",String(stars))}
function applyLanguage(){
 document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translations[lang][key])el.textContent=translations[lang][key]});
 document.querySelectorAll(".lang-btn").forEach(b=>b.classList.toggle("active",b.dataset.lang===lang));
 if(!$("gameScreen").classList.contains("hidden"))renderRound();
}
function beep(freq=600,duration=.12){if(!soundOn)return;try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.connect(g);g.connect(audioCtx.destination);o.frequency.value=freq;g.gain.setValueAtTime(.07,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.start();o.stop(audioCtx.currentTime+duration)}catch(e){}}
function startWorld(id){currentWorld=id;round=0;correctCount=0;$("gameWorldName").textContent=worlds[id].name;$("gameIcon").textContent=worlds[id].icon;showScreen("gameScreen");renderRound()}
function renderRound(){
 const data=worlds[currentWorld].rounds[round];if(!data)return;
 $("roundLabel").textContent=`${t("challenge")} ${round+1} / ${worlds[currentWorld].rounds.length}`;
 $("question").textContent=data.q[lang];$("questionHint").textContent=t("hint");$("promptVisual").textContent=data.visual;
 $("progressFill").style.width=((round)/worlds[currentWorld].rounds.length*100)+"%";
 $("feedback").textContent="";const grid=$("answerGrid");grid.innerHTML="";
 data.a.forEach(answer=>{const b=document.createElement("button");b.className="answer-btn";b.textContent=answer;b.addEventListener("click",()=>chooseAnswer(answer,b));grid.appendChild(b)});
}
function chooseAnswer(answer,button){
 const data=worlds[currentWorld].rounds[round];if(button.disabled)return;
 if(answer===data.correct){document.querySelectorAll(".answer-btn").forEach(b=>b.disabled=true);correctCount++;stars++;updateStars();beep(820,.18);$("feedback").textContent=t("correct");$("progressFill").style.width=((round+1)/worlds[currentWorld].rounds.length*100)+"%";setTimeout(()=>{round++;if(round>=worlds[currentWorld].rounds.length)finishWorld();else renderRound()},950)}
 else{beep(220,.2);$("feedback").textContent=t("wrong");button.animate([{transform:"translateX(-5px)"},{transform:"translateX(5px)"},{transform:"translateX(0)"}],{duration:230})}
}
function finishWorld(){const n=correctCount;$("resultMessage").textContent=t("finished").replace("{n}",n);$("earnedStars").textContent="⭐".repeat(n)+"☆".repeat(5-n);updateStars();showScreen("resultScreen")}
$("playBtn").addEventListener("click",()=>{beep();showScreen("worldScreen")});
document.querySelectorAll("[data-world]").forEach(b=>b.addEventListener("click",()=>{beep();startWorld(b.dataset.world)}));
document.querySelectorAll("[data-go-home]").forEach(b=>b.addEventListener("click",()=>showScreen("homeScreen")));
$("worldBackBtn").addEventListener("click",()=>showScreen("worldScreen"));
$("againBtn").addEventListener("click",()=>startWorld(currentWorld));
$("worldsBtn").addEventListener("click",()=>showScreen("worldScreen"));
$("howBtn").addEventListener("click",()=>$("howDialog").showModal());
$("closeDialog").addEventListener("click",()=>$("howDialog").close());
$("resetBtn").addEventListener("click",()=>{if(confirm(lang==="en"?"Reset all collected stars?":"Set semula semua bintang?")){stars=0;updateStars();beep(400)}});
document.querySelectorAll(".lang-btn").forEach(b=>b.addEventListener("click",()=>{lang=b.dataset.lang;applyLanguage();beep()}));
$("soundToggle").addEventListener("click",()=>{soundOn=!soundOn;$("soundToggle").textContent=soundOn?"🔊":"🔇";if(soundOn)beep()});
updateStars();applyLanguage();
