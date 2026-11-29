import {describe,it,expect} from 'vitest';
import {parseCsv,readInventoryCsv,mergeImport,backupInventory,restoreBackup} from '../src/transfer';
import type {Inventory} from '../src/inventory';
const state:Inventory={products:[{id:'p',name:'Old',sku:'A',quantity:2,minimum:1}],movements:[]};
const at='2026-11-29T12:00:00Z';
describe('inventory transfers',()=>{
 it('reads BOM, CRLF, commas, escaped quotes and multiline fields',()=>{expect(parseCsv('\uFEFFa,b\r\n"hello,\nworld","a""b"\r\n')).toEqual([['a','b'],['hello,\nworld','a"b']]);});
 it('rejects malformed quotes and duplicate or invalid quantities',()=>{expect(()=>parseCsv('"bad')).toThrow();expect(()=>readInventoryCsv('Name,SKU,Quantity,Minimum stock\nA,X,1,2\nB,x,2,3')).toThrow();expect(()=>readInventoryCsv('Name,SKU,Quantity,Minimum stock\nA,X,-1,2')).toThrow();});
 it('updates matching SKU, adds new products and keeps history',()=>{let n=0;const rows=readInventoryCsv('Name,SKU,Quantity,Minimum stock\nUpdated,a,8,3\nNew,B,5,1');const next=mergeImport(state,rows,()=>String(++n),at);expect(next.products).toEqual([{id:'p',name:'Updated',sku:'a',quantity:8,minimum:3},{id:'2',name:'New',sku:'B',quantity:5,minimum:1}]);expect(next.movements.map(m=>m.reason)).toEqual(['created','edited']);expect(state.products[0].quantity).toBe(2);});
 it('round trips backups including deleted product history',()=>{const original:Inventory={...state,movements:[{id:'m',productId:'gone',name:'Gone',sku:'G',before:2,after:0,at,reason:'deleted'}]};expect(restoreBackup(backupInventory(original))).toEqual(original);});
 it('rejects corrupt backups and duplicate products',()=>{expect(()=>restoreBackup('{"version":2}')).toThrow();expect(()=>restoreBackup(backupInventory({...state,products:[state.products[0],state.products[0]]}))).toThrow();});
});
