# Project State — LEO Catering ERP

## Product Overview
**Full Name**: LEO Catering Model And Event Management Software  
**Short Name**: LEO Catering ERP  
**Company**: Legendary One (https://www.legendaryone.in/)  
**Tagline**: Where Innovation Meets Excellence

## Current Phase
Completed — Ready for Local Review & Static Vercel Deployment

## Completed Modules
- Foundation: Vite 8, React 19, TypeScript strict, Tailwind CSS v4, `vercel.json`, `.gitignore`, `index.html`, `public/favicon.svg`
- Database & Seed: Dexie.js v1 (`LEOCateringERP_v1`), 57 indexed tables, deterministic Tamil Nadu catering company seed (`Annapoorna Heritage Caterers (Demo)`), JSON/ZIP backup & restore
- Core Business Services: recipe scaling, unit conversion, shortage detection, costing engine, quotation/invoice math, stock reservation/consumption safeguards, payment & refund limits, conflict detection (staff/equipment/vehicles), balanced journal validation, CSV/Excel/PDF/ICS exports, automation notification engine
- Application Shell: Light/Dark/System themes, English/Tamil switching, collapsible sidebar with strict single active route highlighting (`resolveActiveNavPath`), branch & FY selectors, Ctrl+K global search, role switcher, Legendary One branding & gradient credit, error boundary
- All Operational Workspaces: Dashboard, Today's Operations, My Workspace, Master Calendar, Notifications, CRM & Leads (Kanban + List), Site Visits, Food Tastings, Communication, Menus/Recipes/Packages/Custom Menu Builder/Costing/Dietary, Quotations/Orders/Bookings/Contracts/Advances/Refunds, Events/Venues, Kitchen Dashboard/Production/Ingredient Calculator/Batches/Quality/Waste, Inventory/Warehouses/Movements/Procurement/Vendors, Equipment/Rentals/Vehicles/Transport/Dispatch, HR/Chefs/Scheduling/Attendance/Leaves/Payroll/Tasks, Corporate Contracts/Canteen/Consumption, Invoices/Payments/Outstanding/Expenses/Accounting/Profitability, Feedback/Complaints/Customer Portal Demo Mode, Analytics & Reports, Documents (IndexedDB Blobs)/Compliance/Activity/Recycle Bin/Settings/About
- Tests: 17/17 Vitest unit tests passing

## Pending Modules
- None for core ERP delivery. Optional future enhancements: full Playwright E2E suite, richer drag-and-drop calendar rescheduling, and optional backend sync layer.

## Architecture Decisions
- Zero backend, zero external database, zero mandatory API keys.
- IndexedDB via Dexie.js for all domain records and document Blobs; LocalStorage only for lightweight UI preferences.
- Strict single active sidebar highlight via `resolveActiveNavPath`.

## Database Schema Version
v1 (`LEOCateringERP_v1`, 57 tables)

## Known Issues
- 27 minor oxlint `react-hooks/exhaustive-deps` warnings on `useLiveQuery(...) ?? []` fallbacks (0 errors).
- Folder name contains `&`, which affects Windows `npm run` `.bin/*.cmd` shims (`node node_modules/...` works cleanly).

## Verified Test Results
- `tsc -b --noEmit`: PASS (0 errors)
- `vitest run`: PASS (17/17 passed)
- `oxlint`: PASS (0 errors, 27 warnings)
- `vite build`: PASS (built in 1.54s)

## Exact Next Implementation Step
Start local dev server or preview `dist/` for visual inspection and browser testing.
