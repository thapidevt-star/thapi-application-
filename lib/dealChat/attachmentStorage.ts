import { Directory, File, FileMode, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import type { DealAttachment } from '@/types/domain/escrow';
import { attachmentHeaderBytes, checkAttachmentSize, dealAttachmentTypes, readAttachmentMetadata, type PendingDealAttachment } from './attachmentFile';

function attachmentDirectory(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error('This attachment is unavailable.');
  return new Directory(Paths.document, 'deal-chat-attachments', id);
}

function storedAttachment(file: DealAttachment) {
  if (/[\\/]/.test(file.name) || file.name === '.' || file.name === '..') throw new Error('This attachment is unavailable.');
  return new File(attachmentDirectory(file.id), file.name);
}

export async function chooseDealAttachment(): Promise<PendingDealAttachment | undefined> {
  const selection = await File.pickFileAsync({ mimeTypes: dealAttachmentTypes });
  if (selection.canceled) return undefined;

  const selected = selection.result;
  const size = selected.size;
  checkAttachmentSize(size);
  const handle = selected.open(FileMode.ReadOnly);
  try {
    const file = readAttachmentMetadata(selected.name, size, await handle.readBytes(Math.min(size, attachmentHeaderBytes)));
    return {
      file,
      save: async () => {
        attachmentDirectory(file.id).create({ idempotent: true, intermediates: true });
        const stored = storedAttachment(file);
        await selected.copy(stored, { overwrite: true });
        if (stored.size !== size) throw new Error('This file changed after you selected it. Please attach it again.');
      },
    };
  } finally {
    handle.close();
  }
}

export async function discardDealAttachment(file: DealAttachment) {
  const directory = attachmentDirectory(file.id);
  if (directory.exists) directory.delete();
}

export async function attachmentPreviewUri(file: DealAttachment): Promise<string> {
  const stored = storedAttachment(file);
  if (!stored.exists) throw new Error('This attachment is no longer on this device.');
  return stored.uri;
}

export function releaseAttachmentPreview(_uri: string) {}

export async function openDealAttachment(file: DealAttachment) {
  const stored = new File(await attachmentPreviewUri(file));
  if (await stored.canPreview({ mimeType: file.mimeType })) {
    await stored.preview({ mimeType: file.mimeType, title: file.name });
  } else if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(stored.uri, { mimeType: file.mimeType, dialogTitle: file.name });
  } else {
    throw new Error('No app on this device can open this file.');
  }
}
