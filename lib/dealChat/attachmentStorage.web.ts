import type { DealAttachment } from '@/types/domain/escrow';
import { attachmentHeaderBytes, checkAttachmentSize, dealAttachmentTypes, readAttachmentMetadata, type PendingDealAttachment } from './attachmentFile';

const STORE = 'files';

function attachmentDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('thapi-deal-attachments', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withAttachmentStore<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await attachmentDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(STORE, mode);
      const request = operation(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

function chooseFile(): Promise<File | undefined> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = dealAttachmentTypes.join(',');
    input.hidden = true;
    const finish = (file?: File) => { input.remove(); resolve(file); };
    input.addEventListener('change', () => finish(input.files?.[0]), { once: true });
    input.addEventListener('cancel', () => finish(), { once: true });
    document.body.append(input);
    input.click();
  });
}

export async function chooseDealAttachment(): Promise<PendingDealAttachment | undefined> {
  const selected = await chooseFile();
  if (!selected) return undefined;
  checkAttachmentSize(selected.size);
  const header = new Uint8Array(await selected.slice(0, attachmentHeaderBytes).arrayBuffer());
  const file = readAttachmentMetadata(selected.name, selected.size, header);
  return {
    file,
    save: async () => { await withAttachmentStore('readwrite', (store) => store.put(new Blob([selected], { type: file.mimeType }), file.id)); },
  };
}

export async function discardDealAttachment(file: DealAttachment) {
  await withAttachmentStore('readwrite', (store) => store.delete(file.id));
}

export async function attachmentPreviewUri(file: DealAttachment): Promise<string> {
  const blob: Blob | undefined = await withAttachmentStore('readonly', (store) => store.get(file.id));
  if (!blob) throw new Error('This attachment is no longer on this device.');
  return URL.createObjectURL(blob);
}

export function releaseAttachmentPreview(uri: string) {
  URL.revokeObjectURL(uri);
}

export async function openDealAttachment(file: DealAttachment) {
  const uri = await attachmentPreviewUri(file);
  const link = document.createElement('a');
  link.href = uri;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => releaseAttachmentPreview(uri), 30_000);
}
