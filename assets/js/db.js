const DB_NAME='focusFlowDB', DB_VERSION=2;
const STORES=['tasks','timeEntries','focusSessions','goals','settings','pendingDeletions'];
export function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const db=req.result;
 if(!db.objectStoreNames.contains('tasks')){const s=db.createObjectStore('tasks',{keyPath:'id'});s.createIndex('date','date');s.createIndex('status','status');s.createIndex('category','category');}
 if(!db.objectStoreNames.contains('timeEntries')){const s=db.createObjectStore('timeEntries',{keyPath:'id'});s.createIndex('taskId','taskId');s.createIndex('date','date');}
 if(!db.objectStoreNames.contains('focusSessions')){const s=db.createObjectStore('focusSessions',{keyPath:'id'});s.createIndex('date','date');}
 if(!db.objectStoreNames.contains('goals')){db.createObjectStore('goals',{keyPath:'id'});}
 if(!db.objectStoreNames.contains('settings')){db.createObjectStore('settings',{keyPath:'key'});}
 if(!db.objectStoreNames.contains('pendingDeletions')){const s=db.createObjectStore('pendingDeletions',{keyPath:'id'});s.createIndex('ownerId','ownerId');}
 };req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
export async function all(store){const db=await openDB();return new Promise((res,rej)=>{const r=db.transaction(store).objectStore(store).getAll();r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
export async function get(store,id){const db=await openDB();return new Promise((res,rej)=>{const r=db.transaction(store).objectStore(store).get(id);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
export async function put(store,value){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).put(value);tx.oncomplete=()=>res(value);tx.onerror=()=>rej(tx.error);});}
export async function remove(store,id){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).delete(id);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});}
export async function bulkPut(store,values){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction(store,'readwrite'),s=tx.objectStore(store);values.forEach(v=>s.put(v));tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});}
export async function clearStore(store){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).clear();tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});}
export {STORES};
