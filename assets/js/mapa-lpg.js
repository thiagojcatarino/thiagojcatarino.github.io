(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const map = $('mapa-lpg');
  if (!map) return;
  const ns = 'http://www.w3.org/2000/svg';
  const fullView = [0,0,900,850];
  const colors = ['#faf7ef','#f5ddce','#e3b29b','#c97b63','#8b5e3c'];
  const noData = '#b7bdc0';
  const UFs = {'11':'RO','12':'AC','13':'AM','14':'RR','15':'PA','16':'AP','17':'TO','21':'MA','22':'PI','23':'CE','24':'RN','25':'PB','26':'PE','27':'AL','28':'SE','29':'BA','31':'MG','32':'ES','33':'RJ','35':'SP','41':'PR','42':'SC','43':'RS','50':'MS','51':'MT','52':'GO','53':'DF'};
  const data = new globalThis.Map();
  const paths = new globalThis.Map();
  const brl = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
  const pct = new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1});
  const money = n => n == null ? 'Sem registro' : brl.format(n);
  const rate = n => n == null ? 'Sem registro' : pct.format(n)+'%';
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const ufName = r => UFs[r[2]] || r[2];
  const svg = document.createElementNS(ns,'g');
  map.append(svg);
  let selected = null, view = fullView.slice();
  function setView(v){ view = v.slice();map.setAttribute('viewBox',view.join(' ')); }
  function shade(p){if(p==null)return noData;return p===0?colors[0]:p<=25?colors[1]:p<=50?colors[2]:p<=75?colors[3]:colors[4];}
  function renderColors(){
    const index=$('indicador-lpg').value==='pct_trans'?9:8;
    for (const [key,r] of data) paths.get(key).setAttribute('fill',r[3]==='sem_dado'?noData:shade(r[index]));
  }
  function select(id, zoom=false){
    const r=data.get(id); if(!r)return;
    if(selected) paths.get(selected)?.classList.remove('selected');
    selected=id; const path=paths.get(id);path.classList.add('selected');svg.append(path);
    $('nome-municipio').textContent=r[1]+' · '+ufName(r);
    $('cod-municipio').textContent='IBGE '+r[0];
    const detail=$('dados-municipio');detail.replaceChildren();
    if(r[3]==='sem_dado'){
      const p=document.createElement('p');p.textContent='Sem registro no arquivo municipal LPG utilizado. Ausência de registro não significa utilização zero.';detail.append(p);
    }else{
      const dl=document.createElement('dl');
      const fields=[['Transferido',money(r[4])],['Rendimentos',money(r[5])],['Utilizado',money(r[6])],['Saldo',money(r[7])],['Utilização / (transferência + rendimentos)',rate(r[8])],['Utilização / transferência original',rate(r[9])]];
      for(const [name,value] of fields){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=name;dd.textContent=value;dl.append(dt,dd);}
      detail.append(dl);
      if(r[3]==='DF_equiv'){const note=document.createElement('p');note.textContent='Distrito Federal representado pela unidade territorial equivalente de Brasília.';detail.append(note);}
    }
    if(zoom){const b=path.getBBox();const w=Math.max(b.width*2.5,100),h=Math.max(w*850/900,b.height*2.5,100);setView([b.x+b.width/2-h*900/850/2,b.y+b.height/2-h/2,h*900/850,h]);}
  }
  function search(){
    const q=norm($('busca-lpg').value.trim()),uf=$('uf-lpg').value;
    const list=$('resultados-lpg');list.replaceChildren();if(!q&&!uf)return;
    const matches=[...data.values()].filter(r=>(!uf||ufName(r)===uf)&&(!q||norm(r[1]).includes(q)||r[0].includes(q))).sort((a,b)=>a[1].localeCompare(b[1],'pt-BR'));
    for(const r of matches.slice(0,12)){const b=document.createElement('button');b.type='button';b.textContent=r[1]+' · '+ufName(r);b.addEventListener('click',()=>{select(r[0],true);$('busca-lpg').value=r[1];list.replaceChildren();});list.append(b);}
    if(matches.length===0){const p=document.createElement('p');p.textContent='Nenhum município encontrado.';list.append(p);}
  }
  $('busca-lpg').addEventListener('input',search);$('uf-lpg').addEventListener('change',search);
  $('indicador-lpg').addEventListener('change',renderColors);
  $('map-reset').addEventListener('click',()=>setView(fullView));
  $('map-in').addEventListener('click',()=>{const [x,y,w,h]=view;setView([x+w*.125,y+h*.125,w*.75,h*.75]);});
  $('map-out').addEventListener('click',()=>{const [x,y,w,h]=view;const factor=Math.min(1.333,900/w);if(factor<=1){setView(fullView);return;}setView([x-(factor-1)*w/2,y-(factor-1)*h/2,w*factor,h*factor]);});
  map.addEventListener('click',e=>{const id=e.target.dataset.id;if(id)select(id);});
  const legend=$('mapa-legenda');
  ['0%','> 0 a 25%','> 25 a 50%','> 50 a 75%','> 75%','Sem registro'].forEach((s,i)=>{const span=document.createElement('span');span.className='map-legend-item';const dot=document.createElement('i');dot.style.backgroundColor=[...colors,noData][i];span.append(dot,document.createTextNode(s));legend.append(span);});
  const base=new URL('../data/mapa-lpg/', document.baseURI);
  async function loadJSON(url){const r=await fetch(url);if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
  async function init(){
    try{const manifest=await loadJSON(new URL('manifest.json',base));const groups=await Promise.all(manifest.parts.map(file=>loadJSON(new URL(file,base))));const rows=groups.flat();if(rows.length!==manifest.count||new Set(rows.map(r=>r[0])).size!==manifest.count)throw Error('Catálogo incompleto');
      const frag=document.createDocumentFragment();
      for(const r of rows){data.set(r[0],r);const p=document.createElementNS(ns,'path');p.setAttribute('d',r[10]);p.dataset.id=r[0];p.setAttribute('fill',r[3]==='sem_dado'?noData:shade(r[8]));const title=document.createElementNS(ns,'title');title.textContent=r[1]+' · '+ufName(r);p.append(title);frag.append(p);paths.set(r[0],p);}
      svg.append(frag);const ufSelect=$('uf-lpg');for(const uf of Object.values(UFs).sort()){const option=document.createElement('option');option.textContent=uf;option.value=uf;ufSelect.append(option);}
      $('map-status').textContent='5.570 unidades territoriais · 5.465 com registro · 105 sem registro';$('map-status').setAttribute('data-ready','true');
      renderColors();
    }catch(err){$('map-status').textContent='Não foi possível carregar o mapa. Recarregue a página para tentar novamente.';console.error('Mapa LPG:',err);}
  }
  init();
})();
