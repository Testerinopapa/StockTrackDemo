import {applyChange,validQuantity,type Inventory,type Product,type Movement} from './inventory';
type ImportRow=Omit<Product,'id'>;
export function parseCsv(text:string):string[][]{
 const rows:string[][]=[];let row:string[]=[],field='',quoted=false,closed=false;
 text=text.replace(/^\uFEFF/,'');
 const finishField=()=>{row.push(field);field='';closed=false;};
 const finishRow=()=>{finishField();if(row.some(v=>v.trim()!==''))rows.push(row);row=[];};
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;continue;}
  if(c===','){finishField();continue;}
  if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;finishRow();continue;}
  if(closed)throw new Error('Unexpected character after quoted CSV field');
  if(c==='"'){if(field!=='')throw new Error('Unexpected quote in CSV field');quoted=true;}else field+=c;
 }
 if(quoted)throw new Error('Unclosed CSV quote');
 if(field!==''||row.length||closed)finishRow();
 return rows;
}
export function readInventoryCsv(text:string):ImportRow[]{
 const [header,...rows]=parseCsv(text);
 if(!header||!rows.length)throw new Error('CSV must contain a header and at least one product');
 const keys=header.map(h=>h.trim().toLowerCase());
 const required=['name','sku','quantity','minimum stock'];
 if(required.some(k=>keys.filter(x=>x===k).length!==1))throw new Error('Required CSV headers: Name, SKU, Quantity, Minimum stock');
 const seen=new Set<string>();
 return rows.map((row,i)=>{
  const get=(k:string)=>row[keys.indexOf(k)]?.trim()??'';
  const name=get('name'),sku=get('sku'),q=get('quantity'),m=get('minimum stock'),quantity=Number(q),minimum=Number(m);
  if(row.length!==keys.length||!name||!sku||!/^\d+$/.test(q)||!/^\d+$/.test(m)||!validQuantity(quantity)||!validQuantity(minimum))throw new Error('Invalid product on CSV data row '+(i+1));
  if(seen.has(sku.toLowerCase()))throw new Error('Duplicate SKU in CSV: '+sku);
  seen.add(sku.toLowerCase());return {name,sku,quantity,minimum};
 });
}
export function mergeImport(state:Inventory, rows:ImportRow[], id:()=>string, at:string):Inventory{
 let next=state;
 for(const row of rows){
  const old=next.products.find(p=>p.sku.toLowerCase()===row.sku.toLowerCase());
  next=applyChange(next,{...row,id:old?.id??id()},old?'edited':'created',id(),at);
 }
 return next;
}
export function backupInventory(state:Inventory):string{return JSON.stringify({version:1,...state},null,2);}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const nonempty=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0;
export function restoreBackup(text:string):Inventory{
 const data:unknown=JSON.parse(text);
 if(!record(data)||data.version!==1||!Array.isArray(data.products)||!Array.isArray(data.movements))throw new Error('Invalid or unsupported backup');
 const ids=new Set<string>(),skus=new Set<string>(),movementIds=new Set<string>();
 const products:Product[]=data.products.map((p:unknown)=>{
  if(!record(p)||!nonempty(p.id)||!nonempty(p.name)||!nonempty(p.sku)||!validQuantity(p.quantity)||!validQuantity(p.minimum))throw new Error('Invalid backup product');
  if(ids.has(p.id)||skus.has(p.sku.trim().toLowerCase()))throw new Error('Duplicate product ID or SKU in backup');
  ids.add(p.id);skus.add(p.sku.trim().toLowerCase());
  return {id:p.id,name:p.name,sku:p.sku.trim(),quantity:p.quantity,minimum:p.minimum};
 });
 const movements:Movement[]=data.movements.map((m:unknown)=>{
  if(!record(m)||!nonempty(m.id)||!nonempty(m.productId)||!nonempty(m.name)||!nonempty(m.sku)||!validQuantity(m.before)||!validQuantity(m.after)||typeof m.at!=='string'||!Number.isFinite(Date.parse(m.at))||(m.reason!=='created'&&m.reason!=='edited'&&m.reason!=='adjusted'&&m.reason!=='deleted'))throw new Error('Invalid backup movement');
  if(movementIds.has(m.id))throw new Error('Duplicate movement ID in backup');
  movementIds.add(m.id);return {id:m.id,productId:m.productId,name:m.name,sku:m.sku,before:m.before,after:m.after,at:m.at,reason:m.reason};
 });
 return {products,movements};
}
