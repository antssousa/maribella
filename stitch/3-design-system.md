# Design System Documentation: The Curated Atelier

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Digital Atelier."** 

This system rejects the clinical, rigid grids of standard SaaS applications in favor of a high-end editorial experience. It is designed to evoke the feeling of a luxury boutique—where every element is intentional, spacious, and authoritative. By balancing the power of deep burgundy tones with the softness of nude palettes, we create a visual language defined by "Sofisticação, Conforto, Poder" (Sophistication, Comfort, Power).

To move beyond "template" UI, this system utilizes:
*   **Intentional Asymmetry:** Breaking the vertical axis to create a rhythmic, magazine-like flow.
*   **Editorial Scale:** Drastic contrast between massive, elegant serif displays and functional, modern sans-serif labels.
*   **Atmospheric Depth:** Using color and light (tonal layering) rather than lines to define space.

---

## 2. Colors
Our palette is rooted in the "Maribella" identity: a dramatic interplay between deep wine reds and organic, skin-toned neutrals.

### The Palette
- **Primary & Containers:** The soul of the brand. Use `primary` (#570000) for high-authority text and `primary_container` (#800000) for signature brand moments and bold call-to-actions.
- **Surface & Backgrounds:** We lead with `background` (#faf9f6), a sophisticated off-white that feels warmer and more premium than pure white.
- **Secondary Tones:** `secondary` (#6f5a49) and its variants provide a grounded, earthy nude tone that softens the intensity of the reds.

### The "No-Line" Rule
**Explicit Instruction:** Designers are prohibited from using 1px solid borders for sectioning content. Boundaries must be defined solely through background color shifts. For example, a featured product section might use `surface-container-low` to sit subtly against a `background` page, creating a natural edge without a hard line.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers—like stacked sheets of fine stationery.
- Use the `surface-container` tiers (Lowest to Highest) to create "nested" depth. 
- An inner card should use `surface-container-lowest` (#ffffff) when placed inside a `surface-container` (#efeeeb) section to create a soft, natural lift.

### The "Glass & Gradient" Rule
To add "soul" to the digital interface:
- **Glassmorphism:** For floating navigation or overlays, use semi-transparent surface colors with a `backdrop-blur` effect. This allows the rich brand photography to bleed through the UI.
- **Signature Gradients:** For primary CTAs, utilize a subtle linear gradient transitioning from `primary` (#570000) to `primary_container` (#800000). This provides a tactile, "satin-finish" look that flat color cannot replicate.

---

## 3. Typography
The typography is a dialogue between classic elegance and modern clarity.

- **Display & Headlines (Noto Serif):** These are our "Power" elements. Large scale, high-contrast serifs convey a sense of heritage and luxury. Use `display-lg` (3.5rem) for hero statements with generous letter spacing.
- **Titles & Body (Manrope):** These represent "Comfort." Manrope is a modern sans-serif that remains highly legible at smaller scales. It balances the "loudness" of the serifs with professional, clean functionality.
- **Labels (Manrope):** Use `label-md` (0.75rem) in all-caps with increased tracking (0.1em) for category tags or small metadata to maintain the high-end editorial feel.

---

## 4. Elevation & Depth
In this design system, depth is felt, not seen. We achieve hierarchy through **Tonal Layering** rather than traditional structural shadows.

### The Layering Principle
Depth is achieved by "stacking" surface tokens. For instance, a side panel in `surface-container-high` over a main area in `surface` creates an immediate, intuitive sense of hierarchy without needing a single shadow.

### Ambient Shadows
When a floating element (like a modal or a primary action button) requires a shadow, it must be **Ambient**:
- **Spread:** Extra-diffused (Blur values of 20px–40px).
- **Opacity:** Extremely low (4%–8%).
- **Tint:** The shadow color should not be black; use a tinted version of `on-surface` to mimic natural light passing through fabric.

### The "Ghost Border" Fallback
If a border is strictly required for accessibility (e.g., input fields), use a **Ghost Border**: the `outline-variant` token at 15% opacity. High-contrast, 100% opaque borders are strictly forbidden as they break the "softness" of the brand.

---

## 5. Components

### Buttons
- **Primary:** Gradient fill (Primary to Primary Container), white text, `md` roundedness (0.375rem).
- **Secondary:** Surface-tinted background with `on-surface` text. No border.
- **Tertiary:** Purely typographic, using `label-md` styling with a subtle underline on hover.

### Input Fields
- Avoid boxes. Use a "bottom-line only" approach or a very soft `surface-container` fill with a Ghost Border.
- Error states use `error` (#ba1a1a) but should be accompanied by a soft `error_container` background fill to maintain the "Comfort" principle.

### Cards & Lists
- **The Divider Rule:** Never use divider lines. Separate list items using vertical whitespace from the spacing scale (e.g., 24px or 32px) or alternating subtle background shifts.
- **Photography-First:** Cards should prioritize high-quality imagery. Text overlays on cards should use a bottom-up gradient scrim to ensure legibility while keeping the image as the hero.

### Floating Action Elements
- Use **Glassmorphism** for any element that sits "above" the main content (e.g., a sticky cart or a floating filter). Use a semi-transparent `surface` color with a 12px blur.

---

## 6. Do's and Don'ts

### Do
- **Do** use generous whitespace. If a section feels "busy," increase the padding by 50%.
- **Do** use `primary_container` (#800000) as an accent color for icons or small decorative elements to tie the layout to the brand.
- **Do** overlap elements. Having a product image slightly overlap a background container creates the "Atelier" editorial look.

### Don't
- **Don't** use 1px solid black or high-contrast borders. 
- **Don't** use standard "drop shadows" with 25% + opacity.
- **Don't** crowd the typography. The Noto Serif headings need room to "breathe" to look expensive.
- **Don't** use bright, saturated "web" colors. Stick strictly to the wine, nude, and bone tones defined in the palette.

---

*This system is a living document. Every update should be filtered through the lens of "Sophistication, Comfort, and Power." If a design choice feels "standard," it is likely not the right choice for this system.*
