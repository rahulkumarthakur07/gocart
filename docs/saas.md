# Multi-vendor SaaS

## Plans

| Plan | Price / month | Products | Active offers | Tracked links | Staff | Extras | Templates |
|---|---|---|---|---|---|---|---|
| Starter | Free | 20 | 1 | 5 | 1 | Store page | Studio |
| Growth | $19 | 200 | 20 | 50 | 5 | Low stock alerts, sales reports | Playful, Loom, Studio, Stride, Blocks, Notch, Bloom, Market, Drop |
| Business | $49 | Unlimited | Unlimited | Unlimited | 25 | Growth extras, advanced reports, priority listing | Playful, Loom, Studio, Stride, Blocks, Notch, Bloom, Market, Drop |

These are the values a new database starts with (`backend/src/lib/plan-catalog.js` for the seed, and the migrations). The API reads the `Plan` table, and admins change it at `/admin/plans`: names, prices, limits, features, integrations and templates.

- Changes count at once for the stores on the plan. A store over a new limit keeps what it has.
- A plan that is not on offer (`isActive`) is gone from the pricing page and from billing. Stores on it keep it, an admin can still move a store to it, and once it has ended it cannot be requested again.
- Starter (`STARTER_PLAN_ID`) can be renamed and edited, but stays free and on offer. A plan can be deleted while no store uses or asks for it.
- Plans are listed by price. `sortOrder` follows from it on every save.

## Integrations

- The integrations are in code (`backend/src/lib/integrations.js`). An admin turns each on or off for all stores and picks its plans at `/admin/integrations` (`IntegrationSwitch`, `PlanIntegration`).
- One that is off is hidden from stores and the pricing page and stops working. What stores set up is kept.
- A store whose plan lacks one can ask for it. The answer, and taking it back later, is at `/admin/integrations/requests`.
- Cash on delivery is the only way to pay, so it cannot be turned off. Card payments are not built yet: the switch only decides whether stores and shoppers see them mentioned.

## Plan periods

- Every new store starts on Starter.
- Moving to a more expensive plan is a request. An admin approves it at `/admin/subscriptions`, which starts a 30-day period.
- Moving to a cheaper plan applies at once. Existing products and offers stay, but no more can be added while the store is over a limit.
- A paid plan counts until `currentPeriodEnd`, whatever its status (`trialing`, `active`, `past_due`, `canceled`). After that, Starter limits apply until an admin renews it.
- Unpublished products count towards the product limit. Paused and ended offers do not count towards the offer limit.
- `User.isPlus` is a shopper membership for member coupons. It has nothing to do with these plans.

## New stores and the trial

- A new store opens as soon as the owner sends the form at `/create-store`. For 3 days (`TRIAL_DAYS` in `backend/src/lib/catalog.js`, and in `frontend/lib/store-status.js` for the texts) it works like any other: dashboard, public page, orders.
- The form asks one thing at a time (`frontend/components/store/StoreWizard.jsx`): name and link, logo and description, contact, then a review. `GET /api/stores/username/:username` says whether a link is free. What is typed stays in the browser tab until the form is sent, except the logo.
- The owner can pick the store on a map of OpenStreetMap, there and in My Store (`Store.latitude` and `longitude`, `location: { lat, lng }` in the API). The store page then has a View location button. The map (Leaflet, `frontend/components/LocationDialog.jsx`) loads when someone opens it. The tiles come from openstreetmap.org, which is free for light use: a busy site needs its own tile provider, set in that file.
- It is still `pending`, with `Store.trialEndsAt`. An admin sees it at `/admin/approve` with the time that is left, and can approve or reject it at any moment.
- Without an approval by then, the store page, its products and its dashboard are closed. Nothing is deleted, and approving opens everything again. No job has to run: every request checks the time (`isLiveStore`, `liveStoreWhere()`).
- While it is closed nobody can handle orders placed during the trial, except that shoppers can still cancel. An admin should decide before the trial ends.
- Rejecting closes the store at once. Applying again does not start a new trial. Stores that were waiting before the `store_trial` migration have none either.

## Sign-in protection

- `backend/src/lib/limits.js` counts tries in the `RateLimit` table: 10 passwords for one account from one address in 15 minutes, 100 from everywhere. A right password clears the count. A code allows 5 wrong guesses, and an email address gets 10 codes an hour.
- One IP address may register 20 times and ask for 30 codes an hour. This needs the visitor's own address: if the API only sees its proxy (127.0.0.1), these IP limits are skipped. Set `TRUST_PROXY` to the number of proxies if there is more than one.
- Both apps send `X-Frame-Options`, `X-Content-Type-Options` and `Referrer-Policy`.

## Policies and contact

- `/privacy`, `/terms` and `/return-policy` describe what the app does. Update them when that changes, with the date on the page. They are not legal advice: have them checked for the country you work in.
- Admins fill in the contact details and social links at `/admin/settings/contact`. The footer and the policies show what is filled in, and nothing else.
- The newsletter box on the homepage saves addresses (`NewsletterSubscriber`); the same page downloads them. Nothing is sent to them by itself.

## Search engines

- `/sitemap.xml` lists the public pages, open stores and their published products, read from `GET /api/sitemap` on every request. `/robots.txt` points to it and keeps the dashboards and account pages out. Submit the sitemap once in Google Search Console.
- Addresses start with `NEXT_PUBLIC_SITE_URL` (default `https://yetiwize.com`), which is fixed when the storefront is built.
- `app/(public)/product/[productId]/layout.jsx` gives each product its own title, description and picture.

## Chat on store pages

- With a plan that includes them (Growth and up at first), or an admin's grant, an owner can turn on WhatsApp and Tawk.to at `/store/integrations`. `StoreIntegration.enabled` and `settings` hold it, `backend/src/lib/chat.js` checks it.
- WhatsApp is a round button that opens `wa.me` with a first message; on a product page the product's name and link are added. Tawk.to loads its own widget. With both, WhatsApp moves to the left.
- They show on the store's own pages (`/b/...`), not on marketplace pages, and disappear while the plan has ended. Of a pasted Tawk.to code only the two ids are kept.

## Dashboard tour

- An owner without products gets a tour the first time they open `/store`. It shows the menu, then adds a first category and product with them. The steps are in `frontend/components/store/StoreTour.jsx`, drawn by driver.js, which loads only for the tour.
- `gocart_tour_<store id>` in the browser says it was taken or closed. Until there is a product, the dashboard has a button for the second part. My Store starts all of it again.
- A step waits for its `target` to appear, so a changed button or label there needs a look at the steps.

## Store templates

- A template is a page made of sections, stored as JSON. `backend/src/lib/site-blocks.js` lists the section types and their fields, and rejects anything else. `frontend/components/site/StoreSite.jsx` draws them, so a new type needs both. Products, prices, offers and contact details are not part of the page: they are read when it is shown.
- Admins build templates at `/admin/templates` and choose which plans include them (`PlanTemplate`). Saving changes the draft. Vendors get a change once it is published.
- Owners choose a template at `/store/template`. They can edit its texts, images, sections, design and CSS (see [Storefront design](#storefront-design)). Staff have no access.
- `StoreSiteDraft` holds a store's own copy of the template (`page`) and what the store wrote over it (`content`), one per template. A newer template is offered to the vendor and never applied by itself.
- Publishing writes a full copy of the page to `StoreSiteVersion`. The highest number is live at `/b/[slug]`. Reverting publishes the old copy under a new number, so the log is never rewritten. A store without a version shows the standard page (`StorePage`).
- A store that loses a template, by a plan change or because it was unpublished, keeps its live page and its draft. It cannot publish that template again. A template with store drafts cannot be deleted, only unpublished.
- The bar on top and "Powered by yetiwize" are outside the sections, so no template or vendor can remove them.
- **Playful** has its own sections (`play-*`), its own fonts and colors, and a page `theme`. `frontend/components/site/PlayfulSite.jsx` draws it. A theme only accepts its own sections.
- An empty Playful field shows what the store has: `storeValue` in `frontend/lib/site.js` says what that is. If the store has nothing either, and the field has an `ask` in `site-blocks.js`, the editor's setup asks the vendor (`openQuestions`). Shoppers do not see what is still empty. Ratings and reviews always come from customers and cannot be typed in.
- A store with a theme has its own pages under `/b/[slug]`: `/products` (search, category, offer and sort are in the address), `/products/[productId]`, `/offers`, `/reviews` and `/cart` (`frontend/components/site/PlayfulPages.jsx`). Stores without a theme are sent to the marketplace's pages. Products and products on offer come 12 to a page, reviews 9 (6 on a product page) and offers 6, with the page number in the address (`Paged` in `playful-shared.jsx`). Between two pages of the store the shapes of the next one show (`PlayfulSkeleton.jsx`). The first page a shopper opens has none: the server only answers once it has the store, so that a missing store is a real 404. Both carts are the same one, for all stores: the store's cart also lists and orders products from other stores.
- The vendor picks up to 8 favorite products for the home page. Publishing without any is refused, unless the store has no products (`productPicks` in `site-blocks.js`).
- **Loom** has its own sections (`loom-*`): square cuts, strong color and one typeface that also has Devanagari. `frontend/components/site/LoomSite.jsx` draws it, `LoomPages.jsx` its other pages. `frontend/lib/weave.js` makes the pattern from the store's name, so it needs no image and changes when the store is renamed. The vendor picks one of four colors in the menu section.
- **Stride, Blocks, Notch, Bloom, Market and Drop** have their own sections (`backend/src/lib/shop-blocks.js`) and are drawn from `frontend/components/site/shops/`: one file and one CSS file each, with the other pages shared in `ShopPages.jsx`. Favorite products are optional in these six, so they can be published without filling anything in.
- What the themes share (addresses, the product list, page numbers, the newsletter form) is in `frontend/components/site/theme.jsx`. A new theme needs its name in `THEMES` and its sections in `site-blocks.js`, a component in `themes` of `StoreSite.jsx`, and a sketch in `TemplateThumb.jsx`.
- The newsletter form saves addresses in `StoreSubscriber`. Owners download the list at `/store/template`. Nothing is sent from here, and there is no unsubscribe link or rate limit yet.
- The `playful_template` migration adds Playful to Growth and Business. The `loom_template` migration does the same for Loom. The `remove_basic_templates` migration removes Classic, Showcase and Catalog, which came first. One that a store has a draft of is unpublished instead. The `storefront_design` migration adds Studio to Starter, Growth and Business. The `shop_templates` migration adds the six above to Growth and Business. Run it only once the storefront that draws them is live. An admin can take it off a plan at `/admin/templates`.

## Storefront design

What owners can change at `/store/template/edit`, and what keeps one store's changes away from everything else. The rules are in the API; the editor only shows them.

**What is stored.** One JSON page per draft: `{ theme?, look?, design?, css?, sections: [{ id, type, props, style? }] }`. It is copied whole into `StoreSiteVersion`, so publishing, the log and going back to a version cover the design and the CSS too.

- `design`: colors, fonts, buttons, layout, header, cards and product page. `backend/src/lib/site-design.js` lists the fields and their options, and the presets. Fonts are a fixed list (`frontend/components/site/fonts.js`). Playful and Loom use only the fields marked `themes`: background, main color and fonts. Text that can hardly be read against its background is refused, and weak contrast gives a warning.
- `sections`: standard pages can add, move, copy, remove and hide sections. A theme only accepts its own.
- `css`: custom CSS for the home page only, compiled by `backend/src/lib/site-css.js`. It is an allowlist: a property, function or at-rule that is not listed is refused with its line number. No `url()`, `@import`, `@font-face`, `position: fixed` or `!important`.

**Free sections.** A section of type `free` has no fixed look. It is a tree of elements (`nodes`) the vendor arranges: containers, texts, pictures, lists of products, search, filters. Its header and footer also show on product pages. A page can have ready-made and free sections side by side, and an older page stays as it is until somebody adds one. Themes (every template except Studio) do not accept them.

- An element is `{ id, type, props?, style?, tablet?, mobile?, hover?, itemHover?, children? }`. `backend/src/lib/site-nodes.js` lists the elements and styles and checks them. `frontend/lib/site-nodes.js` makes CSS from the styles, and has the tree functions of the editor. `frontend/components/site/FreeSection.jsx` draws the elements. A new element needs all three.
- `tokens` are colors with a name (`$sand`). `components` are elements made once and used in several places, with other texts and pictures in each.
- Smaller screens get fewer columns, smaller headings and less space by themselves (`adapt`). What the vendor sets for a tablet or phone comes on top.
- `backend/src/lib/site-starters.js` has the ready pages and `BUILDER`, the lists the editor works with. `GET /api/vendor/site` and `GET /api/admin/templates` send it as `builder`. There is no other change to the API: a free page is saved, checked, published and rolled back by the routes that were there.

**What an element may do** is in `frontend/components/site/shop.jsx`, and elements use nothing else of the shop:

| Element | Gets | Does |
| --- | --- | --- |
| Products | The products `GET /api/stores/:slug` sent, as recommended, new, best sellers, on offer, one category, picked, or everything | Opens the product |
| Search, category filter, only on offer, sort, page numbers | The one "everything" list of the page. What is chosen is in the address | Changes the address |
| Add to cart | Whether it is in stock, has options, or is in the cart already | Adds to the site's cart, or opens the product or the cart |
| Price, offer label | The price and offer of the shop. No field to type one | Nothing |
| Categories, reviews, offers, store details, cart link, newsletter | The same data as the ready-made sections | The same as there |

Each list of products must hold the name and the price. A price that is hidden, faded, shrunk or moved away is refused, and so is a typed price, discount or stock level inside a list. Outside of one it gives a warning.

**How the CSS stays inside.** Every selector is rewritten to start at the store's own box (`data-canvas`) and to skip anything marked `data-protected`, such as prices. The box is contained and clipped, so nothing in it covers the bar on top or "Powered by". The CSS is compiled again on every read, so a stricter rule counts for pages that are already published. Shoppers never get the source. Product pages, the cart and the checkout get no custom CSS.

**Whose store it is.** The store always comes from the signed-in owner, never from the request. An uploaded picture has an owner in `Upload`, and a page cannot use one of another store. Uploads from before that table have no row and are let through.

**Saving.** The editor sends the time of the draft it opened, and gets 409 if the draft changed since. AI apps (MCP) change the same draft through the same checks, and cannot publish: the owner approves that.

**Limits.** Free sections: 300 elements, 10 deep, 12 lists, 20 components and 12 colors on a page, 4,000 elements as drawn, 75 KB for the page. An AI app can send 20 KB at a time, so it sends a large page one section after the other. Otherwise 20 sections and 20,000 bytes of CSS by default (admins change both), 200 saves in 10 minutes, 40 publishes an hour, 400 CSS checks in 10 minutes and 300 uploads an hour.

**Admins** use `/admin/templates/stores`:

- Limits for all stores: design on or off, custom CSS on or off, sizes, and which sections are allowed. A section or CSS that is turned off is gone from published pages at once.
- For one store: take the page down, stop design changes or CSS, give a reason the owner reads, see and preview versions, and go back to one.
- The log (`StoreSiteEvent`) has changes, publishes, admin actions and refused attempts.

**Not built: a store's own HTML or JavaScript.** On this site it could read the shopper's session, which is in `localStorage`. It would need a separate domain (not a subdomain of yetiwize.com), a sandboxed frame without `allow-same-origin`, its own Content-Security-Policy, and messages limited to a short list. Do not add it to the main site.

**What is still open**

- Free sections take only uploaded pictures, and link only to the social sites in `LINK_SITES`. The older image fields do not have that rule:
- Image fields accept `https` links to other sites. The shopper's browser then contacts that site.
- The storefront's Content-Security-Policy has no `script-src`: Next.js and tawk.to use inline and outside scripts.
- Uploads are re-encoded, not scanned for malware, and share one folder with random names.
- An element of a free section can be laid over a product card on the home page, with a negative margin or a free position. The checks look at the price and what it is in, not at what is on top.
- The middle of the product page is arranged with the options under Design, not from elements. The cart and checkout have no design at all.
- Custom CSS cannot change a price or a stock label, but it can hide the whole card around it on the home page. The product page, cart and checkout always show them.
- Nothing checks what a vendor writes. Misleading text has to be taken down by an admin.
- Updating a draft to a newer template replaces its sections.

**Putting it live**

1. Back up the database and run `npm run db:migrate:deploy` in `backend/`. `20261226100000_storefront_design` only adds tables and the Studio template.
2. Copy `backend/` to `gocart-backend`, push, wait for a green run, and restart `yeti-backend` in cPanel.
3. Do the same with `frontend/`, `gocart-frontend` and `yeti-frontend`. The API goes first: the editor needs its new routes.
   A frontend from before free sections does not draw them, so do not go back to one while stores have published some. Block "Free design" under Limits first.
4. Open a published store, its product page and the cart, then `/store/template/edit` and `/admin/templates/stores`.

To turn it off without a deploy, switch off the design and custom CSS under Limits.

## Staff

- The owner invites people by email at `/store/staff`. An invite belongs to that email address: the person signs in or registers with it and accepts at `/staff-invite`. If SMTP is off, the owner passes the link on. `FRONTEND_URL` sets the site it points to (default: the first `CORS_ORIGIN`).
- An account can be staff in one store only, and cannot also own a store. Staff keep the `CUSTOMER` role and can still shop.
- Staff and open invites count towards the plan's limit. The owner does not. After a move to a smaller plan, existing staff stay.
- A role (Manager, Inventory, Orders, Support) is a set of starting permissions from `backend/src/lib/staff.js`. The owner can change them one by one, or pick them without a role (`role` is then null, shown as Custom).
- Every route in `backend/src/routes/vendor.js` is guarded by `can(...)` or `ownerOnly`. A test lists them all, so a new route must be added there. Store settings (with the currency), offers, earnings, reports, subscription and staff are for the owner only.
- Permissions are read on every request, so a change or removal works at once.

## Links and the back button

Every link uses `frontend/components/Link.jsx`, and code that opens a page uses `useNavigate()` from `frontend/lib/navigation.js`. Do not use `next/link` or `router.push` directly.

- Another page is a step: "back" returns to the page before it.
- A search, filter, sort or page number on the same page is not a step. "Back" leaves the page.
- Sign-in pages are not kept once they are left, and neither is the cart once the order is placed (`replace: true`).
- Opening a list or menu page (cart, shop, orders) that is already in the history of the tab goes back to it instead of adding it again: Cart → Product → Cart leaves one cart. A page of a single item is always a step (`item` in `navigation.js`), so "back" from a product returns to where it was opened. This needs the browser's Navigation API. In a browser without it the page is added as usual.

## Dashboard lists and loading

- The large tables of `/store` and `/admin` load one page at a time. The API searches, filters and sorts (`backend/src/lib/lists.js`, and `customers.js` for customers): `?page=2&pageSize=10&q=lamp&sort=price&dir=desc&stock=low&after=...&before=...` answers `{ items, total, page, pageCount }` plus what the page needs, such as `counts` or `categories`. Without `?page=` the same routes answer with everything, as older storefronts expect.
- A page uses `useList(path, { sort, dir })` from `frontend/lib/list.js` and passes it to `TableCard`. The choice is in the address, so "back" and a reload keep it. Short lists that are loaded whole (categories, currencies, staff, templates, publish log, integration requests) pass `items`, and `TableCard` does the same in the browser.
- "Rows per page" (10, 20, 50 or 100) is remembered in the browser for all tables. The API gives at most 100 rows at once.
- To make a column sortable, add its name to `sorts` of the route and `sort` to the column. For a filter: `filters` of the route and of `TableCard`.
- `useLoaded` in `frontend/lib/loaded.js` keeps answers in memory, per account. A page opened again within 20 seconds shows them without a request. After that it shows them and loads new ones behind. Saving anything through `api()` empties it, and what is on the screen loads again, so pages do not patch their lists themselves.
- Only the homepage and `/shop` load the catalogue, as `/api/products?brief=1` (no descriptions, options or review texts). Dashboards do not load the cart.
- The dashboard shows itself with the account known from the last visit while `/api/auth/me` checks it.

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
- `/store/analytics`, both dashboards and `/store/earnings` have a date control. Their endpoints and `/api/vendor/reports` take `?range=week|7d|30d|month`, `?from=&to=` (both days included, 366 days at most) or `?days=`. `parsePeriod` in `backend/src/lib/analytics.js` reads them. Without any, the dashboards cover this week, reports and analytics 30 days, and earnings everything.
- A week starts on Monday. The current week and month end today, and are compared with the same days of the week or month before. Other ranges are compared with the days right before them.
- Sales is the number of orders and revenue is their total. Cancelled orders count in neither, and orders in another currency only in sales.
- On the dashboard, revenue and sales need the plan's sales reports, and revenue is for the owner only.
- `/store/analytics` needs `orders.read`. Visitors are on every plan, daily orders and sales need sales reports, and most selling products need advanced reports. Sales figures are for the owner only.
- Days are UTC days.

## Tracked links

- An owner makes links at `/store/links`, in My Store or from a product. `/l/{code}` leads to the store page or to a product on it. `backend/src/lib/share-links.js` does the counting. Staff with `orders.read` can look, without sales.
- `/l/{code}` is a page, not a 302: the visitor's id and the link to remember are in `localStorage`, which only the browser can read. It asks `POST /api/share-links/{code}/click` where to go, then replaces itself with the destination.
- Every opening is a click (`ShareLinkClick`: link, visitor id, time). In a period somebody is one of the People once a day, and once in "All time". For the whole store somebody who opened two links is one person. The owner, the staff, bots and prefetching are sent on without counting.
- The browser remembers the last link of each store for 7 days and sends them with an order as `shareLinkIds` and `visitorId`. An order gets a link (`Order.shareLinkId`) if it is of that store, active, and opened by that visitor within 7 days according to the recorded clicks. Anything else is ignored and the order goes through.
- A paused link, a hidden product or a closed store shows "This link is no longer available". A deleted link takes its clicks with it; its orders stay.
- Plans have `maxShareLinks` (paused links count) and `shareLinkStats` (clicks and people). Orders and conversion need sales reports.
- One address can open 300 links in 5 minutes. After that shoppers behind it see an error, so raise it in `backend/src/routes/share-links.js` if a mobile network runs into it.

## Images

- The browser crops a picked image to a square (`frontend/components/ImageCropper.jsx`) and sends it when the form is saved. Originals over 4 MB are refused.
- `POST /api/uploads` stores two WebP files without metadata and returns `{ url, thumbUrl }`: `<id>-full.webp` (up to 1600 px) and `<id>-thumb.webp` (up to 400 px). Records keep only `url`.
- The `-full.webp` name means that a thumbnail exists. Older uploads, links and demo images have none and are shown as they are. `ProductImage` and `Avatar` show the thumbnail, and `ProductImage full` the large file.
- When a product, color, logo or profile picture is replaced or deleted, `removeUnused` in `backend/src/lib/images.js` deletes its files, unless another record still shows them. A new column that holds an image must be added to its check. A file whose form was never saved stays on disk.
- Processing uses `sharp`, which installs as a prebuilt binary and needs no install script. If a host cannot load it, uploads answer 503 and the rest of the API keeps working. To check a host, run `node -e "import('sharp').then(() => console.log('ok'))"` in the app folder.

## Categories

- Admins add, rename and delete the shared categories at `/admin/categories`. The page is not in the admin menu; open it by its address. Every vendor can pick these for a product.
- Vendors add their own at `/store/categories`, on the products page or in the product form, and can give any category in their list an image (`StoreCategory`, `backend/src/lib/categories.js`). Their list is those rows plus whatever their products use. Another vendor is not offered them. In `/shop` they show like any other category once they have a live product.
- A name exists once in `Category`, with `isShared` false for one made by a vendor. Two vendors who add the same name share the row. A vendor's rename moves only their own products: to a new row if somebody else uses the old one. A vendor's category goes away with its last vendor. An admin who adds the same name opens it to everyone.
- A vendor's new category has no sizes. One made by renaming keeps the sizes it had.
- Playful pages show the category's image, or the picture of a product if it has none.
- The `store_categories` migration adds this. It changes no existing category, and the old API can run against it.
- `Product.category` holds the category's name, with a foreign key to `Category.name`. A rename updates the products. A category in use cannot be deleted.
- The shop filter and homepage chips show the categories that have live products.
- The `categories` migration adds the ten options the product form used to have, plus every value already on a product.

## Stock and orders

- Checkout takes stock in the same transaction that creates the orders, one order per store.
- Returns (`backend/src/lib/returns.js`): from My Orders a shopper can ask to send items of a delivered order back, up to `returnDays` after delivery (7 unless the owner changes it in My Store, 0 for none; an order keeps the days it was placed with). The store approves, declines with a reason, or records a refund at `/store/returns`. The refund is only a record: orders are paid in cash, so the store gives the money back itself. It can put the items back into stock (`RETURN_RESTOCK`).
- Refunds add up in `Order.refunded` and come off revenue, earnings and customer spend, in the period of the order. Best sellers and unit counts still include returned items. Admins see refunds with the orders, but do not decide on returns.
- For orders delivered before the `returns` migration, `deliveredAt` is their last change.
- Order emails (`backend/src/lib/order-mail.js`): the shopper hears when an order is placed, shipped, delivered or cancelled, and the store's contact email when one is placed or the shopper cancels. Returns send one for each step. They go through the store's own mail server if it has one, else through the platform's (`/admin/settings`). Without an enabled server nothing is sent. Links use `FRONTEND_URL`.
- A store charges one amount for delivery (`Store.deliveryFee`, set in My Store), which can be free from an order value after discounts (`freeDeliveryFrom`). The coupon does not lower it. It is part of `Order.total`, and so of every sales figure; `Order.deliveryFee` keeps what was charged. There are no prices per city or weight.
- Shoppers can cancel until the vendor starts processing. Vendors can cancel until the order ships. Both put the stock back.
- Orders only move forward.
- Clicking an order in `/store/orders` opens it in the right sidebar, where its status and payment are changed. `PATCH /api/vendor/orders/:id` marks a cash order as paid or not and needs `orders.write`. It is a note for the vendor: no total depends on it.
- A product that has orders cannot be deleted, only unpublished.
- Every stock change writes a `StockMovement` (`ADJUSTMENT`, `SALE` or `CANCEL_RESTOCK`) in the same transaction. Code that changes `Product.quantity` must do the same. `variant` names the color and size, if any. `/store/inventory/[productId]` shows them next to the product's sales.
- Stock history starts when the `stock_movements` migration runs. Earlier orders appear under sales, but have no movements.

- `/store/shipping` groups orders by status next to the delivery address. Marking one as shipped opens it first, to add the courier, a tracking number and a link (all optional). They can be changed later, and the shopper sees them in My Orders. The status is not read from the courier: the store still marks an order as delivered.
- `/store/earnings` adds up order totals after discounts, without cancelled orders. It is not a record of payouts, which do not exist yet.

## Confirming the email address at checkout

- An order needs an email address the shopper has confirmed. The cart asks for it, `POST /api/checkout/email` mails a code of 4 digits, `POST /api/checkout/email/verify` checks it, and `POST /api/orders` takes the `verificationId`, once. The rules are in `backend/src/lib/checkout.js`.
- A code works for 5 minutes and 5 tries. After that the shopper has 30 minutes to place the order, so a changed price does not ask for a new code. One checkout belongs to one account and one address and pays for one cart, whose stores each get their order.
- Limits: one mail a minute for each address, 10 an hour for an account and for an address, 20 guesses a day for an account and 40 for an address, plus limits by IP address.
- Codes are stored as a keyed hash. They are never in an answer of the API, and never in the log, also not in development. **Without the platform's email server (`/admin/settings`) nobody can order.** The admin dashboard says so. For local work run a mail catcher such as Mailpit and enter it there.
- `Order.contactEmail` is that address. Mail about the order goes to it. Orders from before have none and use the address of the account.
- Temporary addresses are refused there and in `POST /api/addresses` (`backend/src/lib/emails.js`). The list is `backend/src/data/disposable-domains.txt`, from the public `disposable-email-domains` project. `npm run emails:update` in `backend` downloads the current one; do that about once a month, by hand or with a cron job on the server. The API reads the new file within an hour, without a restart. A deploy puts the list from the repository back. `ALWAYS_FINE` holds large providers that are never blocked.
- The `checkout_email_admin_users` migration adds this. The API and the storefront have to be deployed together: an older storefront cannot place orders with the new API.

## Admin dashboard

- Menu: Marketplace (vendors, customers, users & roles), Catalog, Sales, Marketing, Storefronts, Plans, Platform. It is the list in `frontend/components/admin/AdminLayout.jsx`.
- `/admin/users` gives and takes admin access and Plus, and suspends an account. A suspended account is signed out at once, and so are its AI apps; its store stays online until it is turned off under Vendors. Nobody can take away their own access, so an admin is always left. The role VENDOR is not set here: it follows from an approved store.
- Admins can cancel an order until it ships, take a product down, delete a review and remove a newsletter address. They cannot publish a product, move an order forward or answer a return: that is up to the store.
- `/admin/activity` lists what admins changed (`AdminEvent`, written with `logAdmin()` in `backend/src/lib/admin-log.js`). Never put a secret in it.
- A template shows the picture an admin chose, else the one in `frontend/assets/templates` (for the three it starts with), else a sketch of its sections. All are 4 to 3.
- Pages with `data-fills` (the two page editors) get exactly the height of the window from `DashboardShell` when it is at least 1024 pixels wide, and scroll inside their own panels. A panel that scrolls has to be `relative`: hidden file inputs are placed absolutely, and would otherwise make the dashboard longer.

## Adding Stripe later

- **Plans:** `POST /api/vendor/billing/plan` in `backend/src/routes/vendor.js` records a request for a paid plan. Create a Stripe Checkout session there instead. A webhook then sets `planId`, `status` and `currentPeriodEnd`, as the admin approve and renew actions do now. The statuses already use Stripe's names. Store the Stripe customer and subscription ids on `Subscription`.
- **Orders:** checkout rejects `STRIPE` because nothing can charge a card. Set `isPaid` from a webhook, never from the browser. Vendors can only mark cash orders as paid.

## Before this goes to production

Nothing here has been deployed. The deploy workflow does not run migrations.

1. Back up the database.
2. If it was created with `prisma db push`, it has no migration history. Mark the older migrations as applied first: `npx prisma migrate resolve --applied 20251222120000_init`, then the same for `20261223000000_rename_from_name_default`.
3. Run `npm run db:migrate:deploy`. It drops `Product.inStock` and gives each product that was in stock a **placeholder quantity of 20**. Vendors must set real counts.
4. Deploy the API, then the storefront. The storefront needs the new API: product pages read `variants` and dashboard tables read pages. The old API cannot run against the new schema, so expect a short gap.
5. Keep `backend/uploads/` between deploys and include it in backups, or set `UPLOAD_DIR` to a folder outside the app.

Never run the seed in production. It deletes every row, and refuses to run unless the database is on the same machine.
