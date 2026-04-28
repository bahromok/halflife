---
Task ID: 1
Agent: Main Developer
Task: Build complete Nuclear Decay Simulator web application

Work Log:
- Explored existing Next.js 16 project structure with all dependencies pre-installed
- Created Zustand store (`src/lib/decay-store.ts`) with full simulation engine:
  - Particle state management with decay tracking
  - Seeded random number generator for reproducibility
  - Dice mode (1/6 probability) and custom probability modes
  - History tracking, comparison runs, CSV export
  - Theoretical calculations (half-life, exponential decay)
- Created ParticleGrid component with Framer Motion animations
- Created ControlPanel with all required sliders, buttons, and toggles
- Created DecayGraphs with dual Recharts line charts (Remaining Nuclei & Activity vs Time)
- Created DataTable with scrollable data table and statistics badges
- Created ExplainMode with 5 educational sections
- Created ComparisonPanel for saved simulation runs
- Updated page.tsx with full layout (header, sidebar controls, main visualization area, footer)
- Updated layout.tsx with ThemeProvider for dark/light mode
- Updated globals.css with glassmorphism styles, custom scrollbar, glow animations
- Fixed Radioactivity icon (doesn't exist in lucide-react, replaced with CircleDot)
- Fixed Framer Motion oklab color animation warnings (replaced with rgb/hex colors)
- Added toast notifications for Save Run and Export CSV
- Added visual feedback for disabled slider in Dice Mode
- Increased default particles to 500 and speed to 200ms
- Enhanced DecayGraphs to show comparison runs from saved simulations
- Added chart export as PNG functionality

Stage Summary:
- Fully functional radioactive decay simulator deployed at localhost:3000
- All core features working: simulation engine, particle visualization, real-time graphs, data table, explain mode, comparison runs, dark/light theme, CSV export
- No lint errors, clean compilation
- Minor remaining improvements: statistical averaging, performance optimization for very large N, more polish on mobile responsive
