import {all,bulkPut,put,get} from './db.js';
const LEGACY_KEY='dailyTaskTracker.v1', FLAG='legacyMigration.v1';
export async function migrateLegacy(){
 if(localStorage.getItem(FLAG)==='verified')return {status:'already'};
 const raw=localStorage.getItem(LEGACY_KEY);if(!raw)return {status:'none'};
 let old;try{old=JSON.parse(raw);}catch{return {status:'invalid',message:'পুরোনো ডেটার JSON নষ্ট; কোনো পরিবর্তন করা হয়নি।'};}
 if(!old||typeof old.days!=='object'||!old.days)return {status:'invalid',message:'পুরোনো ডেটার কাঠামো যাচাই করা যায়নি।'};
 const tasks=[],entries=[];let activeCount=0;
 for(const [date,day] of Object.entries(old.days)){if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!day||!Array.isArray(day.tasks))continue;
  for(const t of day.tasks){if(!t||typeof t.title!=='string')continue;const id=String(t.id||`legacy-${date}-${tasks.length}`),seconds=Math.max(0,Number(t.seconds)||0),running=Number(t.startedAt)||null;if(running)activeCount++;
   tasks.push({id,title:t.title,date,category:'Other',priority:'medium',estimate:0,status:t.done?'done':'todo',notes:'',recurring:false,createdAt:Date.now(),updatedAt:Date.now(),legacyClosed:!!day.closed,legacy:true});
   if(seconds>0||running){entries.push({id:`legacy-time-${id}`,taskId:id,date,startAt:null,endAt:null,durationSeconds:Math.floor(seconds+(running?Math.max(0,(Date.now()-running)/1000):0)),source:'legacy-migration',legacyStartedAt:running});}
  }
 }
 // Write data first; verify counts before marking migration complete. Original localStorage is retained.
 await bulkPut('tasks',tasks);await bulkPut('timeEntries',entries);
 const [savedTasks,savedEntries]=await Promise.all([all('tasks'),all('timeEntries')]);
 const migrated=savedTasks.filter(t=>t.legacy).length, migratedEntries=savedEntries.filter(e=>e.source==='legacy-migration').length;
 if(migrated!==tasks.length||migratedEntries!==entries.length)throw new Error('Migration verification failed');
 await put('settings',{key:'legacyMigration',value:{status:'verified',at:new Date().toISOString(),tasks:migrated,entries:migratedEntries,activeTimersRecovered:activeCount}});
 localStorage.setItem(FLAG,'verified');
 return {status:'done',tasks:migrated,entries:migratedEntries,activeCount};
}
