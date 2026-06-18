/* =====================================================================
   db.js — Penyimpanan foto progres pakai IndexedDB.
   Foto bisa banyak & besar, tetap offline & privat di perangkat.
   ===================================================================== */

const PhotoDB = (() => {
  const DB_NAME = 'forge-photos';
  const STORE = 'photos';
  let _db = null;

  function open(){
    return new Promise((resolve, reject) => {
      if(_db) return resolve(_db);
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if(!db.objectStoreNames.contains(STORE)){
          const os = db.createObjectStore(STORE, { keyPath:'id' });
          os.createIndex('date', 'date', { unique:false });
        }
      };
      req.onsuccess = () => { _db = req.result; resolve(_db); };
      req.onerror   = () => reject(req.error);
    });
  }

  async function add(record){
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror    = () => reject(tx.error);
    });
  }

  async function all(){
    const db = await open();
    return new Promise((resolve, reject) => {
      const out = [];
      const tx = db.transaction(STORE, 'readonly');
      tx.objectStore(STORE).openCursor().onsuccess = (e) => {
        const cur = e.target.result;
        if(cur){ out.push(cur.value); cur.continue(); }
        else resolve(out.sort((a,b)=> a.ts - b.ts)); // urut waktu naik
      };
      tx.onerror = () => reject(tx.error);
    });
  }

  async function remove(id){
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror    = () => reject(tx.error);
    });
  }

  async function update(id, patch){
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      const os = tx.objectStore(STORE);
      const g = os.get(id);
      g.onsuccess = () => {
        const rec = g.result; if(!rec) return resolve(null);
        Object.assign(rec, patch);
        os.put(rec);
      };
      tx.oncomplete = () => resolve();
      tx.onerror    = () => reject(tx.error);
    });
  }

  async function clearAll(){
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror    = () => reject(tx.error);
    });
  }

  return { add, all, remove, update, clearAll };
})();
