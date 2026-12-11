# Q3 - W3Schools React Quiz

The quiz has to be taken live at <https://www.w3schools.com/react/react_quiz.asp>
(25 questions, shown one at a time, score at the end). It can't be submitted
from this repo, so this file is the reference I used while taking it.

**Result:** _fill in after taking the quiz, e.g. "25 / 25"._

<!-- Save the screenshot of the quiz result page as docs/screenshots/05-react-quiz-result.png and the image below will show up. -->
![W3Schools React quiz result](../docs/screenshots/05-react-quiz-result.png)

## Answer reference

Q1 of the quiz is "What is React?" and the answer is **a JavaScript library for building user interfaces**.
The rest of the questions are about the topics below.

### Setup / tooling
| Question | Answer |
|---|---|
| Command to create a new React app (classic tutorial) | `npx create-react-app my-app`. Today usually `npm create vite@latest` |
| What `my-app` means in that command | The name of the new app / folder |
| Start the dev server | `npm start` (CRA) / `npm run dev` (Vite) |
| Default dev server port | `3000` for CRA (Vite uses `5173`) |
| Is Node.js needed to develop React? | Yes (for npm and the build tools) |
| What compiles JSX to JavaScript? | Babel (or esbuild/SWC in newer tools) |

### JSX and rendering
| Question | Answer |
|---|---|
| Attribute instead of `class` in JSX | `className` |
| How many top-level elements a component can return | One (wrap several in a `<div>` or a Fragment `<>...</>`) |
| Expressions in JSX go inside | `{ }` |
| Inline style with font-size 12px and red | `style={{ fontSize: '12px', color: 'red' }}` |
| Rendering into the DOM (React 18+) | `ReactDOM.createRoot(el).render(<App />)` |
| Can you use `if` inside JSX? | No. Use a ternary `a ? b : c` or `&&` |
| Operator for conditional rendering | `&&` (and the ternary) |
| Copy of the real DOM kept in memory | The Virtual DOM |

### Components and props
| Question | Answer |
|---|---|
| Component names must start with | An uppercase letter |
| How data is passed into a component | Props, e.g. `<Car brand="Ford" />` |
| Are props mutable? | No, props are read-only |
| What is `props.children`? | The content between the component's opening and closing tags |
| Required prop on list items from `map()` | `key` (unique and stable, preferably not the index) |
| Class component must have | A `render()` method, and `extends React.Component` |
| Method to skip re-rendering in a class | `shouldComponentUpdate` (or `React.PureComponent`) |
| Skip re-rendering a function component with the same props | Wrap it in `React.memo` |

### Events and forms
| Question | Answer |
|---|---|
| Event naming | camelCase: `onClick={handleClick}` (pass the function, don't call it) |
| Passing an argument to a handler | `onClick={() => shoot('Goal!')}` |
| Prevent a form's default submit | `event.preventDefault()` |
| Controlled input | `value` comes from state, `onChange` updates state |

### Hooks
| Question | Answer |
|---|---|
| Import a hook | `import { useState } from 'react'` |
| `useState` returns | `[value, setValue]` |
| Updating based on the previous state | `setCount(c => c + 1)` |
| `useEffect` is for | Side effects (fetching, subscriptions, timers, DOM changes) |
| `useEffect(fn, [])` runs | Once, after the first render |
| `useEffect(fn)` with no array runs | After every render |
| Cleanup in `useEffect` | Return a function from the effect |
| Share data without prop drilling | Context: `createContext` + `useContext` |
| `useRef` | Keeps a mutable value across renders without re-rendering, and accesses DOM nodes (`ref.current`) |
| Memoize an expensive value / a function | `useMemo` / `useCallback` |
| Complex state logic | `useReducer` |
| Rules of hooks | Only at the top level, only in function components or custom hooks. Never in loops, conditions or class components |
| Custom hook names start with | `use` |

### Other topics on the tutorial
| Question | Answer |
|---|---|
| Client-side routing | React Router (`BrowserRouter`, `Routes`, `Route`, `Link`, `Outlet`) |
| Sass in React | `npm i sass`, then import `.scss` files |
| ES6 used heavily in React | Arrow functions, `const`/`let`, destructuring, spread, modules, `map()`, ternaries |
| `const` | Can't be reassigned (but an object/array it points to can still be changed) |
