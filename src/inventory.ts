export type Product = {id:string; name:string; sku:string; quantity:number; minimum:number};
export type Movement = {id:string; productId:string; name:string; sku:string; before:number; after:number; at:string; reason:'created'|'edited'|'adjusted'|'deleted'};
export type Inventory = {products:Product[]; movements:Movement[]};
export const KEY='stocktrack.inventory.v2';
export const validQuantity=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
export function normalizeProducts(data:unknown):Product[]{
 return Array.isArray(data)?data.filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&typeof p.sku==='string'&&validQuantity(p.quantity)).map(p=>({...p,minimum:validQuantity(p.minimum)?p.minimum:5})):[];
}
export function stockStatus(p:Product){return p.quantity===0?'out':p.quantity<=p.minimum?'low':'healthy';}
export function applyChange(state:Inventory, product:Product, reason:Movement['reason'], id:string, at:string):Inventory{
 const previous=state.products.find(p=>p.id===product.id);
 if(!validQuantity(product.quantity)||!validQuantity(product.minimum))throw new Error('Invalid stock quantity');
 if(reason==='created'?!!previous:!previous)throw new Error('Invalid product operation');
 if(reason!=='deleted'&&state.products.some(p=>p.id!==product.id&&p.sku.toLowerCase()===product.sku.toLowerCase()))throw new Error('Duplicate SKU');
 const products=reason==='deleted'?state.products.filter(p=>p.id!==product.id):previous?state.products.map(p=>p.id===product.id?product:p):[...state.products,product];
 const before=previous?.quantity??0,after=reason==='deleted'?0:product.quantity;
 const movement:Movement={id,productId:product.id,name:product.name,sku:product.sku,before,after,at,reason};
 return {products,movements:reason==='edited'&&before===after?state.movements:[movement,...state.movements]};
}
export function csvCell(value:string|number):string{
 let text=String(value);
 if(typeof value==='string'&&/^[\s]*[=+@-]|^[\t\r\n]/.test(text))text="'"+text;
 return '"'+text.replace(/"/g,'""')+'"';
}
export function inventoryCsv(products:Product[]):string{
 return [['Name','SKU','Quantity','Minimum stock','Status'],...products.map(p=>[p.name,p.sku,p.quantity,p.minimum,stockStatus(p)])].map(row=>row.map(csvCell).join(',')).join('\r\n');
}
