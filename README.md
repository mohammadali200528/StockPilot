# StockPilot – Inventory Management System

StockPilot is a full-stack inventory management system for a computer hardware and electronics store. It is built with React, TypeScript and Supabase (PostgreSQL), and it was designed as a Database Management Systems semester project.

All data comes from a real PostgreSQL database. Stock changes run as database transactions, and role-based access is enforced on the server with Row Level Security (RLS).

## Features

- **Authentication:** register, login, logout, forgot password, password reset, protected routes and session handling.
- **Roles:** Administrator, Inventory Manager and Staff, enforced by RLS policies in the database.
- **Dashboard:** live statistics, monthly sales and purchase charts, inventory by category, top selling products, recent transactions and low stock alerts.
- **Products:** add, edit and delete products, with search by name or SKU, category and status filters, price sorting, pagination and unique SKUs.
- **Categories:** full CRUD, with deletion blocked while products still use the category.
- **Suppliers:** full CRUD, search and purchase history.
- **Warehouses:** full CRUD with multi-warehouse stock and per-warehouse stock views.
- **Stock management:** stock in, stock out, adjustments with reasons, transfers between warehouses, and stock movement history. Stock can never go negative.
- **Purchases:** create drafts with multiple items, confirm to add stock automatically, or cancel.
- **Sales:** create drafts with multiple items and discounts, confirm with a stock check, cancel, and print invoices.
- **Reports:** stock, low stock, out of stock, valuation, purchases, sales, profit summary, supplier purchases, category inventory and stock movements. Filter by today, 7 days, 30 days, this month, previous month or a custom range. Export to CSV or print to PDF.
- **Admin tools:** user and role management, and system settings.

Revenue, purchase cost and estimated profit are shown separately. The profit figure is an estimate (confirmed sales revenue minus confirmed purchase costs in the period), not a formal accounting profit.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Charts | Recharts |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |

## Database Design

The schema has 12 main tables plus a settings table:

`profiles`, `categories`, `products`, `suppliers`, `warehouses`, `warehouse_stock`, `purchases`, `purchase_items`, `sales`, `sale_items`, `stock_movements`, `activity_logs`, `app_settings`

Key design points:

- UUID primary keys, foreign keys, unique, NOT NULL and CHECK constraints, and indexes.
- A `profiles` row is created automatically for each new user by a trigger.
- Database functions `confirm_purchase`, `confirm_sale`, `adjust_stock` and `transfer_stock` update stock and write movement records in a single transaction.
- Triggers recalculate purchase and sale totals from their line items.
- RLS policies restrict writes to Administrators and Inventory Managers. Staff have read access.

## Getting Started

### Prerequisites

- Node.js 18 or newer
- A free [Supabase](https://supabase.com) account

### 1. Clone the repository

```bash
git clone https://github.com/mohammadali200528/StockPilot.git
cd StockPilot
```

### 2. Set up the database

1. Create a new Supabase project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Copy the contents of `supabase/migrations/001_schema.sql`, paste it into a new query and run it.
4. Copy the contents of `supabase/migrations/002_seed.sql`, paste it into a new query and run it.

The seed file adds 10 categories, 15 hardware products, 5 suppliers, 3 warehouses, initial stock, and sample purchases and sales with prices in PKR.

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in your values from **Project Settings → API**:
