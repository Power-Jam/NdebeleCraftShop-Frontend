# SA Webshop — Style Guide

This document summarizes the styles currently used in the frontend. The UI uses a warm cream background, forest green surfaces, golden accents, and Quicksand throughout.

## Style files

| File | What it styles |
| --- | --- |
| `ndebele-shop/src/index.css` | Base page sizing and global font |
| `ndebele-shop/src/App.css` | Design tokens, global reset, shop hero, product grid, cart, checkout, commission form, and responsive rules |
| `ndebele-shop/src/components/Navbar.css` | Header, search field, cart button, and category navigation |
| `ndebele-shop/src/components/Footer.css` | Footer columns, links, and mobile layout |
| `ndebele-shop/src/pages/ProductDetailPage.css` | Product image, details, purchase and commission actions |
| `ndebele-shop/index.html` | Quicksand font loading and page metadata |

There are no inline `style` attributes in the React components; the presentation is handled by these stylesheets and CSS classes.

## Color palette

The main CSS variables are declared in `App.css`:

| Token | Hex | Use |
| --- | --- | --- |
| `--forest-dark` | `#18352A` | Main header/footer background and dark text |
| `--forest-mid` | `#2F6B45` | Primary green buttons, links, and selected categories |
| `--gold-accent` | `#F4C95D` | Calls to action, highlights, and badges |
| `--sage-soft` | `#E8EFDF` | Soft hover background for categories |
| `--cream-light` | `#FAF7EF` | Main page and light surfaces |
| `--cream-warm` | `#F0EBDD` | Product image placeholders and summary panels |
| `--sage-muted` | `#C4CDBE` | Borders and muted footer text |
| `--ink` | `#20362D` | Default body text |

Additional colors used for specific states and details include:

- `#9E2A2B` for errors.
- `#8A5B45` for remove actions.
- `#68796D`, `#718075`, and `#728075` for secondary text.
- `#BDC8B9` for form borders and `#FFFDF8` for form fields.
- `#FFDA76` for the hover state on gold buttons.
- `rgba(14, 38, 29, …)` for the dark hero image overlay.

## Typography

- **Font:** Quicksand, loaded from Google Fonts in `index.html`.
- **Weights used:** 400, 500, 600, and 700.
- Headings use Quicksand with weight 600; buttons and labels use mostly 600–700.
- Body copy uses Quicksand with comfortable line spacing, generally around `1.5–1.7`.
- Inputs and buttons inherit the surrounding font.

## Shared layout and controls

- `box-sizing: border-box` is applied globally.
- The app fills at least the viewport height and uses a flex column layout so the footer sits at the bottom on short pages.
- Main content uses centered max-width containers, with side padding that scales using `clamp()`.
- Buttons use short color/transform transitions. Primary actions use a gold background and dark green text; purchase actions use forest green.
- Keyboard focus is visible on the navbar brand, category buttons, cart controls, and form fields.
- Form controls use warm off-white backgrounds, muted green borders, and a green focus outline.

## Shop front

- **Hero:** 470px minimum height on desktop, with a full-cover image, dark left-to-right overlay, and white copy. On small screens it uses a 440px minimum height and stronger overlay.
- **Product section:** centered with a maximum width of 1440px.
- **Product grid:** three columns by default, two columns below 900px, and one column below 560px.
- Product images use a 4:3 ratio and `object-fit: cover`. Hovering scales the image slightly and reveals the circular arrow affordance.
- Made-to-order badges use gold; maker and category labels use muted green-grey text.

## Navigation and footer

- **Navbar:** dark green top bar with white branding and cart icon; search field is a rounded cream pill. Categories sit on a cream strip with a muted border.
- Selected categories use a forest-green pill with light text. Hover uses the pale sage color.
- Navbar items wrap on narrow screens; the search field moves onto its own row below 768px.
- **Footer:** dark green with a green top border, gold section headings, and pale links. Columns collapse to one column below 860px.

## Product details

- The detail content has a centered maximum width of 1440px.
- Desktop uses a two-column image and information layout; below 900px it becomes one column.
- The product image is capped at 540px high.
- Add-to-cart uses forest green; commission uses gold; out-of-stock buttons use muted sage.
- Ceremonial notices use a gold circular warning marker.

## Cart, checkout, and commission states

- Cart rows use muted borders and a two-column summary layout that becomes one column below 900px.
- Commission items awaiting approval are desaturated and reduced to 48% opacity, with a divider and explanatory text separating them from purchasable items.
- Form labels are stacked above their controls. Checkout fields use a two-column row for city/province on larger screens and stack below 560px.
- Error messages use dark red; disabled submit buttons appear faded and show a waiting cursor.

## Responsive breakpoints

| Breakpoint | Main changes |
| --- | --- |
| `900px` | Product grid becomes two columns; cart and product detail layouts stack |
| `860px` | Footer columns stack |
| `768px` | Navbar search moves below the top bar; category navigation tightens |
| `560px` | Product grid becomes one column; form rows stack; compact cart and hero spacing |

