import { useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Download, RotateCcw, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { BRANDING } from '@/config/branding'
import {
  downloadJsonBackup,
  downloadZipBackup,
  restoreFromPayload,
  validateBackupPayload,
} from '@/database/backup'
import { db } from '@/database/db'
import { resetAndReseedDatabase } from '@/database/seed'
import { useAppStore } from '@/stores/appStore'
import { formatDate, newId, todayISO } from '@/utils/format'
import { BrandLogo, DeveloperCredit } from '@/components/common/BrandMark'
import { DataTable } from '@/components/common/DataTable'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'

export function DocumentsPage() {
  const docs = useLiveQuery(() => db.documents.toArray(), []) ?? []
  const fileRef = useRef<HTMLInputElement>(null)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const now = new Date().toISOString()
    await db.documents.add({
      id: newId(),
      code: `DOC-${String(docs.length + 1).padStart(4, '0')}`,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Admin Demo',
      updatedBy: 'Admin Demo',
      archived: false,
      fileName: file.name,
      category: 'Uploaded Document',
      description: `Uploaded ${file.name} locally to IndexedDB`,
      fileType: file.type || 'application/octet-stream',
      fileSize: file.size,
      uploadedBy: 'Admin Demo',
      uploadDate: todayISO(),
      reviewStatus: 'Pending',
      blobData: file,
    })
    toast.success(`Uploaded "${file.name}" into browser IndexedDB`)
    e.target.value = ''
  }

  const downloadDoc = (blob: Blob | undefined, name: string) => {
    if (!blob) {
      toast.error('File content unavailable.')
      return
    }
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Document Management"
        subtitle="Files are stored as Blobs inside browser IndexedDB — never in LocalStorage"
        actions={
          <>
            <input ref={fileRef} type="file" onChange={handleUpload} className="hidden" />
            <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg bg-[#C45D28] px-3 py-1.5 text-xs font-semibold text-white">
              <Upload className="h-3.5 w-3.5" /> Upload File
            </button>
          </>
        }
      />
      <DataTable
        data={docs.filter((d) => !d.archived)}
        exportTitle="Documents Metadata"
        exportFilename="documents"
        columns={[
          { key: 'code', header: 'Doc ID', accessor: (r) => r.code },
          { key: 'fileName', header: 'File Name', accessor: (r) => r.fileName },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'uploadDate', header: 'Uploaded', accessor: (r) => formatDate(r.uploadDate) },
          { key: 'fileSize', header: 'Size', align: 'right', accessor: (r) => r.fileSize, render: (r) => `${Math.max(1, Math.round(r.fileSize / 1024))} KB` },
          { key: 'reviewStatus', header: 'Status', render: (r) => <StatusBadge status={r.reviewStatus} /> },
          {
            key: 'actions',
            header: 'Download',
            render: (r) => (
              <button type="button" onClick={() => downloadDoc(r.blobData, r.fileName)} className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-0.5 text-[11px] hover:bg-[var(--surface-elevated)]">
                <Download className="h-3 w-3" /> Save
              </button>
            ),
          },
        ]}
      />
    </div>
  )
}

export function CompliancePage() {
  const rows = useLiveQuery(() => db.compliance.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Compliance Register" subtitle="Fictional demonstration records — does not claim official FSSAI or statutory certification" />
      <DataTable
        data={rows.filter((r) => !r.archived)}
        exportTitle="Compliance Records"
        exportFilename="compliance"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'category', header: 'Compliance Category', accessor: (r) => r.category },
          { key: 'referenceNo', header: 'Reference #', accessor: (r) => r.referenceNo },
          { key: 'authority', header: 'Authority', accessor: (r) => r.authority },
          { key: 'expiryDate', header: 'Expiry', accessor: (r) => formatDate(r.expiryDate) },
          { key: 'responsiblePerson', header: 'Responsible', accessor: (r) => r.responsiblePerson },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function ActivityHistoryPage() {
  const rows = useLiveQuery(() => db.activityLogs.reverse().toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Activity History" subtitle="Demonstration operational log (not tamper-proof statutory audit log)" />
      <DataTable
        data={rows}
        exportTitle="Activity History"
        exportFilename="activity-history"
        columns={[
          { key: 'timestamp', header: 'Date', accessor: (r) => formatDate(r.timestamp, 'dd MMM yyyy, hh:mm a') },
          { key: 'actor', header: 'Actor', accessor: (r) => r.actor },
          { key: 'role', header: 'Role', accessor: (r) => r.role },
          { key: 'action', header: 'Action', render: (r) => <StatusBadge status={r.action} /> },
          { key: 'entityName', header: 'Record', accessor: (r) => r.entityName },
          { key: 'details', header: 'Details', accessor: (r) => r.details },
        ]}
      />
    </div>
  )
}

export function RecycleBinPage() {
  const customers = useLiveQuery(() => db.customers.filter((c) => c.archived).toArray(), []) ?? []
  const restore = async (id: string) => {
    await db.customers.update(id, { archived: false, updatedAt: new Date().toISOString() })
    toast.success('Customer restored')
  }
  return (
    <div className="space-y-4">
      <PageHeader title="Recycle Bin" subtitle="Restore archived records" />
      <DataTable
        data={customers}
        emptyMessage="Recycle Bin is empty."
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'name', header: 'Name', accessor: (r) => r.name },
          { key: 'type', header: 'Type', accessor: (r) => r.type },
          { key: 'updatedAt', header: 'Archived On', accessor: (r) => formatDate(r.updatedAt) },
          {
            key: 'actions',
            header: 'Restore',
            render: (r) => (
              <button type="button" onClick={() => restore(r.id)} className="inline-flex items-center gap-1 rounded bg-[#657747] px-2 py-0.5 text-[11px] text-white">
                <RotateCcw className="h-3 w-3" /> Restore
              </button>
            ),
          },
        ]}
      />
    </div>
  )
}

export function SettingsPage() {
  const theme = useAppStore((s) => s.theme)
  const setTheme = useAppStore((s) => s.setTheme)
  const language = useAppStore((s) => s.language)
  const setLanguage = useAppStore((s) => s.setLanguage)
  const tableDensity = useAppStore((s) => s.tableDensity)
  const setTableDensity = useAppStore((s) => s.setTableDensity)
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const check = validateBackupPayload(parsed)
      if (!check.ok) {
        toast.error(check.error)
        return
      }
      setBusy(true)
      const res = await restoreFromPayload(check.payload, 'replace')
      toast.success(`Restored ${res.restoredRecords} records across ${res.restoredTables} tables`)
    } catch {
      toast.error('Malformed JSON backup file rejected.')
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  const handleReset = async () => {
    if (!window.confirm('Reset all local browser data back to the original Tamil Nadu demo dataset?')) return
    setBusy(true)
    await resetAndReseedDatabase()
    setBusy(false)
    toast.success('Demo database reset and reseeded!')
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Application Settings & Data Management" subtitle="Theme, language, backup/restore, and local storage controls" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
          <h2 className="text-sm font-bold font-display">Appearance &amp; Localization</h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium mb-1">Theme Mode</label>
              <select value={theme} onChange={(e) => setTheme(e.target.value as 'light' | 'dark' | 'system')} className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
                <option value="system">System Default</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Language</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value as 'en' | 'ta')} className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
                <option value="en">English</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Table Density</label>
              <select value={tableDensity} onChange={(e) => setTableDensity(e.target.value as 'compact' | 'comfortable')} className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
                <option value="comfortable">Comfortable</option>
                <option value="compact">Compact</option>
              </select>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
          <h2 className="text-sm font-bold font-display">Backup, Restore &amp; Reset</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            All records persist in your browser&apos;s IndexedDB. Export backups regularly before clearing site data.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => downloadJsonBackup().then(() => toast.success('JSON backup downloaded'))} className="inline-flex items-center gap-1.5 rounded-lg bg-[#44243D] px-3 py-2 text-xs font-semibold text-white">
              <Download className="h-3.5 w-3.5" /> JSON Backup
            </button>
            <button type="button" onClick={() => downloadZipBackup().then(() => toast.success('Full ZIP backup downloaded'))} className="inline-flex items-center gap-1.5 rounded-lg bg-[#657747] px-3 py-2 text-xs font-semibold text-white">
              <Download className="h-3.5 w-3.5" /> ZIP Backup (with Docs)
            </button>
            <input ref={fileRef} type="file" accept=".json" onChange={handleRestoreFile} className="hidden" />
            <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-medium">
              <Upload className="h-3.5 w-3.5" /> Restore JSON
            </button>
            <button type="button" disabled={busy} onClick={handleReset} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
              <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AboutPage() {
  return (
    <div className="max-w-3xl space-y-5">
      <PageHeader title="Help & About" subtitle={BRANDING.fullProductName} />
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-xl bg-[#FAF6EE] border border-[var(--border)] flex items-center justify-center p-2">
            <BrandLogo className="h-10 w-10" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold">{BRANDING.fullProductName}</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Version {BRANDING.version} • {BRANDING.tagline}
            </p>
            <div className="mt-1">
              <DeveloperCredit />
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-[var(--surface-elevated)] p-4 text-xs text-[var(--text-secondary)] leading-relaxed">
          <p className="font-semibold text-[var(--text-primary)] mb-1">Important Demonstration Notice</p>
          <p>{BRANDING.demoNotice}</p>
        </div>
        <ul className="list-disc pl-5 space-y-1.5 text-xs text-[var(--text-secondary)]">
          <li>Zero backend, zero external API keys, zero paid services required.</li>
          <li>All customer, employee, venue, compliance, and financial records are synthetic demonstration entries.</li>
          <li>PDF invoices, quotations, and contracts are marked as demonstration documents.</li>
          <li>Keyboard shortcut: press <strong>Ctrl + K</strong> anywhere to open global search.</li>
        </ul>
      </div>
    </div>
  )
}
