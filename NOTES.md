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

## Feature 2

### Prompt

Feature 2 — Search

Додай над каталогом серіалів поле пошуку за назвою серіалу.

Перед плануванням проаналізуй наявну структуру проєкту, компоненти, функції роботи з TVmaze API та реалізацію Feature 1. Використовуй наявну архітектуру, компоненти та технологічний стек проєкту.

Для пошуку використовуй TVmaze API (/search/shows?q=), повторно використовуючи наявну логіку роботи з API, де це можливо. Не дублюй код.

Функціональні вимоги

* Розмісти поле пошуку над каталогом серіалів.
* Пошук має здійснюватися за повною або частковою назвою серіалу.
* Реалізуй автоматичний пошук під час введення тексту з debounce, щоб уникнути зайвих запитів до API.
* Під час пошуку відображай індикатор завантаження.
* Відображай результати пошуку у вигляді наявних карток серіалів.
* Якщо нічого не знайдено, відображай повідомлення «No TV shows found».
* Якщо поле пошуку очищено, відновлюй початковий каталог.
* Передбач обробку помилок API та мережевих помилок.
* Забезпеч коректну обробку послідовних запитів, щоб застарілі результати не перезаписували актуальні.
* Збережи наявний дизайн, адаптивність та функціональність каталогу.
* Усі елементи інтерфейсу та повідомлення мають бути англійською мовою.

Критерії завершення

Фіча вважається готовою, коли:

* Поле пошуку відображається над каталогом.
* Пошук за запитом Breaking Bad повертає відповідні серіали.
* Пошук за частковою назвою Breaking повертає відповідні результати.
* Пошук за неіснуючою назвою відображає повідомлення про відсутність результатів.
* Очищення поля пошуку відновлює початковий каталог.
* Індикатор завантаження та обробка помилок працюють коректно.
* Інтерфейс коректно відображається на мобільних та десктопних пристроях.
* Наявна функціональність Feature 1 не порушена.
* Dev server, build та lint виконуються без помилок.

Перевірка результату

Включи до плану окремий розділ із планом перевірок.

Після реалізації перевір результат у браузері за допомогою Claude in Chrome. Перевір усі основні сценарії пошуку, очищення поля, відсутність результатів, адаптивність та збереження попередньої функціональності.

Перевір консоль браузера та мережеві запити до API.

Покажи, що саме перевірив, які результати отримав і що не вдалося перевірити. Якщо в консолі є помилки, наведи їх. Не стверджуй, що перевірка виконана, якщо фактично її не проводив.

Планування та документування

Перед створенням плану спитай мене про все, що незрозуміло або потребує уточнення.

Запропонуй детальний план реалізації та дочекайся мого затвердження. Не починай реалізацію до затвердження плану.

Після затвердження плану спершу створи в наявному файлі NOTES.md новий розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.

* У Prompt встав цей промпт без змін.
* У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
* У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

Збережи всі попередні розділи та записи в NOTES.md. Не змінюй і не видаляй документацію Feature 1.

### Plan changes

None

### Plan

#### Plan: Feature 2 — Search

##### Context

Feature 1 shows the first 20 TVmaze shows as cards (`src/App.tsx`, `src/hooks/useShows.ts`, `src/api/tvmaze.ts`, components `ShowGrid`, `ShowCard`, `Loader`, `ErrorMessage`). Feature 2 adds a search field above the catalog. It searches by full or partial show name through `https://api.tvmaze.com/search/shows?q=`, with debounce, loading, empty and error states. Clearing the field restores the catalog. Stack stays the same: Vite + React 19 + TS + React Compiler + Tailwind 4 + Oxlint. No new dependencies.

API facts (checked with curl): the response is an array of `{ score, show }`; at most 10 items. `q=breaking` → "Breaking Bad", "Breaking Bear", "Breaking In", … . A nonexistent name → `[]`. The `show` object has the same fields as in Feature 1.

##### User decisions

- Debounce: 400 ms.
- Loading: reuse `Loader`, label "Searching shows…"; it replaces the grid.
- Error: reuse `ErrorMessage` with a new optional `title` prop (default "Failed to load shows."). Search uses "Search failed."; "Try again" repeats the same query.
- Clear button (×) inside the field. No results heading.

##### Implementation steps

0. **NOTES.md** — add the "Feature 2" section (Prompt, Plan changes, Plan with headings three levels lower) after all existing content. Feature 1 text is not changed.

1. **API** — `src/api/tvmaze.ts`:
   - Extract the shared part of `fetchShows` into a private `getJson(url, signal): Promise<unknown>`: network error → `NETWORK_ERROR_MESSAGE`, AbortError rethrown, `!response.ok` → `Request failed with status N`, then `response.json()`. Messages stay the same.
   - `fetchShows(signal)` = `getJson(SHOWS_URL)` + array check + `slice(0, SHOWS_LIMIT)`. Behavior unchanged.
   - New `searchShows(query, signal): Promise<Show[]>` = `getJson(\`${API_BASE}/search/shows?q=${encodeURIComponent(query)}\`)` + array check + map to `item.show`, skipping items without a `show` object.
   - Add `API_BASE = 'https://api.tvmaze.com'`; `SHOWS_URL` is built from it.
   - `src/types/show.ts`: add `SearchResult { score: number; show: Show }`.

2. **Generic data hook (no duplicated fetch logic)** — new `src/hooks/useAsyncData.ts`:
   - `useAsyncData<T>(key: string | null, load: (key, signal) => Promise<T>)` returns `{ state, retry }`, where `state` is `idle | loading | error(error) | success(data)`.
   - `key === null` → `idle`, no request.
   - Effect deps `[key, attempt, load]`; each run creates an `AbortController`, cleanup aborts it. Aborted requests never set state.
   - Result is stored with its request id (`${attempt}:${key}`). If the stored id does not match the current one, state is `loading`. This gives a second guard: a stale response can never overwrite the current one, and loading shows at once when the key changes or on retry. No `setState` inside the effect body before the request.
   - `load` must be stable: callers pass module-level functions. No manual `useMemo`/`useCallback`.
   - `src/hooks/useShows.ts` becomes a thin wrapper: `useAsyncData('catalog', loadCatalog)` where `loadCatalog = (_key, signal) => fetchShows(signal)` at module level. Public result stays `{ state, retry }`; success field becomes `data` (App updated accordingly).
   - New `src/hooks/useShowSearch.ts`: `useAsyncData(query || null, searchShows)`.

3. **Debounce** — new `src/hooks/useDebouncedValue.ts`: `useDebouncedValue<T>(value, delayMs)` with `setTimeout` / `clearTimeout` in an effect. `SEARCH_DEBOUNCE_MS = 400` in `App.tsx`.

4. **Components**:
   - New `src/components/SearchBar.tsx`: controlled `<input type="search">`, `aria-label="Search TV shows"`, placeholder "Search TV shows…", search icon on the left (inline SVG, `aria-hidden`), clear button × on the right only when the value is not empty (`aria-label="Clear search"`, clears and focuses the input). Native WebKit cancel button hidden with `[&::-webkit-search-cancel-button]:appearance-none`. Styling from the palette: `bg-slate-900`, `border-slate-800`, `text-slate-100`, `placeholder:text-slate-500`, focus ring `amber-400`. Full width on mobile, `max-w-md` on larger screens.
   - `Loader.tsx`: optional `label` prop, default "Loading shows…".
   - `ErrorMessage.tsx`: optional `title` prop, default "Failed to load shows.".
   - "No TV shows found" message: a small centered `<p role="status">` (slate-400) rendered in `App.tsx`.

5. **App** — `src/App.tsx`:
   - `query` state; `trimmed = query.trim()`; `debounced = useDebouncedValue(trimmed, 400)`.
   - Search key: `trimmed === '' ? null : debounced || null`. So an empty or whitespace-only field shows the catalog at once (no wait for debounce).
   - `useShows()` stays mounted all the time, so the catalog is kept in memory and is restored without a new request when the field is cleared.
   - `SearchBar` sits between the header and `<main>`.
   - Render: search key `null` → catalog states as in Feature 1. Otherwise: loading → `Loader label="Searching shows…"`; error → `ErrorMessage title="Search failed."` with search `retry`; success with 0 items → "No TV shows found"; else → `ShowGrid`.
   - While the user types and debounce waits, the previous view (catalog or previous results) stays visible.

6. **Checks** — `npm run lint`, `npm run build`. Fix code if they fail.

Not in scope: query in URL, pagination of results, results heading, tests framework, commit.

##### Verification plan

###### Automated (terminal)

1. `npm run lint` → exit 0, no errors.
2. `npm run build` → exit 0.
3. `npm run dev` in background → local URL (expected `http://localhost:5173`).

###### Browser (Claude in Chrome, new tab)

4. **Initial page / Feature 1.** Search field visible above the grid; 20 cards; first card "Under the Dome". Screenshot.
5. **Full name.** Type "Breaking Bad" → loader, then results; first card "Breaking Bad". Count cards (≤ 10).
6. **Partial name.** Type "Breaking" → results include "Breaking Bad", "Breaking Bear", "Breaking In".
7. **No results.** Type a nonexistent name (e.g. "zzqqxx nonexistent") → "No TV shows found", 0 cards.
8. **Clear.** Click × → field empty, 20 catalog cards back, no new `/shows?page=0` request. Also select-all + delete in the field → catalog back. Whitespace-only input → catalog, no request.
9. **Debounce.** Type "Breaking Bad" character by character quickly → `read_network_requests` shows one `/search/shows` request (not 12).
10. **Loading indicator.** Temporary 3–10 s delay in `searchShows` → "Searching shows…" spinner visible, then results.
11. **Stale responses.** Temporary delay only for query "Breaking" (e.g. 5 s). Type "Breaking", wait for its request, then type " Bad" → final cards are "Breaking Bad" results; the "Breaking" request is canceled in network log; old results never appear after.
12. **Errors.** Temporary search URL `/search/showsX` → "Search failed.", "Request failed with status 404", "Try again". Revert without reload, click "Try again" → results. Temporary invalid host → "Network error. Please check your internet connection and try again.".
13. **Feature 1 error path.** Temporary bad catalog URL → "Failed to load shows." + "Try again" still works.
14. **Responsive.** `resize_window` (may not work, as in Feature 1); fallback: the page in an iframe 375 / 640 / 768 / 1024 / 1280 px → search field fits, no horizontal scroll, grid 1/2/3/4/5 columns. Screenshots mobile and desktop.
15. **Accessibility basics.** Input has accessible name; × button has `aria-label`; Tab reaches input and ×.
16. **Console and network.** `read_console_messages` after each scenario; `read_network_requests` for `api.tvmaze.com` (URLs, status codes, encoded query). Report all errors/warnings (expected 404 / failed fetch in step 12–13).
17. **Revert.** Remove all temporary changes; `git diff` has no trace; run `npm run lint` and `npm run build` again.

###### Report after checks

What I checked, what I saw, results, what I could not check, console errors/warnings, deviations from this plan, problems found, decisions I made myself.

### Code review

/code-review знайшов дві важливі (important) проблеми:

1. `src/App.tsx:17`: якщо очистити поле і протягом 400 мс ввести новий запит, знову виконується пошук за старим запитом і спершу показуються його результати. Причина: `debouncedQuery` ще зберігає запит, введений до очищення. Рішення: спершу ти спитав, чи запропонована правка (затримка 0 для порожнього поля) прибирає причину, чи лише ховає симптом. Я відповів, що вона лише ховає симптом. Ти вирішив виправити причину через одне джерело правди. Зроблено: новий хук `useSearchQuery` змінює `searchQuery` тільки в обробнику введення, `useDebouncedValue` видалено.
2. `src/hooks/useAsyncData.ts:53`: якщо повернутися до того самого запиту після порожнього поля, показується старий результат (наприклад, стара помилка) без індикатора завантаження. Причина: збережений результат переживає зміну ключа, і його id `attempt:key` збігається з новим запитом. Рішення: виправити скиданням збереженого результату при зміні `key`. Зроблено.

### After review

- До /code-review попросив перевірити, чому пошук «Breaking Bad» повертає серіали, які не відповідають запиту. Пояснив, що TVmaze API шукає нечітко і застосунок показує саме те, що повернув API. Ти вирішив залишити як є.
- Попросив пояснити, чи запропоновані правки прибирають причину, чи лише ховають симптом.
- Попросив виправити обидві знахідки /code-review.

### Browser check

- Відкрив `http://localhost:5174` → заголовок «TV Shows Catalog», поле пошуку над сіткою, 20 карток, перша «Under the Dome».
- Ввів «Breaking Bad» → 8 карток, перша «Breaking Bad»; у мережі один запит `/search/shows?q=Breaking%20Bad` (200) замість 12.
- Стер « Bad» клавішею Backspace → 10 карток, серед них «Breaking Bad», «Breaking Bear», «Breaking In».
- Після розриву сесії відкрив ту саму адресу і ввів неіснуючу назву → у полі опинився текст «zzqqxx nonexistentBreaking» і спінер «Searching shows…»; після перезавантаження клавішею F5 поле було порожнє, повторити не вдалося.
- Ввів «zzqqxx nonexistent» → «No TV shows found», 0 карток.
- Клікнув × → поле порожнє, фокус у полі, 20 карток, нового запиту `/shows?page=0` немає.
- Ввів «Breaking», потім Ctrl+A і Delete → 20 карток каталогу одразу.
- Ввів три пробіли → каталог, запиту пошуку немає.
- Додав тимчасову затримку відповіді (2 с, для «Breaking» 6 с) і ввів «Breaking» → спінер «Searching shows…».
- Поки відповідь на «Breaking» затримувалась, дописав « Bad» → за 9 с на екрані лише «Searching shows…», потім 8 карток «Breaking Bad»; результати «Breaking» не з'явились.
- Поставив тимчасовий URL `/search/showsX` і ввів «Breaking» → «Search failed.», «Network error. Please check your internet connection and try again.» і кнопка «Try again».
- Поставив тимчасовий URL `/shows?page=99999` і ввів «Breaking» → «Search failed.», «Request failed with status 404»; у мережі два запити 404, один із них після оновлення файлу через HMR.
- Повернув правильний URL без перезавантаження → HMR сам повторив запит і помилка змінилась результатами, тому «Try again» так не перевірено.
- Тимчасово підмінив `fetch` у сторінці (500 для пошуку) і ввів «Breaking Bad» → «Search failed.», «Request failed with status 500»; прибрав підміну і клікнув «Try again» → 8 карток, перша «Breaking Bad».
- Поставив тимчасовий URL каталогу `/shows?page=99999` і перезавантажив сторінку → «Failed to load shows.», «Request failed with status 404»; підмінив у `fetch` адресу на `page=0` і клікнув «Try again» → 20 карток, перша «Under the Dome».
- Змінив розмір вікна до 390×800 через `resize_window` → `innerWidth` лише 548.
- Завантажив сторінку в iframe шириною 375 / 640 / 768 / 1024 / 1280 px і скриптом ввів «Breaking» → 1 / 2 / 3 / 4 / 5 колонок і в каталозі, і в результатах, горизонтальної прокрутки немає, × всередині поля; на скріншоті 375 px поле і картка на всю ширину.
- Натиснув Tab → фокус на полі; ввів «Breaking» і натиснув Tab → фокус на ×; натиснув Enter → поле порожнє, фокус у полі, 20 карток.
- Прочитав консоль після сценаріїв → лише DEBUG-повідомлення Vite, помилок і попереджень немає; у мережі скасовані запити `/shows?page=0` (`ERR_ABORTED`) через подвійний запуск ефекту в StrictMode.
- Прибрав тимчасові зміни → у `git diff` слідів немає, lint і build проходять.
- Після виправлень: ввів «Breaking», клікнув × і одразу ввів «Friends» → результати «Breaking», потім каталог (20 карток), потім результати «Friends»; один запит `q=Friends`, повторного `q=Breaking` немає.
- Після виправлень: підмінив `fetch` (500 для пошуку) і ввів «abc» → «Search failed.»; клікнув ×, прибрав помилку і знову ввів «abc» → каталог, потім «Searching shows…», потім 10 карток, перша «ABC Rocks»; старої помилки немає.
- Після виправлень: підмінив `fetch` (500 для пошуку) і ввів «Breaking Bad» → «Search failed.»; прибрав помилку і клікнув «Try again» → 8 карток, перша «Breaking Bad»; помилок у консолі немає.
