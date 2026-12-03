import { randomUUID } from 'expo-crypto';

import type { DealAttachment, DealAttachmentMime } from '@/types/domain/escrow';

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const ATTACHMENT_FORMATS: Record<DealAttachmentMime, { extension: string; label: string }> = {
  'application/pdf': { extension: 'pdf', label: 'PDF' },
  'image/jpeg': { extension: 'jpg', label: 'JPG' },
  'image/png': { extension: 'png', label: 'PNG' },
  'image/webp': { extension: 'webp', label: 'WebP' },
};

export const dealAttachmentTypes = Object.keys(ATTACHMENT_FORMATS);
export const attachmentHeaderBytes = 12;

export interface PendingDealAttachment {
  file: DealAttachment;
  save: () => Promise<void>;
}

export interface DealMessageDraft {
  text: string;
  attachment?: PendingDealAttachment;
}

export function checkAttachmentSize(size: number) {
  if (!Number.isSafeInteger(size) || size <= 0) throw new Error('This file is empty or could not be read.');
  if (size > MAX_ATTACHMENT_BYTES) throw new Error('Choose a file that is 10 MB or smaller.');
}

function attachmentMime(header: Uint8Array): DealAttachmentMime {
  const matches = (bytes: number[], offset = 0) => bytes.every((value, index) => header[index + offset] === value);
  if (matches([37, 80, 68, 70, 45])) return 'application/pdf';
  if (matches([255, 216, 255])) return 'image/jpeg';
  if (matches([137, 80, 78, 71, 13, 10, 26, 10])) return 'image/png';
  if (matches([82, 73, 70, 70]) && matches([87, 69, 66, 80], 8)) return 'image/webp';
  throw new Error('Attach a PDF, JPG, PNG, or WebP file.');
}

export function readAttachmentMetadata(name: string, size: number, header: Uint8Array): DealAttachment {
  const mimeType = attachmentMime(header);
  const stem = name.split(/[\\/]/).at(-1)?.replace(/\.[^.]+$/, '') ?? '';
  const safeName = stem.replace(/[^\p{L}\p{N} ._()-]/gu, '_').trim().replace(/^\.+|\.+$/g, '').slice(0, 100).trim();
  return { id: randomUUID(), name: `${safeName || 'Attachment'}.${ATTACHMENT_FORMATS[mimeType].extension}`, mimeType, size };
}

export function attachmentCaption(file: DealAttachment) {
  const format = ATTACHMENT_FORMATS[file.mimeType].label;
  const size = file.size >= 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
  return `${format} · ${size}`;
}
