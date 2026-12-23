# Implementation Plan — LEO Catering ERP

## Product
**LEO Catering Model And Event Management Software** (`LEO Catering ERP`)  
Brand: **Legendary One** — *Where Innovation Meets Excellence*  
Architecture: Frontend-only SPA using React 19, Vite 8, TypeScript (strict), Tailwind CSS v4, Zustand, Dexie.js (IndexedDB), Recharts, TanStack Table, jsPDF, SheetJS (xlsx), JSZip.

## Execution Phases

1. **Foundation** — Workspace scaffold, dependencies, Vite & TS config, Vercel static SPA config, documentation.
2. **Database & Domain Engine** — Complete Dexie schema (IndexedDB v1), strongly typed models, deterministic Tamil Nadu catering company seed data (`Annapoorna Heritage Caterers` — fictional demo entity), backup/restore (JSON + ZIP).
3. **Business Services** — Pure, testable services for recipe scaling, unit conversion, ingredient requirement calculator, shortage detection, stock reservation/consumption, costing engine, quotation/invoice math, payment allocation, refund limits, resource conflict detection (staff, equipment, vehicles), balanced journal validation, role permissions, automation/notification engine.
4. **Application Shell & Design System** — Theme tokens (Deep Aubergine `#44243D`, Burnt Orange `#C45D28`, Warm Cream `#FAF6EE`, Olive `#657747`, Amber `#D69A33`), light/dark mode, English/Tamil localization, collapsible sidebar with strict single-item active matching, header with branch & FY selector, Ctrl+K global search, notification centre, role switcher, Legendary One branding & gradient credit, error boundary.
5. **Core Operational Pages** — All sidebar modules implemented with connected IndexedDB records, search/filter/sort/pagination, CRUD dialogs, status workflows, CSV/Excel/PDF exports, and print views:
   - Workspace: Dashboard, Today's Operations, My Workspace, Master Calendar, Notifications
   - CRM & Sales: Customers, Corporate Clients, Leads & Enquiries (Kanban + List), Follow-ups, Site Visits, Food Tastings, Communication, Quotations, Catering Orders, Event Bookings, Booking Calendar, Contracts, Advance Payments, Cancellations & Refunds
   - Menu & Costing: Food Categories, Menu Items, Recipes, Catering Packages, Custom Menu Builder, Menu Costing, Dietary & Allergen Requirements
   - Event Management: All Events, Wedding/Corporate/Private views, Venues, Event Planning, Checklists, Event Execution
   - Kitchen Operations: Kitchen Dashboard, Production Planning, Kitchen Orders, Ingredient Requirement Calculator, Preparation Schedule, Production Batches, Quality Checklists, Food Waste Management
   - Inventory & Procurement: Raw Materials, Finished Food Inventory, Warehouses, Stock Movements, Purchase Requests, Purchase Orders, Goods Receipts, Vendors, Stock Reports
   - Resources: Equipment, Reservations, Rentals, Vehicles, Transport Scheduling, Dispatch & Delivery
   - HR: Employees, Chefs, Staff Scheduling, Attendance, Leave Management, Payroll Records, Tasks
   - Corporate Catering: Contracts, Daily Meal Schedules, Canteen Management, Meal Consumption, Monthly Billing
   - Finance: Invoices, Payments, Outstanding Balances, Expenses, Credit Notes, Accounting (COA, Journal, Ledger, Trial Balance, P&L, Balance Sheet), Event Profitability
   - Experience & Analytics: Feedback, Complaints, Simulated Customer Portal, Reports Centre, Sales/Event/Kitchen/Inventory/Financial Analytics
   - Administration: Documents (IndexedDB blob storage + upload/preview/download), Compliance, Activity History, Recycle Bin, Settings (all tabs + Backup/Restore/Reset), Help & About
6. **Testing & Verification** — Vitest unit/integration tests covering calculations and business rules, `tsc --noEmit`, `oxlint`, `vite build`, and live browser verification.
