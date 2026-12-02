const params = new URLSearchParams(location.search);
const id = params.get('id');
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
    price: 0,
    image_url: imageUrl,
    description: 'Sample model listing using the supplied product photo. Confirm availability, storage and price.'
}));
const fallback = [
  {id:'demo-1',name:'Extravagant Black / Silver Frames',category:'Eyewear',price:0,image_url:'images/glasses-black-silver.jpeg',description:'Statement frames with silver detailing.'},
  {id:'demo-2',name:'Extravagant Clear / Silver Frames',category:'Eyewear',price:0,image_url:'images/glasses-clear-silver.jpeg',description:'Clear frames with refined silver details.'},
  {id:'demo-3',name:'Extravagant Black / Gold Frames',category:'Eyewear',price:0,image_url:'images/glasses-black-gold.jpeg',description:'Black frames with gold detailing.'},
  ...samplePhoneModels,
  {id:'sample-accessory',name:'Wireless earbuds',category:'Accessories',price:0,image_url:'images/accessory-product.jpg',description:'Representative accessory photo. Ask us about available audio accessories.'},
  {id:'sample-cases',name:'Phone cases',category:'Accessories',price:0,image_url:'images/phone-cases.jpg',description:'Representative phone case photo. Ask about available models and colours.'},
  {id:'sample-power-bank',name:'Power bank and charging cables',category:'Accessories',price:0,image_url:'images/power-bank.jpg',description:'Representative power bank photo. Ask about capacity and device compatibility.'},
  {id:'sample-charger',name:'Fast wall charger and cable',category:'Accessories',price:0,image_url:'images/phone-charger.jpg',description:'Representative charger photo. Ask about wattage and device compatibility.'}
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
  document.getElementById('detailPrice').textContent = Number(product.price) > 0 ? money(product.price) : 'Enquire for price';
  document.getElementById('detailAdd').dataset.product = encodeURIComponent(JSON.stringify(product));
  document.getElementById('detailAdd').setAttribute('data-add-bag', '');
}

document.getElementById('detailEnquire').onclick = () => window.open(
  wa(`Hello Castle Mega Store, please share availability and price for ${product?.name || 'this product'}.`),
  '_blank',
  'noopener'
);
