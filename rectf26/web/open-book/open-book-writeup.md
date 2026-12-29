# Open Book Writeup | ReCTF 2026

Category: Web
Difficulty: Medium

Open Book is an "operator handbook", a little docs portal. this is the plain version of the challenge, there are a few nastier variants (redacted and veil) that bolt filters on top, but this one is the clean starting point and a nice intro to php stream wrappers.

## First look

pages are served with `?page=...` and the nav links point at `/?page=pages/home`, `/?page=pages/runbook` and so on. so the page name goes into some kind of include.

the runbook page straight up tells us the layout,

```
Portal: /var/www/html
Pages: /var/www/html/pages
Secrets: /var/www/flag.php — one directory above the web root
```

and it mentions that the health endpoint reads the secrets file directly, the portal itself never includes it.

![handbook home](screenshots/01-home.png)

so the flag is in `/var/www/flag.php`, which is above the web root and not meant to be reachable through the normal page flow. the portal is basically,

```php
include $page . '.php';
```

no blocklist on this variant (the other open book ones add one), so we fully control the include path.

## Trying the obvious

first thing i tried was just reaching the file with traversal,

```
?page=../flag
```

and got `Access denied.` back.

![access denied](screenshots/02-access-denied.png)

which is actually good news, it means the include happened and we did reach `/var/www/flag.php`, but that file runs its own code, sets a 403 and prints "access denied". the flag is a php variable inside it, so executing it gives me nothing. i need the source of the file, not the result of running it.

## Stream wrapper

this is the classic php://filter move. since the router appends `.php` and then includes, i can hand it a `php://filter` resource so the file gets read as a stream and base64-encoded instead of executed. the `.php` suffix just gets tacked onto the end of the resource path, which is fine.

```
http://localhost:8080/?page=php://filter/convert.base64-encode/resource=/var/www/flag
```

![base64 source of flag.php](screenshots/03-base64-source.png)

that gives me `/var/www/flag.php` as a base64 blob of its own source. decoded it,

```php
$FLAG = 'rectf26{stream_wr4pp3rs_byp4ss_th3_suff1x}';
```

and the flag name is literally the lesson, the stream wrapper bypasses the `.php` suffix the router adds on.

```
rectf26{stream_wr4pp3rs_byp4ss_th3_suff1x}
```

## Patching

don't pass user input into `include` at all. map `page` against a fixed whitelist of allowed page names and include only from that list, so `php://`, `../` and friends never reach the include. if you really must build the path, at least strip stream wrappers and resolve/realpath the result back into the pages directory before including. the other variants of this challenge show what happens when you try to patch this with a blocklist instead of a whitelist, spoiler, the blocklist loses.
