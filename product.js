const params = new URLSearchParams(location.search);
const id = params.get('id');
const samplePrices = {
  'demo-1': 450,
  'demo-2': 450,
  'demo-3': 500,
  'demo-4': 500,
  'phone-samsung-a55': 8999,
  'phone-samsung-s24': 17999,
  'phone-iphone-15': 14999,
  'phone-iphone-15-pro': 19999,
  'phone-tecno-spark-20': 2499,
  'phone-tecno-camon-30': 4499,
  'phone-infinix-note-40': 4999,
  'phone-infinix-hot-40': 2799,
  'phone-huawei-nova-12s': 5999,
  'phone-huawei-pura-70': 13999,
  'phone-oppo-a70': 4999,
  'phone-vivo-v30': 9999,
  'phone-vivo-y28': 3499,
  'phone-redmi-note-13': 3999,
  'phone-redmi-note-13-pro': 5999,
  'sample-accessory': 350,
  'sample-cases': 150,
  'sample-power-bank': 450,
  'sample-charger': 250,
  'sample-perfume': 650,
  'sample-clothing': 250,
  'sample-shoes': 850
};
const samplePhoneModels = [
  ['phone-samsung-a55', 'Samsung Galaxy A55 5G', 'images/phones/products/samsung-galaxy-a55.webp'],
  ['phone-samsung-s24', 'Samsung Galaxy S24', 'images/phones/products/samsung-galaxy-s24.webp'],
  ['phone-iphone-15', 'Apple iPhone 15', 'images/phones/products/iphone-15.webp'],
  ['phone-iphone-15-pro', 'Apple iPhone 15 Pro', 'images/phones/products/iphone-15-pro.webp'],
  ['phone-tecno-spark-20', 'Tecno Spark 20', 'images/phones/products/tecno-spark-20.jpeg'],
  ['phone-tecno-camon-30', 'Tecno Camon 30', 'images/phones/products/tecno-camon-30.jpeg'],
  ['phone-infinix-note-40', 'Infinix Note 40', 'images/phones/products/infinix-note-40.jpeg'],
  ['phone-infinix-hot-40', 'Infinix Hot 40', 'images/phones/products/infinix-hot-40.jpeg'],
  ['phone-huawei-nova-12s', 'Huawei nova 12s', 'images/phones/products/huawei-nova-12s.jpeg'],
  ['phone-huawei-pura-70', 'Huawei Pura 70', 'images/phones/products/huawei-pura-70.jpeg'],
  ['phone-oppo-a70', 'OPPO Reno A70 5G', 'images/phones/products/oppo-reno-a70-5g.webp'],
  ['phone-vivo-v30', 'vivo V30', 'images/phones/products/vivo-v30.webp'],
  ['phone-vivo-y28', 'vivo Y28', 'images/phones/products/vivo-y28.webp'],
  ['phone-redmi-note-13', 'Xiaomi Redmi Note 13', 'images/phones/products/xiaomi-redmi-note-13.jpeg'],
  ['phone-redmi-note-13-pro', 'Xiaomi Redmi Note 13 Pro', 'images/phones/products/xiaomi-redmi-note-13-pro.webp']
].map(([id, name, imageUrl]) => ({
    id,
    name,
    category: 'Phones',
    price: samplePrices[id],
    image_url: imageUrl,
    description: 'Sample model listing using the supplied product photo. Example price only; confirm availability, storage and current price.',
    sample_price: true
}));
const fallback = [
  {id:'demo-1',name:'Extravagant Black / Silver Frames',category:'Eyewear',price:samplePrices['demo-1'],image_url:'images/glasses-black-silver.jpeg',description:'Statement frames with silver detailing. Example price only; confirm current price.',sample_price:true},
  {id:'demo-2',name:'Extravagant Clear / Silver Frames',category:'Eyewear',price:samplePrices['demo-2'],image_url:'images/glasses-clear-silver.jpeg',description:'Clear frames with refined silver details. Example price only; confirm current price.',sample_price:true},
  {id:'demo-3',name:'Extravagant Black / Gold Frames',category:'Eyewear',price:samplePrices['demo-3'],image_url:'images/glasses-black-gold.jpeg',description:'Black frames with gold detailing. Example price only; confirm current price.',sample_price:true},
  {id:'demo-4',name:'Extravagant Signature Detail',category:'Eyewear',price:samplePrices['demo-4'],image_url:'images/glasses-detail-1.jpeg',description:'A closer look at the finish. Example price only; confirm current price.',sample_price:true},
  ...samplePhoneModels,
  {id:'sample-accessory',name:'Wireless earbuds',category:'Accessories',price:samplePrices['sample-accessory'],image_url:'images/accessory-product.jpg',description:'Representative accessory photo. Example price only; confirm available audio accessories and current price.',sample_price:true},
  {id:'sample-cases',name:'Phone cases',category:'Accessories',price:samplePrices['sample-cases'],image_url:'images/phone-cases.jpg',description:'Representative phone case photo. Example price only; confirm available models, colours and current price.',sample_price:true},
  {id:'sample-power-bank',name:'Power bank and charging cables',category:'Accessories',price:samplePrices['sample-power-bank'],image_url:'images/power-bank.jpg',description:'Representative power bank photo. Example price only; confirm capacity, compatibility and current price.',sample_price:true},
  {id:'sample-charger',name:'Fast wall charger and cable',category:'Accessories',price:samplePrices['sample-charger'],image_url:'images/phone-charger.jpg',description:'Representative charger photo. Example price only; confirm wattage, compatibility and current price.',sample_price:true},
  {id:'sample-perfume',name:'Everyday fragrance',category:'Perfumes',price:samplePrices['sample-perfume'],image_url:'images/perfume-product.jpg',description:'Example price only; confirm fragrance, size and current price with our team.',sample_price:true},
  {id:'sample-clothing',name:'Classic cotton tee',category:'Clothing',price:samplePrices['sample-clothing'],image_url:'images/clothing-product.jpg',description:'Example price only; confirm style, size and current price with our team.',sample_price:true},
  {id:'sample-shoes',name:'Everyday sneakers',category:'Shoes',price:samplePrices['sample-shoes'],image_url:'images/shoes-product.jpg',description:'Example price only; confirm style, size and current price with our team.',sample_price:true}
];
let product = fallback.find(item => item.id === id);

fetch('/api/products')
  .then(response => response.json())
  .then(rows => {
    product = rows.find(item => String(item.id) === String(id)) || product;
    render();
  })
  .catch(render);

function render() {
  if (!product) return;
  document.getElementById('detailName').textContent = product.name;
  document.getElementById('detailDesc').textContent = product.description || 'A carefully selected item from Castle Mega Store.';
  document.getElementById('detailImage').src = product.image_url || 'images/phone-editorial.svg';
  document.getElementById('detailCategory').textContent = product.category;
  document.getElementById('detailPrice').textContent = Number(product.price) > 0
    ? `${product.sample_price ? 'Example price: ' : ''}${money(product.price)}`
    : 'Enquire for price';
  document.getElementById('detailAdd').dataset.product = encodeURIComponent(JSON.stringify(product));
  document.getElementById('detailAdd').setAttribute('data-add-bag', '');
}

document.getElementById('detailEnquire').onclick = () => window.open(
  wa(`Hello Castle Mega Store, please share availability and price for ${product?.name || 'this product'}.`),
  '_blank',
  'noopener'
);
