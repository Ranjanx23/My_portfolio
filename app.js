const $=s=>document.querySelector(s)
const modal=$('dialog'), panel=$('section'), sound=$('#sound')
// The footer is the single source for profile URLs and usernames.
const profiles=[...document.querySelectorAll('.profiles a')].map(link=>{
 const handle=link.pathname.split('/').filter(Boolean).pop()
 link.title=link.textContent+' · @'+handle
 link.setAttribute('aria-label',link.title)
 return '<a class="profile" target="_blank" rel="noopener" href="'+link.href+'">'+link.innerHTML+'<span>@'+handle+' ↗</span></a>'
})
const pages={
 about:['About me',`<p>I'm Ranjan Kumar Sahu, also known as Yug. I study computer science at Bosscoder School of Technology in Bengaluru.</p><p>I build interactive websites and practise data structures in Java. One of my projects, TouchGrass AI, gives me a reason to step away from the screen.</p><a href="#projects">Explore my projects →</a>`],
 projects:['Projects',[
 ['touchgrass-ai','TouchGrass AI','A local AI app that turns screen breaks into outdoor missions with a timer and XP.'],
 ['JAVA_LAB_QUESTIONS','Java Lab','My Java implementations of data structures, including doubly linked lists.'],
 ['web_dev_assignment','Web Lab','Responsive layouts and front-end exercises in HTML and CSS.'],
 ['Ranjanx23','YUG on GitHub','The pixel-art profile that inspired this portfolio.']
 ].map(([repo,name,desc])=>`<a target="_blank" rel="noopener" href="https://github.com/Ranjanx23/${repo}">${name} ↗<span>${desc}</span></a>`).join('')],
 skills:['Skills',`<article>Java & DSA<span>Arrays, recursion, linked lists, stacks and sorting</span></article><article>Web development<span>HTML, CSS Grid, Flexbox, JavaScript, Node.js and Express</span></article><article>Tools<span>Git, GitHub and Ollama</span></article><article>Agentic AI<span>Python, prompting and tool calling</span></article><a href="#contact">Coding profiles ↗</a>`],
 contact:['Player links',`<p>Find my code, follow my practice or message me on LinkedIn.</p>`+profiles.join('')],
 game:['Star Rush',`<p>Tap the moving star as many times as you can in 15 seconds.</p><p id="score" role="status"></p><div id="arena"><button class="btn" id="start">Start</button></div>`]
}
let audio,enabled=false,timer,best=0
try{best=Number(localStorage.getItem('rushBest'))||0}catch{}
function beep(hz){
 if(!enabled||!window.AudioContext)return
 audio??=new AudioContext()
 const wave=audio.createOscillator(), gain=audio.createGain()
 wave.type='square';wave.frequency.value=hz
 wave.connect(gain).connect(audio.destination)
 gain.gain.value=.035
 gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.09)
 wave.start();wave.stop(audio.currentTime+.1)
}
sound.onclick=()=>{
 enabled=!enabled;sound.setAttribute('aria-pressed',enabled)
 $('#waves').setAttribute('d',enabled?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
 beep(700)
}
function game(){
 const arena=$('#arena'), score=$('#score')
 function ready(){
  $('#start').onclick=()=>{
   let points=0,end=performance.now()+15000
   arena.innerHTML='<button aria-label="Catch star" id="star">★</button>'
   const star=$('#star')
   function move(){
    star.style.left=30+Math.random()*(arena.clientWidth-60)+'px'
    star.style.top=30+Math.random()*(arena.clientHeight-60)+'px'
   }
   function tick(){
    const left=Math.ceil((end-performance.now())/1000)
    if(left>0){score.textContent='Stars '+points+'  |  '+left+'s  |  Best '+best;return}
    clearInterval(timer);best=Math.max(points,best)
    try{localStorage.setItem('rushBest',best)}catch{}
    score.textContent='Time up! Stars '+points+'  |  Best '+best
    arena.innerHTML='<button class="btn" id="start">Play again</button>';ready()
   }
   star.onclick=()=>{if(performance.now()<end){points++;beep(800);move()}tick()}
   move();tick();timer=setInterval(tick,150)
  }
 }
 score.textContent='Best '+best;ready()
}
function route(){
 clearInterval(timer)
 const key=location.hash.slice(1),open=Object.hasOwn(pages,key)
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===(open?'#'+key:'#home')))
 if(!open){modal.close();return}
 $('#title').textContent=pages[key][0];panel.innerHTML=pages[key][1]
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 if(key==='game')game()
 beep(490)
}
function closePage(){history.replaceState(null,'','#home');route()}
$('#close').onclick=closePage
modal.oncancel=closePage
modal.onclick=e=>{if(e.target===modal&&!modal.matches(':hover'))closePage()}
window.onhashchange=route;route()
const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Kolkata'})
function updateClock(){$('time').textContent=clock.format(new Date())+' IST'}
updateClock();setInterval(updateClock,10000)
