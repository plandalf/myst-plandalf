# Plandalf for MyST and Jupyter Book

Setup guide with screenshots: https://plandalf.com/docs/frameworks/myst

Add a Buy button, inline Checkout or Deadline timer. Sellers need a Plandalf account. Free for your first $2k in sales.

The visitor's browser loads a script from Plandalf at https://<host>/js/plandalf-sdk.js asynchronously once on pages with an element, or on every page if enabled. It can request Checkout and timer data. No API key is needed. See https://plandalf.com/docs/help/troubleshooting#csp.

Use admin.plandalf.dev or a subdomain of plandalf.dev without a scheme or path. Deadline timers need your shop's own host. Mode defaults to Live. For Test, add your site's address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.


Download [myst-plandalf.mjs](https://github.com/plandalf/myst-plandalf/releases/download/v1.0.0/myst-plandalf.mjs) beside myst.yml. Edit shop on line one for host, mode and loadOnEveryPage (false by default). Merge into myst.yml.

    project:
      plugins:
        - ./myst-plandalf.mjs

Add a directive to Markdown. Replace course and spring.

~~~md
```{plandalf-button} course
:label: Buy now
:frame: modal
:size: standard
:align: left
:class: plandalf-buy
:timer: spring
```

```{plandalf-checkout} course
:mode: test
```

```{plandalf-timer} spring
:frame: inline
```
~~~

Checkout link accepts a slug or a URL with the slug last. Use a Timer slug for a Deadline timer. Use letters, digits, underscores and hyphens.

- Button text (label) defaults to Buy now. CSS class (class) styles the button. Alignment (align) is left, center or right.
- Opens as (frame) accepts modal (Centred box), slideout (Panel from the side), bottom (Sheet from the bottom) or fullscreen (Full screen).
- Checkout size (size) accepts standard, compact, wide or fullscreen. Timer slug (timer) applies a deadline to a button.
- Shows as (timer frame) accepts inline (In the page), bar (Floating bar) or banner (Strip at the top of the page).
- Mode (mode) accepts live or test. Omit for the site default.

Restart MyST and run `myst build --html --strict`. Publish the entire output including _public. Widgets require JavaScript. Static HTML contains the widget model. Remove directives, plugin entry and module together, clear _build, rebuild and purge page caches.

Tested in a browser with the book theme on MyST 1.15.0, at desktop and phone width: the button opens the checkout and the inline checkout loads. The same book also builds with Jupyter Book 2.2.0. The article theme is not tested. MIT licence.
