/* PORTFÓLIO MARCO — CONFIGURAÇÕES EDITÁVEIS */
const CONFIG = {
  instagram: '', // Exemplo: 'https://www.instagram.com/seu_perfil/'
  behance: '',   // Exemplo: 'https://www.behance.net/seu_perfil'
  email: '',     // Exemplo: 'seuemail@dominio.com'
  whatsapp: ''   // Exemplo: '5545999999999' (somente números, com DDI)
};

const PROJECTS = {
  revenda: {
    title: 'Revenda de Crédito | Vídeo Comercial',
    facts: [["Categoria","Comercial"],["Formato","9:16 (vertical)"],["Publicação","15/10/2026"],["Duração","3:25"],["Resolução","1080 × 1920"],["Edição","Marco de Pantufas"],["Quadros","60 fps"]],
    description: "Edição de vídeo comercial para redes sociais, em formato vertical, com legendas e destaques visuais para reforçar a mensagem.",
    summary: "Edição para redes sociais com legendas e destaques visuais.",
    editor: 'Marco de Pantufas',
    tags: ['Comercial', 'Redes sociais', 'Legendas', 'Formato vertical'],
    link: 'https://www.instagram.com/p/DehSM8RNq4f/',
    player: 'instagram'
  },
  gameplay: {
    title: 'Aquele Trio Criminoso! | Gameplay',
    facts: [["Categoria","Gameplay"],["Formato","16:9 (horizontal)"],["Publicação","30/08/2019"],["Duração","8:07"],["Resolução","1280 × 720"],["Edição","Marco de Pantufas"],["Participação","Piople e Cafeína"]],
    description: "Edição de gameplay de League of Legends para o canal próprio, com participação de Piople e Cafeína e foco nos momentos da partida.",
    summary: "Gameplay de League of Legends com Piople e Cafeína.",
    editor: 'Marco de Pantufas',
    contributors: ['Piople','Cafeína'],
    tags: ['Gameplay', 'League of Legends', 'YouTube', 'Canal próprio'],
    link: 'videos/aquele-trio-criminoso.mp4',
    poster: 'assets/trio-criminoso.webp',
    player: 'local'
  },
  pulvipar: {
    title: 'Pulvipar PY | Review de Evento',
    facts: [["Categoria","Evento"],["Formato","9:16 (vertical)"],["Publicação","Não informada"],["Duração","1:18"],["Resolução","720 × 1280"],["Edição","Marco de Pantufas"],["Data do evento","Novembro de 2026"]],
    description: "Edição de review em vídeo do evento Pulvipar PY, realizado no Paraguai em novembro de 2026, no formato vertical para redes sociais.",
    summary: "Review em vídeo do evento Pulvipar PY, realizado no Paraguai.",
    editor: 'Marco de Pantufas',
    tags: ['Evento', 'Review', 'Paraguai', 'Redes sociais', 'Formato vertical'],
    link: '', // O arquivo é reconstruído a partir das 17 partes publicadas.
    poster: 'assets/pulvipar-thumbnail-enviada.webp',
    player: 'chunked',
    parts: 17,
    expectedBytes: 19507873,
    partsBase: 'videos/pulvipar-parts/part-',
    aspect: 'portrait',
    downloadName: 'REVIEW DE EVENTO - PULVIPAR PY - NOVEMBRO 2026.mp4'
  },
  youtube: {
    title: 'Costura do Macaquinho Unissex | Tutorial',
    facts: [["Categoria","Tutorial"],["Formato","16:9 (horizontal)"],["Publicação","11/10/2024"],["Duração","Não informada"],["Resolução","Não informada"],["Edição","Marco de Pantufas"],["Plataforma","YouTube"]],
    description: "Edição de tutorial de costura do macaquinho unissex, apresentado em uma aula especial do Dia das Crianças para o YouTube.",
    summary: "Tutorial de costura em aula especial para o Dia das Crianças.",
    editor: 'Marco de Pantufas',
    tags: ['Tutorial', 'Costura', 'YouTube', 'Dia das Crianças'],
    link: 'https://www.youtube.com/watch?v=YpMTyFLAQr8',
    poster: 'assets/youtube.webp',
    player: 'external'
  }
};

function showToast(message) {
  let el=document.querySelector('.status-toast');
  if(!el){el=document.createElement('div');el.className='status-toast';el.setAttribute('role','status');document.body.appendChild(el)}
  el.textContent=message;el.hidden=false;
  clearTimeout(window.__toastTimeout);
  window.__toastTimeout=setTimeout(()=>{el.hidden=true},3000);
}

function initMobileMenu(){
  const btn=document.querySelector('.menu-toggle'); const side=document.querySelector('.sidebar');
  if(!btn||!side)return;
  btn.addEventListener('click',()=>{const next=!side.classList.contains('open');side.classList.toggle('open',next);btn.setAttribute('aria-expanded',String(next))});
  side.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{side.classList.remove('open');btn.setAttribute('aria-expanded','false')}));
  document.addEventListener('click',ev=>{if(!side.contains(ev.target)&&!btn.contains(ev.target)){side.classList.remove('open');btn.setAttribute('aria-expanded','false')}});
}

function initHome(){
  const tabs=document.querySelectorAll('[data-tab]'); const cards=document.querySelectorAll('.video-card'); const chips=document.querySelectorAll('[data-filter]');
  const counter=document.getElementById('section-count');const title=document.getElementById('section-title');const empty=document.getElementById('no-results');
  let selectedFilter='todos';
  const sections={inicio:'Destaques',videos:'Vídeos',shorts:'Shorts',gameplays:'Gameplays'};
  function apply(){
    const raw=decodeURIComponent(location.hash.replace('#',''));
    const tab=sections[raw]?raw:'videos';
    tabs.forEach(a=>{const active=a.dataset.tab===tab;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    document.querySelectorAll('[data-menu]').forEach(a=>a.classList.toggle('active',a.dataset.menu===tab));
    title.textContent=sections[tab];let shown=0,works=0;
    cards.forEach(card=>{
      const cats=card.dataset.category.split(' ');const matchesTab=tab==='inicio'||tab==='videos'||tab==='shorts'&&cats.includes('shorts')||tab==='gameplays'&&cats.includes('gameplays');
      const matchesFilter=selectedFilter==='todos'||cats.includes(selectedFilter);
      const isVisible=matchesTab&&matchesFilter;
      card.hidden=!isVisible;if(isVisible){shown++;if(card.dataset.published==='true')works++}
    });
    document.querySelectorAll('.ratio-group').forEach(group=>{
      group.hidden=!Array.from(group.querySelectorAll('.video-card')).some(card=>!card.hidden);
    });
    empty.hidden=shown!==0;counter.textContent=works===1?'1 trabalho':works+' trabalhos';
  }
  chips.forEach(chip=>chip.addEventListener('click',()=>{selectedFilter=chip.dataset.filter;chips.forEach(c=>{const active=c===chip;c.classList.toggle('active',active);c.setAttribute('aria-pressed',String(active))});apply()}));
  document.querySelectorAll('.reset-filters').forEach(b=>b.addEventListener('click',()=>{selectedFilter='todos';chips.forEach(c=>{const active=c.dataset.filter==='todos';c.classList.toggle('active',active);c.setAttribute('aria-pressed',String(active))});if(location.hash==='#gameplays')location.hash='#videos';else apply()}));
  window.addEventListener('hashchange',()=>{selectedFilter='todos';chips.forEach(c=>{const active=c.dataset.filter==='todos';c.classList.toggle('active',active);c.setAttribute('aria-pressed',String(active))});apply()});
  apply();
}

function initWatch(){
  const params=new URLSearchParams(location.search); const id=params.get('projeto')||'revenda';const item=PROJECTS[id];
  if(!item){document.getElementById('watch-title').textContent='Projeto não encontrado';document.getElementById('player-container').textContent='Volte ao canal para escolher um trabalho.';return;}
  document.title=item.title+' — Marco de Pantufas';document.getElementById('watch-title').textContent=item.title;
  const facts=document.getElementById('watch-facts');
  item.facts.forEach(([label,value])=>{
    const fact=document.createElement('div');fact.className='watch-fact';
    const factLabel=document.createElement('span');factLabel.className='watch-fact-label';factLabel.textContent=label;
    const factValue=document.createElement('strong');factValue.textContent=value;
    fact.append(factLabel,factValue);facts.appendChild(fact);
  });
  document.getElementById('watch-description-text').textContent=item.description;
  const link=document.getElementById('external-video');
  if(item.link)link.href=item.link;else link.removeAttribute('href');
  const tags=document.getElementById('watch-tags');item.tags.forEach(t=>{const el=document.createElement('span');el.textContent=t;tags.appendChild(el)});
  const area=document.getElementById('player-container');area.textContent='';
  if(item.player==='local'||item.player==='chunked'){
    area.classList.add('local');
    if(item.aspect==='portrait')area.classList.add('portrait');
    const player=document.createElement('video');
    player.controls=true;player.preload='metadata';player.playsInline=true;
    player.poster=item.poster;player.setAttribute('aria-label',item.title);
    area.appendChild(player);
    link.textContent='Baixar vídeo em MP4 ↓';
    link.removeAttribute('target');
    link.setAttribute('download',item.downloadName||'AQUELE TRIO CRIMINOSO - Piople e Cafeína.mp4');
    const note=document.createElement('p');note.className='player-fallback';
    area.appendChild(note);

    if(item.player==='chunked'){
      // Os 17 pedaços originais estão hospedados no GitHub Pages.
      // Reconstrói o MP4 em memória preservando bytes, áudio e qualidade.
      link.hidden=true;
      player.controls=false; // Evita botão de play vazio antes de ter dados
      player.setAttribute('aria-busy','true');
      note.setAttribute('role','status');
      note.setAttribute('aria-live','polite');
      const progressWrap=document.createElement('div');
      progressWrap.className='video-download-progress';
      const progress=document.createElement('progress');
      progress.max=item.parts;progress.value=0;
      progress.setAttribute('aria-label','Progresso de carregamento do vídeo');
      progressWrap.appendChild(progress);
      area.insertBefore(progressWrap,note);
      let fileUrl=null;
      let running=false;
      const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
      async function getPart(filename,index){
        let lastError;
        for(let attempt=1;attempt<=3;attempt++){
          try{
            const response=await fetch(filename,{cache:'default'});
            if(!response.ok)throw new Error('HTTP '+response.status);
            const data=await response.arrayBuffer();
            if(data.byteLength===0)throw new Error('arquivo vazio');
            return data;
          }catch(err){
            lastError=err;
            if(attempt<3)await pause(350*attempt);
          }
        }
        throw new Error('Falha ao obter a parte '+(index+1)+' de '+item.parts+': '+lastError.message);
      }
      async function prepareOriginal(){
        if(running)return;
        running=true;
        progressWrap.hidden=false;
        progress.value=0;
        player.removeAttribute('src');
        player.controls=false;
        player.setAttribute('aria-busy','true');
        if(fileUrl){URL.revokeObjectURL(fileUrl);fileUrl=null;}
        const retry=area.querySelector('.video-retry');
        if(retry)retry.remove();
        note.textContent='Preparando vídeo original… 0%';
        try{
          const parts=Array(item.parts);
          let completed=0, next=0;
          await Promise.all(Array.from({length:Math.min(4,item.parts)},async()=>{
            while(next<item.parts){
              const i=next++;
              const filename=item.partsBase+String(i).padStart(2,'0')+'.bin';
              parts[i]=await getPart(filename,i);
              completed++;
              progress.value=completed;
              note.textContent='Carregando vídeo original… '+Math.round(completed/item.parts*100)+'% ('+completed+'/'+item.parts+' partes)';
            }
          }));
          const total=parts.reduce((sum,part)=>sum+part.byteLength,0);
          if(item.expectedBytes&&total!==item.expectedBytes){
            throw new Error('O vídeo está incompleto ('+total+' de '+item.expectedBytes+' bytes).');
          }
          fileUrl=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));
          player.src=fileUrl;
          player.load();
          player.controls=true;
          player.removeAttribute('aria-busy');
          link.href=fileUrl;
          link.hidden=false;
          link.textContent='Baixar vídeo em MP4 ↓';
          progressWrap.hidden=true;
          note.textContent='Vídeo carregado. Pressione Play para assistir ou baixe o MP4.';
        }catch(err){
          progressWrap.hidden=true;
          link.hidden=true;
          player.removeAttribute('src');
          note.textContent='Falha ao carregar o vídeo: '+err.message;
          const retryButton=document.createElement('button');
          retryButton.type='button';
          retryButton.className='video-retry';
          retryButton.textContent='Tentar carregar novamente';
          retryButton.addEventListener('click',prepareOriginal);
          area.appendChild(retryButton);
        }finally{
          running=false;
        }
      }
      player.addEventListener('error',()=>{
        if(!player.src)return;
        note.textContent='Seu navegador não conseguiu reproduzir este MP4. Use o botão de download para abrir em outro player.';
      });
      window.addEventListener('pagehide',()=>{if(fileUrl)URL.revokeObjectURL(fileUrl)},{once:true});
      prepareOriginal();
    }else{
      const source=document.createElement('source');
      source.src=item.link;source.type='video/mp4';player.appendChild(source);
      note.textContent='Reprodução diretamente do arquivo do portfólio. Se preferir, use o botão para baixar o MP4.';
      player.addEventListener('error',()=>{
        note.textContent='O vídeo não está disponível neste site.';
        link.hidden=true;
      });
    }
  }else if(item.player==='external'){
    area.classList.add('external');
    const cover=document.createElement('a');
    cover.href=item.link;cover.target='_blank';cover.rel='noopener noreferrer';cover.className='external-poster';cover.setAttribute('aria-label','Abrir vídeo original no YouTube');
    const img=document.createElement('img');img.src=item.poster;img.alt=item.title;
    const overlay=document.createElement('span');overlay.className='external-overlay';overlay.innerHTML='<span class="external-play">▶</span><span class="external-text">Assistir no YouTube</span>';
    cover.append(img,overlay);area.appendChild(cover);
    const note=document.createElement('p');note.className='player-fallback';
    note.innerHTML='Este projeto abre diretamente no YouTube para evitar erros de incorporação do player.';
    area.appendChild(note);
  }else{
    const frame=document.createElement('iframe');frame.setAttribute('allowfullscreen','');frame.setAttribute('loading','lazy');frame.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
    area.classList.add('vertical');frame.src='https://www.instagram.com/p/DehSM8RNq4f/embed/';frame.title='Revenda de Crédito no Instagram';frame.setAttribute('allow','fullscreen; picture-in-picture');
    area.appendChild(frame);
    const note=document.createElement('p');note.className='player-fallback';note.append('Se a plataforma bloquear o player, ');
    const original=document.createElement('a');original.href=item.link;original.target='_blank';original.rel='noopener noreferrer';original.textContent='assista ao vídeo original ↗';note.appendChild(original);area.appendChild(note);
  }
}

function initAbout(){
  const grid=document.getElementById('contact-grid');
  const defs=[
    {label:'Instagram',icon:'◎',key:'instagram',hint:'Adicionar link do Instagram'},
    {label:'Behance',icon:'Bē',key:'behance',hint:'Adicionar link do Behance'},
    {label:'E-mail',icon:'✉',key:'email',hint:'Adicionar e-mail profissional'},
    {label:'WhatsApp',icon:'◉',key:'whatsapp',hint:'Adicionar número de WhatsApp'}
  ];
  defs.forEach(d=>{
    const value=CONFIG[d.key].trim();const href=d.key==='email'?'mailto:'+value:d.key==='whatsapp'?'https://wa.me/'+value.replace(/\D/g,''):value;
    const a=document.createElement(value?'a':'div');a.className='contact-item'+(value?'':' unconfigured');
    if(value){a.href=href;if(d.key!=='email'){a.target='_blank';a.rel='noopener noreferrer'}}
    const icon=document.createElement('span');icon.className='contact-icon';icon.textContent=d.icon;
    const copy=document.createElement('span');copy.className='contact-text';const strong=document.createElement('strong');strong.textContent=d.label;
    const small=document.createElement('small');small.textContent=value||(d.hint+' (configurar)');copy.append(strong,small);a.append(icon,copy);grid.appendChild(a)
  });
  document.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
    const val=b.dataset.copy;
    try{await navigator.clipboard.writeText(val);showToast('Nome de perfil copiado: '+val)}
    catch(e){showToast('Nome de perfil: '+val)}
  }));
}

initMobileMenu();
if(document.body.dataset.page==='home')initHome();
if(document.body.dataset.page==='project')initWatch();
if(document.body.dataset.page==='about')initAbout();
