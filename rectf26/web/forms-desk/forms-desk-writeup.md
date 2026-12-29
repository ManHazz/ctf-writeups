# Forms Desk Writeup | ReCTF 2026

Category: Web
Difficulty: Medium

Forms Desk is an "element console", some internal ticketing thing behind a login. the whole gimmick of this one is in the name of the flag, so i wont spoil it yet, but the short version is someone patched a bug in one place and forgot the other.

## First look

the landing page is a login form at `/?r=login`. nothing to bypass here, the hint page basically hands you the creds, `user=desk` and `pass=desk`. logged in, saved the session cookie, and we land in forms-desk as `operator #1`.

![login required](screenshots/01-login-required.png)

![dashboard](screenshots/02-dashboard.png)

the dashboard has two cards and they are practically begging to be compared,

- **Element index** — "the hardened controller: raw string criteria are dropped before the query is built."
- **Element search** — "the search controller. it accepts the same query surface as the index."

and the search card has a little `unpatched` badge on it. so both controllers take the same input, the index one got hardened to drop raw string criteria, and the search one didnt. that badge is doing a lot of talking.

## Finding the query surface

first thing i did was fuzz the usual parameter names on the search route, `id`, `q`, `search`, `?r=search&id=1`, all of it. nothing. the shared parameter is `criteria`.

threw `?r=search&criteria=1` into the url bar and got,

```
criteria must be an array
```

![criteria must be an array](screenshots/03-criteria-error.png)

so `criteria` is a PHP array, not a string. that tracks with the "raw string criteria are dropped" line, the hardened index throws string criteria away, but search still takes them. tried a few nested rule-object shapes and scalar strings, no luck, but an associative map with a `where` key did the trick,

```
http://localhost:8083/?r=search&criteria[where]=id=1
```

that returned one result, `Vault access request`.

![search with where=id=1](screenshots/04-search-where.png)

so whatever i put in `criteria[where]` goes into the SQL `WHERE` clause.

## Confirming the injection

quick boolean test to see how the value is handled,

```
http://localhost:8083/?r=search&criteria[where]=1=2
```

0 results, as expected. then `1' OR '1'='1` gave a `query error` row instead of results, which means my value is dropped into the query raw, no string wrapping around it. voila, raw sqli straight into the WHERE.

the table shows 3 columns (`ID`, `TITLE`, `STATUS`), so UNION is the move,

```
http://localhost:8083/?r=search&criteria[where]=1=2 UNION SELECT 1,2,3
```

and it reflected `1 | 2 | 3` right back. UNION sqli confirmed, 3 columns.

![union select 1,2,3](screenshots/05-union.png)

## Schema and flag

backend is SQLite (the error messages gave that away earlier), so instead of `information_schema` i dumped `sqlite_master`,

```
http://localhost:8083/?r=search&criteria[where]=1=2 UNION SELECT 1,name,sql FROM sqlite_master WHERE type='table'
```

three tables,

- `entries(id INTEGER PRIMARY KEY, title TEXT, status TEXT)`
- `secrets(name TEXT PRIMARY KEY, value TEXT)`
- `users(id INTEGER PRIMARY KEY, name TEXT, password_hash TEXT)`

`secrets` is obviously the one i want, so i dumped it,

```
http://localhost:8083/?r=search&criteria[where]=1=2 UNION SELECT 1,name,value FROM secrets
```

and there it is.

![flag from secrets table](screenshots/06-flag.png)

```
rectf26{th3_f1x_th4t_m1ss3d_0n3_c0ntr0ll3r}
```

the flag says it all, the fix landed on the index controller and missed the search one. classic.

## Patching

the real fix is to not build the WHERE clause out of raw user input at all, on either controller. use parameterized queries and treat `criteria` as structured data, not a string you paste into SQL. the lesson here is less about the one line and more about the process, if you harden one controller against an input, grep for every other place that takes the same input and harden all of them. patching a shared vuln in one spot and shipping is how you end up with an `unpatched` badge handing someone the flag.
