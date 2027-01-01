# Antakshari Shopify Theme Design Guide

This guide records the design system present in this Shopify theme and the conventions for extending it. It was reconciled against the theme implementation on 2027-01-01, principally `config/settings_schema.json`, `config/settings_data.json`, `snippets/theme-styles-variables.liquid`, `snippets/fonts.liquid`, `assets/base.css`, `assets/custom.css`, `snippets/button*.liquid`, and the shared slider assets.

**Evidence labels:** **Verified** means a token or convention is defined in checked-in theme code or active settings. **Configured** means it is the active value in `settings_data.json` (a Shopify-managed file). **Contextual** means its computed value depends on a section color scheme or editor setting. **Undocumented** means the extracted reference mentions it but the implementation does not provide a corresponding global token. Do not mistake undocumented values for live tokens.

The supplied festive family hero image is a visual reference for warm celebration, family storytelling, product-led composition, and clear shopping actions. Its colors and typography are not global tokens: use existing theme settings and section-level controls when implementing similar work.

## MANDATORY DESIGN SYSTEM COMPLIANCE

Whenever you are asked to create, modify, redesign, or improve any Shopify section, snippet, component, page, or UI element:

1. Read `THEME_DESIGN_GUIDE.md` before implementation.
2. Follow its documented color tokens, typography, spacing, shapes, and component conventions.
3. Inspect existing theme implementations when the guide references an existing component or variable.
4. Reuse existing CSS variables and theme settings wherever possible.
5. Never introduce arbitrary HEX colors, font families, spacing values, or border-radius values.
6. Never introduce a new slider, animation, or UI library without checking whether an equivalent implementation already exists.
7. Maintain visual consistency with the rest of the store.
8. Define responsive behavior for desktop, tablet, and mobile.
9. Maintain accessibility and interaction states.
10. Do not modify global design tokens just to accommodate an individual section.

If a requested design conflicts with this guide, preserve the requested layout and functionality while adapting its appearance to the Antakshari design system. If a required token or component is missing, explain the gap and propose a consistent extension before introducing it.

## 1. Brand and design principles

- Trust signals first: credibility and clear purchase information reduce friction.
- Clear path to action: establish a clear primary action in each view and avoid competing CTAs.
- Speed over unnecessary visual polish: perceived performance is part of the experience.
- Product-focused shopping: keep products, useful details, and purchase controls easy to find.
- Use the existing palette consistently and preserve the distinction between background, foreground, accent, and variant colors.
- Use a clear hierarchy and responsive, accessible interactions.
- Writing tone: persuasive, benefit-driven, trustworthy, active voice, and urgency without pressure. Use sentence case except for acronyms and intentional brand treatment.

## 2. Color system

The active global palette is `settings.color_palette` in `config/settings_data.json`. The schema only supplies a minimal white/black default; the active custom palette below is the configured store palette. Some settings use Shopify brand color references or per-section schemes, so their resolved color cannot be stated as one fixed HEX here.

| Semantic role / token | Actual value | Purpose | Usage restrictions | Existing implementation |
|---|---|---|---|---|
| Primary background | `#F7F1E3` | Main page, drawer and popover surfaces | Do not use as text or treat as an accent | `settings.color_palette.background`; `--color-background` through scheme output |
| Secondary background | `#F7F1E3` in active palette | Light surface variant where a separate scheme is not configured | No separate global secondary-background token/value is configured | Palette `background`; contextual scheme tokens |
| Primary text / foreground | `#000000` | Main text, primary button background and selected variant background | Do not assume black in sections using a different scheme | `settings.color_palette.foreground`; `--color-foreground` |
| Secondary text | `#333333` | Input text and subdued copy in current input settings | Not a general global secondary-text token | `settings.color_palette.color2`; `palette_input_text` |
| Light text | Contextual; primary button uses `#F7F1E3` | Text on dark/foreground button surfaces | Do not use as a fixed universal text token | `palette_primary_button_text`; scheme variables |
| Primary accent (terracotta) | `#C56B3E` | Brand accent available to sections | No semantic accent variable is defined; use through palette settings, not a raw literal | `settings.color_palette.color11` |
| Secondary accent (gold) | `#E8A53A` | Warm decorative/accent use where a section setting supports it | No semantic accent variable is defined; don’t substitute for primary action color without context | `settings.color_palette.color15` |
| Border | `#DFDFDF` | Current input border; generic border token is scheme-derived | `color4` is a palette slot, not a universal border token | `settings.color_palette.color4`; `palette_input_border`; `--color-border` (contextual) |
| Primary button background / text / border | `#000000` / `#F7F1E3` / `#000000` | Main CTA | Theme setting and section scheme can override | `palette_primary_button_*`; `--color-primary-button-*` |
| Secondary button background / text / border | Transparent / `#000000` / `#000000` | Secondary CTA | Scheme-dependent; preserve configured secondary style | `palette_secondary_button_*`; `--color-secondary-button-*` |
| Variant default / hover / selected | Contextual | Product option controls | Do not reuse button colors blindly; options have their own palette variables | `--color-variant-*`, `--color-selected-variant-*` from `snippets/variant-button-custom-styles.liquid` |
| Disabled colors | Foreground mixed at 5%, 10%, and 50% opacity | Disabled inputs and controls | Use existing disabled variables; do not invent fixed gray values | `--input-disabled-background-color`, `--input-disabled-border-color`, `--input-disabled-text-color` |
| Focus | Foreground or component-specific border color | Visible keyboard focus | Keep focus visible; do not remove global focus styling | `--focus-outline-width`, `--focus-outline-offset`, component focus styles |
| Overlay / image gradient | Black at 50% fading to transparent | Existing image-overlay utility | Only where overlay is needed for legibility | `--gradient-image-overlay` |
| Status colors | Error `#8B0000`; success `#006400`; low stock `#EE9441`; in stock `#3ED660`; out of stock `#C8C8C8` | Status feedback | Reserve for status meaning; not decorative brand accents | `--color-error`, `--color-success`, `--color-lowstock`, `--color-instock`, `--color-outofstock` |

**Palette slots that must retain their distinction:** `color8` duplicates the background (`#F7F1E3`); `color11` is terracotta; `color15` is gold. `color2` is `#333333`; `color4` is `#DFDFDF`. These are numbered Shopify palette slots, not equivalent semantic aliases. The extracted `#F1E7CF`, `#F99A03`, and `#E8E5E1` values are not present in the active palette. `#C56B3E` is a palette accent, not the active page background. Do not introduce the extracted `#E8E5E1` as a border token.

## 3. Typography

Fonts are selected in theme settings and loaded by `snippets/fonts.liquid` using Shopify’s `font_face` filter with `font_display: swap`. The active settings are:

| Role | Active family and configured face | Token / implementation |
|---|---|---|
| Body | Fraunces, regular (`fraunces_n4`) | `settings.type_body_font`, `--font-body--family`, paragraph preset |
| Subheading | Fraunces, light (`fraunces_n3`) | `settings.type_subheading_font`, `--font-subheading--family` |
| Heading | Besley, medium (`besley_n5`) | `settings.type_heading_font`, `--font-heading--family`; active H1–H3 presets select heading |
| Accent | Anonymous Pro, regular (`anonymous_pro_n4`) | `settings.type_accent_font`, `--font-accent--family` |
| Buttons | Body font for primary; secondary button font is configurable | `--button-font-family-primary` and `--button-font-family-secondary` |

This is four configurable font roles, not the five-family stack claimed in `antakshari.md`. Georgia, Arial, and Times New Roman in that document are not the active theme font stack. The theme can render multiple weights/styles for each configured role; use the settings and generated font variables instead of hardcoding a family or claiming a fixed global weight set.

The active paragraph size is 14px. H1 is configured to 88px, H2 to 40px, H3 to 32px; the CSS emits responsive `clamp()` sizes for values at or above its fluid cutoff. H4–H6 settings may fall back to schema defaults when omitted from active `current` settings. Use `--font-size--paragraph`, `--font-size--h1` … `--font-size--h6`, or the corresponding `--font-*-*` preset variables. The hardcoded utility scale in `theme-styles-variables.liquid` is: 3xs 10px, 2xs 12px, xs 13px, sm 14px, md 16px, lg 18px, xl 20px, 2xl 24px, 3xl 32px, 4xl 40px, 5xl 48px, 6xl 56px. Do not substitute the extracted 11/12/14/16/18/26/32/40px list as a theme scale.

Line height, letter spacing, case, and preset font are configurable through Shopify typography settings. CSS defines `--letter-spacing-sm: 0.06em` and `--letter-spacing-md: 0.13em`; preset-specific variables are generated from settings. The arbitrary long line-height list in `antakshari.md` is not a canonical scale. Check the preset and settings for the element being changed.

## 4. Spacing and layout

The theme uses separate margin, padding, and gap variables, with settings-driven section spacing and dynamic layout. There is no single universal 4px spacing scale. The extracted numbered spacing list therefore does not describe implemented tokens.

| Convention | Implemented reference |
|---|---|
| Margin | `--margin-3xs` 0.125rem, `--margin-2xs` 0.3rem, `--margin-xs` 0.5rem, `--margin-sm` 0.7rem, `--margin-md` 0.8rem, `--margin-lg` 1rem, `--margin-xl` 1.25rem, `--margin-2xl` 1.5rem, `--margin-3xl` 1.75rem, `--margin-4xl` 2rem, `--margin-5xl` 3rem, `--margin-6xl` 5rem |
| Padding | `--padding-3xs` 0.125rem, `--padding-2xs` 0.25rem, `--padding-xs` 0.5rem, `--padding-sm` 0.7rem, `--padding-md` 0.8rem, `--padding-lg` 1rem, `--padding-xl` 1.25rem, `--padding-2xl` 1.5rem, `--padding-3xl` 1.75rem, `--padding-4xl` 2rem, `--padding-5xl` 3rem, `--padding-6xl` 4rem |
| Gap | `--gap-3xs` 0.125rem, `--gap-2xs` 0.3rem, `--gap-xs` 0.5rem, `--gap-sm` 0.7rem, `--gap-md` 0.9rem, `--gap-lg` 1rem, `--gap-xl` 1.25rem, `--gap-2xl` 2rem, `--gap-3xl` 3rem |
| Button | `--button-padding-inline: 24px`; `--button-padding-block: 16px`; component and size styles may override |
| Content widths | Narrow 36rem, normal 42rem, wide 46rem; body measure normal 32.5em and narrow 22.75em |
| Page widths | Narrow 90rem, normal 120rem, wide 1600px; active `page_width` is `wide` |
| Section heights | Small/medium/large 15/25/35rem by default; at 40em 40/55/70svh; at 60em 50/65/80svh |

`snippets/spacing-style.liquid` and `snippets/spacing-padding.liquid` connect section/block settings to styles. Prefer these shared mechanisms and the theme’s `page-width-*` classes. Grid gaps and image sizing are often section-specific; reuse existing section settings and responsive image helpers (`image.liquid`, `util-autofill-img-size-attr.liquid`, and `util-product-media-sizes-attr.liquid`). There is no universal image aspect ratio; follow the component’s configured ratio and use responsive `image_url`/`image_tag` or existing image snippets.

Responsive conventions use 750px as the main mobile/desktop division and 990px for the next layout tier; other breakpoints exist for specific components. `assets/custom.css` visibility helpers use max 749px, 750–989px, and min 990px. Preserve each component’s existing breakpoints rather than forcing all media queries to one value.

## 5. Shapes, elevation, and motion

Border radii are mixed and configurable; the extracted 16px/50%/50px-only rule is inaccurate.

- Shared radius variables include `--style-border-radius-xs` 0.2rem, `-sm` 0.6rem, `-md` 0.8rem, `-50` 50%, and `-lg` 1rem.
- Active primary and secondary button radii are both 100px, creating pill buttons. Active input radius is 8px. Variant button radius is 0. These values come from `settings_data.json` and can be changed in the editor.
- Use the component-specific radius variables (`--style-border-radius-buttons-primary`, `...secondary`, `...inputs`, `...pills`, `...popover`) where present. Cards and individual sections may have editor-controlled radii.
- `--shadow-button` is `0 2px 3px rgb(0 0 0 / 20%)`; other shadows are component-specific. The extracted gold 3.63px shadow is not a global theme token.
- Motion variables include fast 0.0625s, default 0.125s, medium 0.15s, slow 0.2s, plus shared easing curves. Slideshow and component motion can differ. Respect `prefers-reduced-motion`; do not copy the extracted 2.2s festival pulse as a global duration.

## 6. Component conventions

| Component | Existing convention |
|---|---|
| Primary button | Reuse `snippets/button.liquid` / button block and `button-custom-styles.liquid`. Active primary palette is foreground background, background-colored text, foreground border, zero border width, 100px radius, body font. Keep its clear action hierarchy. |
| Secondary button | Use the same shared button system with secondary settings. Active background is transparent, text/border use foreground, border is 1px, radius 100px. |
| Text links | Base link styles in `assets/base.css` use theme typography and transition text-decoration/color. Preserve a visible focus state and meaningful link text. |
| Product cards / badges | Reuse `snippets/product-card.liquid`, `product-card-styles.liquid`, and badge snippets. Product badge position and radius are settings-driven; do not assume a fixed card shape or badge palette. |
| Inputs / forms | Reuse existing input styles/snippets and settings. Active input background is `#ffffffc7`, text `#333333`, border `#DFDFDF`, width 1px, radius 8px. Disabled state uses opacity variables. Label controls programmatically and preserve error/help text. |
| Selects / variant pickers | Use `variant-picker-styles.liquid` and `variant-button-custom-styles.liquid`; default, selected, hover, focus, unavailable, and disabled states are represented in existing tokens/styles. |
| Navigation | Reuse header/menu/drawer snippets and theme lifecycle behavior. Preserve keyboard access, focus management, and mobile drawer behavior. |
| Sliders | Splide is present (`assets/splide.js`, `assets/splide.css`) and shared slider snippets exist. Reuse existing Splide integration and initialization patterns; do not add another slider library. Include accessible controls, pause/reduced-motion behavior where applicable. |
| Section headings | Use theme typography presets and section spacing/width controls. Keep hierarchy semantic and responsive. |
| Dividers / motifs | Use existing divider components and palette-driven section settings. A decorative motif from a campaign image is not automatically a global token. |

Existing implementations vary by section, so inspect the nearest shared component before documenting or extending detailed state behavior. For every interactive addition, account for default, hover, focus-visible, active, disabled, loading, and error states as applicable. Never suppress keyboard focus as a shortcut for visual polish.

## 7. Shopify Liquid development guidelines

- Follow the existing Liquid whitespace and indentation style; keep `{% liquid %}` logic readable and use `{%- -%}` only where whitespace control is needed.
- Add/maintain a valid `{% schema %}` block with a descriptive name, settings, blocks, presets, and defaults appropriate to the section. Validate range `min`, `max`, `step`, and `default` together; defaults must be in range and align with the step.
- Prefer block-based content architecture when the content needs editor-controlled repetition or ordering. Use rich-text settings for editor-authored formatted copy and escape plain text appropriately.
- Keep sections editable in the Shopify Theme Editor. Scope section CSS with the section ID or component class; avoid global token changes to solve local presentation.
- Keep styles in assets or existing style snippets and behavior in JavaScript assets when consistent with the surrounding component. Do not minify CSS, JavaScript, or Liquid.
- Reuse existing snippets, responsive image helpers, color schemes, and libraries. Splide is the existing slider library.
- Use Shopify responsive image APIs and meaningful alt text; set decorative images to empty alt text. Avoid oversized eager-loaded media; follow existing loading and fetch-priority patterns.
- Support keyboard operation, semantic HTML, labels, appropriate ARIA, visible focus, and reduced motion. Do not add ARIA where native HTML already supplies the semantics.

## 8. CSS and JavaScript conventions

- Existing CSS combines Horizon theme classes, BEM-like component classes, custom Antakshari classes, and section-scoped selectors. Match the local file’s established naming; avoid broad selectors for feature-specific styles.
- Use CSS custom properties from `theme-styles-variables.liquid`, Shopify color-scheme variables, and component settings. `assets/custom.css` is a small custom stylesheet; `assets/base.css` is the shared base. Load shared assets through `snippets/stylesheets.liquid` or the established asset mechanism.
- Existing breakpoints commonly use 749/750px and 989/990px boundaries. Search the component for its actual responsive rules before extending it.
- JavaScript is split by component in `assets/`. Reuse the existing custom elements and initialization approach; do not add duplicate global listeners or initialize the same component twice.
- Support Shopify Theme Editor section lifecycle events (`shopify:section:load`, `shopify:section:unload`, and block events where needed) by following the matching existing component implementation.
- Keep DOM queries scoped to the component, clean up listeners/instances on unload, and avoid work before the component is present. Favor native browser APIs already used in the theme.
- Keep interactions lightweight, avoid layout thrashing, and respect reduced motion.

## 9. Shopify theme architecture and references

- Global configuration: `config/settings_schema.json`; active editor values and color palette: `config/settings_data.json`.
- Global variables and responsive utility values: `snippets/theme-styles-variables.liquid`.
- Global CSS: `assets/base.css`; custom CSS: `assets/custom.css`.
- Font registration: `snippets/fonts.liquid`; shared stylesheet loading: `snippets/stylesheets.liquid`.
- Shared layouts, sections, blocks, and snippets live in `layout/`, `sections/`, `blocks/`, and `snippets/`.
- Theme setting files are managed by Shopify and may be rewritten by the editor. Do not hand-edit active settings for a component-only change.

## 10. Audit findings and discrepancies

| Topic | Extracted `antakshari.md` claim | Live theme finding |
|---|---|---|
| Background | `--color-background` appears twice: terracotta and cream | Active page background is cream `#F7F1E3`; terracotta `#C56B3E` is palette slot `color11`. This is a duplicate/conflicting extracted token. |
| Palette | `#F99A03`, `#E8A53A`, `#E8E5E1`, white, black | Gold `#E8A53A`, black, and cream are present; `#F99A03` and `#E8E5E1` are absent. Current border setting uses palette `color4` `#DFDFDF`. |
| Fonts | Five-family stack Besley, Fraunces, Georgia, Arial, Times New Roman | Four active configurable roles: body Fraunces, subheading Fraunces, heading Besley, accent Anonymous Pro. No fixed Georgia/Arial/Times stack is configured. |
| Type scale | 11px through 40px fixed list | Active paragraph 14px and heading settings H1 88px, H2 40px, H3 32px; responsive fluid sizing and separate utility sizes exist. |
| Spacing | Base unit 4px and numbered scale | Theme uses distinct margin, padding, and gap scales plus editor-controlled section/block spacing. |
| Radius | Only 16px, 50%, 50px | Shared radii include 0.2/0.6/0.8/1rem and 50%; active buttons 100px, inputs 8px, variant buttons 0. |
| Elevation | Gold ring shadow and generic shadow values | A black button shadow token exists; other shadows are component-specific. Extracted gold ring value is not a global token. |
| Motion | Conflicting property strings grouped as durations; festival pulse | Actual timing tokens are 0.0625/0.125/0.15/0.2s with shared easing; motion can be component-specific. |
| Components | Component counts from a page extraction | Counts are page-crawl observations, not theme design tokens or reusable component definitions. |
| Implementation | Trust, CTA, spacing and state guidance | Principles are retained, but implementation tokens and existing components take precedence over the extracted claims. |

Verification boundary: the guide checked the theme schema, active settings, shared variables, base/custom styles, button and font snippets, and slider assets. Shopify color-scheme variables may resolve differently per section. Do not represent a contextual value as a global fixed HEX without checking that section’s scheme and settings.

## DESIGN GUIDE MAINTENANCE

- Document new global design tokens when they are introduced.
- Reflect changes to existing global styles and settings in this guide.
- Document styling conventions for new reusable components.
- Keep section-specific styling local; do not promote it to a global design token unless it is reused.
- Keep this guide synchronized with the actual theme implementation, and preserve evidence labels when a value is only contextual or proposed.
