# SBT Portal Architecture & Design

## Reference-led design
The implementation follows the live SBT identity gateway rather than introducing a generic commerce visual language.

### Design movement
Editorial enterprise identity: a dark, cinematic brand statement paired with a calm paper-toned authentication workspace.

### Core principles
1. Trust before transaction: verification and authorization are the first message.
2. Contrast with restraint: near-black navy and warm ivory create a high-signal split.
3. Editorial hierarchy: serif display type carries the brand story; compact sans-serif labels carry system clarity.
4. Quiet interactions: feedback is direct, brief, and never visually noisy.

### Color philosophy
The left panel uses deep ink (`#171821`) to signal security and seriousness. The right side uses warm ivory (`#f5f2ec`) so the sign-in card feels like a physical identity document. Coral-red is reserved for the SBT mark, primary action, and active emphasis.

### Layout paradigm
A full-height two-panel composition. The story panel is a stable 45% desktop rail; the auth panel is a generous workspace with a centered card and a bottom-right maker badge. On narrow screens the story becomes a compact header above the form.

### Signature elements
- Coral “Sell · Buy · Trust” eyebrow and rule-like micro-labels.
- Oversized two-line serif statement with the second line in coral.
- Rounded ivory auth card with a soft, broad shadow and generous negative space.

### Interaction philosophy
All auth states stay within the same shell. Primary actions use the coral brand color, secondary actions are text links, and validation appears inline or as a restrained status message.

### Animation
Use short, low-distance fades and rises (180–260ms) for card/state changes. No looping or decorative motion.

### Typography system
- Display: `Cormorant Garamond`, semibold, for the “One identity. Many roles.” statement.
- Interface: `DM Sans`, regular/medium, for labels, body copy, and controls.
- Micro labels are uppercase with wide tracking and coral emphasis.

### Brand essence
A verified identity layer for people who sell and buy in one trusted account. Personality: assured, discerning, human.

### Brand voice
Clear, confident, and specific. Example lines: “One identity. Many roles.” and “Use your verified email and password to access buyer and seller workspaces.”

### Wordmark & logo
Use the supplied SBT mark from the reference as a compact visual anchor, with “SBT — Sell Buy Trust” as the accessible text fallback.

### Signature brand color
Coral red `#ef4a53`.

## Technical architecture
- React + TypeScript + Wouter route shell in the initialized Webdev project.
- Auth state is presently client-side and intentionally limited to the observable reference flows; no fake commerce data is introduced.
- Server/database resources remain enabled in the project for the next source-authorized phase. Production account persistence, password hashing, email delivery, and commerce entities require a confirmed backend contract and credentials.
