const demos = [
  {id:'demo-1',name:'Extravagant Black / Silver Frames',category:'Eyewear',price:0,image_url:'images/glasses-black-silver.jpeg',description:'Statement frames with silver detailing.'},
  {id:'demo-2',name:'Extravagant Clear / Silver Frames',category:'Eyewear',price:0,image_url:'images/glasses-clear-silver.jpeg',description:'Clear frames with refined silver details.'},
  {id:'demo-3',name:'Extravagant Black / Gold Frames',category:'Eyewear',price:0,image_url:'images/glasses-black-gold.jpeg',description:'Black frames with gold detailing.'},
  {id:'demo-4',name:'Extravagant Signature Detail',category:'Eyewear',price:0,image_url:'images/glasses-detail-1.jpeg',description:'A closer look at the finish.'},
  {id:'phone-samsung-a55',name:'Samsung Galaxy A55 5G',category:'Phones',price:0,image_url:'images/phones/products/samsung-galaxy-a55.webp',description:'Sample listing using the supplied Galaxy A55 photo. Confirm availability, storage and price.'},
  {id:'phone-samsung-s24',name:'Samsung Galaxy S24',category:'Phones',price:0,image_url:'images/phones/products/samsung-galaxy-s24.webp',description:'Sample listing using the supplied Galaxy S24 photo. Confirm availability, storage and price.'},
  {id:'phone-iphone-15',name:'Apple iPhone 15',category:'Phones',price:0,image_url:'images/phones/products/iphone-15.webp',description:'Sample listing using the supplied iPhone 15 photo. Confirm availability, storage and price.'},
  {id:'phone-iphone-15-pro',name:'Apple iPhone 15 Pro',category:'Phones',price:0,image_url:'images/phones/products/iphone-15-pro.webp',description:'Sample listing using the supplied iPhone 15 Pro photo. Confirm availability, storage and price.'},
  {id:'phone-tecno-spark-20',name:'Tecno Spark 20',category:'Phones',price:0,image_url:'images/phones/products/tecno-spark-20.jpeg',description:'Sample listing using the supplied Tecno Spark 20 photo. Confirm availability, storage and price.'},
  {id:'phone-tecno-camon-30',name:'Tecno Camon 30',category:'Phones',price:0,image_url:'images/phones/products/tecno-camon-30.jpeg',description:'Sample listing using the supplied Tecno Camon 30 photo. Confirm availability, storage and price.'},
  {id:'phone-infinix-note-40',name:'Infinix Note 40',category:'Phones',price:0,image_url:'images/phones/products/infinix-note-40.jpeg',description:'Sample listing using the supplied Infinix Note 40 photo. Confirm availability, storage and price.'},
  {id:'phone-infinix-hot-40',name:'Infinix Hot 40',category:'Phones',price:0,image_url:'images/phones/products/infinix-hot-40.jpeg',description:'Sample listing using the supplied Infinix Hot 40 photo. Confirm availability, storage and price.'},
  {id:'phone-huawei-nova-12s',name:'Huawei nova 12s',category:'Phones',price:0,image_url:'images/phones/products/huawei-nova-12s.jpeg',description:'Sample listing using the supplied Huawei nova 12s photo. Confirm availability, storage and price.'},
  {id:'phone-huawei-pura-70',name:'Huawei Pura 70',category:'Phones',price:0,image_url:'images/phones/products/huawei-pura-70.jpeg',description:'Sample listing using the supplied Huawei Pura 70 photo. Confirm availability, storage and price.'},
  {id:'phone-oppo-a70',name:'OPPO Reno A70 5G',category:'Phones',price:0,image_url:'images/phones/products/oppo-reno-a70-5g.webp',description:'Sample listing using the supplied OPPO photo. Confirm the exact model name, availability and price.'},
  {id:'phone-vivo-v30',name:'vivo V30',category:'Phones',price:0,image_url:'images/phones/products/vivo-v30.webp',description:'Sample listing using the supplied vivo V30 photo. Confirm availability, storage and price.'},
  {id:'phone-vivo-y28',name:'vivo Y28',category:'Phones',price:0,image_url:'images/phones/products/vivo-y28.webp',description:'Sample listing using the supplied vivo Y28 photo. Confirm availability, storage and price.'},
  {id:'phone-redmi-note-13',name:'Xiaomi Redmi Note 13',category:'Phones',price:0,image_url:'images/phones/products/xiaomi-redmi-note-13.jpeg',description:'Sample listing using the supplied Redmi Note 13 photo. Confirm availability, storage and price.'},
  {id:'phone-redmi-note-13-pro',name:'Xiaomi Redmi Note 13 Pro',category:'Phones',price:0,image_url:'images/phones/products/xiaomi-redmi-note-13-pro.webp',description:'Sample listing using the supplied Redmi Note 13 Pro photo. Confirm availability, storage and price.'},
  {id:'sample-accessory',name:'Wireless earbuds',category:'Accessories',price:0,image_url:'images/accessory-product.jpg',description:'Representative accessory photo. Ask us about available audio accessories.'},
  {id:'sample-cases',name:'Phone cases',category:'Accessories',price:0,image_url:'images/phone-cases.jpg',description:'Representative phone case photo. Ask about available models and colours.'},
  {id:'sample-power-bank',name:'Power bank and charging cables',category:'Accessories',price:0,image_url:'images/power-bank.jpg',description:'Representative power bank photo. Ask about capacity and device compatibility.'},
  {id:'sample-charger',name:'Fast wall charger and cable',category:'Accessories',price:0,image_url:'images/phone-charger.jpg',description:'Representative charger photo. Ask about wattage and device compatibility.'},
  {id:'sample-perfume',name:'Everyday fragrance',category:'Perfumes',price:0,image_url:'images/perfume-product.jpg',description:'Ask our team about available fragrances.'},
  {id:'sample-clothing',name:'Classic cotton tee',category:'Clothing',price:0,image_url:'images/clothing-product.jpg',description:'Ask our team about available styles and sizes.'},
  {id:'sample-shoes',name:'Everyday sneakers',category:'Shoes',price:0,image_url:'images/shoes-product.jpg',description:'Ask our team about available styles and sizes.'}
];
let catalog=[];
const pageCat=window.PAGE_CATEGORY||'All';
async function loadCatalog(){
  try { const r=await fetch('/api/products'); if(!r.ok) throw 0; catalog=await r.json(); }
  catch { catalog=[]; }
  if(!catalog.length) catalog=demos;
  catalog=catalog.filter(p=>p.category===pageCat||(pageCat==='Extravagant'&&['Eyewear','Clothing','Shoes','Perfumes'].includes(p.category)));
  if(pageCat==='Phones'&&!catalog.some(p=>p.category==='Phones')) catalog=demos.filter(p=>p.category==='Phones');
  if(pageCat==='Accessories'&&!catalog.some(p=>p.category==='Accessories')) catalog=demos.filter(p=>p.category==='Accessories');
  drawCatalog();
}
function drawCatalog(){
  const grid=document.getElementById('productGrid');
  const active=document.querySelector('.filter.active')?.dataset.filter||'All';
  const search=document.getElementById('catalogSearch')?.value.trim().toLowerCase()||'';
  let show=catalog.filter(p=>(active==='All'||p.category===active)&&(!search||`${p.name} ${p.category} ${p.description||''}`.toLowerCase().includes(search)));
  document.getElementById('productCount').textContent=`${show.length} ${show.length===1?'item':'items'}`;
  grid.innerHTML=show.map(p=>{const product=encodeURIComponent(JSON.stringify(p));return `<article class="product-card"><a href="product.html?id=${encodeURIComponent(p.id)}"><img class="product-image" src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy"></a><div class="product-info"><p class="product-meta">${esc(p.category)}</p><h3><a href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3><p class="product-price">${Number(p.price)>0?money(p.price):'Enquire for price'}</p><div class="product-actions"><button data-add-bag data-product="${product}">Add to bag</button><button class="secondary" data-enquire="${esc(p.name)}">Enquire</button></div></div></article>`}).join('')||'<p class="empty-state">No items match your search.</p>';
}
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));drawCatalog()}));
document.getElementById('catalogSearch')?.addEventListener('input',drawCatalog);
document.addEventListener('click',e=>{const b=e.target.closest('[data-enquire]');if(b)window.open(wa(`Hello Castle Mega Store, please share availability and price for ${b.dataset.enquire}.`),'_blank','noopener')});
loadCatalog();