import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';

// Minimal local adapter for the D1 calls used by the game. It never opens a remote database.
export function openDB(path=':memory:'){
 const db=new DatabaseSync(path);
 db.exec("PRAGMA busy_timeout=2000");
 const dir=new URL('../drizzle/',import.meta.url);
 const migrations=readdirSync(dir).filter(file=>file.endsWith('.sql')).sort();
 const version=db.prepare("PRAGMA user_version").get().user_version;
 for(let i=version;i<migrations.length;i++){
  db.exec('BEGIN');
  try{
   db.exec(readFileSync(new URL(migrations[i],dir),'utf8'));
   db.exec('PRAGMA user_version='+(i+1));
   db.exec('COMMIT');
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 return {
  close:()=>db.close(),
  prepare(query){
   const statement=db.prepare(query);
   return {bind(...values){
    return {
     first:async()=>statement.get(...values)||null,
     all:async()=>({results:statement.all(...values)}),
     run:async()=>({meta:{changes:statement.run(...values).changes}})
    };
   }};
  }
 };
}
