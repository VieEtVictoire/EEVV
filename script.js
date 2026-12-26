
const toggle = document.getElementById('menuToggle');
const nav = document.getElementById('mainNav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  toggle.textContent = open ? '×' : '☰';
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Ouvrir le menu');
  toggle.textContent = '☰';
}));
document.getElementById('year').textContent = new Date().getFullYear();
;

(async()=>{
  const isAdmin=location.hash==='#admin';
  window.addEventListener('hashchange',()=>{if(isAdmin?location.hash==='#accueil':location.hash==='#admin')location.reload();});
  const els=[...document.querySelectorAll('[data-k]')];
  const original=new Map(els.map(e=>[e,e.innerHTML]));
  let bar;
  const say=t=>{if(bar)bar.firstChild.textContent=t;};
  if(isAdmin){
    document.body.classList.add('admin');
    bar=document.createElement('div');bar.className='admin-bar';bar.setAttribute('role','status');
    bar.innerHTML='<span>Connexion…</span><a href="#accueil">Quitter</a>';
    document.body.append(bar);
  }
  const db=window.claude?await window.claude.use('db'):null;
  if(!db){say('Modification indisponible ici : connectez-vous et ouvrez l’artefact.');return;}
  db.collection('textes').onSnapshot(snap=>{
    const saved=new Map(snap.docs.map(d=>[d.id,d.data().texte]));
    els.forEach(e=>{
      const t=saved.get(e.dataset.k);
      if(typeof t==='string'){e.textContent=t;e.classList.add('changed');}
      else if(e.classList.contains('changed')){e.innerHTML=original.get(e);e.classList.remove('changed');}
    });
    say('Espace administrateurs');
  },()=>say('Impossible de lire les textes enregistrés.'));
  if(!isAdmin)return;
  const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='edit-btn';b.textContent=label;b.onclick=fn;return b;};
  els.forEach(el=>{
    const edit=button('Modifier',()=>{
      const box=document.createElement('div');box.className='edit-box';
      const area=document.createElement('textarea');area.value=el.innerText;area.setAttribute('aria-label','Nouveau texte');
      const close=()=>{box.remove();edit.hidden=false;};
      const run=async op=>{try{await op(db.doc('textes/'+el.dataset.k));close();say('Enregistré.');}catch(e){say('Refusé : seuls les administrateurs autorisés peuvent modifier.');}};
      box.append(area,button('Enregistrer',()=>area.value.trim()&&run(d=>d.set({texte:area.value.trim()}))),button('Annuler',close),button('Texte d’origine',()=>run(d=>d.delete())));
      edit.hidden=true;edit.after(box);area.focus();
    });
    el.after(edit);
  });
})();
;

(()=>{const B=BIBLE,N=["Genèse", "Exode", "Lévitique", "Nombres", "Deutéronome", "Josué", "Juges", "Ruth", "1 Samuel", "2 Samuel", "1 Rois", "2 Rois", "1 Chroniques", "2 Chroniques", "Esdras", "Néhémie", "Esther", "Job", "Psaumes", "Proverbes", "Ecclésiaste", "Cantique des cantiques", "Ésaïe", "Jérémie", "Lamentations", "Ézéchiel", "Daniel", "Osée", "Joël", "Amos", "Abdias", "Jonas", "Michée", "Nahum", "Habacuc", "Sophonie", "Aggée", "Zacharie", "Malachie", "Matthieu", "Marc", "Luc", "Jean", "Actes", "Romains", "1 Corinthiens", "2 Corinthiens", "Galates", "Éphésiens", "Philippiens", "Colossiens", "1 Thessaloniciens", "2 Thessaloniciens", "1 Timothée", "2 Timothée", "Tite", "Philémon", "Hébreux", "Jacques", "1 Pierre", "2 Pierre", "1 Jean", "2 Jean", "3 Jean", "Jude", "Apocalypse"];
const l=document.getElementById('livre'),c=document.getElementById('chapitre'),o=document.getElementById('versets');
N.forEach((n,i)=>l.add(new Option(n,i)));
const verses=()=>{o.replaceChildren(...B[l.value][c.value].map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));o.scrollTop=0;};
const chapters=()=>{c.replaceChildren(...B[l.value].map((_,i)=>new Option(i+1,i)));verses();};
l.onchange=chapters;c.onchange=verses;l.value=42;chapters();})();
;

(async()=>{
const $=i=>document.getElementById(i),el=(t,x)=>{const e=document.createElement(t);if(x)e.textContent=x;return e;};
const form=$('mform');let team=false,items=[],db,assets;
const draw=()=>{
  $('mlist').replaceChildren(...items.map(d=>{const v=d.data(),a=el('article');
    a.append(el('small',v.cat),el('h3',v.titre));
    if(v.image){const i=el(v.video?'video':'img');if(v.video){i.controls=true;i.playsInline=true;i.style.width='100%';}i.src=BLOB(v.image);i.alt=v.titre||v.cat;a.append(i);}
    if(v.texte&&v.texte.startsWith('https://')){const l=el('a','Ouvrir le lien');l.href=v.texte;l.target='_blank';l.rel='noopener';a.append(l);}
    else if(v.texte)a.append(el('p',v.texte));
    if(team){const x=el('button','Supprimer');x.onclick=()=>db.doc('medias/'+d.id).delete().catch(()=>$('metat').textContent='Suppression refusée.');a.append(el('br'),x);}
    return a;}));
  if(!items.length)$('mlist').append(el('p','Aucune publication pour le moment.'));
};
let bar;const mode=()=>{if(location.hash==='#media'){team=true;form.hidden=false;draw();$('medias').scrollIntoView();if(!bar){bar=el('div');bar.className='admin-bar';bar.innerHTML='Espace média<a href="#accueil">Quitter</a>';document.body.append(bar);document.body.classList.add('admin');}}else if(bar&&location.hash==='#accueil'){team=false;form.hidden=true;bar.remove();bar=null;document.body.classList.remove('admin');draw();}};
window.addEventListener('hashchange',mode);
form.onsubmit=async e=>{e.preventDefault();const say=t=>$('metat').textContent=t;
  if(!db)return say('Ouvrez l’artefact en ligne et connectez-vous.');
  const base={cat:$('mcat').value,titre:$('mtitre').value.trim(),texte:$('mtexte').value.trim(),t:Date.now()},files=[...$('mfile').files];
  if(!base.titre)return say('Ajoutez un titre.');
  if(files.length>50)return say('50 photos maximum à la fois.');if(files.length>1&&files.some(f=>!f.type.startsWith('image/')))return say('Envoyez les vidéos une par une.');
  const btn=form.querySelector('button');btn.disabled=true;let n=0;
  try{for(const f of files.length?files:[null]){const v={...base,t:base.t+n};if(f){if(!assets)return say('Envoi d’images non autorisé.');v.video=f.type.startsWith('video/');if(v.video){const d=await new Promise(r=>{const p=document.createElement('video');p.preload='metadata';p.onloadedmetadata=()=>{URL.revokeObjectURL(p.src);r(p.duration)};p.onerror=()=>r(NaN);p.src=URL.createObjectURL(f);});if(!(d>=10&&d<=21600))return say(Number.isNaN(d)?'Vidéo illisible.':'La vidéo doit durer entre 10 secondes et 6 heures.');}say('Envoi en cours…');v.image=(await assets.upload(f)).id;}
    await db.doc('medias/m'+v.t).set(v);n++;if(files.length>1)say('Envoi : '+n+'/'+files.length);}form.reset();say('Publié.');}
  catch(err){say('Envoi refusé : fichier trop lourd, format non accepté ou accès insuffisant. Publiés avant l’arrêt : '+n+'.');}finally{btn.disabled=false;}
};
mode();
if(!window.claude)return;
[db,assets]=await Promise.all([window.claude.use('db'),window.claude.use('assets')]);
if(db)db.collection('medias').onSnapshot(q=>{items=[...q.docs].sort((a,b)=>b.data().t-a.data().t);draw();},()=>{});
})();
