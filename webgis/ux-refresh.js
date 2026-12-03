'use strict';
(()=>{
 const el=id=>document.getElementById(id), aside=document.querySelector('.layout aside'), layout=document.querySelector('.layout'), intro=document.querySelector('.intro'), wrap=document.querySelector('.mapwrap');
 if(!aside||!layout||!intro||!wrap||!['all','osm','raster-choice','distance','status','map'].every(el))return;
 const loc=el('all').closest('section'), base=el('osm').closest('section'), raster=el('raster-choice').closest('section'), measure=el('distance').closest('section'), status=el('status').closest('section');if(new Set([loc,base,raster,measure,status]).size!==5||![loc,base,raster,measure,status].every(x=>x&&aside.contains(x)))return;
 let mapRef=null;
 const node=(tag,cls,text)=>{const x=document.createElement(tag);x.className=cls||'';if(text)x.textContent=text;return x;};
 const btn=(text,cls)=>{const b=node('button',cls,text);b.type='button';return b;};
 const heading=node('div','ux-panel-top');heading.append(node('strong','','Panel eksplorasi'),node('small','','Pilih wilayah, layer, atau alat ukur.'));aside.prepend(heading);
 base.classList.add('ux-basemap');status.classList.add('ux-status');aside.append(base);
 const tabs=node('div','ux-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Panel peta');const content=node('div','ux-content');
 const panels=[['Lokasi',loc],['Raster',raster],['Ukur',measure]], tabButtons=[];
 function switchTab(i,focus=false){panels.forEach(([,p],j)=>{p.hidden=j!==i;tabButtons[j].setAttribute('aria-selected',String(j===i));tabButtons[j].tabIndex=j===i?0:-1;});if(focus)tabButtons[i].focus();}
 panels.forEach(([name,p],i)=>{p.id='ux-panel-'+i;p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby','ux-tab-'+i);const b=btn(name);b.id='ux-tab-'+i;b.setAttribute('role','tab');b.setAttribute('aria-controls',p.id);b.onclick=()=>switchTab(i);b.onkeydown=e=>{if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();switchTab(e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3,true);}};tabButtons.push(b);tabs.append(b);content.append(p);});aside.append(tabs,content,status);switchTab(0);
 const help=node('p','ux-help');help.textContent='Tips: aktifkan OpenStreetMap untuk konteks wilayah; gunakan Raster untuk memilih citra dan legenda.';layout.after(help);
 aside.id='ux-sidebar';const actions=node('div','ux-head-actions');const pill=intro.querySelector('.pill');if(pill)actions.append(pill);const toggle=btn('Sembunyikan panel');toggle.setAttribute('aria-controls',aside.id);toggle.setAttribute('aria-expanded','true');actions.append(toggle);intro.append(actions);
 function collapse(value){layout.classList.toggle('ux-collapsed',value);toggle.textContent=value?'Tampilkan panel':'Sembunyikan panel';toggle.setAttribute('aria-expanded',String(!value));if(mapRef)requestAnimationFrame(()=>mapRef.resize());}
 toggle.onclick=()=>collapse(!layout.classList.contains('ux-collapsed'));
 const mapbar=node('div','ux-mapbar');const reset=btn('');reset.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/><circle cx="12" cy="12" r="3"/></svg> Semua lokasi';reset.disabled=el('all').disabled;reset.onclick=()=>el('all').click();const cog=node('a','','Raster COG ↗');cog.href='../cog-v2/';const layerNote=node('div','ux-layer-note','Layer: batas wilayah');mapbar.append(reset,cog,layerNote);wrap.append(mapbar);
 const updateLayer=()=>{const s=el('raster-choice');layerNote.textContent='Layer: '+(s.value?s.selectedOptions[0].textContent:'batas wilayah')+(el('osm').checked?' · OSM':'');};el('raster-choice').addEventListener('change',updateLayer);el('osm').addEventListener('change',updateLayer);
 const clear=el('clear');document.addEventListener('keydown',e=>{if(e.key==='Escape'&&clear&&!clear.disabled&&[el('distance'),el('area')].some(b=>b.getAttribute('aria-pressed')==='true'))clear.click();});
 if(window.ResizeObserver)new ResizeObserver(()=>{if(mapRef)mapRef.resize();}).observe(wrap);
 document.addEventListener('geoportal-map-ready',e=>{mapRef=e.detail.map;reset.disabled=false;updateLayer();requestAnimationFrame(()=>mapRef.resize());});
 // Works even if a cached map has already initialized before this script.
 if(window.MutationObserver)new MutationObserver(()=>{reset.disabled=el('all').disabled;}).observe(el('all'),{attributes:true,attributeFilter:['disabled']});
 const tip=node('p','hint','Tekan Esc untuk keluar dari mode ukur dan menghapus hasil sementara.');measure.append(tip);
})();
