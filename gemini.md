# Gemini
System Architecture & Setup Directives
1. Modular Component Structure (Antigravity Framework)
Separation of Concerns: Maintain strict modularity. HTML templates and CSS stylesheets must be scoped per component (e.g., Nav, Hero, PortfolioGrid, SocialButton) to ensure reusability and isolated styling.
Semantic & Accessible (a11y): All markup must utilize semantic HTML5 tags (<main>, <section>, <article>, <nav>). Ensure perfect ARIA landmark roles, screen-reader-only text for icon-only buttons, and full keyboard navigability (visible :focus-visible states using the accent mono font).
Pixel-Perfect Responsiveness: Utilize a fluid, mobile-first CSS approach leveraging CSS Grid and Flexbox. Use clamp() for fluid typography and spacing that scales seamlessly from mobile to ultrawide desktop without rigid media query breakpoints.
Performance: Lazy-load all heavy assets, specifically the Behance embeds.
Design System & Token Definitions
1. Typography Strategy
Primary Typeface: Inter (sans-serif). Used for body copy, paragraph text, and clean functional UI elements. Weights: 400 (Regular), 500 (Medium).
Accent Typeface: A monospaced font (e.g., JetBrains Mono or Space Mono). Used for technical accents, meta-data, subheadings, hover states, and structural labels. Weights: 400 (Regular), 700 (Bold).
Implementation: Establish CSS variables for font families and a typographic modular scale to ensure hierarchy.
2. Color Palette (Dark Theme Default)
Base Background: #09090B (Almost black/Deep Void) – Provides a high-contrast canvas that makes colors pop without washing out imagery.
Surface Backgrounds: #18181B (For cards, component containers, or subtle depth).
Primary Text: #FAFAFA (Off-white for readable contrast).
Accent 1 (Cyber Pink): #F472B6 to #DB2777 – Used for primary calls-to-action, active states, and energetic highlights.
Accent 2 (Cool Purple): #A78BFA to #7C3AED – Used for secondary buttons, subtle gradients, and structural monospaced accents.
3. "Fun Character" Aesthetic Rules
Tactile Interactions: Buttons should feel physical and responsive, reflecting a hardware-meets-software vibe. Use sharp, distinct hover states—such as a mono-font data scramble effect on hover, or a hard drop-shadow offset that snaps into place on :active.
Cyber-Edge Detailing: Incorporate subtle tech-inspired UI elements like visible grid lines, micro-borders (1px solid rgba(255,255,255,0.1)), and data-bracket decorators ([ ]) around navigation links.
Component Integration Guidelines
1. Stylized Interaction Buttons (LinkedIn & Contact)
Buttons must feature a distinct visual signature. Combine the dark background with a 1px solid accent border (Pink or Purple).
On :hover, transition to a solid accent background with inverted dark text, accompanied by a quick, snappy CSS transition (transition: all 0.2s cubic-bezier(0.25, 1, 0.5, 1)).
Include subtle SVG iconography aligned with the monospaced text.
2. Behance Portfolio Embeds
Create a dedicated BehanceViewer component.
Embeds must be wrapped in a responsive aspect-ratio container to prevent layout shifts.
Apply a custom dark-themed CSS overlay or skeleton loader that matches the site's background while the Behance <iframe> initializes, ensuring the user never sees a white flash during load.