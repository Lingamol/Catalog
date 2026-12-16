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

## Feature 3

### Prompt

Feature 3 — Light & Dark Theme

Додай перемикач світлої та темної теми у верхній частині сторінки каталогу серіалів, використовуючи іконки сонця та місяця.

Проаналізуй наявну структуру проєкту та використовуй існуючі компоненти, стилі й технологічний стек без зайвих залежностей.

Функціональні вимоги

* Перемикання теми відбувається без перезавантаження сторінки.
* Світла тема має світлий фон і темний текст, темна — навпаки.
* Вибрана тема застосовується до всіх елементів інтерфейсу та зберігається в localStorage.
* За відсутності збереженої теми використовуються системні налаштування (prefers-color-scheme).
* Збережи адаптивність, контрастність та функціональність Feature 1 і Feature 2.

Критерії завершення та перевірка

Готово, коли обидві теми коректно відображаються, вибрана тема зберігається після перезавантаження, а перемикання не впливає на пошуковий запит і результати пошуку.

Перевір результат через Claude in Chrome у видимій вкладці браузера, щоб я міг спостерігати за тестуванням у реальному часі. Перевір перемикання тем, збереження налаштувань, адаптивність та попередню функціональність.

Перевір build, lint і консоль браузера. Покажи, що перевірив, що побачив і чого не перевірив. Якщо є помилки, наведи їх. Залиш Dev Server запущеним.

Планування та документування

Перед планом спитай мене про все, що незрозуміло. Не починай реалізацію до затвердження плану.

Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.

* У Prompt встав цей промпт без змін.
* У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
* У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Feature 3 — Light & Dark Theme

##### Context

The catalog (Feature 1) and search (Feature 2) are dark-only: colors are hard-coded Tailwind classes (`slate-*`, `amber-400`, `rose-400`) in `src/index.css`, `src/App.tsx` and the components `SearchBar`, `ShowCard`, `Loader`, `ErrorMessage`. Feature 3 adds a sun/moon toggle in the header. The theme switches without reload, applies to every UI element and is saved in `localStorage`. Stack stays the same: Vite 8 + React 19 + TS + React Compiler + Tailwind 4.3.5 + Oxlint. No new dependencies.

##### User decisions

- Light palette: Slate Light (table below). Dark theme stays Midnight Amber, unchanged.
- Toggle: one round button right of the title; shows the icon of the **next** theme (sun in dark, moon in light).
- Approach: Tailwind 4 `dark:` variant driven by a `.dark` class on `<html>`.
- No saved theme → **always light**, the OS setting is ignored. Note: this deviates from the prompt requirement "use prefers-color-scheme"; chosen explicitly by the user.

##### Light palette (Slate Light) next to dark

| Role | Light | Dark (unchanged) |
|---|---|---|
| Page background | `bg-slate-50` | `bg-slate-950` |
| Card / panel / input background | `bg-white` | `bg-slate-900` |
| Card border | `border-slate-200` | `border-slate-800` |
| Input border | `border-slate-300` | `border-slate-800` |
| Main text | `text-slate-900` | `text-slate-100` |
| Secondary text (year, loader, "No TV shows found", error message) | `text-slate-600` | `text-slate-400` |
| Rating | `text-amber-700` (5.0:1 on white) | `text-amber-400` |
| Button | `bg-amber-400 text-slate-950` | same |
| Focus outline / input focus border | `amber-600` | `amber-400` |
| Genre chips | `bg-slate-100 text-slate-700` | `bg-slate-800 text-slate-300` |
| Poster placeholder | `bg-slate-100 text-slate-600` | `bg-slate-800 text-slate-500` |
| Spinner | `border-slate-200 border-t-amber-500` | `border-slate-700 border-t-amber-400` |
| Error title | `text-rose-600` (4.7:1) | `text-rose-400` |

##### Implementation steps

0. **NOTES.md** — add the "Feature 3" section after all existing content: Prompt (the prompt unchanged), Plan changes (in Ukrainian, or None), Plan (this plan, headings three levels lower). Feature 1 and 2 text is not changed.

1. **Tailwind dark variant** — `src/index.css`:
   - `@custom-variant dark (&:where(.dark, .dark *));`
   - `body`: `bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100`.
   - `:root { color-scheme: light }` and `.dark { color-scheme: dark }` (native scrollbars and form controls follow the theme).

2. **No flash on load** — `index.html`: a small inline `<script>` in `<head>` that adds `.dark` to `<html>` when `localStorage.getItem('theme') === 'dark'` (inside `try/catch` for blocked storage). Any other or missing value → light.

3. **Theme hook** — new `src/hooks/useTheme.ts`:
   - `type Theme = 'light' | 'dark'`, `THEME_STORAGE_KEY = 'theme'` (comment: must match the script in `index.html`).
   - Initial state read from the `.dark` class on `<html>` (set by step 2), so storage is parsed in one place.
   - Effect on `[theme]`: `document.documentElement.classList.toggle('dark', theme === 'dark')`.
   - `toggleTheme()`: set the next theme and save it with `localStorage.setItem` in `try/catch`. Storage is written only on click, so the light default is never saved by itself.

4. **Toggle component** — new `src/components/ThemeToggle.tsx`:
   - Uses `useTheme()` itself, so `App` state (search query, results) is not touched.
   - `<button type="button">`, `h-10 w-10 rounded-full`, `aria-label` "Switch to light theme" / "Switch to dark theme", `title` with the same text.
   - Inline SVG icons (`aria-hidden`): sun in dark theme (`text-amber-400`), moon in light theme (`text-slate-700`).
   - Styles: `border border-slate-300 bg-white hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800`, focus outline as in the palette.

5. **Header** — `src/App.tsx`: header becomes `flex items-center justify-between gap-4`; `ThemeToggle` on the right of `<h1>`. "No TV shows found" gets `text-slate-600 dark:text-slate-400`. No other logic changes.

6. **Components** — add light base classes and move the current dark ones to `dark:` per the palette table: `ErrorMessage.tsx`, `Loader.tsx`, `SearchBar.tsx` (input, search icon stays `text-slate-500`, clear button `text-slate-500 hover:bg-slate-100 hover:text-slate-900` + dark variants), `ShowCard.tsx`. `ShowGrid.tsx` has no colors and is not changed.

7. **Checks** — `npm run lint`, `npm run build`. Fix code if they fail.

Not in scope: a "system" option in the toggle, transition animations, tests framework, branch change, commit.

##### Verification plan

###### Automated (terminal)

1. `npm run lint` → exit 0, no errors.
2. `npm run build` → exit 0.
3. `npm run dev` in background → local URL. Left running at the end.

###### Browser (Claude in Chrome, new visible tab)

4. **Default.** Clear `localStorage`, reload → light theme, `<html>` has no `.dark`, moon icon, `aria-label="Switch to dark theme"`. 20 cards, first "Under the Dome". Screenshot.
5. **Toggle without reload.** Set `window.__marker = 1`, click toggle → dark theme, sun icon, `localStorage.theme === 'dark'`, marker still present (no reload). Click again → light, `'light'` saved.
6. **Persistence.** Choose dark, reload → dark at once (`.dark` present before React renders, via inline script). Choose light, reload → light.
7. **Invalid / blocked storage.** `localStorage.theme = 'blue'`, reload → light, no console errors.
8. **All elements in both themes.** Screenshots of: catalog cards, search field with text and ×, "Searching shows…" loader, "No TV shows found", search error panel with "Try again" (temporary `fetch` override). Read computed colors with `getComputedStyle` for text vs background on key elements and check contrast ≥ 4.5:1 (text) in both themes.
9. **Search not affected.** Type "Breaking Bad", wait for results, toggle twice → field text, results and card count unchanged; `read_network_requests` shows no new `/search/shows` or `/shows` request after the toggles. Also toggle while "Searching shows…" is visible (temporary delay) → results arrive as normal.
10. **Feature 1/2 regression.** Clear × → catalog back without new request; partial name "Breaking" → results; debounce → one request for fast typing.
11. **Responsive.** Page in an iframe 375 / 640 / 768 / 1024 / 1280 px in both themes → title and toggle on one row, no horizontal scroll, grid 1/2/3/4/5 columns. Screenshots mobile and desktop.
12. **Keyboard / a11y.** Tab reaches the toggle; Enter and Space toggle it; `aria-label` updates; focus outline visible in both themes.
13. **Console and network.** `read_console_messages` after the scenarios; report all errors/warnings.
14. **Revert.** Remove temporary overrides/delays; `git diff` has only planned changes; run `npm run lint` and `npm run build` again.

Not checkable with the extension: emulating the OS dark preference (not needed with the "always light" decision); a visual flash on a slow device (checked only via the inline script logic).

###### Report after checks

What I checked, what I saw, results, what I could not check, console errors/warnings, deviations from this plan, problems found, decisions I made myself.

### Code review

/code-review не знайшов важливих (important) проблем.

### After review

None

### Browser check

- Очистив `localStorage` і перезавантажив `http://localhost:5173` → світла тема, на `<html>` немає класу `dark`, іконка місяця, `aria-label` «Switch to dark theme», 20 карток, перша «Under the Dome».
- Поставив маркер у `window` і клікнув перемикач → темна тема, іконка сонця, `localStorage.theme` = «dark», маркер на місці (сторінка не перезавантажилась).
- Клікнув перемикач ще раз → світла тема, `localStorage.theme` = «light».
- Вибрав темну тему і перезавантажив сторінку → темна тема; сервер віддає скрипт теми в `index.html` перед `/src/main.tsx`.
- Вибрав світлу тему і перезавантажив сторінку → світла тема.
- Записав у `localStorage.theme` значення «blue» і перезавантажив сторінку → світла тема, 20 карток, помилок у консолі немає.
- Ввів «Breaking Bad» і двічі клікнув перемикач → текст у полі, 8 карток (перша «Breaking Bad») і кількість запитів до API не змінились.
- Тимчасово підмінив `fetch` у сторінці (затримка 5 с для пошуку), ввів «Friends» і клікнув перемикач під час «Searching shows…» → спінер у темній темі, потім 10 карток, перша «Friends».
- Підмінив `fetch` (500 для пошуку), ввів «abc» і клікнув перемикач → «Search failed.», «Request failed with status 500» і кнопка «Try again» у темній і світлій темі.
- Прибрав помилку з підміни, ввів «zzqqxx nonexistent» і клікнув перемикач → «No TV shows found» у світлій і темній темі.
- Повернув справжній `fetch` і клікнув × → поле порожнє, 20 карток, перша «Under the Dome», нового запиту `/shows?page=0` немає.
- Ввів «Breaking» → 10 карток («Breaking Bad», «Breaking Bear», «Breaking In», …); для «Breaking» лише один запит `q=Breaking`.
- Скриптом виміряв контраст тексту в обох темах → усюди не менше 4.5:1; найнижчий у світлій темі: рейтинг 5.03, кнопка × 4.55.
- Завантажив сторінку в iframe шириною 375 / 640 / 768 / 1024 / 1280 px у світлій і темній темі → 1 / 2 / 3 / 4 / 5 колонок, заголовок і перемикач в одному рядку, горизонтальної прокрутки немає.
- Показав iframe шириною 375 px поверх сторінки → на скріншоті заголовок, перемикач, поле пошуку і картка на всю ширину.
- Натиснув Tab, Enter і Space після кліку в поле пошуку → фокус пішов на ×, Enter очистив пошук, Space ввів пробіл у поле; це помилка порядку тесту, а не застосунку.
- Очистив поле, натиснув Shift+Tab → фокус на перемикачі, рамка amber-400 у темній темі.
- Натиснув Enter → світла тема, `aria-label` «Switch to dark theme», після паузи рамка amber-600.
- Натиснув Space → темна тема, `localStorage.theme` = «dark», поле порожнє, 20 карток.
- Прочитав консоль після сценаріїв → лише DEBUG-повідомлення Vite, помилок і попереджень немає.

## Feature 4

### Prompt

Feature 4 — TV Show Details

Додай модальне вікно з детальною інформацією про серіал, яке відкривається після натискання на його картку.

Проаналізуй наявну структуру проєкту, компонент картки серіалу та функції роботи з TVmaze API. Використовуй існуючі компоненти, стилі й технологічний стек без зайвих залежностей.

Функціональні вимоги

* У модальному вікні відображай постер, назву, опис, жанри, рейтинг, дату прем’єри, статус, мову та тривалість епізоду.
* Якщо дані відсутні, не відображай відповідні поля. Для відсутнього постера використовуй наявне зображення-заглушку.
* Вікно закривається кнопкою, клавішею Esc та кліком поза його межами.
* Забезпеч адаптивність, доступність та підтримку світлої і темної тем.
* Збережи функціональність Feature 1, Feature 2 і Feature 3.

Критерії завершення та перевірка

Готово, коли натискання на картку відкриває модальне вікно з коректними даними відповідного серіалу, працюють усі три способи закриття, відсутні undefined, null і порожні поля, а попередня функціональність не порушена.

Перевір результат через Claude in Chrome у видимій вкладці браузера. Перевір відкриття різних карток, відсутні дані, усі способи закриття, обидві теми, адаптивність та збереження результатів пошуку.

Перевір build, lint і консоль браузера. Покажи, що перевірив, що побачив і чого не перевірив. Якщо є помилки, наведи їх. Залиш Dev Server запущеним.

Збережи всі попередні записи в NOTES.md. Не виконуй commit або push без моєї окремої команди.

Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 4» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Feature 4 — TV Show Details

##### Context

The catalog (Feature 1), search (Feature 2) and light/dark theme (Feature 3) show TV shows as cards (`src/components/ShowCard.tsx` in `ShowGrid.tsx`, rendered by `src/App.tsx`). Cards do not react to clicks. Feature 4 adds a modal window with show details that opens on a card click: poster, name, summary, genres, rating, premiere date, status, language and episode runtime. Missing fields are hidden. The window closes with a button, the Esc key and a click outside it. Stack stays the same: Vite 8 + React 19 + TS + React Compiler + Tailwind 4 + Oxlint. No new dependencies.

API facts (checked with curl, `/shows?page=0`): every show object from `/shows` and `/search/shows` already has `summary` (HTML with `p`, `b`, `i`, `br`), `status` ("Ended", "Running", "To Be Determined"), `language`, `runtime`, `averageRuntime`. 12 of 240 shows have `runtime: null` but have `averageRuntime`; 1 of them is in the first 20.

##### User decisions

- Missing poster: the existing "No image" block from `ShowCard`, moved into a shared `PosterPlaceholder` component. No new image files.
- Summary: plain text. Tags are removed with `DOMParser` + `textContent`. No `dangerouslySetInnerHTML`.
- Runtime: `runtime`, else `averageRuntime`; hidden when both are missing.
- Data: the show object that is already loaded (catalog or search result). No new request.

##### Implementation steps

0. **NOTES.md** — add the "Feature 4" section after all existing content: Prompt (the prompt unchanged), Plan changes (in Ukrainian, or None), Plan (this plan, headings three levels lower). Earlier sections are not changed.

1. **Types** — `src/types/show.ts`: add to `Show` the fields the API already sends: `summary: string | null`, `status: string | null`, `language: string | null`, `runtime: number | null`, `averageRuntime: number | null`. Runtime code still treats every field as possibly missing.

2. **Shared placeholder** — new `src/components/PosterPlaceholder.tsx`: the current "No image" div from `ShowCard` (same classes, light + dark). `ShowCard` uses it; its look does not change.

3. **Clickable card** — `src/components/ShowCard.tsx`, `src/components/ShowGrid.tsx`:
   - New prop `onSelect: (show: Show) => void`, passed from `App` through `ShowGrid` to each card.
   - Accessible "stretched button": the title inside `<h2>` becomes `<button type="button" aria-haspopup="dialog">`; its `after:absolute after:inset-0` pseudo-element covers the whole card, so a click anywhere on the card opens the modal. `<article>` gets `relative`, `cursor-pointer`, a hover effect (border color) and a focus ring via `has-[button:focus-visible]:outline-2` with the palette focus colors (amber-600 / dark amber-400). Card content and texts stay the same.
   - Reason: a `<button>` around the whole card is invalid HTML (it would contain `<h2>` and `<ul>`).

4. **Modal component** — new `src/components/ShowDetailsModal.tsx`, props `show: Show | null`, `onClose: () => void`:
   - Native `<dialog>` opened with `showModal()` in an effect when `show` is not null. It gives the top layer, `::backdrop`, Esc handling, focus inside the dialog, inert page behind it and focus return to the card button on close, without extra code.
   - Closing: (a) close button (×, `aria-label="Close"`, first focusable element, top right) calls `dialog.close()`; (b) Esc — native `cancel` → `close`; (c) click on the backdrop — `onClick` on `<dialog>` with `event.target === event.currentTarget` (the dialog has `p-0`, an inner wrapper holds the content, so clicks inside never match). The dialog `close` event calls `onClose`, which sets the selected show to `null` in `App`.
   - Accessibility: `aria-labelledby` → the title `<h2>` id (`useId`). Rating has `aria-label="Rating: 6.6"`, as in the card. Genres are a `<ul aria-label="Genres">`. Facts are a `<dl>` with `<dt>`/`<dd>`.
   - Content (each part rendered only when its value exists and is not empty):
     - Poster: `image.medium`, else `image.original`, `alt={name}`; no image → `PosterPlaceholder`. Fixed `aspect-[2/3]`.
     - Name: trimmed `name`, fallback "Untitled" (same rule as the card).
     - Rating: "★ 6.6" when `rating.average` is a number.
     - Genres: chips with the card classes; hidden when the array is empty.
     - Facts in `<dl>`: "Premiered" — `premiered` formatted as "Jun 24, 2013" (`Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })`, hidden if the date is invalid); "Status"; "Language"; "Runtime" — "60 min". The whole `<dl>` is hidden when all four are missing.
     - Summary: plain text from `summary` (`DOMParser().parseFromString(html, 'text/html').body.textContent`, trimmed); hidden when empty.
   - Small pure helpers in the same file: `toPlainText`, `formatPremiered`, `getRuntime`.
   - Layout and responsiveness: `w-[calc(100%-2rem)] max-w-3xl max-h-[calc(100dvh-2rem)] m-auto overflow-y-auto rounded-xl`. Mobile: poster on top (centered, `max-w-[200px]`), then details. `sm` and up: two columns `sm:grid-cols-[200px_1fr]`, poster left. Long summary scrolls inside the dialog.
   - Themes (Feature 3 palette): panel `bg-white text-slate-900 border-slate-200` / `dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800`; secondary text `slate-600` / `slate-400`; rating `amber-700` / `amber-400`; close button like the search clear button; `backdrop:bg-slate-950/60`.

5. **Page scroll lock** — `src/index.css`, in `@layer base`: `html:has(dialog[open]) { overflow: hidden; }`. The page behind the modal does not scroll. No JS.

6. **App** — `src/App.tsx`: `const [selectedShow, setSelectedShow] = useState<Show | null>(null)`; both `ShowGrid` calls get `onSelect={setSelectedShow}`; render `<ShowDetailsModal show={selectedShow} onClose={() => setSelectedShow(null)} />` once, after `<main>`. Search, catalog and theme state are not touched, so the search text and results stay as they were.

7. **Checks** — `npm run lint`, `npm run build`. Fix code if they fail.

Not in scope: request to `/shows/:id`, cast/episodes, URL for the open show (routing), open/close animations, tests framework, commit, push.

##### Verification plan

###### Automated (terminal)

1. `npm run lint` → exit 0, no errors.
2. `npm run build` → exit 0.
3. `npm run dev` in background → local URL. Left running at the end.

###### Browser (Claude in Chrome, new visible tab)

4. **Feature 1–3 intact before clicks.** 20 cards, first "Under the Dome"; card look unchanged (screenshot).
5. **Open different cards.** Click card 1 ("Under the Dome"), then a card in the middle and the last card. For each: compare poster `src`, name, summary text, genres, rating, premiered, status, language, runtime with the API data (script fetch of `/shows?page=0`). Summary has no HTML tags. Screenshot.
6. **runtime fallback.** Open the first-20 show with `runtime: null` → "Runtime" shows its `averageRuntime`.
7. **Missing data.** Temporary `fetch` override in the page for `/search/shows` that returns shows with: `image: null`; `summary: null` / `""` / `"<p></p>"`; `genres: []`; `rating: null` and `{ average: null }`; `premiered: null` and an invalid date; `status`, `language`, `runtime`, `averageRuntime` null; one show with all fields missing. Type a query, open each card → "No image" placeholder, missing rows absent, script check of the dialog `innerText`: no "undefined", "null", "NaN", "Invalid Date", no empty `<dd>`/`<p>`/`<ul>`.
8. **Closing.** (a) close button; (b) Esc; (c) click on the backdrop (coordinates outside the panel) → dialog closed each time, `dialog.open === false`. A click inside the panel (text, poster) does **not** close it. After closing, focus returns to the card that opened it. Reopening works after each way.
9. **Keyboard / a11y.** Tab to a card, Enter opens the dialog; focus on the close button; Tab cycles inside the dialog; the dialog has role `dialog` and an accessible name equal to the show name (`read_page`).
10. **Themes.** Open the modal in light and dark theme → screenshots; `getComputedStyle` contrast of title, secondary text, rating, close button ≥ 4.5:1. Switch theme with the modal closed, reopen → new theme applied.
11. **Search preserved.** Type "Breaking Bad", wait for results, open and close a card by all three ways → field text, card count and first card unchanged; `read_network_requests` shows no new `/search/shows` or `/shows` request. Clear × → catalog back without a new request.
12. **Responsive.** Page in an iframe 375 / 768 / 1280 px (the `resize_window` fallback from earlier features), modal opened by a script click → panel fits the width, poster on top at 375 px and left at 768+, no horizontal scroll, long summary scrolls inside the dialog, page behind does not scroll. Screenshots mobile and desktop.
13. **Console.** `read_console_messages` after the scenarios; report all errors and warnings.
14. **Revert.** Remove temporary overrides; `git diff` has only planned changes; run `npm run lint` and `npm run build` again.

Not checkable with the extension: real touch devices and screen readers (only the accessibility tree via `read_page`).

###### Report after checks

What I checked, what I saw, results, what I could not check, console errors/warnings, deviations from this plan, problems found, decisions I made myself.

### Code review

/code-review знайшов три важливі (important) проблеми:

1. `src/components/ShowCard.tsx:34`: довгі назви на картці більше не обрізаються до двох рядків. Причина: назва стала кнопкою (`inline-block`), а `line-clamp-2` на `<h2>` не обрізає текст усередині неї. Рішення: виправити. Зроблено: `line-clamp-2` перенесено з `<h2>` на кнопку.
2. `src/components/ShowDetailsModal.tsx:77`: клік по рамці або смузі прокрутки вікна може його закрити, бо умова `event.target === event.currentTarget` спрацьовує на всій площі `<dialog>`, а рамка і прокрутка належали йому. Рішення: виправити. Зроблено: рамку, фон, тінь і прокрутку перенесено на внутрішню панель; `<dialog>` прозорий, без рамки і власної прокрутки.
3. `src/App.tsx:17`: фокус губиться після закриття, якщо пошук замінив сітку, поки вікно відкрите, бо картка, що відкрила вікно, зникає. Рішення: ти попросив перевірити проблему і запропонувати вирішення; я підтвердив її і запропонував три варіанти; ти вибрав варіант 1 (резервний фокус). Зроблено: якщо елемента, що відкрив вікно, вже немає, фокус іде на картку того самого серіалу (`data-show-id`), а якщо її немає — у поле пошуку.

### After review

- Попросив перевірити останню (третю) знахідку /code-review і запропонувати вирішення.
- Попросив виправити всі три знахідки, для третьої — варіант 1.

### Browser check

- Відкрив `http://localhost:5173`, очистив `localStorage.theme` і перезавантажив сторінку → світла тема, 20 карток, перша «Under the Dome», у кожній картці кнопка з `aria-haspopup="dialog"`.
- Клікнув постер «Under the Dome» → вікно відкрилось з правильними даними, але без відступів: Dev Server не згенерував класи `p-6` і `grid-cols-[auto_1fr]`.
- Перезавантажив сторінку → класів досі немає; у production build вони є.
- Оновив час зміни (`touch`) `src/index.css` і `ShowDetailsModal.tsx` і перезавантажив сторінку → класи з'явились, вікно з відступами.
- Скриптом відкрив усі 20 карток і порівняв з API → 0 розбіжностей у назві, постері, рейтингу, жанрах, даті, статусі, мові, тривалості й описі; HTML-тегів в описі немає.
- Перевірив Glee (`runtime: null`) у тому самому прогоні → «Runtime 60 min» з `averageRuntime`.
- Клікнув картку «Person of Interest» → постер ліворуч, жанри, «Sep 22, 2011», «Ended», «English», «60 min» і опис.
- Клікнув текст опису і постер усередині вікна → вікно не закрилось.
- Клікнув × → вікно закрилось, фокус на картці «Person of Interest», прокрутка сторінки знову дозволена.
- Клікнув «Bitten» і натиснув Esc → вікно закрилось, фокус на «Bitten».
- Клікнув «Arrow» і клікнув по фону → вікно закрилось, фокус на «Arrow».
- Натиснув Tab і Enter → відкрилось «True Detective», фокус на ×.
- Натиснув Tab двічі у вікні → фокус пішов в інтерфейс браузера і повернувся на ×; поле пошуку за вікном не отримує фокус.
- Прочитав дерево доступності через `read_page` → вузол діалогу не показано; через DOM `aria-labelledby` вказує на заголовок «True Detective».
- Скриптом виміряв контраст → перші числа хибні, бо скрипт не читав кольори `oklch`.
- Переміряв контраст через canvas у темній і світлій темі → усі тексти не менше 4.5:1; найнижчі у світлій темі: × 4.76, рейтинг 5.03.
- Клікнув перемикач теми і відкрив «Under the Dome» → вікно в темній темі.
- Тимчасово підмінив `fetch` у сторінці (12 серіалів з порожніми полями), ввів «missingtest» і скриптом відкрив кожну картку → порожні поля сховані; немає `undefined`, `null`, `NaN`, `Invalid Date` і порожніх елементів; без постера «No image», без назви «Untitled».
- Повернув справжній `fetch`, ввів «Breaking Bad» і клікнув першу картку → 8 карток, вікно з даними «Breaking Bad».
- Закрив вікно ×, відкрив іншу картку і натиснув Esc, відкрив ще одну і клікнув по фону → у полі «Breaking Bad», 8 карток, нових запитів до `api.tvmaze.com` немає.
- Клікнув × у полі пошуку → 20 карток, перша «Under the Dome», нового запиту немає.
- Завантажив сторінку в iframe шириною 375 / 768 / 1280 px і скриптом відкрив картку → на 375 px постер над текстом і вікно прокручується всередині, на 768 і 1280 px постер ліворуч, горизонтальної прокрутки немає.
- Скриптом прокрутив сторінку через `scrollBy()` при відкритому вікні → сторінка прокрутилась; перевірка недійсна, бо `scrollBy()` працює і при `overflow: hidden`.
- Прокрутив коліщатком над фоном відкритого вікна → `scrollY` = 0.
- Закрив вікно Esc і прокрутив коліщатком → `scrollY` = 500.
- Прочитав консоль → лише DEBUG-повідомлення Vite, помилок і попереджень немає.
- Клікнув перемикач теми → світла тема, `localStorage.theme` = «light».
- Після /code-review тимчасово підставив довгу назву першій картці → висота заголовка 135 px (6 рядків), кнопка `inline-block`; знахідку 1 підтверджено.
- Клікнув поле пошуку, ввів «bre» і клікнув картку → перший прогін недійсний: вікно вже було відкрите і текст не потрапив у поле; тема була «dark», хоча я лишав «light», причина невідома.
- Клікнув поле пошуку, ввів «bre», одразу клікнув «Under the Dome», чекав 3 с і натиснув Esc → сітка змінилась на 10 результатів (перша «Bref.»), фокус на `BODY`; знахідку 3 підтверджено.
- Клікнув × у полі пошуку → каталог.
- Після виправлень перезавантажив сторінку і підставив довгу назву першій картці → висота 45 px, 2 рядки з «…».
- Тимчасово підмінив `fetch` (серіал з довгим описом), ввів «scrolltest» і клікнув картку → у панелі смуга прокрутки; межі `<dialog>` і панелі однакові; у `<dialog>` рамка 0 і `overflow: visible`.
- Клікнув доріжку смуги прокрутки, стрілку вниз, перетягнув повзунок і клікнув ліву рамку панелі → вікно не закрилось.
- Клікнув по фону → вікно закрилось, фокус на картці «Long summary».
- Повернув справжній `fetch`, очистив поле, ввів «bre», одразу клікнув «Under the Dome», чекав 3 с і натиснув Esc → 10 результатів, фокус у полі пошуку.
- Очистив поле, ввів «dome», одразу клікнув «Under the Dome», чекав 3 с і натиснув Esc → фокус на картці «Under the Dome», четвертій у результатах, рамка фокусу видима.
- Клікнув × у полі пошуку, відкрив «Bitten» і натиснув Esc → фокус на «Bitten».
- Відкрив «Arrow» і клікнув × у вікні → фокус на «Arrow», 20 карток.
- Тимчасово зняв клас `dark` і скриптом відкрив «Person of Interest» → біла панель з рамкою slate-200, фон `<dialog>` прозорий.
- Натиснув Esc і повернув збережену тему → темна тема, `localStorage.theme` = «dark».
- Прочитав консоль після виправлень → лише DEBUG-повідомлення Vite, помилок і попереджень немає.

## Deploy

Опублікований сайт: https://lingamol.github.io/Catalog/

Деплой виконує GitHub Actions (`.github/workflows/deploy.yml`) після кожного push або merge у `master`.
