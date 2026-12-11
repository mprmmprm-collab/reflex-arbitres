const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>[...root.querySelectorAll(s)];
const pageNames=['accueil','competitions','donnees','medias','arbitrage'];let currentPage='accueil';
function showPage(name,{push=true,scroll=true}={}){const page=pageNames.includes(name)?name:'accueil';currentPage=page;$$('.page').forEach(el=>el.classList.toggle('active',el.dataset.page===page));$$('.nav-link').forEach(el=>{const active=el.dataset.page===page;el.classList.toggle('active',active);if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});$('#mainNav').classList.remove('open');$('#menuToggle').setAttribute('aria-expanded','false');if(push)history.pushState({page},'', '#'+page);if(scroll)window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
const initial=location.hash.slice(1);showPage(pageNames.includes(initial)?initial:'accueil',{push:false,scroll:false});
$$('[data-page]').forEach(link=>link.addEventListener('click',e=>{const name=link.dataset.page;if(!name)return;e.preventDefault();if(name!==currentPage)showPage(name)}));
window.addEventListener('popstate',()=>showPage(location.hash.slice(1),{push:false,scroll:false}));
$('#menuToggle').addEventListener('click',()=>{const open=$('#mainNav').classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(open))});
const searchPanel=$('#searchPanel'),searchInput=$('#globalSearch'),searchResults=$('#searchResults');
function normalize(s){return(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr')}

const competitionProfiles=[
{key:'starligue',name:'Daikin StarLigue',category:'Masculin · professionnel',organizer:'Ligue Nationale de Handball (LNH)',scope:'Championnat national de première division masculine.',content:'Clubs engagés · calendrier · résultats · classement · statistiques · actualités',source:'https://www.lnh.fr/competitions/starligue',keywords:'france masculin professionnel lnh première division elite'},
{key:'proligue',name:'ProLigue',category:'Masculin · professionnel',organizer:'Ligue Nationale de Handball (LNH)',scope:'Championnat national de deuxième division masculine.',content:'Clubs engagés · calendrier · résultats · classement · statistiques · actualités',source:'https://www.lnh.fr/',keywords:'france masculin professionnel lnh deuxième division'},
{key:'lbe',name:'Ligue Butagaz Énergie',category:'Féminin · élite nationale',organizer:'Ligue Féminine de Handball / FFHandball',scope:'Championnat féminin de référence en France.',content:'Clubs · calendrier · résultats · classement · actualités',source:'https://www.ffhandball.fr/',keywords:'france féminin ligue féminine elite'},
{key:'territoires',name:'Championnats territoriaux',category:'Masculin, féminin et jeunes selon les épreuves',organizer:'Ligues régionales et comités départementaux, dans le cadre fédéral',scope:'Compétitions régionales et départementales, avec des formats et règlements qui dépendent du territoire et de la catégorie.',content:'Calendriers territoriaux · poules · classements · règlements locaux · désignations selon accès public',source:'https://www.ffhandball.fr/',keywords:'france région département comité jeunes adultes territorial'},
{key:'ehfclm',name:'EHF Champions League masculine',category:'Masculin · clubs européens',organizer:'European Handball Federation (EHF)',scope:'Compétition européenne majeure de clubs masculins.',content:'Groupes · calendrier · résultats · classement · statistiques · actualités',source:'https://www.eurohandball.com/en/competitions/men/ehf-champions-league/',keywords:'europe masculin clubs champions league ehf'},
{key:'ehfclw',name:'EHF Champions League féminine',category:'Féminin · clubs européens',organizer:'European Handball Federation (EHF)',scope:'Compétition européenne majeure de clubs féminins.',content:'Groupes · calendrier · résultats · classement · statistiques · actualités',source:'https://www.eurohandball.com/en/competitions/women/ehf-champions-league/',keywords:'europe féminin clubs champions league ehf women'},
{key:'ehfother',name:'EHF European League & European Cup',category:'Masculin et féminin · clubs européens',organizer:'European Handball Federation (EHF)',scope:'Autres compétitions européennes de clubs, avec des formats propres à chaque épreuve.',content:'Tirages · tours · calendrier · résultats · actualités',source:'https://www.eurohandball.com/',keywords:'europe ehf european league cup hommes femmes'},
{key:'ihf',name:'Compétitions IHF',category:'Sélections nationales · masculin et féminin',organizer:'International Handball Federation (IHF)',scope:'Compétitions internationales de sélections nationales et événements mondiaux.',content:'Tournois · qualifications · calendriers · résultats · classements · actualités',source:'https://www.ihf.info/competitions',keywords:'international monde ihf nations nationales mondial qualifications'}
];
function renderCompetitionProfiles(){
 const q=normalize($('#competitionIntelSearch').value);const root=$('#competitionIntelGrid');root.innerHTML='';
 const rows=competitionProfiles.filter(x=>normalize([x.name,x.category,x.organizer,x.scope,x.content,x.keywords].join(' ')).includes(q));
 rows.forEach(x=>{const card=document.createElement('article');card.className='intel-card';const top=document.createElement('div');top.className='intel-card-top';top.innerHTML='<span class="intel-status">SOURCE OFFICIELLE</span><span class="intel-key"></span>';top.querySelector('.intel-key').textContent=x.key.toUpperCase();const title=document.createElement('h3');title.textContent=x.name;const meta=document.createElement('p');meta.className='intel-category';meta.textContent=x.category;const org=document.createElement('p');org.className='intel-detail';org.innerHTML='<b>Organisateur</b>';org.append(' '+x.organizer);const scope=document.createElement('p');scope.className='intel-detail';scope.innerHTML='<b>Périmètre</b>';scope.append(' '+x.scope);const data=document.createElement('p');data.className='intel-detail';data.innerHTML='<b>Données à consulter</b>';data.append(' '+x.content);const link=document.createElement('a');link.className='intel-open';link.href=x.source;link.target='_blank';link.rel='noopener';link.textContent='Ouvrir la source officielle ↗';card.append(top,title,meta,org,scope,data,link);root.append(card)});
 if(!rows.length){const p=document.createElement('p');p.className='search-help';p.textContent='Aucun dossier ne correspond à cette recherche.';root.append(p)}
}


/* REFLEX DATA LAB — import local, normalisation, recherche et fiches d'entités. */
const dataDBName='reflex-data-lab-v1',dataStore='records';
let dataDB=null,stagedFile=null,dataPage=0,dataPageSize=12,dataRows=[];
const typeLabels={matches:'Rencontre',clubs:'Club',teams:'Équipe',players:'Joueur',referees:'Arbitre',competitions:'Compétition'};
const aliases={
 matches:['match','matches','rencontre','rencontres','matchs','games'],
 clubs:['club','clubs'],
 teams:['team','teams','equipe','equipes','équipes'],
 players:['player','players','joueur','joueurs'],
 referees:['referee','referees','arbitre','arbitres','officials']
};
function openDataDB(){return new Promise((resolve,reject)=>{if(!('indexedDB'in window)){reject(new Error('IndexedDB indisponible'));return}const req=indexedDB.open(dataDBName,1);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(dataStore)){const s=db.createObjectStore(dataStore,{keyPath:'id',autoIncrement:true});s.createIndex('datasetId','datasetId',{unique:false});s.createIndex('type','type',{unique:false})}};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function txDone(tx){return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
function dbAll(){return new Promise((resolve,reject)=>{const req=dataDB.transaction(dataStore).objectStore(dataStore).getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error)})}
function dbAddMany(rows){return new Promise((resolve,reject)=>{const tx=dataDB.transaction(dataStore,'readwrite'),store=tx.objectStore(dataStore);rows.forEach(x=>store.add(x));tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
function dbDeleteDataset(id){return new Promise((resolve,reject)=>{const tx=dataDB.transaction(dataStore,'readwrite'),idx=tx.objectStore(dataStore).index('datasetId'),req=idx.openCursor(IDBKeyRange.only(id));req.onsuccess=()=>{const c=req.result;if(c){c.delete();c.continue()}};tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)})}
function parseCSV(text){const first=(text.split(/\r?\n/,1)[0]||'');const delimiter=(first.split(';').length>first.split(',').length)?';':',';const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(quoted){if(c==='"'&&n==='"'){cell+='"';i++}else if(c==='"')quoted=false;else cell+=c}else if(c==='"')quoted=true;else if(c===delimiter){row.push(cell);cell=''}else if(c==='\n'){row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell=''}else if(c!=='\r')cell+=c}row.push(cell);if(row.some(v=>v.trim()))rows.push(row);if(!rows.length)return[];const headers=rows.shift().map(x=>x.trim());return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,r[i]??''])))}
function inferType(rows,forced){if(forced&&forced!=='auto')return forced;const keys=Object.keys(rows[0]||{}).map(normalize);if(keys.some(k=>k.includes('score_dom')||k.includes('home_score')||k.includes('equipe_dom')||k.includes('date_heure')))return'matches';if(keys.some(k=>k.includes('licence')||k.includes('player_name')||k.includes('nom_joueur')))return'players';if(keys.some(k=>k.includes('arbitre')||k.includes('referee')))return'referees';if(keys.some(k=>k.includes('club')||k.includes('ville')||k.includes('departement')))return'clubs';if(keys.some(k=>k.includes('equipe')||k.includes('team')))return'teams';return'clubs'}
function pick(obj,names){const entries=Object.entries(obj);for(const n of names){const found=entries.find(([k,v])=>normalize(k)===normalize(n)&&v!==''&&v!==null&&v!==undefined);if(found)return found[1]}return''}
function normalizeRecord(type,raw){const get=(...names)=>pick(raw,names);const common={name:String(get('nom','name','libelle','title','nom_club','nom_equipe','nom_joueur','nom_arbitre')||'').trim(),id:String(get('id','id_ffhb','id_ffhb_match','licence','numero_licence','code_ffhb')||'').trim(),city:String(get('ville','city','commune')||'').trim(),competition:String(get('competition','competition_nom','championnat','poule')||'').trim(),season:String(get('saison','season','saison_nom')||'').trim(),sourceUrl:String(get('url','source_url','fdm_url','site_web','lien')||'').trim(),date:String(get('date_heure','date','datetime','kickoff','date_match')||'').trim(),raw};
 if(type==='matches'){common.home=String(get('equipe_dom_nom','home','home_team','domicile','equipe_domicile')||'').trim();common.away=String(get('equipe_ext_nom','away','away_team','exterieur','equipe_exterieure')||'').trim();common.homeScore=get('score_dom','home_score','score_home');common.awayScore=get('score_ext','away_score','score_away');common.status=String(get('statut','status')||'').trim();common.name=common.home&&common.away?common.home+' — '+common.away:common.name}
 if(type==='clubs'||type==='teams'){common.name=common.name||String(get('club','equipe','team_name')||'Entité sans nom');common.city=common.city||String(get('ville','city')||'')}
 if(type==='players'||type==='referees'){common.name=common.name||[get('prenom','first_name'),get('nom','last_name')].filter(Boolean).join(' ')||'Entité sans nom';common.club=String(get('club','club_nom','equipe','team')||'').trim();common.role=String(get('poste','position','fonction','role')||'').trim()}
 return common}
function dataEsc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function refreshDataLab(){const rows=await dbAll();dataRows=rows;const datasets=[...new Map(rows.map(r=>[r.datasetId,{id:r.datasetId,source:r.source,importedAt:r.importedAt,type:r.type}])).values()];$('#dataTotal').textContent=rows.length.toLocaleString('fr-FR');$('#dataSets').textContent=datasets.length;const last=datasets.map(x=>x.importedAt).sort().at(-1);$('#dataLast').textContent=last?new Date(last).toLocaleDateString('fr-FR'):'—';$('#dataTypes').textContent=new Set(rows.map(x=>x.type)).size+'/5';const select=$('#dataSetFilter'),old=select.value;select.innerHTML='<option value="all">Toutes les sources</option>'+datasets.map(d=>'<option value="'+dataEsc(d.id)+'">'+dataEsc(d.source)+' · '+d.type+'</option>').join('');if(datasets.some(d=>d.id===old))select.value=old;renderDataResults()}
function renderDataResults(){const q=normalize($('#dataSearch').value.trim()),type=$('#dataFilter').value,set=$('#dataSetFilter').value;const filtered=dataRows.filter(r=>(type==='all'||r.type===type)&&(set==='all'||r.datasetId===set)&&(!q||normalize([r.name,r.id,r.city,r.competition,r.season,r.home,r.away,r.club,r.role,r.status,r.source].join(' ')).includes(q)));const pages=Math.max(1,Math.ceil(filtered.length/dataPageSize));dataPage=Math.min(dataPage,pages-1);const shown=filtered.slice(dataPage*dataPageSize,(dataPage+1)*dataPageSize);$('#dataResultCount').textContent=filtered.length+' résultat(s)';$('#dataPageLabel').textContent='Page '+(filtered.length?dataPage+1:0)+' / '+(filtered.length?pages:0);$('#dataPrev').disabled=dataPage===0;$('#dataNext').disabled=dataPage>=pages-1;const root=$('#dataResults');root.innerHTML='';if(!shown.length){const e=document.createElement('div');e.className='data-empty';e.innerHTML='<b>Aucun résultat.</b><p>Essaie un autre terme ou importe un jeu de données.</p>';root.append(e);return}shown.forEach(r=>{const card=document.createElement('article');card.className='data-record';const title=document.createElement('h3');title.textContent=r.name||'Enregistrement sans nom';const tag=document.createElement('span');tag.className='data-type-tag';tag.textContent=typeLabels[r.type]||r.type;const meta=document.createElement('p');meta.textContent=[r.city,r.competition,r.season].filter(Boolean).join(' · ')||'Informations complémentaires dans la fiche';const source=document.createElement('small');source.textContent='Source : '+r.source+' · Import : '+new Date(r.importedAt).toLocaleDateString('fr-FR');const details=document.createElement('button');details.type='button';details.className='data-detail-btn';details.textContent='Ouvrir la fiche ↗';details.addEventListener('click',()=>showDataRecord(r));card.append(tag,title,meta,source,details);root.append(card)})}
function relatedDataRecords(r){
 const keys=[r.name,r.home,r.away,r.club,r.competition].filter(Boolean).map(normalize);
 if(!keys.length)return [];
 return dataRows.filter(x=>x!==r&&keys.some(k=>k.length>2&&[x.name,x.home,x.away,x.club,x.competition].filter(Boolean).some(v=>normalize(v)===k))).slice(0,8);
}
function showDataRecord(r){
 const fields=Object.entries(r.raw||{}).filter(([k,v])=>v!==''&&v!==null&&v!==undefined).slice(0,40);
 const dialog=$('#dataRecordDialog'),title=$('#dataRecordTitle'),body=$('#dataRecordBody');
 title.textContent=r.name||'Fiche de données';
 body.innerHTML='<div class="data-detail-grid">'+fields.map(([k,v])=>'<div><small>'+dataEsc(k)+'</small><b>'+dataEsc(typeof v==='object'?JSON.stringify(v):v)+'</b></div>').join('')+'</div>';
 const sourceName=r.source||'Flux REFLEX';
 const stamp=r.importedAt?new Date(r.importedAt).toLocaleString('fr-FR'):'Donnée synchronisée';
 body.insertAdjacentHTML('beforeend','<p class="data-provenance">Type : '+dataEsc(typeLabels[r.type]||r.type||'Donnée')+' · Source : '+dataEsc(sourceName)+' · Mise à jour : '+dataEsc(stamp)+'</p>');
 if(r.sourceUrl){const a=document.createElement('a');a.className='intel-open';a.target='_blank';a.rel='noopener';a.href=r.sourceUrl;a.textContent='Ouvrir la fiche source ↗';body.append(a)}
 const related=relatedDataRecords(r);
 if(related.length){const section=document.createElement('section');section.className='related-records';const heading=document.createElement('h3');heading.textContent='ENTITÉS RELIÉES DANS TA BIBLIOTHÈQUE';const list=document.createElement('div');list.className='related-record-list';related.forEach(item=>{const button=document.createElement('button');button.type='button';button.className='related-record-btn';button.innerHTML='<span>'+dataEsc(typeLabels[item.type]||item.type)+'</span><b>'+dataEsc(item.name)+'</b>';button.addEventListener('click',()=>showDataRecord(item));list.append(button)});section.append(heading,list);body.append(section)}
 dialog.showModal();
}

function profileText(tag,cls,value){const el=document.createElement(tag);if(cls)el.className=cls;el.textContent=String(value??'');return el}
function showAutomaticRecord(type,item){
 const dialog=$('#dataRecordDialog'),title=$('#dataRecordTitle'),body=$('#dataRecordBody');
 const isMatch=type==='matches',isClub=type==='clubs',isCompetition=type==='competitions';
 const heading=isMatch?[item.home,item.away].filter(Boolean).join(' — '):item.name||'Fiche REFLEX';
 title.textContent=heading||'Fiche REFLEX';body.innerHTML='';
 body.append(profileText('p','profile-intro',isMatch?'Fiche de rencontre issue du flux synchronisé.':isClub?'Fiche club construite à partir des informations publiques et des rencontres disponibles.':'Fiche compétition construite à partir des rencontres effectivement présentes dans le flux.'));
 const metrics=profileText('div','profile-metrics','');body.append(metrics);
 const metric=(label,value)=>{const box=profileText('div','profile-metric','');box.append(profileText('small','',label),profileText('b','',value));metrics.append(box)};
 const allMatches=automaticFeed.matches||[],norm=normalize;
 const clubMatches=name=>allMatches.filter(m=>[m.home,m.away].some(team=>norm(team)===norm(name)||(norm(name).length>5&&(norm(team).includes(norm(name))||norm(name).includes(norm(team))))));
 let related=[];
 if(isMatch){
  metric('STATUT',feedStatusLabel(item.status));metric('DATE',item.date?new Date(item.date).toLocaleDateString('fr-FR'):'Non renseignée');metric('COMPÉTITION',item.competition||'Non renseignée');metric('LIEU',item.city||'Non renseigné');
  const score=item.homeScore!==null&&item.homeScore!==undefined&&item.awayScore!==null&&item.awayScore!==undefined?item.homeScore+' – '+item.awayScore:'Non communiqué';
  const scoreBox=profileText('div','profile-highlight','');scoreBox.append(profileText('small','','SCORE DISPONIBLE DANS LA SOURCE'),profileText('strong','',score));body.append(scoreBox);
  const section=profileText('section','profile-section','');section.append(profileText('h3','','REPÈRES DE LA RENCONTRE'));
  const list=profileText('ul','profile-facts','');
  [['Équipe à domicile',item.home],['Équipe visiteuse',item.away],['Identifiant rencontre',item.id],['Identifiant compétition',item.competitionId],['Ville',item.city],['Date source',item.date]].forEach(([k,v])=>{if(v!==undefined&&v!==null&&v!=='')list.append(profileText('li','',k+' : '+v))});
  section.append(list);body.append(section);
  const entities=profileText('section','profile-section','');entities.append(profileText('h3','','ÉQUIPES & COMPÉTITION'));
  const entityList=profileText('div','profile-club-list','');
  [item.home,item.away].filter(Boolean).forEach(name=>{const button=profileText('button','related-record-btn',name);button.type='button';button.addEventListener('click',()=>{const club=(automaticFeed.clubs||[]).find(c=>norm(c.name)===norm(name));if(club)showAutomaticRecord('clubs',club);else{dialog.close();$('#feedTypeFilter').value='clubs';$('#feedSearch').value=name;renderAutomaticFeed()}});entityList.append(button)});
  const competition=(automaticFeed.competitions||[]).find(c=>(item.competitionId&&String(c.id)===String(item.competitionId))||(item.competition&&norm(c.name)===norm(item.competition)));
  if(competition){const button=profileText('button','related-record-btn',competition.name);button.type='button';button.addEventListener('click',()=>showAutomaticRecord('competitions',competition));entityList.append(button)}
  entities.append(entityList);body.append(entities);
  related=allMatches.filter(m=>m!==item&&((item.competitionId&&m.competitionId===item.competitionId)||(item.competition&&norm(m.competition)===norm(item.competition)))).slice(0,6);
 }else if(isClub){
  const region=reflexRegionForDepartment(item.department)||'Région non déterminée';
  related=clubMatches(item.name).sort((a,b)=>(a.status==='a_jouer'?0:1)-(b.status==='a_jouer'?0:1)||String(a.date||'').localeCompare(String(b.date||'')));
  metric('VILLE',item.city||'Non renseignée');metric('DÉPARTEMENT',item.department||'Non renseigné');metric('RÉGION',region);metric('RENCONTRES DANS LE FLUX',String(related.length));
  const section=profileText('section','profile-section','');section.append(profileText('h3','','IDENTITÉ & ACTIVITÉ'));
  const list=profileText('ul','profile-facts','');
  [['Nom du club',item.name],['Code fédéral',item.code],['Identifiant source',item.id],['Rencontres à venir dans le flux',related.filter(m=>m.status==='a_jouer').length],['Rencontres jouées dans le flux',related.filter(m=>m.status==='joue').length]].forEach(([k,v])=>{if(v!==undefined&&v!==null&&v!=='')list.append(profileText('li','',k+' : '+v))});
  section.append(list,profileText('p','profile-note','Le nombre de rencontres dépend de la fenêtre et du périmètre du flux synchronisé ; il ne représente pas nécessairement toute la saison.'));body.append(section);
  const compRows=[...new Map(related.filter(m=>m.competition).map(m=>[String(m.competitionId||m.competition),{id:m.competitionId,name:m.competition}])).values()];
  const compSection=profileText('section','profile-section','');compSection.append(profileText('h3','','COMPÉTITIONS OBSERVÉES'));
  const compList=profileText('div','profile-club-list','');
  compRows.slice(0,18).forEach(row=>{const button=profileText('button','related-record-btn',row.name);button.type='button';button.addEventListener('click',()=>{const comp=(automaticFeed.competitions||[]).find(c=>(row.id&&String(c.id)===String(row.id))||norm(c.name)===norm(row.name));if(comp)showAutomaticRecord('competitions',comp);else{dialog.close();$('#feedTypeFilter').value='competitions';$('#feedSearch').value=row.name;renderAutomaticFeed()}});compList.append(button)});
  if(compRows.length)compSection.append(compList);else compSection.append(profileText('p','profile-note','Aucune compétition identifiée dans les rencontres disponibles.'));
  body.append(compSection);
 }else if(isCompetition){
  related=allMatches.filter(m=>(item.id&&String(m.competitionId)===String(item.id))||(item.name&&norm(m.competition)===norm(item.name))).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
  const clubs=[...new Set(related.flatMap(m=>[m.home,m.away]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'fr'));
  metric('RENCONTRES DANS LE FLUX',String(related.length));metric('ÉQUIPES DISTINCTES',String(clubs.length));metric('IDENTIFIANT SOURCE',item.id||'Non communiqué');metric('SOURCE','Flux FFHandball');
  const section=profileText('section','profile-section','');section.append(profileText('h3','','PÉRIMÈTRE OBSERVÉ'));
  section.append(profileText('p','profile-note','Éléments calculés à partir des rencontres présentes dans le flux. Ils ne constituent pas un classement officiel ni un calendrier exhaustif.'));
  const list=profileText('div','profile-club-list','');
  clubs.slice(0,24).forEach(name=>{const button=profileText('button','related-record-btn',name);button.type='button';button.addEventListener('click',()=>{const club=(automaticFeed.clubs||[]).find(c=>norm(c.name)===norm(name));if(club)showAutomaticRecord('clubs',club);else{dialog.close();$('#feedTypeFilter').value='clubs';$('#feedSearch').value=name;renderAutomaticFeed()}});list.append(button)});
  if(clubs.length)section.append(list);else section.append(profileText('p','profile-note','Aucune équipe identifiable dans les rencontres correspondantes actuellement disponibles.'));
  body.append(section);
 }
 if(!isMatch){
  const section=profileText('section','profile-section','');section.append(profileText('h3','',isClub?'RENCONTRES DU CLUB DANS LE FLUX':'RENCONTRES DE LA COMPÉTITION'));
  if(related.length){
   const cards=profileText('div','profile-match-list','');
   related.slice(0,8).forEach(m=>{const card=profileText('button','profile-match-card','');card.type='button';card.append(profileText('small','',feedDate(m.date)+' · '+feedStatusLabel(m.status)),profileText('b','',[m.home,m.away].filter(Boolean).join(' — ')),profileText('span','',m.homeScore!==null&&m.homeScore!==undefined&&m.awayScore!==null&&m.awayScore!==undefined?m.homeScore+' – '+m.awayScore:'Score non communiqué'));card.addEventListener('click',()=>showAutomaticRecord('matches',m));cards.append(card)});
   section.append(cards);
  }else section.append(profileText('p','profile-note','Aucune rencontre associée trouvée dans la fenêtre de données actuellement synchronisée.'));
  body.append(section);
 }
 body.append(profileText('p','data-provenance','Source : '+(automaticFeed.sourceLabel||'Flux public FFHandball via API indépendante')+' · Synchronisation : '+feedDate(automaticFeed.updatedAt)+' · Données dépendantes du périmètre publié.'));
 const links=profileText('div','profile-source-links','');
 [['Consulter FFHandball ↗','https://www.ffhandball.fr/'],['Règlements fédéraux ↗','https://www.ffhandball.fr/vie-federale/documentation/reglements/']].forEach(([label,url])=>{const a=profileText('a','',label);a.href=url;a.target='_blank';a.rel='noopener';links.append(a)});
 body.append(links);
 const raw=profileText('details','profile-raw','');raw.append(profileText('summary','','Voir les champs bruts de la source'),profileText('pre','',JSON.stringify(item,null,2)));body.append(raw);
 if(!dialog.open)dialog.showModal();
}
function exportDataJSON(){const selected=$('#dataSetFilter').value;const rows=dataRows.filter(r=>selected==='all'||r.datasetId===selected);if(!rows.length){$('#importStatus').textContent='Aucune donnée à exporter.';return}const payload={application:'REFLEX Data Lab',exportedAt:new Date().toISOString(),records:rows.map(({id,...rest})=>rest)};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='reflex-export-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(url);$('#importStatus').textContent=rows.length+' enregistrement(s) exporté(s).'}
function downloadCSVTemplate(){const rows=[['id_ffhb_match','date_heure','equipe_dom_nom','equipe_ext_nom','score_dom','score_ext','statut','competition_nom'],['EXEMPLE-001','2026-09-12T19:00:00+02:00','Club A','Club B','','','a_jouer','Championnat exemple']];const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='reflex-modele-rencontres.csv';a.click();URL.revokeObjectURL(url)}

/* REFLEX NEXUS — flux fédéral, catalogue et recherche interconnectés. */
let automaticFeed={matches:[],clubs:[],competitions:[],updatedAt:null,sourceLabel:'API Handball France'};
function feedDate(value){if(!value)return'En attente';const d=new Date(value);return Number.isNaN(d.getTime())?String(value):d.toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'})}
function feedStatusLabel(value){return({joue:'TERMINÉ',a_jouer:'À VENIR',reporte:'REPORTÉ',annule:'ANNULÉ',forfait:'FORFAIT'})[value]||value||'STATUT NON PRÉCISÉ'}
const REFLEX_DEPARTMENT_REGIONS={
 '01':'Auvergne-Rhône-Alpes','03':'Auvergne-Rhône-Alpes','07':'Auvergne-Rhône-Alpes','15':'Auvergne-Rhône-Alpes','26':'Auvergne-Rhône-Alpes','38':'Auvergne-Rhône-Alpes','42':'Auvergne-Rhône-Alpes','43':'Auvergne-Rhône-Alpes','63':'Auvergne-Rhône-Alpes','69':'Auvergne-Rhône-Alpes','73':'Auvergne-Rhône-Alpes','74':'Auvergne-Rhône-Alpes',
 '21':'Bourgogne-Franche-Comté','25':'Bourgogne-Franche-Comté','39':'Bourgogne-Franche-Comté','58':'Bourgogne-Franche-Comté','70':'Bourgogne-Franche-Comté','71':'Bourgogne-Franche-Comté','89':'Bourgogne-Franche-Comté','90':'Bourgogne-Franche-Comté',
 '22':'Bretagne','29':'Bretagne','35':'Bretagne','56':'Bretagne',
 '18':'Centre-Val de Loire','28':'Centre-Val de Loire','36':'Centre-Val de Loire','37':'Centre-Val de Loire','41':'Centre-Val de Loire','45':'Centre-Val de Loire',
 '2A':'Corse','2B':'Corse','20':'Corse',
 '08':'Grand Est','10':'Grand Est','51':'Grand Est','52':'Grand Est','54':'Grand Est','55':'Grand Est','57':'Grand Est','67':'Grand Est','68':'Grand Est','88':'Grand Est',
 '02':'Hauts-de-France','59':'Hauts-de-France','60':'Hauts-de-France','62':'Hauts-de-France','80':'Hauts-de-France',
 '75':'Île-de-France','77':'Île-de-France','78':'Île-de-France','91':'Île-de-France','92':'Île-de-France','93':'Île-de-France','94':'Île-de-France','95':'Île-de-France',
 '14':'Normandie','27':'Normandie','50':'Normandie','61':'Normandie','76':'Normandie',
 '16':'Nouvelle-Aquitaine','17':'Nouvelle-Aquitaine','19':'Nouvelle-Aquitaine','23':'Nouvelle-Aquitaine','24':'Nouvelle-Aquitaine','33':'Nouvelle-Aquitaine','40':'Nouvelle-Aquitaine','47':'Nouvelle-Aquitaine','64':'Nouvelle-Aquitaine','79':'Nouvelle-Aquitaine','86':'Nouvelle-Aquitaine','87':'Nouvelle-Aquitaine',
 '09':'Occitanie','11':'Occitanie','12':'Occitanie','30':'Occitanie','31':'Occitanie','32':'Occitanie','34':'Occitanie','46':'Occitanie','48':'Occitanie','65':'Occitanie','66':'Occitanie','81':'Occitanie','82':'Occitanie',
 '44':'Pays de la Loire','49':'Pays de la Loire','53':'Pays de la Loire','72':'Pays de la Loire','85':'Pays de la Loire',
 '04':'Provence-Alpes-Côte d’Azur','05':'Provence-Alpes-Côte d’Azur','06':'Provence-Alpes-Côte d’Azur','13':'Provence-Alpes-Côte d’Azur','83':'Provence-Alpes-Côte d’Azur','84':'Provence-Alpes-Côte d’Azur'
};
function reflexRegionForDepartment(value){
 const raw=String(value??'').trim().toUpperCase();
 const code=raw.padStart(2,'0');
 return REFLEX_DEPARTMENT_REGIONS[raw]||REFLEX_DEPARTMENT_REGIONS[code]||'Outre-mer / non classé';
}
function renderAutomaticFeed(){
 const q=normalize($('#feedSearch').value.trim()),type=$('#feedTypeFilter').value;
 const region=$('#feedRegionFilter').value;
 $('#feedRegionFilter').hidden=type!=='clubs';
 const root=$('#feedResults');root.innerHTML='';
 const matches=automaticFeed.matches||[],clubs=automaticFeed.clubs||[],competitions=automaticFeed.competitions||[];
 $('#feedCount').textContent=matches.length+' rencontres · '+clubs.length+' clubs · '+competitions.length+' compétitions';
 let rows=[];
 if(type==='matches')rows=matches.filter(m=>!q||normalize([m.home,m.away,m.competition,m.city,m.status].join(' ')).includes(q)).slice(0,40);
 if(type==='clubs')rows=clubs.filter(c=>(!q||normalize([c.name,c.city,c.department].join(' ')).includes(q))&&(!region||reflexRegionForDepartment(c.department)===region)).slice(0,40);
 if(type==='competitions')rows=competitions.filter(c=>!q||normalize([c.name,c.id].join(' ')).includes(q)).slice(0,40);
 if(!rows.length){const empty=document.createElement('div');empty.className='data-empty';empty.innerHTML='<b>Aucune donnée correspondante.</b><p>Essaie un autre terme ou vérifie la prochaine synchronisation.</p>';root.append(empty);return}
 rows.forEach(item=>{
  const card=document.createElement('article');card.className='feed-match';
  const top=document.createElement('div');top.className='feed-match-top';
  const comp=document.createElement('span');comp.textContent=type==='matches'?(item.competition||'Compétition FFHandball'):type==='clubs'?'CLUB · FFHANDBALL':'COMPÉTITION · FFHANDBALL';
  const state=document.createElement('span');state.className='feed-state';state.textContent=type==='matches'?feedStatusLabel(item.status):type==='clubs'?(item.department?'DÉPARTEMENT '+item.department:'CLUB RÉFÉRENCÉ'):item.matchCount+' rencontre(s)';
  top.append(comp,state);
  const title=document.createElement('div');title.className='feed-entity-title';
  if(type==='matches'){
   const home=document.createElement('b');home.textContent=item.home||'Équipe à confirmer';
   const score=document.createElement('strong');score.textContent=item.homeScore!==null&&item.homeScore!==undefined&&item.awayScore!==null&&item.awayScore!==undefined?item.homeScore+' – '+item.awayScore:'VS';
   const away=document.createElement('b');away.textContent=item.away||'Équipe à confirmer';
   title.append(home,score,away);
  }else{const name=document.createElement('b');name.textContent=item.name||'Sans nom';title.append(name)}
  const meta=document.createElement('small');meta.textContent=type==='matches'?[feedDate(item.date),item.city].filter(Boolean).join(' · '):type==='clubs'?[item.city,item.department?'Département '+item.department:''].filter(Boolean).join(' · '):'Identifiant de poule : '+(item.id||'non communiqué');
  const actions=document.createElement('div');actions.className='feed-card-actions';
  const open=document.createElement('button');open.type='button';open.className='feed-source-link';open.textContent='Ouvrir la fiche REFLEX ↗';open.addEventListener('click',()=>showAutomaticRecord(type,item));actions.append(open);
  if(item.sourceUrl){const link=document.createElement('a');link.href=item.sourceUrl;link.target='_blank';link.rel='noopener';link.className='feed-source-link';link.textContent='Source ↗';actions.append(link)}
  card.append(top,title,meta,actions);root.append(card);
 });
}
async function loadAutomaticFeed(){
 const status=$('#feedStatus');status.textContent='Vérification du flux serveur…';
 try{
  const response=await fetch('./data/reflex-feed.json?refresh='+Date.now(),{cache:'no-store'});
  if(!response.ok)throw new Error('Flux indisponible ('+response.status+').');
  const payload=await response.json();
  if(!Array.isArray(payload.matches)||!Array.isArray(payload.clubs)||!Array.isArray(payload.competitions))throw new Error('Schéma de données incomplet : nouvelle synchronisation requise.');
  automaticFeed={...payload,updatedAt:payload.updatedAt||null};
  $('#feedUpdated').textContent='Dernière synchronisation : '+feedDate(payload.updatedAt);
  const count=payload.matches.length+payload.clubs.length+payload.competitions.length;
  const healthy=Boolean(payload.updatedAt)&&count>0;
  status.textContent=healthy?'Flux chargé · '+count.toLocaleString('fr-FR')+' enregistrements':'Connecteur installé · première synchronisation effective en attente.';
  $('#feedHealthText').textContent=healthy?'Données publiques FFHandball chargées ; les imports personnels restent sur cet appareil.':'Le flux est accessible, mais aucune synchronisation de données n’a encore été confirmée.';
  $('#feedHealthBadge').textContent=healthy?'FLUX CHARGÉ':'EN ATTENTE';
  $('#feedHealthDot').classList.toggle('is-online',healthy);
  renderAutomaticFeed();
 }catch(error){
  status.textContent='Flux momentanément indisponible : '+error.message;
  $('#feedUpdated').textContent='Aucune synchronisation vérifiée';
  $('#feedHealthText').textContent='Connexion non vérifiée. Le site reste utilisable avec les ressources officielles et les imports locaux.';
  $('#feedHealthBadge').textContent='HORS LIGNE';
  $('#feedHealthDot').classList.remove('is-online');
  automaticFeed={matches:[],clubs:[],competitions:[],updatedAt:null};
  renderAutomaticFeed();
 }
}
function initAutomaticFeed(){
 $('#refreshFeed').addEventListener('click',loadAutomaticFeed);
 $('#feedSearch').addEventListener('input',renderAutomaticFeed);
 $('#feedTypeFilter').addEventListener('change',renderAutomaticFeed);
 $('#feedRegionFilter').addEventListener('change',renderAutomaticFeed);
 loadAutomaticFeed();
}

function initDataSectionMenu(){
 const menu=$('#dataSectionMenu');
 const toggle=$('#dataMenuToggle');
 const panel=$('#dataMenuPanel');
 if(!menu||!toggle||!panel)return;
 const setOpen=open=>{
  toggle.setAttribute('aria-expanded',String(open));
  panel.hidden=!open;
  menu.classList.toggle('is-open',open);
 };
 toggle.addEventListener('click',()=>setOpen(toggle.getAttribute('aria-expanded')!=='true'));
 menu.addEventListener('click',event=>{
  const link=event.target.closest('a[data-data-target]');
  if(!link)return;
  const target=document.getElementById(link.dataset.dataTarget);
  if(!target)return;
  event.preventDefault();
  const type=link.dataset.feedChoice;
  if(type){
   const filter=$('#feedTypeFilter');
   if(filter){filter.value=type;filter.dispatchEvent(new Event('change',{bubbles:true}))}
  }
  const action=link.dataset.menuAction;
  if(action){
   const control=document.getElementById(action);
   if(control)control.click();
  }else{
   target.scrollIntoView({behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
   const focusId=link.dataset.focusTarget;
   if(focusId){const focusTarget=document.getElementById(focusId);if(focusTarget)focusTarget.focus({preventScroll:true})}
  }
  setOpen(false);
 });
 menu.addEventListener('click',event=>{
  const external=event.target.closest('a[target="_blank"]');
  if(external)setOpen(false);
 });
 document.addEventListener('click',event=>{if(!menu.contains(event.target))setOpen(false)});
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){
   setOpen(false);
   toggle.focus();
  }
 });
}
function initDataLab(){openDataDB().then(async db=>{dataDB=db;await refreshDataLab()}).catch(e=>{$('#importStatus').textContent='Stockage local indisponible : '+e.message});$('#dataFile').addEventListener('change',async e=>{stagedFile=e.target.files[0]||null;$('#importData').disabled=!stagedFile;$('#importStatus').textContent=stagedFile?stagedFile.name+' · '+Math.round(stagedFile.size/1024)+' Ko':'Choisis un fichier.'});$('#importData').addEventListener('click',async()=>{if(!stagedFile||!dataDB)return;try{if(stagedFile.size>8*1024*1024)throw new Error('Fichier supérieur à 8 Mo.');const content=await stagedFile.text();let parsed;if(stagedFile.name.toLowerCase().endsWith('.csv'))parsed=parseCSV(content);else{const json=JSON.parse(content);parsed=Array.isArray(json)?json:(Array.isArray(json.data)?json.data:Object.values(json).find(Array.isArray)||[])}if(!parsed.length||typeof parsed[0]!=='object')throw new Error('Aucun tableau d’enregistrements reconnu dans ce fichier.');if(parsed.length>50000)throw new Error('Limite de 50 000 lignes par import pour préserver les performances.');const type=inferType(parsed,$('#dataType').value),source=$('#dataSource').value.trim()||stagedFile.name,datasetId='ds-'+Date.now(),importedAt=new Date().toISOString();const batch=parsed.map((raw,i)=>({datasetId,source,importedAt,type,index:i,...normalizeRecord(type,raw)}));await dbAddMany(batch);$('#importStatus').textContent=batch.length+' enregistrement(s) importé(s) · '+typeLabels[type];$('#dataFile').value='';stagedFile=null;$('#importData').disabled=true;await refreshDataLab()}catch(e){$('#importStatus').textContent='Import impossible : '+e.message}});['dataSearch','dataFilter','dataSetFilter'].forEach(id=>$('#'+id).addEventListener(id==='dataSearch'?'input':'change',()=>{dataPage=0;renderDataResults()}));$('#clearDataSearch').addEventListener('click',()=>{$('#dataSearch').value='';$('#dataFilter').value='all';$('#dataSetFilter').value='all';dataPage=0;renderDataResults()});$('#dataPrev').addEventListener('click',()=>{dataPage=Math.max(0,dataPage-1);renderDataResults()});$('#dataNext').addEventListener('click',()=>{dataPage++;renderDataResults()});$('#downloadTemplate').addEventListener('click',downloadCSVTemplate);$('#exportData').addEventListener('click',exportDataJSON);$('#deleteDataSet').addEventListener('click',async()=>{const id=$('#dataSetFilter').value;if(id==='all'){if(!confirm('Supprimer toutes les données importées sur cet appareil ?'))return;const tx=dataDB.transaction(dataStore,'readwrite');tx.objectStore(dataStore).clear();await txDone(tx)}else{if(!confirm('Supprimer ce jeu de données ?'))return;await dbDeleteDataset(id)}await refreshDataLab()});$('#closeDataRecord').addEventListener('click',()=>$('#dataRecordDialog').close())}

const searchItems=[
{title:'REFLEX Data Lab',desc:'Importer, indexer et explorer les données de handball',url:'#donnees',page:'donnees'},
{title:'Laboratoire arbitral',desc:'Analyser les contacts, 7 mètres, jeu passif, zone, remplacements et coopération',url:'#arbitrage',page:'arbitrage'},
{title:'Dossiers clubs et compétitions',desc:'Fiches relationnelles reliées aux rencontres du flux synchronisé',url:'#donnees',page:'donnees'},
{title:'Daikin StarLigue',desc:'Championnat masculin français · calendrier, résultats, statistiques',url:'https://www.lnh.fr/competitions/starligue',page:'competitions'},
{title:'ProLigue',desc:'Deuxième division masculine française',url:'https://www.lnh.fr/',page:'competitions'},
{title:'Ligue Butagaz Énergie',desc:'Championnat féminin français',url:'https://www.ffhandball.fr/',page:'competitions'},
{title:'Championnats territoriaux',desc:'Ligues régionales, comités départementaux et championnats jeunes',url:'https://www.ffhandball.fr/',page:'competitions'},
{title:'EHF Champions League masculine',desc:'Compétition européenne de clubs',url:'https://www.eurohandball.com/en/competitions/men/ehf-champions-league/',page:'competitions'},
{title:'EHF Champions League féminine',desc:'Compétition européenne féminine',url:'https://www.eurohandball.com/en/competitions/women/ehf-champions-league/',page:'competitions'},
{title:'Compétitions IHF',desc:'Équipes nationales et événements internationaux',url:'https://www.ihf.info/competitions',page:'competitions'},
{title:'HandballTV',desc:'Directs, replays, résumés, highlights et magazines',url:'https://www.handballtv.fr/home-static',page:'medias'},
{title:'Règlements FFHandball',desc:'Textes officiels et documents fédéraux',url:'https://www.ffhandball.fr/vie-federale/documentation/reglements/',page:'arbitrage'},
{title:'Formation et arbitrage',desc:'Ressources fédérales pour les arbitres',url:'https://www.ffhandball.fr/',page:'arbitrage'},
{title:'Règles internationales IHF',desc:'Règles du jeu indoor et ressources internationales',url:'https://www.ihf.info/sites/default/files/2025-07/09A%20-%20Rules%20of%20the%20Game_Indoor%20Handball_E.pdf',page:'arbitrage'},
{title:'Livret de l’arbitrage FFHandball 2026',desc:'Livret indoor, initiation JAJ et supports de formation CNA',url:'https://www.ffhandball.fr/vie-du-hand/jouer/documents_arbitrage/',page:'arbitrage'},
{title:'Règlements FFHandball 2026-2027',desc:'Textes généraux et règlements des compétitions de la saison',url:'https://www.ffhandball.fr/vie-federale/documentation/reglements/',page:'arbitrage'},
{title:'Bibliothèque des 18 règles',desc:'Recherche par numéro de règle, thème ou mot-clé',url:'https://www.ihf.info/sites/default/files/2025-07/09A%20-%20Rules%20of%20the%20Game_Indoor%20Handball_E.pdf',page:'arbitrage'},
{title:'EHF',desc:'Fédération européenne de handball',url:'https://www.eurohandball.com/',page:'medias'},
{title:'LNH',desc:'Calendriers, résultats, classements et statistiques',url:'https://www.lnh.fr/',page:'competitions'},
{title:'FFHandball',desc:'Fédération française, territoires et compétitions',url:'https://www.ffhandball.fr/',page:'competitions'}
];
function renderSearch(){
 const q=normalize(searchInput.value.trim());searchResults.innerHTML='';
 if(!q){$('#searchHint').textContent='Recherche dans les ressources, les flux FFHandball et tes imports locaux.';return}
 const results=[];
 searchItems.filter(item=>normalize(item.title+' '+item.desc).includes(q)).forEach(item=>results.push({...item,kind:'resource'}));
 (automaticFeed.matches||[]).filter(m=>normalize([m.home,m.away,m.competition,m.city,m.status].join(' ')).includes(q)).slice(0,8).forEach(m=>results.push({title:[m.home,m.away].filter(Boolean).join(' — ')||'Rencontre FFHandball',desc:[m.competition,feedDate(m.date),m.city].filter(Boolean).join(' · '),kind:'record',type:'matches',record:m}));
 (automaticFeed.clubs||[]).filter(c=>normalize([c.name,c.city,c.department].join(' ')).includes(q)).slice(0,6).forEach(c=>results.push({title:c.name,desc:['Club FFHandball',c.city,c.department?'Département '+c.department:''].filter(Boolean).join(' · '),kind:'record',type:'clubs',record:c}));
 (automaticFeed.competitions||[]).filter(c=>normalize(c.name+' '+c.id).includes(q)).slice(0,6).forEach(c=>results.push({title:c.name,desc:'Compétition FFHandball · '+c.matchCount+' rencontre(s)',kind:'record',type:'competitions',record:c}));
 dataRows.filter(r=>normalize([r.name,r.id,r.city,r.competition,r.season,r.home,r.away,r.club,r.role].join(' ')).includes(q)).slice(0,8).forEach(r=>results.push({title:r.name,desc:(typeLabels[r.type]||r.type)+' · '+(r.city||r.competition||r.source||'Import local'),kind:'local',record:r}));
 $('#searchHint').textContent=results.length+' résultat(s) · ressources + données connectées + imports locaux';
 if(!results.length){searchResults.innerHTML='<p class="search-help">Aucun résultat. Essaie un autre terme ou une autre orthographe.</p>';return}
 results.slice(0,16).forEach(item=>{
  const button=document.createElement('button');button.type='button';button.className='search-result';
  button.innerHTML='<span><b></b><small></small></span><i>↗</i>';
  button.querySelector('b').textContent=item.title;button.querySelector('small').textContent=item.desc;
  button.addEventListener('click',()=>{
   closeSearch();
   if(item.kind==='resource'){showPage(item.page||'accueil');openDetail({title:item.title,description:item.desc,url:item.url,category:'RESSOURCE REFLEX',note:'Ressource référencée par REFLEX. Les données détaillées restent consultables auprès de la source.'});return}
   showPage('donnees');
   if(item.kind==='local')showDataRecord(item.record);
   else showAutomaticRecord(item.type,item.record);
  });
  searchResults.append(button);
 });
}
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

const ruleIndex=[
['1','Aire de jeu','Dimensions, lignes, buts et zones de l’aire de jeu.','terrain lignes buts zone surface'],
['2','Temps de jeu, signal de fin et temps mort','Durée, signal final, arrêts du temps et temps morts.','temps durée chronomètre time-out arrêt'],
['3','Ballon','Caractéristiques et exigences relatives au ballon.','ballon taille circonférence'],
['4','Équipe, remplacements, équipement et blessures','Composition, changements, équipement et prise en charge des joueurs blessés dans le cadre réglementaire.','équipe remplacement changement équipement blessure'],
['5','Gardien de but','Droits, restrictions et actions propres au gardien.','gardien goalkeeper'],
['6','Surface de but','Accès à la zone, empiètement et conséquences réglementaires.','zone surface empiètement 6 mètres'],
['7','Jouer le ballon et jeu passif','Maniement du ballon, dribble, pas, pied et avertissement de jeu passif.','marcher dribble pied passif ballon'],
['8','Fautes et comportement antisportif','Contact, comportement antisportif et critères de sanction.','faute contact antisportif violence'],
['9','But et résultat','Conditions de validation d’un but et décompte du score.','but marquer score validation'],
['10','Engagement','Conditions d’exécution de l’engagement.','engagement début reprise'],
['11','Remise en jeu','Conditions d’exécution de la remise en jeu.','remise touche ligne'],
['12','Renvoi du gardien','Conditions d’exécution du renvoi du gardien.','renvoi gardien'],
['13','Jet franc','Attribution et exécution du jet franc.','jet franc faute reprise'],
['14','Jet de 7 mètres','Situations relevant du jet de 7 mètres et modalités d’exécution.','7 mètres sept metre penalty'],
['15','Exécution des jets','Dispositions communes à l’exécution des jets.','exécution jet sifflet position'],
['16','Sanctions','Avertissement, exclusion, disqualification et articulation des sanctions.','sanction jaune avertissement deux minutes exclusion rouge disqualification'],
['17','Arbitres','Autorité, coopération et décisions des arbitres.','arbitre binôme coopération décision'],
['18','Secrétaire et chronométreur','Responsabilités des officiels de table et coordination avec les arbitres.','table secrétaire chronométreur temps score']
];
function renderRuleLibrary(){
 const q=normalize($('#ruleSearch').value);const root=$('#ruleLibrary');root.innerHTML='';
 const rows=ruleIndex.filter(x=>normalize(x.join(' ')).includes(q));
 rows.forEach(x=>{const card=document.createElement('article');card.className='rule-card';const num=document.createElement('span');num.className='rule-number';num.textContent='RÈGLE '+x[0];const title=document.createElement('h3');title.textContent=x[1];const desc=document.createElement('p');desc.textContent=x[2];const link=document.createElement('a');link.href='https://www.ihf.info/sites/default/files/2025-07/09A%20-%20Rules%20of%20the%20Game_Indoor%20Handball_E.pdf';link.target='_blank';link.rel='noopener';link.textContent='Consulter le texte IHF ↗';card.append(num,title,desc,link);root.append(card)});
 if(!rows.length){const p=document.createElement('p');p.className='search-help';p.textContent='Aucune règle ne correspond à cette recherche.';root.append(p)}
}

const decisionScenarios={
 contact:{title:'Contact, faute et sanction',summary:'Distinguer le contact licite, l’irrégularité et le degré de danger ou d’antisportivité. Ne pas déduire une sanction de la seule chute du joueur.',rule:'Règle 8 · Fautes et comportement antisportif ; règle 16 · Sanctions ; règle 17 · Arbitres.',observe:['Position et mouvement initial des deux joueurs.','Nature, intensité, direction et moment du contact.','Action jouée ou non sur le ballon et effet sur la progression.','Danger pour l’intégrité physique et éventuel caractère antisportif.'],questions:['Quel fait précis est irrégulier au regard du texte ?','Quels critères de sanction progressive ou plus sévère sont réunis ?','Une occasion manifeste de but a-t-elle été empêchée ?'],avoid:['Ne pas sanctionner uniquement parce qu’un joueur tombe.','Ne pas confondre intensité apparente et critères réglementaires.']},
 seven:{title:'Jet de 7 mètres',summary:'Reconstituer l’occasion de but et l’action qui l’a empêchée. Le jet de 7 mètres répond à des critères réglementaires précis.',rule:'Règle 14 · Jet de 7 mètres ; règle 8 · Fautes et comportement antisportif.',observe:['Situation d’attaque au moment de l’intervention.','Existence et caractère manifeste d’une occasion de but.','Auteur, lieu et effet de l’action irrégulière.','Possibilité pour l’attaquant de poursuivre l’action.'],questions:['L’action correspond-elle à un cas prévu par la règle 14 ?','L’occasion de but était-elle manifeste au sens du règlement ?','Une autre reprise de jeu est-elle prévue ?'],avoid:['Ne pas assimiler toute faute proche de la zone à un 7 mètres.','Ne pas reconstruire une occasion manifeste à partir du seul résultat.']},
 passive:{title:'Jeu passif',summary:'Évaluer la progression réelle de l’attaque et appliquer la procédure de signalisation prévue. Le jeu passif s’apprécie dans la continuité de la phase.',rule:'Règle 7 · Jouer le ballon et jeu passif ; directives et interprétations IHF.',observe:['Progression vers une situation de tir ou une occasion.','Vitesse, circulation du ballon et initiatives offensives.','Signal d’avertissement déjà donné et réaction de l’équipe.','Évolution de la situation après le signal.'],questions:['Le comportement collectif traduit-il une absence de tentative de créer une occasion ?','Le signal a-t-il été donné conformément à la procédure ?','La phase a-t-elle évolué depuis le signal ?'],avoid:['Ne pas réduire le jeu passif à un nombre de passes mémorisé hors contexte.','Vérifier les directives et adaptations applicables.']},
 area:{title:'Surface de but',summary:'Distinguer la position du joueur, son action sur le ballon et l’avantage obtenu. La présence dans la zone ne suffit pas toujours à elle seule à qualifier toutes les conséquences.',rule:'Règle 6 · Surface de but ; règles 5, 9, 12 et 14 selon l’action.',observe:['Qui entre dans la surface et à quel moment ?','Le joueur tire, joue le ballon, prend un avantage ou intervient ?','Le gardien agit-il dans ou hors de sa zone ?','Où se trouvaient le ballon et les joueurs lors de l’action ?'],questions:['Quelle disposition précise de la règle 6 s’applique ?','La conséquence prévue est-elle un jet franc, un renvoi, un but ou un 7 mètres ?','Une disposition des règles 5, 9, 12 ou 14 complète-t-elle l’analyse ?'],avoid:['Ne pas appliquer une sanction unique à toutes les entrées dans la zone.','Ne pas oublier la position et l’action du gardien.']},
 substitution:{title:'Remplacement irrégulier',summary:'Contrôler le lieu et le moment du changement, le joueur sortant et entrant et la procédure de sanction prévue.',rule:'Règle 4 · Équipe, remplacements, équipement et blessures ; règle 16 · Sanctions ; règlement de la zone de changement.',observe:['Position du joueur entrant au moment où le sortant a quitté le terrain.','Zone de changement utilisée.','Nombre de joueurs présents et éventuelle participation irrégulière.','Moment où l’irrégularité est constatée.'],questions:['Le changement respecte-t-il les modalités de la règle 4 ?','À quel moment l’irrégularité est-elle constatée ?','Quelle sanction individuelle et quelle reprise de jeu sont prévues ?'],avoid:['Ne pas appliquer une sanction sans identifier le joueur responsable.','Vérifier le règlement de zone de changement de l’épreuve.']},
 time:{title:'Gestion du temps et signal final',summary:'Identifier le signal qui a interrompu le jeu, la situation du ballon et les conséquences prévues par les règles relatives au temps.',rule:'Règle 2 · Temps de jeu, signal de fin et temps mort ; règle 15 · Exécution des jets.',observe:['Temps affiché et nature du signal.','Situation du ballon au moment du signal.','Jet éventuellement à exécuter après le signal final.','Coordination avec le chronométreur et le secrétaire.'],questions:['Le temps devait-il être arrêté selon la règle et le contexte ?','Le signal final est-il intervenu avant ou après le départ du ballon ?','Une procédure de jet après le signal final est-elle applicable ?'],avoid:['Ne pas confondre signal de fin et signal de time-out.','Vérifier les dispositions d’exécution après le signal final.']},
 teamwork:{title:'Désaccord ou coopération arbitrale',summary:'Les arbitres ont les mêmes prérogatives. En cas de divergence, appliquer la procédure de consultation et les critères de décision prévus par la règle 17.',rule:'Règle 17 · Arbitres ; règle 18 · Secrétaire et chronométreur.',observe:['Nature du désaccord : fait, sanction, possession ou temps.','Position et champ de vision de chaque arbitre.','Signal déjà donné et incidence sur la reprise.','Possibilité d’une courte consultation.'],questions:['La règle 17 prévoit-elle une procédure spécifique ?','Quelle responsabilité revient à l’arbitre de champ ou de but ?','La table doit-elle être informée ?'],avoid:['Ne pas transformer une consultation en débat prolongé.','Ne pas imposer une hiérarchie générale absente du texte.']}
};
function renderDecisionScenario(){
 const scenario=decisionScenarios[$('#decisionScenario').value];if(!scenario)return;
 const root=$('#decisionScenarioResult');root.innerHTML='';
 root.append(profileText('span','eyebrow','GUIDE D’ANALYSE · '+scenario.rule),profileText('h3','',scenario.title),profileText('p','',scenario.summary));
 const grid=profileText('div','decision-output-grid','');
 [['Faits à observer',scenario.observe],['Questions à trancher',scenario.questions],['Points de vigilance',scenario.avoid]].forEach(([heading,items])=>{const card=profileText('section','decision-output-card','');card.append(profileText('h4','',heading));const list=profileText('ul','','');items.forEach(item=>list.append(profileText('li','',item)));card.append(list);grid.append(card)});
 root.append(grid);
 const links=profileText('div','','');
 [['Texte IHF · français ↗','https://www.ihf.info/sites/default/files/2025-07/09A%20-%20Rules%20of%20the%20Game_Indoor%20Handball_F.pdf'],['Livret FFHandball 2026 ↗','https://www.ffhandball.fr/vie-du-hand/jouer/documents_arbitrage/'],['Règlements 2026–2027 ↗','https://www.ffhandball.fr/vie-federale/documentation/reglements/']].forEach(([label,url])=>{const a=profileText('a','decision-rule-ref',label);a.href=url;a.target='_blank';a.rel='noopener';links.append(a)});
 root.append(links);
}
function initDecisionLab(){
 $('#decisionScenario').addEventListener('change',renderDecisionScenario);
 $('#useScenarioInDebrief').addEventListener('click',()=>{
  const key=$('#decisionScenario').value,scenario=decisionScenarios[key];
  $('#incidentTheme').value=({contact:'Faute et comportement',seven:'Jet de 7 mètres',passive:'Jeu passif',area:'Zone',substitution:'Remise en jeu / exécution',time:'Gestion du temps',teamwork:'Communication / coopération'})[key]||'Autre';
  $('#incidentRule').value=scenario.rule;
  $('#incidentLearning').value='Points à vérifier : '+scenario.questions.join(' | ')+'\nVigilance : '+scenario.avoid.join(' | ');
  $('#incidentStatus').textContent='Trame préparée depuis le laboratoire d’analyse.';
  $('#incidentForm').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
 });
 renderDecisionScenario();
}

function initIncidentForm(){
 const ids=['incidentCompetition','incidentTime','incidentTheme','incidentRule','incidentFacts','incidentDecision','incidentLearning'];
 const key='reflex.incident.v1';let saved={};try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch(e){}
 ids.forEach(id=>{const el=$('#'+id);if(saved[id]!==undefined)el.value=saved[id];el.addEventListener('input',save);el.addEventListener('change',save)});
 function save(){const data={};ids.forEach(id=>data[id]=$('#'+id).value);try{localStorage.setItem(key,JSON.stringify(data));$('#incidentStatus').textContent='Fiche enregistrée sur cet appareil'}catch(e){$('#incidentStatus').textContent='Stockage local indisponible'}}
 function buildText(){return ['REFLEX — FICHE DE SITUATION','Contexte : '+$('#incidentCompetition').value,'Période / temps : '+$('#incidentTime').value,'Thème : '+$('#incidentTheme').value,'Référence à vérifier : '+$('#incidentRule').value,'','FAITS OBSERVÉS',$('#incidentFacts').value,'','DÉCISION ET COMMUNICATION',$('#incidentDecision').value,'','ANALYSE / AXE DE PROGRÈS',$('#incidentLearning').value].join('\n')}
 $('#copyIncident').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(buildText());$('#incidentStatus').textContent='Fiche copiée'}catch(e){$('#incidentStatus').textContent='Copie indisponible : sélectionne les champs manuellement'}});
 $('#clearIncident').addEventListener('click',()=>{ids.forEach(id=>$('#'+id).value='');save()});
 if(ids.some(id=>$('#'+id).value))$('#incidentStatus').textContent='Fiche restaurée depuis cet appareil';
}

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
 const checks=$$('[data-match-check]');
 checks.forEach(input=>{input.checked=Boolean(saved.checks?.[input.dataset.matchCheck]);input.addEventListener('change',persist)});
 const notes=$('#matchNotes');notes.value=saved.notes||'';
 function persist(){const checksState={};checks.forEach(input=>checksState[input.dataset.matchCheck]=input.checked);try{localStorage.setItem(key,JSON.stringify({checks:checksState,notes:notes.value}));$('#notesStatus').textContent='Enregistré sur cet appareil'}catch(e){$('#notesStatus').textContent='Stockage local indisponible'}updateProgress()}
 function updateProgress(){const done=checks.filter(x=>x.checked).length;$('#checkProgress').textContent=done+' / '+checks.length+' points vérifiés';$('#checkProgressBar').style.width=(done/checks.length*100)+'%'}
 notes.addEventListener('input',()=>{ $('#notesStatus').textContent='Modifications non enregistrées';persist()});
 $('#resetMatchChecks').addEventListener('click',()=>{checks.forEach(x=>x.checked=false);persist()});
 $('#clearMatchNotes').addEventListener('click',()=>{notes.value='';persist()});
 updateProgress();
}



/* Carnet d'arbitrage personnel — données conservées localement. */
function initRefereeLog(){
 const key='reflex.referee-log.v1';
 const $id=id=>document.getElementById(id);
 const form=$id('refLogForm');
 if(!form)return;
 const date=$id('refLogDate');
 const todayISO=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
 date.value=todayISO();
 let entries=[];
 try{const parsed=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(parsed))entries=parsed}catch(e){}
 const average=entry=>{const values=Object.values(entry.ratings||{}).map(Number).filter(n=>Number.isFinite(n)&&n>=1&&n<=5);return values.length?values.reduce((a,b)=>a+b,0)/values.length:0};
 const formatDate=value=>{if(!value)return 'Date non précisée';const d=new Date(value+'T12:00:00');return Number.isNaN(d.getTime())?value:new Intl.DateTimeFormat('fr-FR',{day:'2-digit',month:'short',year:'numeric'}).format(d)};
 const escape=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(entries));$id('refLogStatus').textContent='Carnet enregistré sur cet appareil';render()}
  catch(e){$id('refLogStatus').textContent='Stockage indisponible : exporte tes données avant de fermer cette page.'}
 }
 function render(){
  const total=entries.length;
  const avg=total?entries.reduce((sum,e)=>sum+average(e),0)/total:0;
  $id('refLogTotal').textContent=String(total);
  $id('refLogAverage').textContent=total?avg.toFixed(1).replace('.',',')+'/5':'—';
  const latest=[...entries].sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];
  $id('refLogLast').textContent=latest?formatDate(latest.date):'—';
  const history=$id('refLogHistory');
  if(!total)history.innerHTML='<div class="data-empty"><b>Ton carnet commence ici.</b><p>Après une rencontre, ajoute une entrée pour construire ton historique.</p></div>';
  else history.innerHTML=[...entries].sort((a,b)=>(b.date||'').localeCompare(a.date||'')).map(entry=>{
   const ratings=entry.ratings||{};
   const bars=[['Placement',ratings.position],['Communication',ratings.communication],['Coopération',ratings.teamwork],['Cohérence',ratings.consistency]];
   return '<article class="ref-log-entry"><div class="ref-log-entry-top"><span>'+escape(formatDate(entry.date))+'</span><b>'+average(entry).toFixed(1).replace('.',',')+'/5</b></div><h4>'+escape(entry.category||'Rencontre')+'</h4><p>'+escape(entry.competition||'Contexte non précisé')+' · '+escape(entry.role||'')+'</p><div class="ref-log-bars">'+bars.map(([label,value])=>'<div><span>'+label+'</span><b>'+Number(value||0)+'/5</b><i><u style="width:'+(Number(value||0)*20)+'%"></u></i></div>').join('')+'</div>'+(entry.goal?'<p class="ref-log-goal"><strong>Prochain objectif :</strong> '+escape(entry.goal)+'</p>':'')+'<button type="button" class="ref-log-delete" data-delete-ref-log="'+escape(entry.id)+'">Supprimer cette entrée</button></article>';
  }).join('');
  const trend=$id('refLogTrend');
  if(trend){
   if(!total)trend.innerHTML='<span class="eyebrow">TENDANCES PAR COMPÉTENCE</span><p>Les tendances apparaîtront après plusieurs rencontres enregistrées.</p>';
   else{
    const dimensions=[['Placement','position'],['Communication','communication'],['Coopération','teamwork'],['Cohérence','consistency']];
    const timeline=[...entries].sort((a,b)=>(a.date||'').localeCompare(b.date||''));
    const first=timeline[0],last=timeline[timeline.length-1];
    const averages=dimensions.map(([label,key])=>{const values=entries.map(e=>Number(e.ratings?.[key])).filter(n=>Number.isFinite(n)&&n>=1&&n<=5);const delta=timeline.length>1?Number(last.ratings?.[key])-Number(first.ratings?.[key]):null;return{label,value:values.length?values.reduce((a,b)=>a+b,0)/values.length:0,delta:Number.isFinite(delta)?delta:null}});
    trend.innerHTML='<span class="eyebrow">TENDANCES PAR COMPÉTENCE · MOYENNES PERSONNELLES</span><div class="ref-trend-grid">'+averages.map(x=>'<div class="ref-trend-item"><div><span>'+x.label+'</span><b>'+x.value.toFixed(1).replace('.',',')+'/5</b></div><div class="ref-trend-track"><span style="width:'+(x.value*20)+'%"></span></div><small>'+(x.delta===null?'Une seule évaluation':(x.delta>0?'+':'')+x.delta.toFixed(1).replace('.',',')+' entre la première et la dernière')+'</small></div>').join('')+'</div><p>Ces indicateurs sont calculés à partir de tes auto-évaluations, dans l’ordre des dates. Ils ne constituent ni une note officielle ni une évaluation de formateur.</p>';
   }
  }
 }
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const entry={
   id:(globalThis.crypto?.randomUUID?.()||('ref-'+Date.now()+'-'+Math.random().toString(36).slice(2,8))),
   date:date.value,category:$id('refLogCategory').value.trim(),competition:$id('refLogCompetition').value.trim(),role:$id('refLogRole').value,
   ratings:{position:Number($id('refRatePosition').value),communication:Number($id('refRateCommunication').value),teamwork:Number($id('refRateTeamwork').value),consistency:Number($id('refRateConsistency').value)},
   success:$id('refLogSuccess').value.trim(),improve:$id('refLogImprove').value.trim(),goal:$id('refLogGoal').value.trim(),createdAt:new Date().toISOString()
  };
  if(!entry.date){$id('refLogStatus').textContent='Renseigne la date de la rencontre.';return}
  entries.push(entry);persist();
  form.reset();date.value=todayISO();
  ['refRatePosition','refRateCommunication','refRateTeamwork','refRateConsistency'].forEach(id=>$id(id).value='3');
 });
 $id('refLogHistory').addEventListener('click',event=>{
  const button=event.target.closest('[data-delete-ref-log]');
  if(!button)return;
  entries=entries.filter(entry=>entry.id!==button.dataset.deleteRefLog);persist();
 });
 $id('clearRefLog').addEventListener('click',()=>{
  if(!entries.length)return;
  if(!confirm('Supprimer toutes les entrées de ce carnet sur cet appareil ?'))return;
  entries=[];persist();
 });
 $id('exportRefLog').addEventListener('click',()=>{
  const payload={product:'REFLEX',exportedAt:new Date().toISOString(),schemaVersion:1,entries};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);const anchor=document.createElement('a');anchor.href=url;anchor.download='reflex-carnet-arbitrage.json';document.body.appendChild(anchor);anchor.click();anchor.remove();URL.revokeObjectURL(url);
  $id('refLogStatus').textContent='Export JSON préparé.';
 });
 render();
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

renderProfile();applyCompetitionFilters();initDataSectionMenu();initDataLab();initAutomaticFeed();renderCompetitionProfiles();$('#competitionIntelSearch').addEventListener('input',renderCompetitionProfiles);renderRuleLibrary();$('#ruleSearch').addEventListener('input',renderRuleLibrary);initDecisionLab();renderQuiz();initMatchWorkbench();initIncidentForm();initRefereeLog();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));