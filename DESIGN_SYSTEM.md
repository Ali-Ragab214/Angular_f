# BlogSpace Design System

## Overview

This document outlines the design system for BlogSpace, ensuring consistency, cohesion, and a modern user experience across all components and pages.

---

## Color Palette

### Primary Colors

- **Primary Black**: `#0A0A0A` - Main text, headers, primary elements
- **Secondary Black**: `#111111` - Buttons, accents (slightly lighter)
- **Pure Black**: `#000000` - Darkest accents, links hover state

### Neutral Colors

- **Light Gray**: `#F7F7F7` - Light backgrounds, subtle sections
- **Medium Gray**: `#F2F2F2` - Borders, disabled states
- **Text Gray**: `#6B6B6B` - Secondary text, metadata

### Accent Colors

- **White**: `#ffffff` - Pure white backgrounds
- **Success Green**: `#10b981` - Success messages, positive states
- **Error Red**: `#ef4444` - Errors, destructive actions
- **Warning Orange**: `#f59e0b` - Warnings, caution notices

### Semantic Colors (Tailwind)

- Success: `bg-green-50`, `text-green-700`, `border-green-200`
- Error: `bg-red-50`, `text-red-700`, `border-red-200`
- Info: `bg-blue-50`, `text-blue-700`, `border-blue-200`
- Warning: `bg-amber-50`, `text-amber-700`, `border-amber-200`

---

## Typography

### Font Family

- **Primary Font**: `Inter, sans-serif` - Clean, modern, highly readable
- **Font Stack**: `font-['Inter',sans-serif]` (Tailwind format)

### Font Sizes & Weights

| Use Case              | Size    | Weight          | Classes                                           |
| --------------------- | ------- | --------------- | ------------------------------------------------- |
| Page Headers (H1)     | 28-32px | 800 (extrabold) | `text-3xl sm:text-4xl font-extrabold`             |
| Section Headers (H2)  | 20-24px | 800 (extrabold) | `text-2xl sm:text-3xl font-extrabold`             |
| Subsection (H3)       | 16-18px | 700 (bold)      | `text-lg sm:text-xl font-bold`                    |
| Body Text             | 14px    | 400 (normal)    | `text-sm`                                         |
| Body Large            | 16px    | 400 (normal)    | `text-base`                                       |
| Small Text / Captions | 12px    | 500 (medium)    | `text-xs font-medium`                             |
| Labels / Tags         | 10px    | 700 (bold)      | `text-[10px] font-bold`                           |
| Uppercase Labels      | 10px    | 700 (bold)      | `text-[10px] font-bold uppercase tracking-widest` |

### Line Heights

- Headings: `leading-tight` (1.25)
- Body: `leading-relaxed` (1.625)
- Compact: `leading-snug` (1.375)

---

## Spacing System

Use Tailwind's spacing scale consistently:

| Scale  | Size |
| ------ | ---- |
| `p-1`  | 4px  |
| `p-2`  | 8px  |
| `p-3`  | 12px |
| `p-4`  | 16px |
| `p-5`  | 20px |
| `p-6`  | 24px |
| `p-8`  | 32px |
| `p-12` | 48px |
| `p-24` | 96px |

### Padding Rules

- **Cards**: `p-5` or `p-6`
- **Sections**: `py-12` or `py-16`
- **Page Headers**: `mb-6` or `mb-8`
- **Between Fields**: `space-y-4` or `space-y-5`

---

## Border & Radius

### Border Radius

- **Buttons**: `rounded-lg` (8px)
- **Cards/Containers**: `rounded-2xl` (16px)
- **Input Fields**: `rounded-lg` (8px)
- **Small Badges**: `rounded-full` (9999px)
- **Large Elements**: `rounded-3xl` (24px)

### Borders

- **Default Border**: `border border-[#0A0A0A]/10`
- **Light Border**: `border border-[#0A0A0A]/5`
- **Dark Border**: `border border-[#0A0A0A]/15`
- **Focus Border**: `focus:border-transparent`

---

## Shadows & Depth

### Shadow Guidelines

- **Subtle**: `shadow-sm` or `shadow-[0_1px_0_rgba(10,10,10,0.04)]`
- **Default**: `shadow-md` or `shadow-[0_4px_6px_rgba(10,10,10,0.08)]`
- **Hover/Active**: `shadow-lg` or `shadow-[0_10px_25px_rgba(10,10,10,0.1)]`
- **Card Standard**: `shadow-[0_1px_0_rgba(10,10,10,0.04)]`

---

## Components

### Buttons

#### Primary Button (CTA)

```html
<button
  class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#111111] border border-[#111111] hover:bg-[#000000] transition-colors"
>
  Button Text
</button>
```

#### Secondary Button

```html
<button
  class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#0A0A0A] bg-[#F7F7F7] border border-[#0A0A0A]/15 hover:bg-[#F2F2F2] transition-colors"
>
  Button Text
</button>
```

#### Ghost Button (Link-style)

```html
<button
  class="inline-flex items-center gap-2 text-sm font-semibold text-[#0A0A0A] hover:text-[#6B6B6B] transition-colors"
>
  Button Text
</button>
```

### Input Fields

```html
<input
  type="text"
  class="w-full px-4 py-3 rounded-lg border border-[#0A0A0A]/15 bg-white text-[#0A0A0A] text-sm placeholder-[#6B6B6B] focus:outline-none focus:ring-2 focus:ring-[#111111] focus:border-transparent transition-all"
  placeholder="Placeholder text"
/>
```

### Cards

```html
<div
  class="rounded-2xl border border-[#0A0A0A]/10 bg-[#FFFFFF] p-5 shadow-[0_1px_0_rgba(10,10,10,0.04)]"
>
  <!-- Card content -->
</div>
```

### Alerts/Messages

#### Success

```html
<div class="px-4 py-3 rounded-xl text-sm text-green-700 bg-green-50 border border-green-200">
  {{ message }}
</div>
```

#### Error

```html
<div class="px-4 py-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-200">
  {{ error }}
</div>
```

#### Info

```html
<div class="px-4 py-3 rounded-xl text-sm text-[#0A0A0A] bg-[#F7F7F7] border border-[#0A0A0A]/10">
  {{ info }}
</div>
```

### Form Labels

```html
<label class="block text-xs font-semibold text-[#0A0A0A] uppercase tracking-wide mb-1.5">
  Label Text
</label>
```

---

## Animations & Transitions

### Standard Transitions

- **Colors**: `transition-colors duration-200`
- **All**: `transition-all duration-300`
- **Opacity**: `transition-opacity duration-200`

### Animations

- **Fade In**: `animation: fadeIn 0.5s ease-out;`
- **Slide In**: `animation: slideIn 0.7s cubic-bezier(0.16, 1, 0.3, 1);`
- **Bounce**: `animate-bounce` (for scroll cues)
- **Pulse**: `animate-pulse` (for loading states, badges)
- **Spin**: `animate-spin` (for loading spinners)

### Hover States

- Buttons: `hover:opacity-80` or `hover:translate-y-[-2px]`
- Links: `hover:text-[#6B6B6B]` with `group-hover:` for nested elements
- Cards: `hover:shadow-md` for subtle lift

---

## Layout Patterns

### Page Layout

```html
<div class="max-w-7xl mx-auto px-6 py-8 sm:py-12">
  <!-- Page content -->
</div>
```

### Grid System

- **Dashboard Grid**: `grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4`
- **Blog Cards**: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
- **Content + Sidebar**: `grid grid-cols-1 lg:grid-cols-3 gap-4`

### Responsive Breakpoints

- Mobile: default (< 640px)
- Small: `sm` (640px)
- Medium: `md` (768px)
- Large: `lg` (1024px)
- Extra Large: `xl` (1280px)

---

## Accessibility Guidelines

1. **Semantic HTML**: Use `<button>`, `<a>`, `<form>`, `<label>` correctly
2. **Color Contrast**: Ensure WCAG AA compliance (4.5:1 for text)
3. **Focus States**: Always include visible focus indicators
4. **Aria Labels**: Use `aria-label` and `role` where needed
5. **Icons**: Provide alt text or context when icons are meaningful
6. **Form Labels**: Always associate `<label>` with `<input>` using `for` attribute

---

## Dos and Don'ts

### DO

- ✅ Use the color palette consistent throughout
- ✅ Follow the spacing scale for consistent alignment
- ✅ Include focus states on interactive elements
- ✅ Test responsiveness on mobile devices
- ✅ Use semantic HTML elements
- ✅ Keep animations subtle and purposeful

### DON'T

- ❌ Don't create new custom colors - use the defined palette
- ❌ Don't add borders without purpose - every border should have meaning
- ❌ Don't create complex layouts - keep things simple and aligned
- ❌ Don't use multiple shadows on the same element
- ❌ Don't break the font hierarchy
- ❌ Don't ignore focus states for accessibility

---

## Implementation Notes

### Tailwind Configuration

The project uses Tailwind CSS v4 with the following utilities:

- Custom colors defined in `tailwind.config.ts`
- Default spacing scale used throughout
- Arbitrary values for custom colors: `bg-[#0A0A0A]`

### File Organization

- `app.css` - Global styles (currently empty, all Tailwind)
- `[component].css` - Component-specific animations and utilities
- `[component].html` - Semantic HTML with Tailwind classes

---

## Future Enhancements

- [ ] Dark mode support
- [ ] Accessibility audit
- [ ] Component library documentation
- [ ] Storybook integration for component showcase
- [ ] Performance optimization (CSS-in-JS consideration)

---

## Questions?

Refer to this document when:

- Adding new components
- Styling new pages
- Creating reusable UI patterns
- Making design decisions

Consistency is key to a professional-looking application.
