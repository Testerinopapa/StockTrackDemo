export type Product = {id:string; name:string; sku:string; quantity:number; minimum:number; category?:string; supplierId?:string; costCents?:number; saleCents?:number};
export type Supplier={id:string;name:string;contact:string};
export type Movement = {id:string; productId:string; name:string; sku:string; before:number; after:number; at:string; reason:'created'|'edited'|'adjusted'|'deleted'};
export type Inventory = {products:Product[]; movements:Movement[]; suppliers?:Supplier[]};
export const KEY='stocktrack.inventory.v2';
export const validQuantity=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
export function normalizeProducts(data:unknown):Product[]{
 return Array.isArray(data)?data.filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&typeof p.sku==='string'&&validQuantity(p.quantity)).map(p=>({...p,minimum:validQuantity(p.minimum)?p.minimum:5})):[];
}
export function stockStatus(p:Product){return p.quantity===0?'out':p.quantity<=p.minimum?'low':'healthy';}
export function applyChange(state:Inventory, product:Product, reason:Movement['reason'], id:string, at:string):Inventory{
 const previous=state.products.find(p=>p.id===product.id);
 if(!validQuantity(product.quantity)||!validQuantity(product.minimum))throw new Error('Invalid stock quantity');
 if([product.costCents,product.saleCents].some(n=>n!==undefined&&!validQuantity(n)))throw new Error('Invalid price');
 if(product.supplierId&&!state.suppliers?.some(s=>s.id===product.supplierId))throw new Error('Unknown supplier');
 if(reason==='created'?!!previous:!previous)throw new Error('Invalid product operation');
 if(reason!=='deleted'&&state.products.some(p=>p.id!==product.id&&p.sku.toLowerCase()===product.sku.toLowerCase()))throw new Error('Duplicate SKU');
 const products=reason==='deleted'?state.products.filter(p=>p.id!==product.id):previous?state.products.map(p=>p.id===product.id?product:p):[...state.products,product];
 const before=previous?.quantity??0,after=reason==='deleted'?0:product.quantity;
 const movement:Movement={id,productId:product.id,name:product.name,sku:product.sku,before,after,at,reason};
 return {...state,products,movements:reason==='edited'&&before===after?state.movements:[movement,...state.movements]};
}
export function csvCell(value:string|number):string{
 let text=String(value);
 if(typeof value==='string'&&/^[\s]*[=+@-]|^[\t\r\n]/.test(text))text="'"+text;
 return '"'+text.replace(/"/g,'""')+'"';
}
export function inventoryCsv(products:Product[],suppliers:Supplier[]=[]):string{
 return [['Name','SKU','Quantity','Minimum stock','Status','Category','Supplier','Purchase price (USD)','Selling price (USD)'],...products.map(p=>[p.name,p.sku,p.quantity,p.minimum,stockStatus(p),p.category??'',suppliers.find(s=>s.id===p.supplierId)?.name??'',priceInput(p.costCents),priceInput(p.saleCents)])].map(row=>row.map(csvCell).join(',')).join('\r\n');
}

export function parsePrice(value:string):number|undefined{
 const s=value.trim();if(!s)return undefined;
 if(!/^\d+(?:\.\d{1,2})?$/.test(s))throw new Error('Prices must be non-negative amounts with at most two decimal places.');
 const [whole,decimal='']=s.split('.');
 const cents=BigInt(whole)*100n+BigInt(decimal.padEnd(2,'0'));
 if(cents>BigInt(Number.MAX_SAFE_INTEGER))throw new Error('Price is too large.');
 return Number(cents);
}
export function priceInput(cents:number|undefined):string{
 if(cents===undefined)return '';
 const n=BigInt(cents);return String(n/100n)+'.'+String(n%100n).padStart(2,'0');
}
export function money(cents:bigint):string{
 return '$'+(cents/100n).toLocaleString('en-US')+'.'+String(cents%100n).padStart(2,'0');
}
export function valuation(products:Product[]){
 let cost=0n,sales=0n,missingCost=0,missingSale=0;
 for(const p of products){
  if(p.costCents===undefined){if(p.quantity>0)missingCost++;}else cost+=BigInt(p.costCents)*BigInt(p.quantity);
  if(p.saleCents===undefined){if(p.quantity>0)missingSale++;}else sales+=BigInt(p.saleCents)*BigInt(p.quantity);
 }
 return {cost,sales,missingCost,missingSale};
}
export function saveSupplier(state:Inventory,supplier:Supplier):Inventory{
 const name=supplier.name.trim(),contact=supplier.contact.trim(),suppliers=state.suppliers??[];
 if(!name||!supplier.id)throw new Error('Supplier name is required.');
 if(suppliers.some(s=>s.id!==supplier.id&&s.name.toLowerCase()===name.toLowerCase()))throw new Error('Supplier name already exists.');
 const next={...supplier,name,contact};
 return {...state,suppliers:suppliers.some(s=>s.id===next.id)?suppliers.map(s=>s.id===next.id?next:s):[...suppliers,next]};
}
export function deleteSupplier(state:Inventory,id:string):Inventory{
 return {...state,suppliers:(state.suppliers??[]).filter(s=>s.id!==id),products:state.products.map(p=>p.supplierId===id?{...p,supplierId:undefined}:p)};
}
