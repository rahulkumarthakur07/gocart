# Multi-vendor SaaS

## Plans

| Plan | Price / month | Products | Active offers | Staff | Extras |
|---|---|---|---|---|---|
| Starter | Free | 20 | 1 | 1 | Store page |
| Growth | $19 | 200 | 20 | 5 | Low stock alerts, sales reports |
| Business | $49 | Unlimited | Unlimited | 25 | Growth extras, advanced reports, priority listing |

The API reads limits from the `Plan` table. `backend/src/lib/plan-catalog.js` holds the values the seed writes, and the `multivendor_saas` migration inserts the same rows.

- Every new store starts on Starter.
- Moving to a more expensive plan is a request. An admin approves it at `/admin/subscriptions`, which starts a 30-day period.
- Moving to a cheaper plan applies at once. Existing products and offers stay, but no more can be added while the store is over a limit.
- A paid plan counts until `currentPeriodEnd`, whatever its status (`trialing`, `active`, `past_due`, `canceled`). After that, Starter limits apply until an admin renews it.
- Unpublished products count towards the product limit. Paused and ended offers do not count towards the offer limit.
- `User.isPlus` is a shopper membership for member coupons. It has nothing to do with these plans.

## Staff

- The owner invites people by email at `/store/staff`. An invite belongs to that email address: the person signs in or registers with it and accepts at `/staff-invite`. If SMTP is off, the owner passes the link on. `FRONTEND_URL` sets the site it points to (default: the first `CORS_ORIGIN`).
- An account can be staff in one store only, and cannot also own a store. Staff keep the `CUSTOMER` role and can still shop.
- Staff and open invites count towards the plan's limit. The owner does not. After a move to a smaller plan, existing staff stay.
- A role (Manager, Inventory, Orders, Support) is a set of starting permissions from `backend/src/lib/staff.js`. The owner can change them one by one, or pick them without a role (`role` is then null, shown as Custom).
- Every route in `backend/src/routes/vendor.js` is guarded by `can(...)` or `ownerOnly`. A test lists them all, so a new route must be added there. Store settings (with the currency), offers, earnings, reports, subscription and staff are for the owner only.
- Permissions are read on every request, so a change or removal works at once.

## Prices and offers

`backend/src/lib/pricing.js` calculates every price, for both the cart and checkout.

- Each product gets the one offer that saves the most. Offers never add up.
- An offer that would make a product free is skipped.
- The coupon applies after the offer.
- "Max orders" counts orders, not items. Cancelling an order gives the use back.
- An admin can pause an offer, but the vendor can turn it on again. To stop a store completely, disable it at `/admin/stores`.

## Currencies

- Admins add, edit, activate and deactivate currencies at `/admin/settings/currencies`, and choose the platform default. There is always exactly one default, and it is active.
- The code is locked once a store or an order uses the currency. A currency that is the default, or used by a store or an order, cannot be deactivated. There is no delete.
- New stores start with the default. The owner picks any active currency at `/store/settings`; staff cannot. **Amounts are never converted:** after a switch, 29 stays 29, and fixed-amount offers keep their number.
- An order keeps a copy of its currency (`currencyCode`, `currencySymbol`, `currencyDecimalPlaces`, `currencyLocale`). Later changes to the store or the currency do not reach it.
- Payloads carry `currency: { code, symbol, decimalPlaces, locale }`. In an order it comes from the copy.
- Different currencies are never added together. A cart with stores in different currencies has a total per store in `stores` and `null` for the combined amounts. Vendor totals only count orders in the store's current currency, and admin revenue and customer spend only count orders in the default. `otherCurrencyOrders` says how many are left out.
- Checkout takes `expectedTotals: [{ storeId, total, currency }]` and answers 409 if a price or a currency changed since the quote. `expectedTotal` still works for a cart in one currency.
- Plan prices are in the default currency. Changing the default does not change their numbers.
- The storefront loads currencies from `GET /api/currencies`. `NEXT_PUBLIC_CURRENCY_SYMBOL` is only a fallback until they arrive.
- The `currencies` migration adds USD as the default and gives it to every existing store and order.

## Colors, sizes and details

`backend/src/lib/variants.js` holds the rules. A product without colors and sizes works as before.

- A product can have up to 12 colors, each with a name, a color code and up to 4 images. On the product page, picking a color shows its images. A color without images shows the product's own.
- Sizes come from the product's category (`Category.sizes`), and the vendor ticks the ones they sell. The `product_options` migration gives sizes to Clothing (XS to XXL) and to a new Shoes category (36 to 46). There is no admin page for size lists yet: other categories have none until the column is filled in.
- A product with colors or sizes has one `ProductVariant` per combination, with its own stock. `Product.quantity` is always their sum, so lists and low stock keep working. Code that changes stock must lock the product row and keep the two equal.
- Price, SKU and low stock level belong to the product, not to a combination.
- `images[0]` is still the picture in lists. A product saved with only color images borrows the first one.
- A cart line is `productId`, or `productId:variantId` once something is chosen. The quote returns that as `key`, next to `variant: { id, color, size, image }`. A line without a choice on a product that needs one has the issue `choose_options`.
- An order item keeps a copy of the color, size and image. Removing an option later does not change old orders.
- Removing a color or size takes its stock with it, and adding the first one replaces the plain count. Both write stock movements and need `inventory.write`.
- Cancelling an order puts stock back into the same color and size. If that option no longer exists, its units are not put back.
- `Product.details` holds `brand`, `material`, `weight`, `dimensions`, `care` and `inTheBox`, all optional.

## Analytics

- `POST /api/visits` records that a browser saw a store or product page: a random id kept in `localStorage`, the page and the day. No IP address, account or third party is involved. The same visitor counts once a day for each page. The store's owner and staff do not count.
- Counting starts when this is deployed. "Orders per 100 Visitors" leaves out orders from before the first counted visit.
- The endpoint is public and has no rate limit, so someone determined could inflate a store's numbers. Nothing is charged or ranked by them.
- `/store/analytics` needs `orders.read`. Visitors are on every plan, daily orders and sales need sales reports, and most selling products need advanced reports. Sales figures are for the owner only.
- Days are UTC days.

## Categories

- Admins add, rename and delete categories at `/admin/categories`. The vendor product form and the API accept only these.
- `Product.category` holds the category's name, with a foreign key to `Category.name`. A rename updates the products. A category in use cannot be deleted.
- The shop filter and homepage chips show the categories that have live products.
- The `categories` migration adds the ten options the product form used to have, plus every value already on a product.

## Stock and orders

- Checkout takes stock in the same transaction that creates the orders, one order per store.
- Shoppers can cancel until the vendor starts processing. Vendors can cancel until the order ships. Both put the stock back.
- Orders only move forward.
- A product that has orders cannot be deleted, only unpublished.
- Every stock change writes a `StockMovement` (`ADJUSTMENT`, `SALE` or `CANCEL_RESTOCK`) in the same transaction. Code that changes `Product.quantity` must do the same. `variant` names the color and size, if any. `/store/inventory/[productId]` shows them next to the product's sales.
- Stock history starts when the `stock_movements` migration runs. Earlier orders appear under sales, but have no movements.

- `/store/shipping` groups orders by status next to the delivery address. There is no carrier or tracking number yet.
- `/store/earnings` adds up order totals after discounts, without cancelled orders. It is not a record of payouts, which do not exist yet.

## Adding Stripe later

- **Plans:** `POST /api/vendor/billing/plan` in `backend/src/routes/vendor.js` records a request for a paid plan. Create a Stripe Checkout session there instead. A webhook then sets `planId`, `status` and `currentPeriodEnd`, as the admin approve and renew actions do now. The statuses already use Stripe's names. Store the Stripe customer and subscription ids on `Subscription`.
- **Orders:** checkout rejects `STRIPE` because nothing can charge a card. Set `isPaid` from a webhook, never from the browser.

## Before this goes to production

Nothing here has been deployed. The deploy workflow does not run migrations.

1. Back up the database.
2. If it was created with `prisma db push`, it has no migration history. Mark the older migrations as applied first: `npx prisma migrate resolve --applied 20251222120000_init`, then the same for `20261223000000_rename_from_name_default`.
3. Run `npm run db:migrate:deploy`. It drops `Product.inStock` and gives each product that was in stock a **placeholder quantity of 20**. Vendors must set real counts.
4. Deploy the API, then the storefront. The storefront needs the new API: product pages read `variants`. The old API cannot run against the new schema, so expect a short gap.
5. Keep `backend/uploads/` between deploys and include it in backups, or set `UPLOAD_DIR` to a folder outside the app.

Never run the seed in production. It deletes every row, and refuses to run unless the database is on the same machine.
