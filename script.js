document.getElementById('year').textContent=new Date().getFullYear();
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav');
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',open?'true':'false');menu.textContent=open?'×':'☰'});
document.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='☰'}));
document.querySelectorAll('.brochure-card').forEach(card=>{
 let page=0;const pages=card.dataset.pages.split('|'),prev=card.querySelector('.flip-prev'),next=card.querySelector('.flip-next'),label=card.querySelector('.flip-page'),caption=card.querySelector('.flip-caption'),cover=card.querySelector('.brochure-cover');
 function update(){label.textContent=`Preview ${page+1} / ${pages.length}`;caption.textContent=pages[page]+' • interactive preview';prev.disabled=page===0;next.disabled=page===pages.length-1;cover.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-12deg)'},{transform:'rotateY(0deg)'}],{duration:420,easing:'ease-out'});}
 prev.addEventListener('click',()=>{page=Math.max(0,page-1);update()});next.addEventListener('click',()=>{page=Math.min(pages.length-1,page+1);update()});
 card.querySelector('.enquire-btn').addEventListener('click',()=>{const product=card.querySelector('.product-input').value.trim();const brand=card.dataset.brand;if(!product){card.querySelector('.product-input').focus();card.querySelector('.product-input').placeholder='Enter a product name first';return;}const msg=`Hi Riekie! I'd like to enquire about this ${brand} product: ${product}. Please could you help me with more information?`;window.open('https://wa.me/27730545775?text='+encodeURIComponent(msg),'_blank','noopener');});
});
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
