// How everything that can be pressed answers a finger (0.33.0): the browser's own grey-blue rectangle is off; the button itself sinks and lights up, and
// the ring of the keyboard focus follows the shape of the button. One style for all the screens, put into the page once.
const CSS = `
*, *::before, *::after { -webkit-tap-highlight-color: transparent; }
button, select, summary, [role=button], [role=switch] { outline: none; }
:is(button, a, select, input, summary, [role=button], [role=switch], [tabindex]):focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
canvas:focus-visible { outline: none; }
button:not(:disabled), [role=button] { transition: scale .09s ease-out, filter .09s ease-out; }
button:not(:disabled):active, [role=button]:active { scale: .955; filter: brightness(1.22); }
@media (prefers-reduced-motion: reduce) { button:not(:disabled):active, [role=button]:active { scale: none; } }
`;
const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
