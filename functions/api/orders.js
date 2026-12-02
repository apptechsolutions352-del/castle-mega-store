import { getPool } from '../_lib/db.js';
import { json, body } from '../_lib/auth.js';
export async function onRequestPost({ request, env }) {
  try {
    const data = await body(request); const { customer_name, phone, email, address, payment_method, items } = data;
    if (!customer_name || !phone || !address || !payment_method || !Array.isArray(items) || !items.length || items.length > 50) return json({ error:'Complete all required checkout fields.' },400);
    const ids = [...new Set(items.map(i=>Number(i.product_id)).filter(n=>Number.isInteger(n)&&n>0))];
    if (!ids.length) return json({ error:'Your cart contains an invalid product.' },400);
    const db=getPool(env); const { rows }=await db.query('SELECT id,name,price,active,stock_quantity FROM products WHERE id=ANY($1::bigint[]) AND active=true',[ids]);
    const byId=new Map(rows.map(p=>[p.id,p])); let total=0; const verified=[];
    for(const item of items){const p=byId.get(Number(item.product_id));const qty=Math.max(1,Math.min(50,Number(item.quantity)||1));if(!p)return json({error:'A product is no longer available.'},400);if(Number(p.stock_quantity)<qty)return json({error:`${p.name} has only ${p.stock_quantity} in stock.`},400);const price=Number(p.price);total+=price*qty;verified.push({product_id:p.id,name:p.name,unit_price:price,quantity:qty});}
    const result=await db.query('INSERT INTO orders(customer_name,phone,email,address,payment_method,items,total) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id',[String(customer_name).slice(0,120),String(phone).slice(0,40),email?String(email).slice(0,160):null,String(address).slice(0,500),String(payment_method).slice(0,40),JSON.stringify(verified),total]);
    for(const item of verified){await db.query('UPDATE products SET stock_quantity=GREATEST(0,stock_quantity-$1) WHERE id=$2',[item.quantity,item.product_id]);}
    return json({id:result.rows[0].id,total},201);
  } catch(e){console.error(e);return json({error:'Could not submit your order. Please try again.'},500);}
}
