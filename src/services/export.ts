import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { BRANDING } from '@/config/branding'
import { sanitizeCsvCell } from '@/utils/format'

export function exportToCsv(filename: string, headers: string[], rows: Array<Array<unknown>>): void {
  const lines = [
    headers.map(sanitizeCsvCell).join(','),
    ...rows.map((row) => row.map(sanitizeCsvCell).join(',')),
  ]
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export function exportToExcel(
  filename: string,
  sheetName: string,
  headers: string[],
  rows: Array<Array<unknown>>
): void {
  const data = [headers, ...rows]
  const worksheet = XLSX.utils.aoa_to_sheet(data)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31))
  XLSX.writeFile(workbook, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`)
}

export function exportTableToPdf(
  filename: string,
  title: string,
  headers: string[],
  rows: Array<Array<string | number>>,
  subtitle?: string
): void {
  const doc = new jsPDF({ orientation: headers.length > 6 ? 'landscape' : 'portrait' })
  doc.setFillColor(68, 36, 61)
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 22, 'F')
  doc.setTextColor(250, 246, 238)
  doc.setFontSize(13)
  doc.text(BRANDING.shortAppName, 14, 10)
  doc.setFontSize(9)
  doc.text(BRANDING.tagline, 14, 16)

  doc.setTextColor(37, 37, 45)
  doc.setFontSize(14)
  doc.text(title, 14, 32)
  if (subtitle) {
    doc.setFontSize(9)
    doc.setTextColor(107, 107, 118)
    doc.text(subtitle, 14, 38)
  }

  autoTable(doc, {
    startY: subtitle ? 44 : 38,
    head: [headers],
    body: rows,
    theme: 'striped',
    headStyles: { fillColor: [68, 36, 61], textColor: [250, 246, 238], fontSize: 8.5 },
    bodyStyles: { fontSize: 8, textColor: [37, 37, 45] },
    alternateRowStyles: { fillColor: [250, 246, 238] },
  })

  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(7.5)
    doc.setTextColor(120, 120, 128)
    doc.text(
      `Demo Document — ${BRANDING.creditPrefix}${BRANDING.creditLinkText} | Page ${i} of ${pageCount}`,
      14,
      doc.internal.pageSize.getHeight() - 8
    )
  }

  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`)
}

export function exportDocumentPdf(params: {
  filename: string
  docTitle: string
  docCode: string
  companyName: string
  customerName: string
  metaPairs: Array<[string, string]>
  lineHeaders: string[]
  lineRows: Array<Array<string | number>>
  totals: Array<[string, string]>
  footerNote?: string
}): void {
  const doc = new jsPDF()
  doc.setFillColor(68, 36, 61)
  doc.rect(0, 0, 210, 28, 'F')
  doc.setTextColor(250, 246, 238)
  doc.setFontSize(15)
  doc.text(params.companyName, 14, 12)
  doc.setFontSize(9)
  doc.text(`${params.docTitle} — ${params.docCode}`, 14, 19)
  doc.text('DEMONSTRATION DOCUMENT', 148, 12)

  doc.setTextColor(37, 37, 45)
  doc.setFontSize(11)
  doc.text(`Customer: ${params.customerName}`, 14, 38)

  let y = 44
  doc.setFontSize(8.5)
  doc.setTextColor(80, 80, 88)
  params.metaPairs.forEach(([k, v], idx) => {
    const colX = idx % 2 === 0 ? 14 : 112
    doc.text(`${k}: ${v}`, colX, y)
    if (idx % 2 === 1) y += 6
  })
  if (params.metaPairs.length % 2 === 1) y += 6

  autoTable(doc, {
    startY: y + 4,
    head: [params.lineHeaders],
    body: params.lineRows,
    theme: 'grid',
    headStyles: { fillColor: [196, 93, 40], textColor: [255, 255, 255], fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5 },
  })

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 40
  let ty = finalY + 8
  doc.setFontSize(9.5)
  doc.setTextColor(37, 37, 45)
  params.totals.forEach(([label, val], idx) => {
    const isLast = idx === params.totals.length - 1
    doc.setFont('helvetica', isLast ? 'bold' : 'normal')
    doc.text(label, 128, ty)
    doc.text(val, 195, ty, { align: 'right' })
    ty += 6.5
  })

  if (params.footerNote) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(107, 107, 118)
    doc.text(params.footerNote, 14, ty + 8, { maxWidth: 180 })
  }

  doc.setFontSize(7.5)
  doc.setTextColor(130, 130, 138)
  doc.text(
    `Generated locally in browser • ${BRANDING.fullProductName} • ${BRANDING.creditPrefix}${BRANDING.creditLinkText}`,
    14,
    289
  )

  doc.save(params.filename.endsWith('.pdf') ? params.filename : `${params.filename}.pdf`)
}

export function exportEventsToIcs(
  events: Array<{ code: string; title: string; startDate: string; endDate: string; venueName: string }>
): void {
  const toIcsDate = (d: string) => d.replace(/[-:]/g, '').slice(0, 8)
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${BRANDING.companyName}//${BRANDING.shortAppName}//EN`,
  ]
  for (const ev of events) {
    lines.push('BEGIN:VEVENT')
    lines.push(`UID:${ev.code}@leo-catering-erp.local`)
    lines.push(`DTSTART;VALUE=DATE:${toIcsDate(ev.startDate)}`)
    lines.push(`DTEND;VALUE=DATE:${toIcsDate(ev.endDate || ev.startDate)}`)
    lines.push(`SUMMARY:${ev.title}`)
    lines.push(`LOCATION:${ev.venueName}`)
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'leo-catering-events.ics'
  link.click()
  URL.revokeObjectURL(url)
}
