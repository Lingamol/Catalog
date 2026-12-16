# Notes

## Feature 1

### Prompt

Створи сторінку-каталог телевізійних серіалів із картками, на яких відображаються постер, назва, рік прем’єри, жанри та рейтинг серіалу.

Дані бери з TVmaze API.

Документація API: https://www.tvmaze.com/api

API: https://api.tvmaze.com/shows?page=0

Стек: Vite + React + TypeScript + React Compiler, ESLint або Oxlint. Стилізація за допомогою Tailwind CSS.

Кольорову палітру запропонуй на етапі планування. Тексти інтерфейсу мають бути англійською мовою.

Перед початком роботи перевір поточний стан проєкту та середовища розробки. Видали непотрібні демонстраційні файли та код шаблону, якщо вони не використовуються.

Вважай роботу виконаною, коли:

• Dev Server успішно запускається та сторінка відкривається у браузері.
• На сторінці відображаються перші 20 карток серіалів у вигляді адаптивної сітки.
• Під час завантаження даних видно індикатор завантаження.
• Якщо запит не вдався, з’являється повідомлення про помилку.
• Відсутність окремих даних серіалу не призводить до помилок відображення картки.
• Build та Lint проходять без помилок.

Обов’язково включи до плану реалізації план перевірок результату роботи.

Обов’язково перевір результат роботи в браузері за допомогою Claude in Chrome відповідно до затвердженого плану перевірок.

Після завершення перевірок покажи, що саме перевірив, що побачив, які результати отримав і чого не перевірив.

Якщо в консолі браузера є помилки або попередження, наведи їх.

Окремо зазнач відхилення від затвердженого плану, виявлені проблеми та рішення, які ти прийняв самостійно.

Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.

У Prompt встав цей промпт без змін.

У Plan changes переліч українською, що я просив змінити в плані, або напиши None.

У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

Перш ніж складати план, постав мені питання про все, що інакше вирішив би сам.

План складай тільки після моїх відповідей. До реалізації переходь лише після мого затвердження плану.

Не реалізовуй функціонал, який виходить за межі поточного завдання.

### Plan changes

None

### Plan

#### Plan: TV Shows Catalog (TVmaze)

##### Context

The repo `Catalog` holds only `NOTES.md` ("# Notes") and one commit. There is no template code yet. The task is a catalog page that shows the first 20 TV shows from `https://api.tvmaze.com/shows?page=0` as responsive cards (poster, name, premiere year, genres, rating), with loading and error states. All UI text is in English.

Environment (checked): Node 26.15.0, npm 12.2.3. `create-vite@9.4.1` has the `react-compiler-ts` template (Vite 8 + React + TS + React Compiler, Oxlint by default). Tailwind CSS 4.3.x.

API facts (checked): page 0 returns 240 shows. Fields used: `id`, `name`, `premiered` ("YYYY-MM-DD" or null), `genres` (string[], can be empty), `rating.average` (number or null), `image` ({medium, original} or null). On page 0, 4 shows have no rating and 5 have no genres. The first 20 have all fields.

##### User decisions

- Palette: Midnight Amber (dark).
- Linter: Oxlint (template default).
- Scaffold in the repo root with npm.
- Error state has a "Try again" button. Cards do not link anywhere.
- Missing data shows placeholders.
- Fetching: `fetch` + `useEffect` in a custom hook, no new dependency.
- Grid: 1 / 2 / 3 / 4 / 5 columns (base / sm / md / lg / xl).
- Loading: spinner + "Loading shows…".

##### Color palette (Midnight Amber, Tailwind default colors)

| Role | Class | Hex |
|---|---|---|
| Page background | `bg-slate-950` | #020617 |
| Card background | `bg-slate-900` | #0f172a |
| Card border | `border-slate-800` | #1e293b |
| Main text | `text-slate-100` | #f1f5f9 |
| Secondary text (year) | `text-slate-400` | #94a3b8 |
| Accent (rating star, spinner, button) | `amber-400` | #fbbf24 |
| Genre chips | `bg-slate-800 text-slate-300` | |
| Poster placeholder | `bg-slate-800 text-slate-500` | |
| Error text | `text-rose-400` | #fb7185 |

##### Implementation steps

1. **Scaffold.** Run `npx create-vite@9.4.1 <scratchpad>/catalog-tmp --template react-compiler-ts --no-interactive --no-immediate` in the scratchpad. Copy the generated files into the repo root. Reason: `--overwrite` in a non-empty folder deletes existing files (`NOTES.md`, `.git`). Then `npm install`.
2. **Check the template.** Read `package.json`, `vite.config.ts`, Oxlint config and `src/` to confirm React Compiler and Oxlint setup and the script names (`dev`, `build`, `lint`).
3. **Remove demo code.** Delete the counter demo from `src/App.tsx`, `src/App.css`, demo assets in `src/assets/` and `public/` that are not used, and the template `README.md` (boilerplate text). Keep one favicon if `index.html` uses it. Set `<title>` in `index.html` to "TV Shows Catalog".
4. **Tailwind CSS 4.** `npm install -D tailwindcss @tailwindcss/vite`. Add `tailwindcss()` to `plugins` in `vite.config.ts`. Replace `src/index.css` with `@import "tailwindcss";` plus base body colors.
5. **Types** — `src/types/show.ts`: `Show` with `id: number`, `name: string`, `premiered: string | null`, `genres: string[]`, `rating: { average: number | null }`, `image: { medium: string; original: string } | null`. Fields from the API are treated as possibly missing at runtime (optional chaining in the card).
6. **API** — `src/api/tvmaze.ts`: `fetchShows(signal)` calls `https://api.tvmaze.com/shows?page=0`, throws an `Error` on `!response.ok`, checks that the result is an array, returns the first 20 items (`SHOWS_LIMIT = 20`).
7. **Hook** — `src/hooks/useShows.ts`: state `{ status: 'loading' | 'error' | 'success', shows, error }` and a `retry()` function. `useEffect` with `AbortController`; abort errors are ignored. `retry` bumps a counter in state that is a dependency of the effect. No manual `useMemo`/`useCallback` (React Compiler handles memoization).
8. **Components** (`src/components/`):
   - `ShowCard.tsx` — `<article>`. Poster `image?.medium` with `alt={name}`, `loading="lazy"`, fixed aspect ratio `aspect-[2/3]`, `object-cover`. No image → gray box with "No image". Name (fallback "Untitled"), year = first 4 chars of `premiered` or "N/A", genre chips or "No genres", rating "★ 7.4" or "★ N/A". Long names are clamped to 2 lines.
   - `ShowGrid.tsx` — `<ul>` with `grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6`.
   - `Loader.tsx` — `role="status"`, spinner (`animate-spin` border, amber-400) + "Loading shows…".
   - `ErrorMessage.tsx` — `role="alert"`, text "Failed to load shows." + error message, button "Try again" that calls `retry`.
9. **App** — `src/App.tsx`: header "TV Shows Catalog" and a `<main>` that renders `Loader`, `ErrorMessage` or `ShowGrid` by status.
10. **Checks** — `npm run lint`, `npm run build`. Fix code if they fail.
11. **NOTES.md** — before step 1, add the "Feature 1" section with Prompt, Plan changes, Plan (plan headings three levels lower).

Not in scope: pagination, search, filters, details page, routing, tests framework.

##### Verification plan

###### Automated (terminal)

1. `npm run lint` → exit code 0, no errors.
2. `npm run build` → exit code 0 (runs `tsc -b` and `vite build`).
3. `npm run dev` in the background → Vite prints the local URL (expected `http://localhost:5173`).

###### Browser (Claude in Chrome, new tab)

4. **Page opens.** Open the dev URL. Expect title "TV Shows Catalog", header visible, screenshot.
5. **20 cards.** Use `javascript_tool` to count `article` elements → expect 20. First card "Under the Dome", 2013, Drama / Science-Fiction / Thriller, ★ 6.6. Compare with the API data.
6. **Card content.** Every card has a poster `img` with loaded size > 0 (`naturalWidth > 0`), name, year, genres, rating.
7. **Responsive grid.** Use `resize_window` at widths ~375, ~640, ~768, ~1024, ~1280 px. Read the computed `grid-template-columns` of the grid → expect 1, 2, 3, 4, 5 columns. Screenshots at mobile and desktop width. Note: the browser window may not shrink to exactly these widths; I will report the real `window.innerWidth`.
8. **Loading indicator.** Temporary change: add a 3-second delay in `fetchShows`. Reload, screenshot → spinner and "Loading shows…" visible. Then cards appear.
9. **Error state.** Temporary change: wrong URL (e.g. `/showsX`, returns 404). Reload → "Failed to load shows." and "Try again" visible. Revert the URL while the page stays open, click "Try again" → 20 cards appear.
10. **Missing data.** The first 20 shows have all fields, so: temporary change in `fetchShows` that sets, for the first 3 items, `image: null`, `premiered: null`, `genres: []`, `rating: { average: null }`, and removes `rating` entirely for one item. Expect: "No image" box, "N/A" year, "No genres", "★ N/A", no crash, other cards fine.
11. **Console.** `read_console_messages` after each scenario. Report all errors and warnings (404 in scenario 9 is expected).
12. **Revert.** Remove all temporary changes. `git diff` shows no trace of them. Run `npm run lint` and `npm run build` again.

###### Report after checks

What I checked, what I saw, results, what I did not check, console errors/warnings, deviations from this plan, problems found, decisions I made myself.

### Code review

/code-review не знайшов важливих проблем (No important findings). Знахідок немає, тому рішень щодо них не було.

### After review

None

### Browser check

- Відкрив `http://localhost:5173` у новій вкладці → перший скріншот був білим, хоча DOM уже мав 20 карток; на повторному скріншоті видно шапку «TV Shows Catalog», темну тему й картки.
- Скриптом прокрутив усі картки й порівняв їх з API → 20 карток, 0 розбіжностей у назві, році, жанрах і рейтингу, завантажилися всі 20 постерів, `alt` дорівнює назві.
- Змінив розмір вікна до 390×800 через `resize_window` → розмір не змінився (`innerWidth` 1494), лишилося 5 колонок.
- Завантажив сторінку в iframe шириною від 375 до 1280 px → 1/2/3/4/5 колонок із межами 640/768/1024/1280 px, горизонтальної прокрутки немає.
- Показав iframe шириною 375 px поверх сторінки → одна картка на всю ширину.
- Додав тимчасову затримку 3 с і перезавантажив сторінку → спінер не потрапив у перевірку, картки вже були на сторінці.
- Збільшив затримку до 10 с і перезавантажив сторінку → видно спінер і «Loading shows…», карток 0; після очікування з'явилися 20 карток.
- Поставив тимчасовий URL `/showsX` і перезавантажив сторінку → «Failed to load shows.», «Failed to fetch» і кнопка «Try again».
- Поставив тимчасовий URL `?page=99999` і перезавантажив сторінку → «Failed to load shows.», «Request failed with status 404» і кнопка «Try again».
- Повернув правильний URL без перезавантаження й клікнув «Try again» → блок помилки зник, з'явилися 20 карток.
- Тимчасово прибрав дані в перших 5 картках і перезавантажив сторінку → «No image», «N/A», «No genres», «★ N/A», «Untitled»; інші 15 карток у нормі, збою немає.
- Прочитав консоль після сценаріїв → лише DEBUG-повідомлення Vite, помилок і попереджень немає.
- Прибрав тимчасові зміни й перезавантажив сторінку → 20 карток без заглушок, помилок у консолі немає.
- Після зміни тексту мережевої помилки поставив тимчасовий URL `/showsX` і перезавантажив сторінку → «Network error. Please check your internet connection and try again.» і кнопка «Try again», помилок у консолі немає.
- Прибрав тимчасовий URL і перезавантажив сторінку → 20 карток, блоку помилки немає, помилок у консолі немає.
