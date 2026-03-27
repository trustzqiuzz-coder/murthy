# 🎨 Design System Reference

## Color System

### Primary Colors
```
Primary Blue:     #1E3A8A (London Blue)
- Used for: Main buttons, headers, active states, links
- RGB: 30, 58, 138
- Hex: 1E3A8A

Accent Purple:    #8B5CF6 (Purple)
- Used for: Gradients, highlights, secondary CTAs
- RGB: 139, 92, 246
- Hex: 8B5CF6

Background:       #F9FAFB (Light Gray)
- Used for: Page background
- RGB: 249, 250, 251
- Hex: F9FAFB
```

### Text Colors
```
Primary Text:     #111827 (Dark Gray)
- Used for: Headers, main content
- RGB: 17, 24, 39

Secondary Text:   #6B7280 (Medium Gray)
- Used for: Subheadings, descriptions, metadata
- RGB: 107, 114, 128

Tertiary Text:    #9CA3AF (Light Gray)
- Used for: Disabled states, hints
- RGB: 156, 163, 175
```

### Status Colors
```
Weak (Red):       #EF4444
- Used for: Low scores (<50), errors, weak status
- RGB: 239, 68, 68

Average (Orange): #F59E0B
- Used for: Medium scores (50-70), warnings
- RGB: 245, 158, 11

Strong (Green):   #10B981
- Used for: High scores (>70), success
- RGB: 16, 185, 129
```

### Card & Border Colors
```
Card Background:  #FFFFFF (White)
Border Color:     #E5E7EB (Light Gray)
Hover Shadow:     rgba(0, 0, 0, 0.1)
```

---

## Tailwind Classes Reference

### Buttons

**Primary Button (Blue → Purple Gradient)**
```html
<button class="btn-primary">
  Click Me
</button>
```
- Background: Gradient from primary to accent
- Text: White
- Hover: Scale up, glow effect
- Used for: Main CTAs, important actions

**Secondary Button (Outline)**
```html
<button class="btn-secondary">
  Secondary
</button>
```
- Background: Light gray
- Text: Primary blue
- Border: Primary blue
- Used for: Alternative actions

**Outline Button**
```html
<button class="btn-outline">
  Outline
</button>
```
- Background: Transparent
- Border: Neutral gray
- Text: Primary text
- Used for: Tertiary actions

### Cards

**Standard Card**
```html
<div class="card">
  Content here
</div>
```
- Background: White
- Border: Light gray border
- Shadow: Soft shadow
- Padding: 1.5rem
- Hover: Lift animation + shadow

**Stat Card**
```html
<div class="stat-card">
  <span>📊</span>
  <div>123</div>
</div>
```
- Similar to card but optimized for numbers
- Good for displaying metrics

### Typography

**Heading 1**
```html
<h1 class="text-4xl font-bold text-text-primary">Title</h1>
```

**Heading 2**
```html
<h2 class="text-3xl font-bold text-text-primary">Section</h2>
```

**Heading 3**
```html
<h3 class="text-2xl font-bold text-text-primary">Subsection</h3>
```

**Body Text**
```html
<p class="text-text-primary">Regular text</p>
<p class="text-text-secondary">Secondary text</p>
```

### Spacing

Uses standard Tailwind spacing:
```
p-4   = padding 1rem
px-6  = padding-x 1.5rem
py-8  = padding-y 2rem
gap-4 = gap 1rem
mb-3  = margin-bottom 0.75rem
```

### Shadows

```css
shadow-soft    /* 0 1px 3px */
shadow-md      /* 0 4px 6px */
shadow-lg      /* 0 10px 15px */
shadow-glow    /* 0 0 20px rgba(139, 92, 246, 0.3) */
```

---

## Component Showcase

### Status Badges

**Weak Status**
```html
<span class="status-weak">
  📉 Weak
</span>
```
- Background: Red 50
- Text: Red
- Icon: Downtrend

**Average Status**
```html
<span class="status-average">
  — Average
</span>
```
- Background: Orange 50
- Text: Orange
- Icon: Dash

**Strong Status**
```html
<span class="status-strong">
  📈 Strong
</span>
```
- Background: Green 50
- Text: Green
- Icon: Uptrend

### Progress Bar

```html
<div class="progress-bar">
  <div class="progress-fill" style="width: 75%"></div>
</div>
```
- Background: Light gray
- Fill: Gradient primary → accent
- Animation: Smooth width transition

### Input Fields

```html
<input class="input-base" placeholder="Enter text..." />
```
- Background: Neutral 50
- Border: Neutral 200
- Focus: Primary border + ring
- Padding: 0.625rem
- Rounded: lg (0.5rem)

---

## Layout System

### Responsive Breakpoints (Tailwind Standard)
```
sm   640px
md   768px   ← Sidebar starts here
lg   1024px
xl   1280px
2xl  1536px
```

### Sidebar Layout
```
Desktop (md and above):
┌─────────────────────────────────────┐
│ Sidebar  │  Page Header             │
│ (256px)  ├──────────────────────────┤
│          │  Content                 │
│          │  (with margin-left)      │
└─────────────────────────────────────┘

Mobile (below md):
┌──────────┐
│ Header   │ (with hamburger menu)
├──────────┤
│ Content  │
│          │
└──────────┘
(Sidebar shows as overlay)
```

### Content Max Width
```
Desktop: max-w-7xl (80rem)
Tablet:  max-w-4xl (56rem)  
Mobile:  Full width with padding
```

---

## Animation Reference

### Hover Lift Effect
```css
@keyframes lift {
  0% {
    transform: translateY(0);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }
  100% {
    transform: translateY(-4px);
    box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
  }
}
```
- Duration: 300ms
- Used on: Cards, buttons on hover

### Fade In Animation
```css
@keyframes fadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}
```
- Used on: Page load, modal appearances

### Animations Timing
```
Fast:   200ms
Normal: 300ms
Slow:   500ms
```

---

## Icons Used (from lucide-react)

```
Navigation:
- LayoutDashboard  → Dashboard
- BookOpen        → Courses
- MessageSquare   → Chat
- BarChart3       → Results

Actions:
- Plus            → Add/Create
- Edit2           → Edit
- Trash2          → Delete
- LogOut          → Logout
- Menu            → Mobile menu
- X               → Close
- Send            → Send message
- RotateCcw       → Retry/Regenerate

Status:
- TrendingUp      → Strong/Positive
- TrendingDown    → Weak/Negative
- Minus           → Average/Neutral

Other:
- Bell            → Notifications
- MessageCircle   → Chat/Discussion
- Loader          → Loading
- ArrowRight      → Call to action
```

---

## Implementation Examples

### Complete Button Component
```tsx
<button className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-primary to-accent text-white font-medium hover:scale-105 transition-all duration-200 shadow-md hover:shadow-glow cursor-pointer">
  <Send className="w-4 h-4 inline mr-2" />
  Send
</button>
```

### Complete Card Component
```tsx
<div className="bg-card-bg rounded-2xl p-6 shadow-soft border border-neutral-100 transition-all duration-300 hover:shadow-md hover:animate-lift">
  <h3 className="text-lg font-bold text-text-primary mb-3">Card Title</h3>
  <p className="text-text-secondary">Card content goes here...</p>
</div>
```

### Complete Input Component
```tsx
<input
  type="text"
  placeholder="Enter something..."
  className="bg-neutral-50 border-2 border-neutral-200 rounded-lg px-4 py-2.5 text-text-primary placeholder-text-secondary transition-all focus:border-primary focus:outline-none"
/>
```

---

## Gradient Examples

### Blue to Purple
```html
class="bg-gradient-to-r from-primary to-accent"
```

### Text Gradient
```html
class="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent"
```

### Vertical Gradient
```html
class="bg-gradient-to-b from-primary to-accent"
```

---

## Common Tailwind Classes Used

```
Backgrounds:
  bg-background, bg-card-bg, bg-neutral-50/100/200

Text:
  text-text-primary, text-text-secondary
  font-bold, font-medium, font-semibold

Sizes:
  text-xs, text-sm, text-base, text-lg, text-xl, text-2xl, text-3xl, text-4xl

Spacing:
  p-4, px-6, py-2.5, gap-3, mb-4, mt-2

Rounded:
  rounded-lg, rounded-xl, rounded-2xl, rounded-full

Borders:
  border, border-2, border-neutral-200

Shadows:
  shadow-soft, shadow-md, shadow-lg, shadow-glow

Opacity:
  opacity-50, opacity-75, opacity-10

Hover:
  hover:scale-105, hover:shadow-md, hover:bg-neutral-100

Transitions:
  transition, transition-all, duration-200, duration-300

Disabled:
  disabled:opacity-50, disabled:cursor-not-allowed
```

---

## Colorblind Accessible Design

This design system is colorblind-friendly:
- ✅ Color + icons used together (not color alone)
- ✅ High contrast ratios meet WCAG AA
- ✅ Different visual weights, not just colors
- ✅ Icons help distinguish status (📈 vs 📉)

---

## File References

- **Colors defined in:** `tailwind.config.ts`
- **Components in:** `app/globals.css`
- **Font imports in:** `app/globals.css`
- **Icons from:** lucide-react package

Enjoy building with this design system! 🎨
