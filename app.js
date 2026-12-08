const sports=[...document.querySelectorAll('.sport')];
let currentSport='Handball',qIndex=0,score=0;
const quiz={
 Handball:[
  {q:"En handball, un joueur fait plus de trois pas sans dribbler. Quelle est la décision de base ?",a:["Jet franc pour l’adversaire","But accordé","Remise en jeu pour son équipe"],c:0,e:"La règle des trois pas s’applique au joueur qui détient le ballon."},
  {q:"Un défenseur empêche irrégulièrement une occasion manifeste de but dans sa zone. Quelle sanction peut s’appliquer ?",a:["Simple avertissement uniquement","Jet de 7 mètres","Jet de coin"],c:1,e:"Une occasion manifeste de but empêchée irrégulièrement peut entraîner un jet de 7 mètres."},
  {q:"Quel est le meilleur réflexe avant de sanctionner une situation inhabituelle ?",a:["Se précipiter","Consulter les règles et le règlement applicables","Demander au public"],c:1,e:"La décision doit reposer sur les règles officielles et le règlement de la compétition."}
 ],
 Football:[
  {q:"Le ballon franchit entièrement la ligne de touche. Quelle reprise est normalement accordée ?",a:["Touche","Corner","Coup d’envoi"],c:0,e:"La remise en jeu se fait par une rentrée de touche, selon les règles applicables."}
 ],
 Basketball:[{q:"Combien de joueurs d’une même équipe sont normalement sur le terrain ?",a:["4","5","6"],c:1,e:"Une équipe de basketball joue normalement à cinq sur le terrain."}],
 Rugby:[{q:"Quelle est la valeur d’un essai en rugby à XV ?",a:["3 points","5 points","7 points"],c:1,e:"Un essai vaut cinq points en rugby à XV."}],
 Volleyball:[{q:"Combien de touches au maximum une équipe peut-elle effectuer pour renvoyer le ballon (hors bloc) ?",a:["Deux","Trois","Quatre"],c:1,e:"Une équipe dispose de trois touches au maximum, sans compter le contact du bloc."}]
};
function renderQuestion(){const list=quiz[currentSport]||quiz.Handball;const item=list[qIndex%list.length];document.getElementById('quizTitle').textContent='Quiz · '+currentSport;document.getElementById('questionCount').textContent=(qIndex+1)+' / '+list.length;document.getElementById('questionText').textContent=item.q;document.getElementById('feedback').textContent='';document.getElementById('nextQuestion').hidden=true;const box=document.getElementById('answers');box.innerHTML='';item.a.forEach((answer,i)=>{const b=document.createElement('button');b.className='answer';b.textContent=String.fromCharCode(65+i)+'. '+answer;b.onclick=()=>{[...box.children].forEach(x=>x.disabled=true);if(i===item.c){b.classList.add('correct');score++}else{b.classList.add('wrong');box.children[item.c].classList.add('correct')}document.getElementById('feedback').textContent=item.e;document.getElementById('nextQuestion').hidden=false};box.appendChild(b)});}
sports.forEach(btn=>btn.addEventListener('click',()=>{sports.forEach(x=>x.classList.remove('selected'));btn.classList.add('selected');currentSport=btn.dataset.sport;document.getElementById('rulesTitle').textContent='À retenir · '+currentSport;document.getElementById('quizTitle').textContent='Quiz · '+currentSport;}));
function openQuiz(){qIndex=0;renderQuestion();const p=document.getElementById('quizPanel');p.hidden=false;p.scrollIntoView({behavior:'smooth',block:'start'})}
document.getElementById('startQuiz').onclick=openQuiz;document.getElementById('navQuiz').onclick=(e)=>{e.preventDefault();openQuiz()};document.getElementById('goSports').onclick=()=>document.getElementById('sports').scrollIntoView({behavior:'smooth'});
document.getElementById('nextQuestion').onclick=()=>{const list=quiz[currentSport]||quiz.Handball;qIndex=(qIndex+1)%list.length;renderQuestion()};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
