'use strict';
// Additional module: leaves the original AOI and measurement functions intact.
document.addEventListener('geoportal-map-ready', async e => {
 const map=e.detail.map, features=e.detail.features, el=id=>document.getElementById(id);
 const status=el('raster-status'), select=el('raster-choice'), opacity=el('raster-opacity'), fit=el('raster-fit'), legend=el('raster-legend');
 let manifest;
 const allowed=['ortho','dsm','dtm','ndsm'], source='local-raster', layer='local-raster';
 const names={ortho:'Orthophoto',dsm:'DSM – Elevasi permukaan',dtm:'DTM – Elevasi tanah',ndsm:'nDSM – Tinggi relatif'};
 try {
  const response=await fetch('raster-data/manifest.json',{cache:'no-store'});
  if(!response.ok)throw new Error('Pratinjau belum tersedia. Jalankan skrip ekspor di QGIS.');
  manifest=await response.json();
  if(manifest.crs!=='EPSG:3857'||!Array.isArray(manifest.coordinates)||manifest.coordinates.length!==4||!manifest.coordinates.every(x=>Array.isArray(x)&&x.length===2&&x.every(Number.isFinite)))throw new Error('Manifest georeferensi tidak valid. Ekspor ulang.');
  // Accept only the expected local PNG names, including versioned exports.
  const keys=allowed.filter(k=>{
   const image=manifest.layers?.[k]?.image;
   return typeof image==='string' && new RegExp('^'+k+'(?:-[a-zA-Z0-9_-]+)?\\.png$').test(image);
  });
  if(!keys.length)throw new Error('Tidak ada raster yang berhasil diekspor.');
  for(const k of keys){const option=document.createElement('option');option.value=k;option.textContent=names[k];select.append(option);}
  select.disabled=false;opacity.disabled=false;status.textContent=`${keys.length}/4 raster tersedia · ${manifest.width} × ${manifest.height} px · lokal`;
  if(keys.length<4)status.textContent+='; periksa log QGIS untuk raster yang belum tersedia.';
  function showLegend(key){legend.replaceChildren();if(!key)return;let d=manifest.layers[key];let h=document.createElement('b');h.textContent=d.unit==='RGB'?'Orthophoto (RGB)':`Legenda (${d.unit})`;legend.append(h);for(const pair of d.legend||[]){let row=document.createElement('p'),sw=document.createElement('span');sw.className='swatch';if(/^#[0-9a-f]{6}$/i.test(pair[1]))sw.style.background=pair[1];row.append(sw,document.createTextNode(pair[0]));legend.append(row);}if(Array.isArray(d.preview_range)){let p=document.createElement('p');p.className='hint';p.textContent=`Rentang pratinjau: ${d.preview_range.map(v=>Number(v).toLocaleString('id-ID',{maximumFractionDigits:2})).join(' – ')} m`;legend.append(p);}let p=document.createElement('p');p.className='hint';p.textContent='Pratinjau georeferensi; bukan raster resolusi penuh atau alat pembacaan nilai piksel.';legend.append(p);}
  function change(){let key=select.value;if(map.getLayer(layer))map.removeLayer(layer);if(map.getSource(source))map.removeSource(source);fit.disabled=!key;showLegend(key);if(!key)return;map.addSource(source,{type:'image',url:'raster-data/'+encodeURIComponent(manifest.layers[key].image)+'?v='+encodeURIComponent(manifest.generated_utc||''),coordinates:manifest.coordinates});let before=features[0]?.properties.id_keg+'-fill';map.addLayer({id:layer,type:'raster',source,paint:{'raster-opacity':Number(opacity.value)/100,'raster-fade-duration':0,'raster-resampling':key==='ortho'?'linear':'nearest'}},map.getLayer(before)?before:undefined);}
  select.onchange=change;opacity.oninput=()=>{el('opacity-label').textContent=opacity.value+'%';if(map.getLayer(layer))map.setPaintProperty(layer,'raster-opacity',Number(opacity.value)/100);};
  fit.onclick=()=>{const b=new maplibregl.LngLatBounds();manifest.coordinates.forEach(c=>b.extend(c));map.fitBounds(b,{padding:55,maxZoom:18,duration:700});};
  map.on('error',ev=>{if(ev.sourceId===source||String(ev.error?.message||'').includes('raster-data/'))status.textContent='Gagal memuat gambar raster. Periksa hasil ekspor QGIS dan muat ulang halaman.';});
 } catch(err){status.textContent=err.message;}
});
