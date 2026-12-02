const total=bag.reduce((s,p)=>s+Number(p.price||0)*p.quantity,0);
document.getElementById('checkoutSummary').textContent=`${bag.reduce((s,p)=>s+p.quantity,0)} item(s) · estimated total ${money(total)}. Items with no listed price will be confirmed by the store.`;
document.getElementById('checkoutForm').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!bag.length){alert('Your bag is empty.');return}
  const f=new FormData(e.currentTarget);
  const realItems=bag.filter(p=>Number.isInteger(Number(p.id))&&Number(p.id)>0);
  if(realItems.length!==bag.length){alert('Some items are preview listings and cannot be submitted until they are added in the dashboard.');return}
  const body={customer_name:String(f.get('name')).trim(),phone:String(f.get('phone')).trim(),email:String(f.get('email')||'').trim()||null,address:String(f.get('address')).trim(),payment_method:String(f.get('payment')),items:realItems.map(p=>({product_id:Number(p.id),quantity:p.quantity}))};
  try {
    const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const data=await r.json().catch(()=>({}));
    if(!r.ok) throw Error(data.error||'Could not submit your order.');
    const items=bag.map(p=>`${p.quantity} × ${p.name}${Number(p.price)>0?' ('+money(p.price)+')':''}`).join('\n');
    const msg=`Hello Castle Mega Store, I submitted order #${data.id}.\nName: ${body.customer_name}\nPhone: ${body.phone}\nEmail: ${body.email||'Not provided'}\nDelivery: ${body.address}\nPayment preference: ${body.payment_method}\nItems:\n${items}\nConfirmed total: ${money(data.total)}\nPlease confirm availability and payment instructions.`;
    bag=[];saveBag();document.getElementById('checkoutForm').reset();alert(`Order #${data.id} submitted successfully.`);window.open(wa(msg),'_blank','noopener');
  } catch(error){alert(error.message);}
});