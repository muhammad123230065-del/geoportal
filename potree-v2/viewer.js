'use strict';
const byId = id => document.getElementById(id);
const status = (msg, error=false) => {byId('status').textContent=msg;byId('status').classList.toggle('error',error);};
let cloud;
async function start(){
  if(!window.Potree)throw new Error('Pustaka Potree gagal dimuat. Periksa jaringan dan file vendor.');
  const url = new URL('https://geoportal-data.muhammad-123230065.workers.dev/potree/metadata.json',location.href).href;
  const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw new Error('Metadata HTTP '+r.status);
  const meta=await r.json();if(!meta.attributes||!meta.hierarchy)throw new Error('Metadata Potree 2 tidak valid.');
  byId('count').textContent=Number(meta.points).toLocaleString('id-ID');
  const probe=await fetch(new URL('octree.bin',url),{headers:{Range:'bytes=0-31'},cache:'no-store'});
  if(probe.status!==206){if(probe.body)await probe.body.cancel();throw new Error('HTTP Range belum berfungsi: '+probe.status);}
  await probe.arrayBuffer();
  const viewer=window.viewer=new Potree.Viewer(byId('potree_render_area'));
  viewer.setEDLEnabled(false);viewer.setFOV(60);viewer.setPointBudget(1000000);viewer.setBackground('white');
  viewer.loadGUI(()=>{viewer.setLanguage('en');$('#menu_tools').next().show();$('#menu_scene').next().show();});
  byId('fit').onclick=()=>viewer.fitToScreen();
  byId('top').onclick=()=>{if(typeof viewer.setTopView==='function')viewer.setTopView();};
  byId('front').onclick=()=>{if(typeof viewer.setFrontView==='function')viewer.setFrontView();};
  byId('bg').onchange=e=>viewer.setBackground(e.target.value);
  byId('budget').onchange=e=>viewer.setPointBudget(Number(e.target.value));
  byId('color').onchange=e=>{if(cloud)cloud.material.activeAttributeName=e.target.value;};
  byId('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else byId('stage').requestFullscreen().catch(e=>status(e.message,true));};
  const attrs=meta.attributes.map(a=>String(a.name).toLowerCase());
  const rgb=attrs.find(a=>['rgb','rgba','color'].includes(a));
  const color=byId('color');color.options[0].disabled=!rgb;color.options[0].value='rgba';color.options[2].disabled=!attrs.includes('classification');color.options[3].disabled=!attrs.includes('intensity');color.value=rgb?'rgba':'elevation';
  status('HTTP 206 OK · memuat point cloud…');
  let loaded=false;
  const timer=setTimeout(()=>{if(!loaded)status('Belum tampil. Periksa F12 → Console/Network dan metadata.',true);},30000);
  const result=Potree.loadPointCloud(url,'SUTET Bantargadung',e=>{
    if(!e||!e.pointcloud){status('Potree gagal membaca dataset.',true);return;}
    cloud=e.pointcloud;viewer.scene.addPointCloud(cloud);cloud.material.size=1;cloud.material.pointSizeType=Potree.PointSizeType.ADAPTIVE;cloud.material.activeAttributeName=color.value;viewer.fitToScreen();loaded=true;clearTimeout(timer);status('Point cloud dimuat · HTTP Range aktif');
  });
  if(result && typeof result.catch==='function')result.catch(e=>{clearTimeout(timer);status(String(e),true);});
}
start().catch(e=>status(e.message,true));
