const demos = [
  {id:'demo-1',name:'Extravagant Black / Silver Frames',category:'Eyewear',price:450,image_url:'images/glasses-black-silver.jpeg',description:'Statement frames with silver detailing.',sample_price:true},
  {id:'demo-2',name:'Extravagant Clear / Silver Frames',category:'Eyewear',price:450,image_url:'images/glasses-clear-silver.jpeg',description:'Clear frames with refined silver details.',sample_price:true},
  {id:'demo-3',name:'Extravagant Black / Gold Frames',category:'Eyewear',price:500,image_url:'images/glasses-black-gold.jpeg',description:'Black frames with gold detailing.',sample_price:true},
  {id:'demo-4',name:'Extravagant Signature Detail',category:'Eyewear',price:500,image_url:'images/glasses-detail-1.jpeg',description:'A closer look at the finish.',sample_price:true},
  {id:'phone-samsung-a55',name:'Samsung Galaxy A55 5G',category:'Phones',price:8999,image_url:'images/phones/products/samsung-galaxy-a55.webp',description:'Sample listing using the supplied Galaxy A55 photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-samsung-s24',name:'Samsung Galaxy S24',category:'Phones',price:17999,image_url:'images/phones/products/samsung-galaxy-s24.webp',description:'Sample listing using the supplied Galaxy S24 photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-iphone-15',name:'Apple iPhone 15',category:'Phones',price:14999,image_url:'images/phones/products/iphone-15.webp',description:'Sample listing using the supplied iPhone 15 photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-iphone-15-pro',name:'Apple iPhone 15 Pro',category:'Phones',price:19999,image_url:'images/phones/products/iphone-15-pro.webp',description:'Sample listing using the supplied iPhone 15 Pro photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-tecno-spark-20',name:'Tecno Spark 20',category:'Phones',price:2499,image_url:'images/phones/products/tecno-spark-20.jpeg',description:'Sample listing using the supplied Tecno Spark 20 photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-tecno-camon-30',name:'Tecno Camon 30',category:'Phones',price:4499,image_url:'images/phones/products/tecno-camon-30.jpeg',description:'Sample listing using the supplied Tecno Camon 30 photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-infinix-note-40',name:'Infinix Note 40',category:'Phones',price:4999,image_url:'images/phones/products/infinix-note-40.jpeg',description:'Sample listing using the supplied Infinix Note 40 photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-infinix-hot-40',name:'Infinix Hot 40',category:'Phones',price:2799,image_url:'images/phones/products/infinix-hot-40.jpeg',description:'Sample listing using the supplied Infinix Hot 40 photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-huawei-nova-12s',name:'Huawei nova 12s',category:'Phones',price:5999,image_url:'images/phones/products/huawei-nova-12s.jpeg',description:'Sample listing using the supplied Huawei nova 12s photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-huawei-pura-70',name:'Huawei Pura 70',category:'Phones',price:13999,image_url:'images/phones/products/huawei-pura-70.jpeg',description:'Sample listing using the supplied Huawei Pura 70 photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-oppo-a70',name:'OPPO Reno A70 5G',category:'Phones',price:4999,image_url:'images/phones/products/oppo-reno-a70-5g.webp',description:'Sample listing using the supplied OPPO photo. Example price only; confirm the exact model, availability and current price.',sample_price:true},
  {id:'phone-vivo-v30',name:'vivo V30',category:'Phones',price:9999,image_url:'images/phones/products/vivo-v30.webp',description:'Sample listing using the supplied vivo V30 photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-vivo-y28',name:'vivo Y28',category:'Phones',price:3499,image_url:'images/phones/products/vivo-y28.webp',description:'Sample listing using the supplied vivo Y28 photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-redmi-note-13',name:'Xiaomi Redmi Note 13',category:'Phones',price:3999,image_url:'images/phones/products/xiaomi-redmi-note-13.jpeg',description:'Sample listing using the supplied Redmi Note 13 photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'phone-redmi-note-13-pro',name:'Xiaomi Redmi Note 13 Pro',category:'Phones',price:5999,image_url:'images/phones/products/xiaomi-redmi-note-13-pro.webp',description:'Sample listing using the supplied Redmi Note 13 Pro photo. Example price only; confirm availability, storage and current price.',sample_price:true},
  {id:'sample-accessory',name:'Wireless earbuds',category:'Accessories',price:350,image_url:'images/accessory-product.jpg',description:'Representative accessory photo. Example price only; confirm available audio accessories and current price.',sample_price:true},
  {id:'sample-cases',name:'Phone cases',category:'Accessories',price:150,image_url:'images/phone-cases.jpg',description:'Representative phone case photo. Example price only; confirm available models, colours and current price.',sample_price:true},
  {id:'sample-power-bank',name:'Power bank and charging cables',category:'Accessories',price:450,image_url:'images/power-bank.jpg',description:'Representative power bank photo. Example price only; confirm capacity, compatibility and current price.',sample_price:true},
  {id:'sample-charger',name:'Fast wall charger and cable',category:'Accessories',price:250,image_url:'images/phone-charger.jpg',description:'Representative charger photo. Example price only; confirm wattage, compatibility and current price.',sample_price:true},
  {id:'sample-perfume',name:'Everyday fragrance',category:'Perfumes',price:650,image_url:'images/perfume-product.jpg',description:'Example price only; confirm fragrance, size and current price with our team.',sample_price:true},
  {id:'sample-clothing',name:'Classic cotton tee',category:'Clothing',price:250,image_url:'images/clothing-product.jpg',description:'Example price only; confirm style, size and current price with our team.',sample_price:true},
  {id:'sample-shoes',name:'Everyday sneakers',category:'Shoes',price:850,image_url:'images/shoes-product.jpg',description:'Example price only; confirm style, size and current price with our team.',sample_price:true}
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
  grid.innerHTML=show.map(p=>{const product=encodeURIComponent(JSON.stringify(p));const price=Number(p.price)>0?`${p.sample_price?'Example price: ':''}${money(p.price)}`:'Enquire for price';return `<article class="product-card"><a href="product.html?id=${encodeURIComponent(p.id)}"><img class="product-image" src="${esc(p.image_url)}" alt="${esc(p.name)}" loading="lazy"></a><div class="product-info"><p class="product-meta">${esc(p.category)}</p><h3><a href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3><p class="product-price">${price}</p><div class="product-actions"><button data-add-bag data-product="${product}">Add to bag</button><button class="secondary" data-enquire="${esc(p.name)}">Enquire</button></div></div></article>`}).join('')||'<p class="empty-state">No items match your search.</p>';
}
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));drawCatalog()}));
document.getElementById('catalogSearch')?.addEventListener('input',drawCatalog);
document.addEventListener('click',e=>{const b=e.target.closest('[data-enquire]');if(b)window.open(wa(`Hello Castle Mega Store, please share availability and price for ${b.dataset.enquire}.`),'_blank','noopener')});
loadCatalog();