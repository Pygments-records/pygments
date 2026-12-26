# Shop page (`/shop`)

The page is ours, Shopify (Starter plan) only handles **stock and payment**.

- Products, prices and sizes in stock come from the public Storefront API of `shop.pygments.fr`
  (no token, no secret). The page is rendered again at most every minute, and the browser asks for
  the stock once more when the page opens.
- The cart lives in the visitor's browser. « Check out » creates a Shopify cart and sends the visitor
  to its payment page. If Shopify has less stock than asked, the cart is lowered first.
- If the API stops answering, « Check out » falls back on a plain cart link
  (`shop.pygments.fr/cart/<variant>:<quantity>`), and an empty page links to the store.

## Everyday changes

| What                      | Where                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------- |
| Stock, prices, sizes      | Shopify. Nothing to do on the site.                                                       |
| Texts                     | `webapp/public/locales/en/shop.json`                                                      |
| Colours of a tee          | `COLORWAYS` in `webapp/src/domains/shop/catalog.ts`                                       |
| New colourway, same print | Add the product in Shopify, a line in `COLORWAYS`, its tagline and the two pictures below |
| Photos of a tee           | Shopify, on the product. See below                                                        |
| Other photos              | `webapp/public/shop` (merch only, no DJ pictures)                                         |

A product is matched to its colours by the **end of its title** in Shopify
(`T-Shirt Pygments ⟶ VIOLET`). Do not rename that part. A product without a line in `COLORWAYS`
(a cap, a tote bag…) is not shown on the page.

The number of pieces left is not available without a token: the page only knows « in stock » or
« sold out ».

## Photos of the tees

« See it worn » opens the pictures of the Shopify product, in their Shopify order. Shopify does not
say what a picture shows, so the page goes by its shape:

- **upright, 4:5 or taller**: someone wearing the tee;
- **almost square**: the tee alone, only shown while there is no worn photo (« See the photo »);
- **wide**: size chart, never shown.

To add worn photos: crop them to 4:5 and put them on the product in Shopify. Nothing to do here.

## The 3D tee

`webapp/src/domains/shop/tee3d`: the tee modelled by our designer, lightened for the web
(`public/shop/tee.bin`) and shown with three.js, loaded after the page. The print is a mask (`tee-mask-*.webp`, red = ink, green = seams)
coloured by a shader, so every colourway uses the same files.

Two pictures per colourway stand in for the 3D, and stay if WebGL is not available:

- `stage-<key>.webp`: capture of the 3D scene at the top of the page. The scene is prepared behind it
  and takes over without a jump. Capture it again if the model, the camera or the starting angle changes.
- `tee-<key>.webp`: grid and cart. In the grid, the 3D only starts when the mouse makes a tee turn.
