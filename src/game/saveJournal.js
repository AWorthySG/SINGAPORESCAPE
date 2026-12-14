// A single in-flight checkpoint per character. The game continues to read
// SAVE_KEY for compatibility with transfers, signed-in saves and pagehide.
// If the browser dies between the worker's commit and the page's commit,
// the next verified session can complete exactly that interrupted write.
const DB = 'awa-checkpoint-v1';
const TABLE = 'pending';

function access(mode, use) {
  return new Promise(resolve => {
    let db, transaction, finished = false;
    const done = result => {
      if (finished) return;
      finished = true;
      clearTimeout(limit);
      db?.close();
      resolve(result);
    };
    // Some browsers expose IndexedDB in restricted or paused browsing
    // contexts without ever completing an open. Do not hold up sign-in.
    const limit = setTimeout(() => {
      try { transaction?.abort(); } catch { /* already closed */ }
      done(null);
    }, 450);
    try {
      const opening = indexedDB.open(DB, 1);
      opening.onerror = opening.onblocked = () => done(null);
      opening.onupgradeneeded = () => opening.result.createObjectStore(TABLE);
      opening.onsuccess = () => {
        db = opening.result;
        if (finished) { db.close(); return; }
        try {
          transaction = db.transaction(TABLE, mode);
          transaction.onabort = () => done(null);
          const request = use(transaction.objectStore(TABLE));
          transaction.oncomplete = () => done(request.result);
        } catch { done(null); }
      };
    } catch { done(null); }
  });
}

export function stageCheckpoint(record) {
  return access('readwrite', store => store.put(record, record.owner));
}

export function readCheckpoint(owner) {
  return access('readonly', store => store.get(owner));
}

export function forgetCheckpoint(owner, id) {
  return access('readwrite', store => {
    const request = store.get(owner);
    request.onsuccess = () => {
      // A second tab may already be saving a later checkpoint.
      if (request.result?.id === id) store.delete(owner);
    };
    return request;
  });
}
