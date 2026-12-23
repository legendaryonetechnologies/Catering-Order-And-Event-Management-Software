import JSZip from 'jszip'
import { BACKUP_TABLE_NAMES, db } from '@/database/db'
import { BRANDING } from '@/config/branding'

export interface BackupPayload {
  appName: string
  schemaVersion: number
  exportedAt: string
  tables: Record<string, unknown[]>
}

export async function createJsonBackup(): Promise<BackupPayload> {
  const tables: Record<string, unknown[]> = {}
  for (const name of BACKUP_TABLE_NAMES) {
    const table = (db as unknown as Record<string, { toArray: () => Promise<unknown[]> }>)[name]
    const rows = await table.toArray()
    // Strip binary blobs from JSON export
    if (name === 'documents') {
      tables[name] = rows.map((r) => {
        const copy = { ...(r as Record<string, unknown>) }
        delete copy.blobData
        return copy
      })
    } else {
      tables[name] = rows
    }
  }
  return {
    appName: BRANDING.shortAppName,
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    tables,
  }
}

export async function downloadJsonBackup(): Promise<void> {
  const payload = await createJsonBackup()
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `leo-catering-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export async function downloadZipBackup(): Promise<void> {
  const zip = new JSZip()
  const payload = await createJsonBackup()
  zip.file('database.json', JSON.stringify(payload, null, 2))

  const docs = await db.documents.toArray()
  const docsFolder = zip.folder('documents')
  if (docsFolder) {
    for (const d of docs) {
      if (d.blobData) {
        docsFolder.file(`${d.code}-${d.fileName}`, d.blobData)
      }
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `leo-catering-full-backup-${new Date().toISOString().slice(0, 10)}.zip`
  a.click()
  URL.revokeObjectURL(url)
}

export function validateBackupPayload(data: unknown): { ok: true; payload: BackupPayload } | { ok: false; error: string } {
  if (!data || typeof data !== 'object') {
    return { ok: false, error: 'Backup file is not a valid JSON object.' }
  }
  const candidate = data as Partial<BackupPayload>
  if (candidate.schemaVersion !== 1 || !candidate.tables || typeof candidate.tables !== 'object') {
    return { ok: false, error: 'Invalid or unsupported backup schema version.' }
  }
  if (!Array.isArray(candidate.tables.customers) && !Array.isArray(candidate.tables.organizations)) {
    return { ok: false, error: 'Backup is missing required core tables.' }
  }
  return { ok: true, payload: candidate as BackupPayload }
}

export async function restoreFromPayload(
  payload: BackupPayload,
  mode: 'replace' | 'merge'
): Promise<{ restoredTables: number; restoredRecords: number }> {
  let restoredTables = 0
  let restoredRecords = 0

  await db.transaction('rw', db.tables, async () => {
    for (const name of BACKUP_TABLE_NAMES) {
      const rows = payload.tables[name]
      if (!Array.isArray(rows)) continue
      const table = (db as unknown as Record<string, { clear: () => Promise<void>; bulkPut: (items: unknown[]) => Promise<void> }>)[name]
      if (!table) continue
      if (mode === 'replace') {
        await table.clear()
      }
      if (rows.length > 0) {
        await table.bulkPut(rows)
        restoredRecords += rows.length
      }
      restoredTables++
    }
  })

  return { restoredTables, restoredRecords }
}
