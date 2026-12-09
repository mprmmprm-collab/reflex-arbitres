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
{title:'Compétitions IHF',desc:'Équipes nationales et événements internationaux',url:'https://www.ihf.info/',page:'competitions'},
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
{q:'Un joueur entre dans la zone et en tire un avantage. Quelle démarche adopter ?',a:['Appliquer automatiquement une sanction sans analyser la situation.','Qualifier les faits et appliquer la règle correspondant à la situation.','Attendre la réaction du banc.'],c:1,e:'Observe les faits, qualifie la situation, puis applique la règle et les consignes en vigueur.'},
{q:'Quelle source consulter pour une adaptation propre à une compétition française ?',a:['Le règlement officiel de la compétition et les consignes de l’organisateur.','Un ancien message sur un réseau social.','Une vidéo sortie de son contexte.'],c:0,e:'Les textes officiels applicables à la catégorie et à la compétition font référence.'},
{q:'Après un match, tu hésites sur une décision. Quelle démarche est la plus formatrice ?',a:['Ne plus revenir sur la situation.','Vérifier le texte et en discuter avec un formateur ou ta commission.','Garder uniquement l’avis du public.'],c:1,e:'La progression repose sur l’analyse, les textes et l’échange avec l’encadrement arbitral.'}
];let qi=0,answered=false;
function renderQuiz(){const q=questions[qi];$('#quizStep').textContent='QUESTION '+String(qi+1).padStart(2,'0')+' / '+String(questions.length).padStart(2,'0');$('#quizQuestion').textContent=q.q;$('#quizFeedback').textContent='';$('#quizNext').hidden=true;answered=false;const box=$('#quizAnswers');box.innerHTML='';q.a.forEach((answer,i)=>{const b=document.createElement('button');b.className='quiz-answer';b.type='button';b.textContent=String.fromCharCode(65+i)+'. '+answer;b.addEventListener('click',()=>{if(answered)return;answered=true;[...box.children].forEach(x=>x.disabled=true);if(i===q.c)b.classList.add('correct');else{b.classList.add('wrong');box.children[q.c].classList.add('correct')}$('#quizFeedback').textContent=q.e;$('#quizNext').hidden=false});box.appendChild(b)})}
$('#quizNext').addEventListener('click',()=>{qi=(qi+1)%questions.length;renderQuiz()});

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

renderProfile();applyCompetitionFilters();renderQuiz();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));