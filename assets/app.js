'use strict';
const search=document.querySelector('#search'), group=document.querySelector('#group'), count=document.querySelector('#count');
function filter(){const q=(search?.value||'').toLowerCase().trim(),g=group?.value||'';let n=0;document.querySelectorAll('#catalog tbody tr').forEach(r=>{const show=(!g||r.dataset.group===g)&&r.textContent.toLowerCase().includes(q);r.hidden=!show;if(show)n++});if(count)count.textContent=`${n} produk`}
search?.addEventListener('input',filter);group?.addEventListener('change',filter);
const d=document.querySelector('#lightbox');document.querySelectorAll('img.zoomable').forEach(im=>im.addEventListener('click',()=>{const big=d.querySelector('img');big.src=im.src;big.alt=im.alt;d.showModal()}));document.querySelector('#close-image')?.addEventListener('click',()=>d.close());d?.addEventListener('click',e=>{if(e.target===d)d.close()});
