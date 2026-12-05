# vanilla-i18n-zero

Zero-dependency, ~2 KB static-site internationalization runtime with URL `?lang=` priority, `<html lang>` synchronization, and XSS-safe `textContent` updates.

- **Live Demo:** https://dopabrain.com/vanilla-i18n-zero/
- **Production Showcase:** Powering 12-language routing across [DopaBrain](https://dopabrain.com/?utm_source=github&utm_medium=oss&utm_campaign=vanilla_i18n_zero)

## Why `?lang=` First?
Static sites shared across global search engines and social links break when `localStorage` or `navigator.language` overrides an explicit `?lang=fr` link. `vanilla-i18n-zero` enforces `?lang=` → `localStorage` → `navigator.language` → `fallback` deterministically.

## License
MIT
