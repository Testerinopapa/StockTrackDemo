import {describe,it,expect} from 'vitest';
import {applyChange,normalizeProducts,stockStatus,inventoryCsv,type Product,type Inventory} from '../src/inventory';
const product:Product={id:'p1',name:'Widget',sku:'W1',quantity:10,minimum:5};
const initial:Inventory={products:[],movements:[]};
const at='2026-11-29T12:00:00Z';
describe('inventory',()=>{
 it('migrates phase one products without losing quantities',()=>{expect(normalizeProducts([{id:'p',name:'Old',sku:'O',quantity:7}])).toEqual([{id:'p',name:'Old',sku:'O',quantity:7,minimum:5}]);});
 it('records creation, adjustments and deletion',()=>{const a=applyChange(initial,product,'created','m1',at);const b=applyChange(a,{...product,quantity:4},'adjusted','m2',at);const c=applyChange(b,b.products[0],'deleted','m3',at);expect(c.products).toEqual([]);expect(c.movements.map(m=>[m.before,m.after])).toEqual([[4,0],[10,4],[0,10]]);expect(a.products[0].quantity).toBe(10);});
 it('rejects negative stock and duplicate SKUs',()=>{const a=applyChange(initial,product,'created','m1',at);expect(()=>applyChange(a,{...product,quantity:-1},'adjusted','m2',at)).toThrow();expect(()=>applyChange(a,{...product,id:'p2',sku:'w1'},'created','m2',at)).toThrow();});
 it('classifies stock at the threshold',()=>{expect(stockStatus(product)).toBe('healthy');expect(stockStatus({...product,quantity:5})).toBe('low');expect(stockStatus({...product,quantity:0})).toBe('out');});
 it('escapes CSV quotes and formula-like product names',()=>{expect(inventoryCsv([{...product,name:'=1+1',sku:'A"B'}])).toContain('"\'=1+1","A""B"');});
 it('does not record a stock movement for metadata-only edits',()=>{const a=applyChange(initial,product,'created','m1',at);expect(applyChange(a,{...product,name:'New name'},'edited','m2',at).movements).toHaveLength(1);});
});
