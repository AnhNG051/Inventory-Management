# Inventory Management System (full version)

PHP 8, MySQL/MariaDB (PDO), HTML, CSS, JavaScript. No third-party libraries.

## Run it (XAMPP)
1. Copy this folder into `C:\xampp\htdocs\` (any folder name works, e.g. `C:\xampp\htdocs\Inventory-Management`).
2. Start Apache and MySQL in the XAMPP Control Panel.
3. phpMyAdmin -> Import -> choose `database/database.sql` (creates `inventory_full_db` with sample data).
4. Open http://localhost/Inventory-Management/ (use your folder name).

| Role  | Username | Password |
|-------|----------|----------|
| Admin | admin    | Admin123 |
| Staff | staff    | Staff123 |

Database settings are in `config/database.php` (user root, no password, **MySQL port 3307**).
If your MySQL uses another port (the XAMPP default is 3306), create `config/database.local.php` containing
`<?php $port = 3306;` - that file is in `.gitignore`, so it stays on your computer and does not change anyone else's setting.

## Files
- `pages/` - one file per area; each handles its list, form and detail views (`?show=form`, `?show=view&id=N`).
  `login.php` (login, register, logout), `dashboard.php`, `products.php` (products and categories), `contacts.php` (suppliers and customers),
  `purchase_orders.php`, `sales_orders.php`, `stock.php`, `reports.php`, `admin.php` (users and audit log), `profile.php`.
- `includes/` - `functions.php` (helpers, security, sessions), `orders.php` (stock and order rules), `layout.php` (page header and footer).
- `assets/` - `css/style.css`, `js/app.js`, `img/` (nature artwork: hills, pines, sprout).  `config/database.php`.  `database/database.sql`.

## Look and feel
- Landscape banner on the dashboard and login page; its sky follows the time of day (morning, afternoon, evening with stars).
  The mountain layers move slightly with the mouse to give depth.
- Anime-style effects drawn on one canvas over the page: impact bursts on every button (big yellow on main buttons), smoke puffs on delete/remove,
  and comic sound-effect words on messages (SAVED!, STOCKED!, OOPS!). Buttons squash and spring back.
- Dashboard numbers count up. Buttons that open a page wait about a quarter second so the effect can be seen.
- The "Effects: On/Off" button in the sidebar turns all of this off (remembered in a cookie).

## What it does
- **Accounts**: register, login, logout, change password. No lockout and no auto-logout: a login lasts until Logout or the browser is closed (wrong passwords are still written to the audit log).
- **Users (admin)**: change role, disable/enable, reset password (temporary password, forced change at next login).
- **Products**: add, edit, search, filter, sort, pages, archive/restore, delete (only when unused), cost and price, CSV export.
- **Categories, Suppliers, Customers**: add, edit, search, delete (blocked while in use).
- **Purchase orders**: draft -> ordered -> received (stock goes up, latest cost saved) or cancelled. Print view.
- **Sales orders**: pending -> completed (stock goes down, blocked when stock is short) or cancelled (admin can cancel a completed order and the stock comes back). Print view works as an invoice.
- **Stock**: manual stock in/out with a reason (purchase, sale, return, damaged, lost, correction, other) and full history.
- **Reports**: stock value by category, low stock with suggested order quantity and one-click purchase order, sales by month with profit, top products and customers, stock movements by date. CSV export for products, sales and movements.
- **Audit log (admin)**: who did what and when, with filters.

## Security
Prepared statements everywhere, `htmlspecialchars` on all output, CSRF token on every POST form, `password_hash`, session id regenerated at login, role checks on the server, strict Content-Security-Policy and other security headers, CSV cells that start with `=`, `+`, `-` or `@` are neutralised.

## Rules the system keeps
- Product quantity only changes through a stock movement (never by editing the product), so history always adds up.
- Stock changes run in database transactions with row locks, so two users cannot sell the same stock.
- Products, customers and suppliers used by orders cannot be deleted. Products are archived instead.
