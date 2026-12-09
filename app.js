const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>[...root.querySelectorAll(s)];
const pageNames=['accueil','competitions','medias','arbitrage'];let currentPage='accueil';
function showPage(name,{push=true,scroll=true}={}){const page=pageNames.includes(name)?name:'accueil';currentPage=page;$$('.page').forEach(el=>el.classList.toggle('active',el.dataset.page===page));$$('.nav-link').forEach(el=>{const active=el.dataset.page===page;el.classList.toggle('active',active);if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});$('#mainNav').classList.remove('open');$('#menuToggle').setAttribute('aria-expanded','false');if(push)history.pushState({page},'', '#'+page);if(scroll)window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
const initial=location.hash.slice(1);showPage(pageNames.includes(initial)?initial:'accueil',{push:false,scroll:false});
$$('[data-page]').forEach(link=>link.addEventListener('click',e=>{const name=link.dataset.page;if(!name)return;e.preventDefault();if(name!==currentPage)showPage(name)}));
window.addEventListener('popstate',()=>showPage(location.hash.slice(1),{push:false,scroll:false}));
$('#menuToggle').addEventListener('click',()=>{const open=$('#mainNav').classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(open))});
const searchPanel=$('#searchPanel'),searchInput=$('#globalSearch'),searchResults=$('#searchResults');
function normalize(s){return(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr')}
const searchItems=[
{title:'Daikin StarLigue',desc:'Championnat masculin français · calendrier, résultats, statistiques',url:'https://www.lnh.fr/competitions/starligue',page:'competitions'},
{title:'ProLigue',desc:'Deuxième division masculine française',url:'https://www.lnh.fr/',page:'competitions'},
{title:'Ligue Butagaz Énergie',desc:'Championnat féminin français',url:'https://www.ffhandball.fr/',page:'competitions'},
{title:'Championnats territoriaux',desc:'Ligues régionales, comités départementaux et championnats jeunes',url:'https://www.ffhandball.fr/',page:'competitions'},
{title:'EHF Champions League masculine',desc:'Compétition européenne de clubs',url:'https://www.eurohandball.com/en/competitions/men/ehf-champions-league/',page:'competitions'},
{title:'EHF Champions League féminine',desc:'Compétition européenne féminine',url:'https://www.eurohandball.com/en/competitions/women/ehf-champions-league/',page:'competitions'},
{title:'Compétitions IHF',desc:'Équipes nationales et événements internationaux',url:'https://www.ihf.info/competitions',page:'competitions'},
{title:'Coupe de France',desc:'Compétitions fédérales à élimination directe',url:'https://www.ffhandball.fr/',page:'competitions'},
{title:'Championnats nationaux fédéraux',desc:'Divisions nationales et compétitions fédérales',url:'https://www.ffhandball.fr/',page:'competitions'},
{title:'EHF European League',desc:'Compétitions européennes de clubs',url:'https://www.eurohandball.com/',page:'competitions'},
{title:'Championnats du monde IHF',desc:'Tournois internationaux des équipes nationales',url:'https://www.ihf.info/competitions',page:'competitions'},
{title:'HandballTV',desc:'Directs, replays, résumés, highlights et magazines',url:'https://www.handballtv.fr/home-static',page:'medias'},
{title:'Règlements FFHandball',desc:'Textes officiels et documents fédéraux',url:'https://www.ffhandball.fr/vie-federale/documentation/reglements/',page:'arbitrage'},
{title:'Formation et arbitrage',desc:'Ressources fédérales pour les arbitres',url:'https://www.ffhandball.fr/',page:'arbitrage'},
{title:'Règles internationales IHF',desc:'Règles du jeu et ressources internationales',url:'https://www.ihf.info/',page:'arbitrage'},
{title:'EHF',desc:'Fédération européenne de handball',url:'https://www.eurohandball.com/',page:'medias'},
{title:'LNH',desc:'Calendriers, résultats, classements et statistiques',url:'https://www.lnh.fr/',page:'competitions'},
{title:'FFHandball',desc:'Fédération française, territoires et compétitions',url:'https://www.ffhandball.fr/',page:'competitions'}
];
function renderSearch(){const q=normalize(searchInput.value.trim());searchResults.innerHTML='';if(!q){$('#searchHint').textContent='Exemples : StarLigue, EHF, arbitrage, HandballTV.';return}const results=searchItems.filter(item=>normalize(item.title+' '+item.desc).includes(q));$('#searchHint').textContent=results.length+' résultat(s)';if(!results.length){searchResults.innerHTML='<p class="search-help">Aucun résultat. Essaie un autre terme ou une autre orthographe.</p>';return}results.slice(0,8).forEach(item=>{const a=document.createElement('a');a.className='search-result';a.href=item.url;a.target='_blank';a.rel='noopener';a.innerHTML='<span><b></b><small></small></span><i>↗</i>';a.querySelector('b').textContent=item.title;a.querySelector('small').textContent=item.desc;a.addEventListener('click',()=>closeSearch());searchResults.appendChild(a)})}
function openSearch(){searchPanel.hidden=false;$('#searchToggle').setAttribute('aria-expanded','true');searchInput.value='';renderSearch();setTimeout(()=>searchInput.focus(),0)}
function closeSearch(){searchPanel.hidden=true;$('#searchToggle').setAttribute('aria-expanded','false');$('#searchToggle').focus()}
$('#searchToggle').addEventListener('click',()=>searchPanel.hidden?openSearch():closeSearch());$('#closeSearch').addEventListener('click',closeSearch);searchInput.addEventListener('input',renderSearch);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!searchPanel.hidden)closeSearch()});document.addEventListener('click',e=>{if(!searchPanel.hidden&&!searchPanel.contains(e.target)&&!$('#searchToggle').contains(e.target))searchPanel.hidden=true});
const storageKey='reflex.preferences.v4';let prefs={name:'',favorites:[]};
try{const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');prefs={...prefs,...saved};if(!Array.isArray(prefs.favorites))prefs.favorites=[]}catch(e){}
function savePrefs(){try{localStorage.setItem(storageKey,JSON.stringify(prefs))}catch(e){toast('Le stockage local est indisponible sur cet appareil.')}}
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2300)}
function renderProfile(){const label=prefs.name?prefs.name:'Mon espace';$('#profileLabel').textContent=label;$('#profileInitial').textContent=(prefs.name||'G').trim().charAt(0).toUpperCase();$('#profileName').value=prefs.name||'';$('#favoriteCount').textContent=prefs.favorites.length;$$('[data-favorite]').forEach(btn=>{const active=prefs.favorites.includes(btn.dataset.favorite);btn.setAttribute('aria-pressed',String(active));btn.textContent=active?'★':'☆';btn.setAttribute('aria-label',(active?'Retirer ':'Ajouter ')+btn.closest('.competition-card').dataset.title+' '+(active?'des':'aux')+' favoris')})}
function applyCompetitionFilters(){const region=$('#regionFilters .active')?.dataset.region||'all';const gender=$('#genderFilters .active')?.dataset.gender||'all';const onlyFav=$('#favoritesOnly').getAttribute('aria-pressed')==='true';let count=0;$$('.competition-card').forEach(card=>{const visible=(region==='all'||card.dataset.region===region)&&(gender==='all'||card.dataset.gender===gender)&&(!onlyFav||prefs.favorites.includes(card.querySelector('[data-favorite]').dataset.favorite));card.hidden=!visible;if(visible)count++});$('#competitionCount').textContent=count+' compétition'+(count>1?'s':'')+' affichée'+(count>1?'s':'');$('#emptyCompetitions').hidden=count!==0;$('#favoriteCount').textContent=prefs.favorites.length}
$('#regionFilters').addEventListener('click',e=>{const b=e.target.closest('[data-region]');if(!b)return;$$('[data-region]', $('#regionFilters')).forEach(x=>x.classList.toggle('active',x===b));applyCompetitionFilters()});
$('#genderFilters').addEventListener('click',e=>{const b=e.target.closest('[data-gender]');if(!b)return;$$('[data-gender]', $('#genderFilters')).forEach(x=>x.classList.toggle('active',x===b));applyCompetitionFilters()});
$('#favoritesOnly').addEventListener('click',()=>{const active=$('#favoritesOnly').getAttribute('aria-pressed')!=='true';$('#favoritesOnly').setAttribute('aria-pressed',String(active));$('#favoritesOnly').firstChild.textContent=active?'★ Mes favoris ':'☆ Mes favoris ';applyCompetitionFilters();if(active&&!prefs.favorites.length)toast('Ajoute d’abord une compétition avec ☆.')});
$('#competitionGrid').addEventListener('click',e=>{const btn=e.target.closest('[data-favorite]');if(!btn)return;e.preventDefault();e.stopPropagation();const id=btn.dataset.favorite;prefs.favorites=prefs.favorites.includes(id)?prefs.favorites.filter(x=>x!==id):[...prefs.favorites,id];savePrefs();renderProfile();applyCompetitionFilters();toast(prefs.favorites.includes(id)?'Ajouté à tes favoris.':'Retiré de tes favoris.')});
$('#resetFilters').addEventListener('click',()=>{$('#regionFilters [data-region="all"]').click();$('#genderFilters [data-gender="all"]').click();$('#favoritesOnly').setAttribute('aria-pressed','false');$('#favoritesOnly').firstChild.textContent='☆ Mes favoris ';applyCompetitionFilters()});
const profileDialog=$('#profileDialog');$('#profileBtn').addEventListener('click',()=>{renderProfile();profileDialog.showModal();document.body.classList.add('dialog-open')});profileDialog.addEventListener('close',()=>document.body.classList.remove('dialog-open'));
$('#profileForm').addEventListener('submit',e=>{if(e.submitter?.id==='saveProfile'||!e.submitter){e.preventDefault();prefs.name=$('#profileName').value.trim().slice(0,24);savePrefs();renderProfile();profileDialog.close();toast('Préférences enregistrées sur cet appareil.')}});
$('#resetLocal').addEventListener('click',()=>{prefs={name:'',favorites:[]};savePrefs();renderProfile();applyCompetitionFilters();profileDialog.close();toast('Préférences locales effacées.')});
const questions=[
{q:'Sur une action litigieuse, quel est le premier réflexe ?',a:['Réagir au bruit du public.','Observer précisément les faits et leurs conséquences.','Regarder uniquement le joueur qui tombe.'],c:1,e:'La décision doit partir de faits observés. Distingue ce que tu as vu de ce que tu supposes.'},
{q:'Avant une rencontre, quel document prime pour une adaptation propre à la compétition ?',a:['Le règlement applicable et les consignes officielles de l’organisateur.','Une ancienne fiche trouvée en ligne.','Les habitudes d’un autre championnat.'],c:0,e:'Vérifie toujours la version, la catégorie, la date d’application et le champ du règlement.'},
{q:'Tu hésites sur une situation de jet de 7 mètres. Quelle démarche est la plus solide ?',a:['Décider au hasard pour ne pas ralentir le jeu.','Reconstituer les faits, appliquer les critères du texte en vigueur et communiquer clairement.','Demander au public de trancher.'],c:1,e:'Ne mémorise pas une réponse isolée : identifie les critères réglementaires applicables à la situation.'},
{q:'Ton binôme a une meilleure ligne de vue sur une action. Que faut-il privilégier ?',a:['Une décision cohérente et une communication prévue entre arbitres.','Deux décisions contradictoires simultanées.','Ignorer systématiquement son partenaire.'],c:0,e:'La coopération repose sur des responsabilités partagées, des signaux convenus et une communication claire.'},
{q:'Un banc conteste vivement une décision. Quelle priorité conserver ?',a:['Répondre sur le même ton.','Rester calme, appliquer les procédures et garder le contrôle de la rencontre.','Modifier la décision pour apaiser le banc.'],c:1,e:'La gestion des bancs doit rester maîtrisée, proportionnée et conforme aux procédures officielles.'},
{q:'Tu as un doute après le match sur une sanction disciplinaire. Que faire ?',a:['Conclure à partir d’un souvenir imprécis.','Revoir les faits, consulter le texte à jour et demander un retour à un formateur si nécessaire.','Te fier uniquement aux commentaires en ligne.'],c:1,e:'Un débriefing utile distingue les faits, le fondement réglementaire et la qualité de la communication.'},
{q:'Pourquoi la position et le déplacement des arbitres sont-ils importants ?',a:['Pour être mieux placés afin d’observer les actions et les espaces utiles.','Pour suivre toujours le ballon des yeux sans regarder les joueurs.','Pour rester immobiles pendant toute la rencontre.'],c:0,e:'Le placement sert la qualité de l’observation : angle de vue, distance, partage des responsabilités et anticipation.'},
{q:'Une situation inhabituelle se produit et tu ne connais pas la consigne spécifique. Quelle attitude adopter ?',a:['Inventer une règle.','Appliquer le cadre réglementaire connu et suivre les procédures de la compétition.','Copier une décision vue dans un autre sport.'],c:1,e:'Ne crée pas de règle. Après la rencontre, vérifie le texte et demande une clarification à l’encadrement.'},
{q:'Quel est le meilleur objectif de débriefing ?',a:['« Être parfait la prochaine fois ».','« Travailler un point précis et observable lors de la prochaine rencontre ».','« Ne plus jamais siffler cette situation ».'],c:1,e:'Un objectif précis, réaliste et observable permet de mesurer les progrès.'},
{q:'Comment utiliser une vidéo pour progresser ?',a:['La regarder sans question précise.','Analyser une séquence, noter les faits observables et confronter son analyse au règlement.','Considérer qu’une vidéo courte donne toujours tout le contexte.'],c:1,e:'Une séquence peut manquer de contexte. Il faut vérifier l’angle, le début de l’action et le texte applicable.'}
];
let qi=0,answered=false,quizScore=0;
function renderQuiz(){const q=questions[qi];$('#quizStep').textContent='QUESTION '+String(qi+1).padStart(2,'0')+' / '+String(questions.length).padStart(2,'0')+' · SCORE '+quizScore;$('#quizQuestion').textContent=q.q;$('#quizFeedback').textContent='';$('#quizNext').hidden=true;$('#quizNext').textContent=qi===questions.length-1?'Recommencer →':'Question suivante →';answered=false;const box=$('#quizAnswers');box.innerHTML='';q.a.forEach((answer,i)=>{const b=document.createElement('button');b.className='quiz-answer';b.type='button';b.textContent=String.fromCharCode(65+i)+'. '+answer;b.addEventListener('click',()=>{if(answered)return;answered=true;[...box.children].forEach(x=>x.disabled=true);if(i===q.c){quizScore++;b.classList.add('correct')}else{b.classList.add('wrong');box.children[q.c].classList.add('correct')}$('#quizFeedback').textContent=q.e;$('#quizStep').textContent='QUESTION '+String(qi+1).padStart(2,'0')+' / '+String(questions.length).padStart(2,'0')+' · SCORE '+quizScore+'/'+(qi+1);$('#quizNext').hidden=false;if(qi===questions.length-1)$('#quizFeedback').textContent+=' Bilan : '+quizScore+' bonne(s) réponse(s) sur '+questions.length+'.';});box.appendChild(b)})}
$('#quizNext').addEventListener('click',()=>{if(qi===questions.length-1){qi=0;quizScore=0}else qi++;renderQuiz()});
function initMatchWorkbench(){
 const key='reflex.matchwork.v1';let saved={checks:{},notes:''};
 try{saved={...saved,...JSON.parse(localStorage.getItem(key)||'{}')}}catch(e){}
 const checks=$('[data-match-check]');
 checks.forEach(input=>{input.checked=Boolean(saved.checks?.[input.dataset.matchCheck]);input.addEventListener('change',persist)});
 const notes=$('#matchNotes');notes.value=saved.notes||'';
 function persist(){const checksState={};checks.forEach(input=>checksState[input.dataset.matchCheck]=input.checked);try{localStorage.setItem(key,JSON.stringify({checks:checksState,notes:notes.value}));$('#notesStatus').textContent='Enregistré sur cet appareil'}catch(e){$('#notesStatus').textContent='Stockage local indisponible'}updateProgress()}
 function updateProgress(){const done=checks.filter(x=>x.checked).length;$('#checkProgress').textContent=done+' / '+checks.length+' points vérifiés';$('#checkProgressBar').style.width=(done/checks.length*100)+'%'}
 notes.addEventListener('input',()=>{ $('#notesStatus').textContent='Modifications non enregistrées';persist()});
 $('#resetMatchChecks').addEventListener('click',()=>{checks.forEach(x=>x.checked=false);persist()});
 $('#clearMatchNotes').addEventListener('click',()=>{notes.value='';persist()});
 updateProgress();
}


/* Chaque grande carte ouvre une fiche REFLEX avant de proposer sa source externe. */
const detailDialog=$('#detailDialog');
function openDetail(data){
 if(!data||!data.title)return;
 $('#detailTitle').textContent=data.title;
 $('#detailEyebrow').textContent=data.category||'REFLEX / FICHE';
 $('#detailDescription').textContent=data.description||'Cette fiche rassemble les points d’entrée utiles. Les informations détaillées sont consultables auprès de la source officielle.';
 const img=$('#detailImage');
 if(data.image){img.src=data.image;img.alt=data.alt||data.title;img.hidden=false}else{img.removeAttribute('src');img.hidden=true}
 $('#detailMeta').textContent=data.note||'Données détaillées : consulte la source officielle. REFLEX ne publie pas de résultats non vérifiés.';
 const source=$('#detailSource');
 if(data.url){source.href=data.url;source.hidden=false}else{source.hidden=true}
 if(!detailDialog.open)detailDialog.showModal();
}
function cardDetail(link){
 const card=link.closest('.competition-card');
 const title=card?.dataset.title||link.querySelector('b,strong,h3')?.textContent?.replace(/\\s+/g,' ').trim()||link.closest('.media-feature,.referee-feature')?.querySelector('h2')?.textContent?.replace(/\\s+/g,' ').trim()||link.getAttribute('aria-label')||'Ressource handball';
 const description=card?.dataset.description||link.querySelector('small,p')?.textContent?.trim()||link.closest('.media-feature,.referee-feature')?.querySelector('p')?.textContent?.trim()||link.getAttribute('data-description')||'Accède aux informations, ressources et contenus associés à cette rubrique.';
 const image=link.querySelector('img')?.src||link.closest('.media-feature,.referee-feature')?.querySelector('img')?.src||'';
 const alt=link.querySelector('img')?.alt||'';
 const category=link.classList.contains('competition-open')?'COMPÉTITION':link.classList.contains('ref-card')?'ARBITRAGE':link.classList.contains('source-card')?'SOURCE OFFICIELLE':link.classList.contains('league-tile')?'COMPÉTITION':link.closest('#page-medias')?'MÉDIAS':'REFLEX / FICHE';
 return {title,description,image,alt,url:link.href,category,note:'Cette fiche ouvre la ressource officielle associée. Les calendriers, scores et statistiques sont consultés à la source et ne sont pas simulés dans REFLEX.'};
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a');
 if(!link||!link.href)return;
 if(link.target==='_blank'&&!link.matches('.competition-open,.league-tile,.source-card,.ref-card,.media-links a,.search-result,.dash-card.dash-main,.media-feature .btn,.referee-feature .btn'))return;
 if(link.matches('.competition-open,.league-tile,.source-card,.ref-card,.media-links a,.search-result')||link.matches('.dash-card.dash-main')||link.closest('.media-feature,.referee-feature')&&link.classList.contains('btn')){
  e.preventDefault();openDetail(cardDetail(link));
 }
});
$('#closeDetail').addEventListener('click',()=>detailDialog.close());
$('#detailBack').addEventListener('click',()=>detailDialog.close());
detailDialog.addEventListener('click',e=>{if(e.target===detailDialog)detailDialog.close()});

renderProfile();applyCompetitionFilters();renderQuiz();initMatchWorkbench();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));