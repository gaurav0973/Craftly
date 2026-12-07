/** ChaiUI base styles, written into every generated site as chai.css. */
export const CHAI_CSS_PATH = "chai.css";

export const CHAI_CSS = `@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400..800&family=Montserrat:wght@500..700&display=swap');

:root { color-scheme: dark; --bg: #0a0a0a; --card: rgba(0,0,0,.1); --edge: rgba(255,247,237,.15); --edge-hover: rgba(255,247,237,.3); --line: rgba(255,255,255,.1); --text: #fafafa; --muted: #a1a1a1; --cream: #ffedd5; --success: #4ade80; --danger: #f87171; --warning: #facc15; }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; font-family: Manrope, system-ui, sans-serif; line-height: 1.5; color: var(--text); background: radial-gradient(60rem 32rem at 55% -10%, rgba(180,120,60,.18), transparent 70%), var(--bg); background-repeat: no-repeat; background-color: var(--bg); }
.container { max-width: 72rem; margin: 0 auto; padding: 1.5rem; }
h1 { font-size: clamp(2.6rem, 7vw, 4.5rem); font-weight: 600; letter-spacing: -.025em; line-height: 1.05; }
h2 { font-size: 1.875rem; font-weight: 500; }
.lead { color: var(--muted); font-size: 1.15rem; }
.highlight { font-family: Montserrat, sans-serif; font-weight: 500; color: var(--cream); text-transform: capitalize; }
.card { background: var(--card); border: 1px solid var(--edge); border-radius: 14px; padding: 1rem; backdrop-filter: blur(4px); transition: border-color .3s; }
h3 { font-family: Montserrat, sans-serif; font-weight: 600; }
nav a { color: var(--muted); text-decoration: none; }
nav a:hover, nav a[aria-current="page"] { color: var(--text); }
.card:hover { border-color: var(--edge-hover); }
.btn { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; height: 2.25rem; padding: 0 1rem; border: 0; border-radius: 8px; background: #e5e5e5; color: #171717; font: inherit; font-size: .875rem; font-weight: 600; cursor: pointer; text-decoration: none; }
.btn-primary { background: #fff; color: #000; border-radius: 0 10px 0 10px; }
.btn-outline { background: transparent; color: var(--text); border: 1px solid var(--line); border-radius: 10px 0 10px 0; }
input, select, textarea { font: inherit; color: var(--text); background: rgba(0,0,0,.5); border: 1px solid rgba(255,255,255,.15); border-radius: 8px; padding: .5rem .75rem; }
:focus-visible { outline: 3px solid #a1a1a1; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
`;
