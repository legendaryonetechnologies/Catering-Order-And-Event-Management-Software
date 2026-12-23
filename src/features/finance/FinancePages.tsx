import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { FileDown, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { db } from '@/database/db'
import { validateJournalEntry, validatePaymentAllocation } from '@/services/domain'
import { exportDocumentPdf } from '@/services/export'
import type { Invoice, JournalLine } from '@/types/domain'
import { formatCurrency, formatDate, newId, round2, safePercent, todayISO } from '@/utils/format'
import { DataTable } from '@/components/common/DataTable'
import { KpiCard } from '@/components/common/KpiCard'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Receipt, TrendingUp, Wallet } from 'lucide-react'

const INPUT_CLS =
  'w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text-primary)] focus:border-[#C45D28] focus:outline-none'

export function InvoicesPage({ outstandingOnly = false }: { outstandingOnly?: boolean }) {
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? []
  const filtered = invoices.filter(
    (i) => !i.archived && (!outstandingOnly || (i.outstandingBalance > 0 && i.status !== 'Cancelled'))
  )

  const downloadInvoicePdf = (inv: Invoice) => {
    exportDocumentPdf({
      filename: `${inv.code}-invoice.pdf`,
      docTitle: 'TAX INVOICE (DEMO)',
      docCode: inv.code,
      companyName: 'Annapoorna Heritage Caterers',
      customerName: inv.customerName,
      metaPairs: [
        ['Invoice Date', formatDate(inv.invoiceDate)],
        ['Due Date', formatDate(inv.dueDate)],
        ['Event', inv.eventName ?? '—'],
        ['Status', inv.status],
      ],
      lineHeaders: ['Description', 'Qty', 'Unit', 'Rate', 'Amount'],
      lineRows: inv.lines.map((l) => [l.description, l.quantity, l.unit, l.unitRate, l.amount]),
      totals: [
        ['Subtotal', formatCurrency(inv.subtotal)],
        ['Discount', formatCurrency(inv.discount)],
        [`Tax (${inv.taxRate}%)`, formatCurrency(inv.taxAmount)],
        ['Total Amount', formatCurrency(inv.totalAmount)],
        ['Paid Amount', formatCurrency(inv.paidAmount)],
        ['Outstanding Balance', formatCurrency(inv.outstandingBalance)],
      ],
      footerNote: 'Demonstration document only. Not a certified government e-invoice.',
    })
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={outstandingOnly ? 'Outstanding Balances' : 'Invoices'}
        subtitle="Demo billing ledger — does not claim certified GST compliance or e-invoicing"
      />
      <DataTable
        data={filtered}
        exportTitle={outstandingOnly ? 'Outstanding Invoices' : 'Invoices'}
        exportFilename="invoices"
        columns={[
          { key: 'code', header: 'Invoice #', accessor: (r) => r.code },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName },
          { key: 'invoiceDate', header: 'Date', accessor: (r) => formatDate(r.invoiceDate) },
          { key: 'dueDate', header: 'Due Date', accessor: (r) => formatDate(r.dueDate) },
          { key: 'totalAmount', header: 'Total', align: 'right', accessor: (r) => r.totalAmount, render: (r) => formatCurrency(r.totalAmount) },
          { key: 'paidAmount', header: 'Paid', align: 'right', accessor: (r) => r.paidAmount, render: (r) => formatCurrency(r.paidAmount) },
          { key: 'outstandingBalance', header: 'Balance', align: 'right', accessor: (r) => r.outstandingBalance, render: (r) => <span className={r.outstandingBalance > 0 ? 'font-bold text-rose-600 dark:text-rose-400' : ''}>{formatCurrency(r.outstandingBalance)}</span> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'actions',
            header: 'PDF',
            render: (r) => (
              <button type="button" onClick={() => downloadInvoicePdf(r)} className="inline-flex items-center gap-1 rounded border border-[var(--border)] px-2 py-0.5 text-[11px] hover:bg-[var(--surface-elevated)]">
                <FileDown className="h-3 w-3" /> PDF
              </button>
            ),
          },
        ]}
      />
    </div>
  )
}

export function PaymentsPage({ title = 'Payments & Collections' }: { title?: string }) {
  const payments = useLiveQuery(() => db.payments.toArray(), []) ?? []
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? []
  const openInvoices = invoices.filter((i) => !i.archived && i.outstandingBalance > 0 && i.status !== 'Cancelled')

  const [openAdd, setOpenAdd] = useState(false)
  const [form, setForm] = useState({ invoiceId: '', amount: 0, method: 'UPI', transactionRef: '' })

  const selectedInv = openInvoices.find((i) => i.id === form.invoiceId) ?? openInvoices[0]

  const recordPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedInv) {
      toast.error('No open invoices available.')
      return
    }
    const amt = Number(form.amount)
    const check = validatePaymentAllocation(amt, amt, selectedInv.outstandingBalance)
    if (!check.ok) {
      toast.error(check.error)
      return
    }
    const now = new Date().toISOString()
    const newPaid = round2(selectedInv.paidAmount + amt)
    const newBal = round2(Math.max(0, selectedInv.totalAmount - newPaid))
    await db.transaction('rw', [db.payments, db.invoices, db.activityLogs], async () => {
      await db.payments.add({
        id: newId(),
        code: `PAY-${String(payments.length + 1).padStart(4, '0')}`,
        createdAt: now,
        updatedAt: now,
        createdBy: 'Admin Demo',
        updatedBy: 'Admin Demo',
        archived: false,
        customerId: selectedInv.customerId,
        customerName: selectedInv.customerName,
        eventId: selectedInv.eventId,
        orderId: selectedInv.orderId,
        invoiceId: selectedInv.id,
        invoiceCode: selectedInv.code,
        paymentDate: todayISO(),
        amount: amt,
        allocatedAmount: amt,
        method: form.method as typeof payments[number]['method'],
        transactionRef: form.transactionRef || `DEMO-TXN-${Date.now().toString().slice(-5)}`,
        category: newBal === 0 ? 'Final Payment' : 'Intermediate Payment',
        reversed: false,
      })
      await db.invoices.update(selectedInv.id, {
        paidAmount: newPaid,
        outstandingBalance: newBal,
        status: newBal === 0 ? 'Paid' : 'Partially Paid',
        updatedAt: now,
      })
      await db.activityLogs.add({
        id: newId(),
        code: `ACT-${Date.now().toString().slice(-5)}`,
        createdAt: now,
        updatedAt: now,
        createdBy: 'Admin Demo',
        updatedBy: 'Admin Demo',
        archived: false,
        actor: 'Admin Demo',
        role: 'Accountant',
        action: 'PAYMENT_RECORDED',
        entityType: 'Payment',
        entityName: selectedInv.code,
        details: `Recorded demo payment of ${formatCurrency(amt)} against ${selectedInv.code}`,
        timestamp: now,
      })
    })
    toast.success(`Payment of ${formatCurrency(amt)} recorded & invoice updated!`)
    setOpenAdd(false)
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        subtitle="Simulated payment tracking — no real payment gateway connected"
        actions={
          <button
            type="button"
            onClick={() => {
              setForm({ invoiceId: openInvoices[0]?.id ?? '', amount: openInvoices[0]?.outstandingBalance ?? 0, method: 'UPI', transactionRef: '' })
              setOpenAdd(true)
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C45D28] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Record Payment
          </button>
        }
      />
      <DataTable
        data={payments.filter((p) => !p.archived)}
        exportTitle={title}
        exportFilename="payments"
        columns={[
          { key: 'code', header: 'Receipt #', accessor: (r) => r.code },
          { key: 'paymentDate', header: 'Date', accessor: (r) => formatDate(r.paymentDate) },
          { key: 'customerName', header: 'Customer', accessor: (r) => r.customerName },
          { key: 'invoiceCode', header: 'Invoice', accessor: (r) => r.invoiceCode ?? '—' },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'method', header: 'Method', accessor: (r) => r.method },
          { key: 'transactionRef', header: 'Ref #', accessor: (r) => r.transactionRef },
          { key: 'amount', header: 'Amount', align: 'right', accessor: (r) => r.amount, render: (r) => <strong>{formatCurrency(r.amount)}</strong> },
        ]}
      />
      <Modal open={openAdd} onClose={() => setOpenAdd(false)} title="Record Demo Payment" size="md">
        <form onSubmit={recordPayment} className="space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1">Open Invoice</label>
            <select
              className={INPUT_CLS}
              value={selectedInv?.id ?? ''}
              onChange={(e) => {
                const inv = openInvoices.find((i) => i.id === e.target.value)
                setForm({ ...form, invoiceId: e.target.value, amount: inv?.outstandingBalance ?? 0 })
              }}
            >
              {openInvoices.map((i) => (
                <option key={i.id} value={i.id}>{i.code} — {i.customerName} (Bal: {formatCurrency(i.outstandingBalance)})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-xs font-medium mb-1">Amount (INR)</label><input type="number" min={1} className={INPUT_CLS} value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} required /></div>
            <div><label className="block text-xs font-medium mb-1">Method</label><select className={INPUT_CLS} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}><option>UPI</option><option>NEFT</option><option>RTGS</option><option>IMPS</option><option>Bank Transfer</option><option>Cash</option><option>Cheque</option></select></div>
          </div>
          <div><label className="block text-xs font-medium mb-1">Reference #</label><input className={INPUT_CLS} value={form.transactionRef} onChange={(e) => setForm({ ...form, transactionRef: e.target.value })} placeholder="Auto-generated if empty" /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="rounded-lg border border-[var(--border)] px-4 py-1.5 text-xs">Cancel</button>
            <button type="submit" className="rounded-lg bg-[#C45D28] px-4 py-1.5 text-xs font-semibold text-white">Save Receipt</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export function ExpensesPage() {
  const expenses = useLiveQuery(() => db.expenses.toArray(), []) ?? []
  return (
    <div className="space-y-4">
      <PageHeader title="Expenses Register" subtitle="Only posted expenses affect actual expenditure totals" />
      <DataTable
        data={expenses.filter((e) => !e.archived)}
        exportTitle="Expenses Register"
        exportFilename="expenses"
        columns={[
          { key: 'code', header: 'Exp #', accessor: (r) => r.code },
          { key: 'expenseDate', header: 'Date', accessor: (r) => formatDate(r.expenseDate) },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'eventName', header: 'Event', accessor: (r) => r.eventName ?? 'General' },
          { key: 'vendorName', header: 'Vendor', accessor: (r) => r.vendorName ?? '—' },
          { key: 'method', header: 'Method', accessor: (r) => r.method },
          { key: 'amount', header: 'Amount', align: 'right', accessor: (r) => r.amount, render: (r) => formatCurrency(r.amount) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  )
}

export function AccountingPage() {
  const accounts = useLiveQuery(() => db.ledgerAccounts.toArray(), []) ?? []
  const journals = useLiveQuery(() => db.journalEntries.toArray(), []) ?? []
  const [tab, setTab] = useState<'journals' | 'coa' | 'trial' | 'pnl'>('journals')
  const [openAdd, setOpenAdd] = useState(false)
  const [narration, setNarration] = useState('')
  const [debitAcc, setDebitAcc] = useState('')
  const [creditAcc, setCreditAcc] = useState('')
  const [amount, setAmount] = useState(10000)

  const handlePostJournal = async (e: React.FormEvent) => {
    e.preventDefault()
    const da = accounts.find((a) => a.id === debitAcc) ?? accounts[0]
    const ca = accounts.find((a) => a.id === creditAcc) ?? accounts[1]
    if (!da || !ca) return
    const lines: JournalLine[] = [
      { accountId: da.id, accountName: da.accountName, debit: Number(amount), credit: 0 },
      { accountId: ca.id, accountName: ca.accountName, debit: 0, credit: Number(amount) },
    ]
    const check = validateJournalEntry(lines)
    if (!check.ok) {
      toast.error(check.error)
      return
    }
    const now = new Date().toISOString()
    await db.journalEntries.add({
      id: newId(),
      code: `JRN-${String(journals.length + 1).padStart(4, '0')}`,
      createdAt: now,
      updatedAt: now,
      createdBy: 'Accountant Demo',
      updatedBy: 'Accountant Demo',
      archived: false,
      entryDate: todayISO(),
      financialYear: 'FY 2026-27',
      narration: narration || 'Manual demonstration journal entry',
      lines,
      totalDebit: check.totalDebit,
      totalCredit: check.totalCredit,
      status: 'Posted',
    })
    toast.success('Balanced journal entry posted')
    setOpenAdd(false)
  }

  const trialRows = useMemo(() => {
    const map = new Map<string, { accountName: string; category: string; debit: number; credit: number }>()
    for (const acc of accounts) {
      map.set(acc.id, { accountName: acc.accountName, category: acc.category, debit: 0, credit: 0 })
    }
    for (const j of journals.filter((x) => x.status === 'Posted')) {
      for (const l of j.lines) {
        const cur = map.get(l.accountId) ?? { accountName: l.accountName, category: 'Other', debit: 0, credit: 0 }
        cur.debit += l.debit
        cur.credit += l.credit
        map.set(l.accountId, cur)
      }
    }
    return Array.from(map.entries()).map(([id, v]) => ({ id, ...v }))
  }, [accounts, journals])

  const totalDebit = trialRows.reduce((s, r) => s + r.debit, 0)
  const totalCredit = trialRows.reduce((s, r) => s + r.credit, 0)
  const incomeTotal = trialRows.filter((r) => r.category === 'Income').reduce((s, r) => s + (r.credit - r.debit), 0)
  const expenseTotal = trialRows.filter((r) => r.category === 'Expenses').reduce((s, r) => s + (r.debit - r.credit), 0)

  return (
    <div className="space-y-4">
      <PageHeader
        title="Accounting & General Ledger"
        subtitle="Demonstration double-entry workspace — Trial Balance & P&L derive from posted journals"
        actions={
          <button type="button" onClick={() => setOpenAdd(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#C45D28] px-3 py-1.5 text-xs font-semibold text-white">
            <Plus className="h-3.5 w-3.5" /> New Journal Entry
          </button>
        }
      />
      <div className="flex flex-wrap gap-1.5">
        {([
          ['journals', 'Journal Entries'],
          ['coa', 'Chart of Accounts'],
          ['trial', 'Trial Balance'],
          ['pnl', 'Profit & Loss'],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${tab === k ? 'bg-[#44243D] text-white border-[#44243D]' : 'bg-[var(--surface)] border-[var(--border)]'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'journals' && (
        <DataTable
          data={journals}
          exportTitle="Journal Entries"
          exportFilename="journals"
          columns={[
            { key: 'code', header: 'Voucher #', accessor: (r) => r.code },
            { key: 'entryDate', header: 'Date', accessor: (r) => formatDate(r.entryDate) },
            { key: 'narration', header: 'Narration', accessor: (r) => r.narration },
            { key: 'totalDebit', header: 'Debit', align: 'right', accessor: (r) => r.totalDebit, render: (r) => formatCurrency(r.totalDebit) },
            { key: 'totalCredit', header: 'Credit', align: 'right', accessor: (r) => r.totalCredit, render: (r) => formatCurrency(r.totalCredit) },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}

      {tab === 'coa' && (
        <DataTable
          data={accounts}
          exportTitle="Chart of Accounts"
          exportFilename="chart-of-accounts"
          columns={[
            { key: 'code', header: 'Code', accessor: (r) => r.code },
            { key: 'accountName', header: 'Account Name', accessor: (r) => r.accountName },
            { key: 'category', header: 'Category', accessor: (r) => r.category },
            { key: 'subCategory', header: 'Sub-Category', accessor: (r) => r.subCategory },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}

      {tab === 'trial' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 max-w-md">
            <KpiCard title="Total Debits" value={formatCurrency(totalDebit)} icon={Wallet} accent="aubergine" />
            <KpiCard title="Total Credits" value={formatCurrency(totalCredit)} icon={Wallet} accent="olive" />
          </div>
          <DataTable
            data={trialRows}
            exportTitle="Trial Balance"
            exportFilename="trial-balance"
            columns={[
              { key: 'accountName', header: 'Account', accessor: (r) => r.accountName },
              { key: 'category', header: 'Category', accessor: (r) => r.category },
              { key: 'debit', header: 'Debit', align: 'right', accessor: (r) => r.debit, render: (r) => formatCurrency(r.debit) },
              { key: 'credit', header: 'Credit', align: 'right', accessor: (r) => r.credit, render: (r) => formatCurrency(r.credit) },
            ]}
          />
        </div>
      )}

      {tab === 'pnl' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 max-w-3xl">
          <KpiCard title="Posted Income" value={formatCurrency(incomeTotal)} icon={TrendingUp} accent="olive" />
          <KpiCard title="Posted Expenses" value={formatCurrency(expenseTotal)} icon={Receipt} accent="rose" />
          <KpiCard title="Net Operational Surplus" value={formatCurrency(incomeTotal - expenseTotal)} subtitle="Demo ledger summary" icon={Wallet} accent="aubergine" />
        </div>
      )}

      <Modal open={openAdd} onClose={() => setOpenAdd(false)} title="Post Balanced Journal Entry" size="md">
        <form onSubmit={handlePostJournal} className="space-y-3">
          <div><label className="block text-xs font-medium mb-1">Narration</label><input className={INPUT_CLS} required value={narration} onChange={(e) => setNarration(e.target.value)} /></div>
          <div><label className="block text-xs font-medium mb-1">Debit Account</label><select className={INPUT_CLS} value={debitAcc} onChange={(e) => setDebitAcc(e.target.value)}>{accounts.map((a) => <option key={a.id} value={a.id}>{a.accountName} ({a.category})</option>)}</select></div>
          <div><label className="block text-xs font-medium mb-1">Credit Account</label><select className={INPUT_CLS} value={creditAcc} onChange={(e) => setCreditAcc(e.target.value)}>{accounts.map((a) => <option key={a.id} value={a.id}>{a.accountName} ({a.category})</option>)}</select></div>
          <div><label className="block text-xs font-medium mb-1">Amount (INR)</label><input type="number" min={1} className={INPUT_CLS} value={amount} onChange={(e) => setAmount(Number(e.target.value))} required /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpenAdd(false)} className="rounded-lg border border-[var(--border)] px-4 py-1.5 text-xs">Cancel</button>
            <button type="submit" className="rounded-lg bg-[#C45D28] px-4 py-1.5 text-xs font-semibold text-white">Post Entry</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export function ProfitabilityPage() {
  const events = useLiveQuery(() => db.events.toArray(), []) ?? []
  const rows = events.filter((e) => !e.archived).map((e) => {
    const contribution = round2(e.revenue - e.actualCost)
    const margin = safePercent(contribution, e.revenue)
    return { ...e, contribution, margin }
  })
  const totRev = rows.reduce((s, r) => s + r.revenue, 0)
  const totCost = rows.reduce((s, r) => s + r.actualCost, 0)

  return (
    <div className="space-y-4">
      <PageHeader title="Event Profitability Analysis" subtitle="Operational event contribution (not statutory net profit)" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <KpiCard title="Total Event Revenue" value={formatCurrency(totRev)} icon={TrendingUp} accent="aubergine" />
        <KpiCard title="Allocated Actual Cost" value={formatCurrency(totCost)} icon={Receipt} accent="orange" />
        <KpiCard title="Event Contribution" value={formatCurrency(totRev - totCost)} subtitle={`${safePercent(totRev - totCost, totRev)}% margin`} icon={Wallet} accent="olive" />
      </div>
      <DataTable
        data={rows}
        exportTitle="Event Profitability"
        exportFilename="event-profitability"
        columns={[
          { key: 'code', header: 'ID', accessor: (r) => r.code },
          { key: 'title', header: 'Event', accessor: (r) => r.title },
          { key: 'category', header: 'Category', accessor: (r) => r.category },
          { key: 'revenue', header: 'Revenue', align: 'right', accessor: (r) => r.revenue, render: (r) => formatCurrency(r.revenue) },
          { key: 'budget', header: 'Est. Cost', align: 'right', accessor: (r) => r.budget, render: (r) => formatCurrency(r.budget) },
          { key: 'actualCost', header: 'Actual Cost', align: 'right', accessor: (r) => r.actualCost, render: (r) => formatCurrency(r.actualCost) },
          { key: 'contribution', header: 'Contribution', align: 'right', accessor: (r) => r.contribution, render: (r) => <strong className={r.contribution >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}>{formatCurrency(r.contribution)}</strong> },
          { key: 'margin', header: 'Margin %', align: 'right', accessor: (r) => r.margin, render: (r) => `${r.margin}%` },
        ]}
      />
    </div>
  )
}
