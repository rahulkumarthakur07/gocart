# Yetiwize store UI: data and checkout

Everything needed to build the pages of one store: home, products, product, offers, reviews, cart, checkout and orders. The examples are real responses with dummy ids. Every full response is in `store-ui-mock-data.json`.

## Basics

- API address: `http://localhost:4000` locally, `https://api.yetiwize.com` live.
- Send and receive JSON. Signed-in requests need the header `Authorization: Bearer <token>`.
- Images that start with `/uploads/` need the API address in front: `http://localhost:4000/uploads/demo/product-1.webp`.
- Prices are plain numbers in the store's currency. Format them with `currency.symbol`, `decimalPlaces` and `locale`.
- An error looks like `{ "error": "text to show", "reason": "code", "retryAfter": 60 }`. `reason` and `retryAfter` are not always there. Always show `error`.

## Which page needs what

| Page | Request | Sign-in |
|---|---|---|
| Home, products, product, offers, reviews | `GET /api/stores/:slug` (one request has all of it) | no |
| One product by itself | `GET /api/products/:id` | no |
| Cart | `POST /api/cart/quote` | no |
| Newsletter form | `POST /api/stores/:slug/subscribe` with `{ email }` | no |
| Visitor count | `POST /api/visits` with `{ visitorId, storeId }` or `{ visitorId, productId }` | no |
| Sign in | `POST /api/auth/login` | no |
| Save the cart | `PUT /api/cart` | yes |
| Addresses | `GET` and `POST /api/addresses`, `DELETE /api/addresses/:id` | yes |
| Checkout | `POST /api/checkout/email`, `POST /api/checkout/email/verify`, `POST /api/orders` | yes |
| My orders | `GET /api/orders`, `PATCH /api/orders/:id/cancel` | yes |
| Review a delivered product | `POST /api/ratings` with `{ orderId, productId, rating, review }` | yes |
| Return a delivered order | `POST /api/orders/:id/returns` with `{ items: [{ orderItemId, quantity }], reason, note }` | yes |

## The store: `GET /api/stores/yetiwise`

Search, categories, sorting and pages are done in the browser from `products`. A store that does not exist or is closed answers 404 `{ "error": "Store not found" }`.

```json
{
  "id": "store_yetiwise",
  "name": "Yetiwise",
  "slug": "yetiwise",
  "username": "yetiwise",
  "description": "Yetiwise is a Pokhara shop for everyday gadgets, clothing, and home goods.",
  "logo": "/uploads/demo/happyshop.webp",
  "address": "Lakeside Road, Pokhara 33700, Nepal",
  "email": "hello@yetiwise.example",
  "contact": "+977 9801112233",
  "createdAt": "2026-12-24T14:55:05.912Z",
  "location": { "lat": 28.2096, "lng": 83.9596 },
  "currency": { "code": "USD", "symbol": "$", "decimalPlaces": 2, "locale": "en-US" },
  "deliveryFee": 5,
  "freeDeliveryFrom": 100,
  "returnDays": 7,
  "rating": { "average": 4, "count": 40 },
  "offers": [
    {
      "id": "offer_lamp_weeks",
      "name": "Lamp weeks",
      "type": "PERCENT",
      "value": 15,
      "productId": "prod_desk_lamp",
      "productName": "Desk lamp",
      "endsAt": "2027-01-13T14:55:05.965Z"
    }
  ],
  "categories": [{ "name": "Shoes", "image": "/uploads/demo/product-7.webp" }],
  "bestSellers": ["prod_trail_daypack", "prod_indoor_camera", "prod_fitness_watch"],
  "chat": {
    "whatsapp": { "number": "+977 9801112233", "message": "Hi Yetiwise, I have a question." },
    "tawk": null
  },
  "site": null,
  "products": ["see below"]
}
```

| Field | Meaning |
|---|---|
| `location` | Map position, or `null` |
| `deliveryFee` | 0 means free delivery |
| `freeDeliveryFrom` | Free delivery from this amount after discounts, or `null` |
| `returnDays` | 0 means no returns |
| `offers[].type` | `PERCENT` (15% off) or `FIXED` ($15 off) |
| `offers[].productId` | `null` means the offer is for the whole store |
| `categories` | Only categories with a picture. Get the full list from the `category` of the products |
| `bestSellers` | Product ids, best first |
| `chat` | Each one is `null` when it is off |
| `site` | The design the store published in the template editor, or `null`. A new UI can ignore it |

### A product with colors and sizes

```json
{
  "id": "prod_city_sneakers",
  "name": "City sneakers",
  "description": "Cushioned sneakers for daily wear.",
  "category": "Shoes",
  "images": ["/uploads/demo/product-7.webp"],
  "price": 54,
  "basePrice": 54,
  "mrp": 72,
  "offer": null,
  "inStock": true,
  "quantity": 92,
  "sizes": ["39", "40", "41", "42", "43"],
  "colors": [
    { "id": "color_white", "name": "White", "hex": "#F8FAFC", "images": ["/uploads/demo/product-7.webp"] },
    { "id": "color_navy", "name": "Navy", "hex": "#1E3A8A", "images": ["/uploads/demo/product-11.webp"] }
  ],
  "variants": [
    { "id": "var_white_41", "colorId": "color_white", "size": "41", "quantity": 12 },
    { "id": "var_navy_43", "colorId": "color_navy", "size": "43", "quantity": 4 }
  ],
  "details": {
    "brand": "Yetiwise",
    "material": "Mesh and rubber",
    "weight": "620 g",
    "dimensions": "Standard fit",
    "care": "Wipe with a damp cloth",
    "inTheBox": "Pair of sneakers"
  },
  "rating": [
    {
      "id": "review_1",
      "rating": 5,
      "review": "Great quality, arrived in two days.",
      "createdAt": "2026-12-11T10:00:00.000Z",
      "user": { "name": "Kiran Basnet", "image": "" },
      "reply": "Thank you! Glad you like it.",
      "repliedAt": "2026-12-12T10:00:00.000Z"
    }
  ],
  "createdAt": "2026-12-24T14:55:05.951Z",
  "currency": { "code": "USD", "symbol": "$", "decimalPlaces": 2, "locale": "en-US" }
}
```

Each product also carries its `store`, with the same details as above.

- **Prices:** `price` is what the shopper pays now. `basePrice` is the price without the offer. `mrp` is the crossed-out price; show it only when it is higher than `price`.
- **Stars:** `rating` is a list of reviews, so work out the average yourself. An empty list means no reviews yet.
- **No options:** `colors`, `sizes` and `variants` are empty lists.
- **Options:** find the variant with the chosen `colorId` and `size`. Its `quantity` is the stock. Disable sizes with 0.

### All dummy products

| Product | Category | Price | Before offer | MRP | Stock |
|---|---|---|---|---|---|
| Notebook set | Books & Media | 12 | | 18 | 93 |
| Travel bottle | Sports & Outdoors | 16 | | 24 | 6 |
| City sneakers (2 colors, 5 sizes) | Shoes | 54 | | 72 | 92 |
| Everyday hoodie (8 options) | Clothing | 36 | | 48 | 91 |
| Wireless earbuds | Earbuds | 55 | | 75 | 45 |
| Fitness watch | Watch | 69 | | 89 | 14 |
| Ceramic mug set | Home & Kitchen | 19 | | 28 | 114 |
| Desk lamp (15% off) | Home & Kitchen | 24.65 | 29 | 42 | 77 |
| Indoor camera | Camera | 49 | | 69 | 0, sold out |
| Smart speaker | Speakers | 39 | | 55 | 58 |
| Wireless headphones | Headphones | 59 | | 79 | 57 |
| Trail daypack | Sports & Outdoors | 45 | | 59 | 48 |

## The cart

The cart is one object of keys and quantities. The key is `productId`, or `productId:variantId` when a color or size was chosen:

```json
{ "prod_desk_lamp": 2, "prod_city_sneakers:var_white_41": 1 }
```

A guest's cart stays in the browser. After sign-in, save it with `PUT /api/cart` and `{ "cart": { ... } }`. **Checkout uses the saved cart**, so save every change.

Never add up prices in the UI. Ask for them each time the cart changes: `POST /api/cart/quote`

```json
{ "cart": { "prod_desk_lamp": 2, "prod_city_sneakers:var_white_41": 1 }, "couponCode": "OFF10" }
```

```json
{
  "items": [
    {
      "key": "prod_desk_lamp", "id": "prod_desk_lamp", "name": "Desk lamp",
      "images": ["/uploads/demo/product-1.webp"],
      "price": 24.65, "basePrice": 29, "quantity": 2, "availableQuantity": 77,
      "variant": null, "issue": null
    },
    {
      "key": "prod_city_sneakers:var_white_41", "id": "prod_city_sneakers", "name": "City sneakers",
      "images": ["/uploads/demo/product-7.webp"],
      "price": 54, "basePrice": 54, "quantity": 1, "availableQuantity": 12,
      "variant": { "id": "var_white_41", "color": "White", "size": "41", "image": "/uploads/demo/product-7.webp" },
      "issue": null
    }
  ],
  "subtotal": 112,
  "offerDiscount": 8.7,
  "couponDiscount": 10.33,
  "deliveryFee": 5,
  "total": 97.97,
  "currency": { "code": "USD", "symbol": "$", "decimalPlaces": 2, "locale": "en-US" },
  "coupon": { "code": "OFF10", "description": "10% Off for All Users", "discount": 10 },
  "couponError": null,
  "canCheckout": true,
  "storeCount": 1,
  "stores": [
    {
      "id": "store_yetiwise", "name": "Yetiwise", "username": "yetiwise", "freeDeliveryFrom": 100,
      "subtotal": 112, "offerDiscount": 8.7, "couponDiscount": 10.33, "deliveryFee": 5, "total": 97.97,
      "currency": { "code": "USD", "symbol": "$", "decimalPlaces": 2, "locale": "en-US" }
    }
  ],
  "cart": { "prod_desk_lamp": 2, "prod_city_sneakers:var_white_41": 1 }
}
```

(Items also carry all the other product fields.)

- `issue` says why a line cannot be bought: `out_of_stock`, `insufficient_stock` (show "Only 77 left"), `choose_options` or `unavailable`.
- `canCheckout` is false while any line has an issue or the cart is empty.
- A wrong coupon still answers 200, with `coupon: null` and the text in `couponError`.
- The cart is shared by all stores on Yetiwize. With products from several stores, `stores` has the totals of each. If their currencies differ, the combined totals are `null`: show one total per store.

## Checkout, step by step

A guest can fill a cart but must sign in to order. The only payment method is cash on delivery (`COD`).

```text
Cart -> signed in? -> address -> email + Continue -> 4-digit code -> order placed -> My orders
            |
            no -> sign in, then back to the cart
```

**1. Sign in.** `POST /api/auth/login` with `{ "email", "password" }`

```json
{ "token": "eyJhbGciOi...", "user": { "id": "user_customer", "name": "Yetiwize Customer", "email": "customer@example.com", "image": "", "role": "CUSTOMER", "isPlus": false, "emailVerified": true } }
```

Then add the guest cart to the account with `PUT /api/cart`.

**2. Address.** List them with `GET /api/addresses`, or add one with `POST /api/addresses`. All fields are required:

```json
{ "name": "Asha Rai", "email": "asha@example.com", "street": "12 Lakeside Road", "city": "Pokhara", "state": "Gandaki", "zip": "33700", "country": "Nepal", "phone": "+977 9801234567" }
```

The answer is the same address with its `id`, here `addr_1`.

**3. Send the code.** The shopper types an email address and presses Continue. `POST /api/checkout/email` with `{ "email": "asha@example.com" }`

```json
{ "verificationId": "chk_1", "email": "asha@example.com", "expiresIn": 300, "resendIn": 60 }
```

Open a dialog with 4 boxes. The code works for 300 seconds. "Send a new code" is disabled for 60 seconds.

**4. Check the code.** `POST /api/checkout/email/verify` with `{ "verificationId": "chk_1", "code": "1234" }`

```json
{ "verificationId": "chk_1", "email": "asha@example.com", "verified": true, "expiresAt": "2026-12-24T15:25:07.907Z" }
```

The shopper now has 30 minutes to order. The UI places the order right away.

**5. Place the order.** `POST /api/orders`. `expectedTotals` comes from `stores` in the quote, so nobody pays a price they did not see. Leave out `couponCode` without a coupon.

```json
{
  "addressId": "addr_1",
  "paymentMethod": "COD",
  "verificationId": "chk_1",
  "email": "asha@example.com",
  "couponCode": "OFF10",
  "expectedTotals": [{ "storeId": "store_yetiwise", "total": 97.97, "currency": "USD" }]
}
```

The answer is 201 with one order per store. The API empties the saved cart and emails the shopper. Empty the cart in the UI and go to My orders.

```json
{
  "storeCount": 1,
  "orders": [
    {
      "id": "order_1",
      "status": "ORDER_PLACED",
      "createdAt": "2026-12-24T14:55:07.946Z",
      "paymentMethod": "COD",
      "isPaid": false,
      "contactEmail": "asha@example.com",
      "subtotal": 112, "offerDiscount": 8.7, "couponDiscount": 10.33, "deliveryFee": 5, "total": 97.97,
      "refunded": 0,
      "currency": { "code": "USD", "symbol": "$", "decimalPlaces": 2, "locale": "en-US" },
      "coupon": { "code": "OFF10", "description": "10% Off for All Users", "discount": 10 },
      "courier": null, "trackingNumber": null, "trackingUrl": null, "deliveredAt": null, "returnDays": 7,
      "address": { "id": "addr_1", "name": "Asha Rai", "street": "12 Lakeside Road", "city": "Pokhara", "state": "Gandaki", "zip": "33700", "country": "Nepal", "phone": "+977 9801234567" },
      "store": { "id": "store_yetiwise", "name": "Yetiwise", "username": "yetiwise", "logo": "/uploads/demo/happyshop.webp" },
      "orderItems": [
        {
          "id": 146, "productId": "prod_city_sneakers", "quantity": 1, "price": 54, "originalPrice": 54,
          "color": "White", "size": "41", "image": "/uploads/demo/product-7.webp", "offer": null,
          "product": { "id": "prod_city_sneakers", "name": "City sneakers", "images": ["/uploads/demo/product-7.webp"] }
        }
      ],
      "returns": []
    }
  ]
}
```

(Shortened: the lamp is a second item, and `product` and `store` have more fields.) In an order, use the `price` of the item, not of its `product`, which may have changed since.

### What can go wrong

| Step | Status | `reason` | Text from the API | What the UI does |
|---|---|---|---|---|
| any | 401 | | Authentication required | Go to sign-in, then back |
| send | 400 | `invalid_email` | Enter a valid email address, such as name@example.com | Show it under the email field |
| send | 400 | `disposable_email` | Temporary email addresses cannot be used to order... | Show it under the email field |
| send | 429 | `wait` | We just sent a code. You can ask for another one in 60 seconds. | Count down from `retryAfter` |
| send | 503 | `mail_failed` | We could not send you an email right now. Your cart is saved... | Let them try again |
| verify | 400 | `wrong_code` | That is not the right code. 4 tries are left. | Empty the boxes |
| verify | 400, 429 | `code_expired` | This code has expired. Ask for a new one. | Offer a new code |
| verify | 409 | `code_used` | This code was already used | It was right the first time: go on to the order |
| order | 403 | `verify_email` | Confirm your email address to place the order | Go back to step 3 |
| order | 409 | | Prices in your cart have changed. Review the new total and try again. | Load the quote again |
| order | 409 | | Desk lamp is out of stock | Load the quote again |
| order | 409 | `already_placed` | This order was already placed. You find it in My Orders. | Treat it as a success |

If an order fails, for example because a price changed, the confirmed email still counts for the rest of the 30 minutes.

## My orders

`GET /api/orders` gives a list of orders like the one above, newest first, with `returnUntil` added: the last moment to ask for a return, or `null`.

- Status: `ORDER_PLACED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, or `CANCELLED`.
- A shopper can cancel only while it is `ORDER_PLACED`.
- Show `courier`, `trackingNumber` and `trackingUrl` once they are filled in.
- After `DELIVERED` a shopper can review each product, and ask for a return until `returnUntil`. Return reasons: `DAMAGED`, `WRONG_ITEM`, `NOT_AS_DESCRIBED`, `DOES_NOT_FIT`, `CHANGED_MIND`, `OTHER`.

## States every UI needs

- Loading, store not found, no products yet, nothing found in a search
- Product: on offer, low stock (5 or fewer), sold out, option sold out, no reviews
- Cart: empty, a line with a problem, coupon accepted or refused, "Add $7.03 more for free delivery"
- Checkout: not signed in, no address yet, sending, wrong code, expired code, order placed
