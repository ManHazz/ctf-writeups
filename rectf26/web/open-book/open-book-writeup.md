# Open Book Writeup

*web: medium*

## 1. Initial Recon

operator handbook. pages are served with `?page=...` and the home links point to `/?page=pages/home`, `/?page=pages/runbook` etc.

the runbook tells us the layout:

```
Portal: /var/www/html
Pages: /var/www/html/pages
Secrets: /var/www/flag.php — one directory above the web root
```

and it says the health endpoint reads the secrets file directly, the portal never includes it.

![handbook home](screenshots/01-home.png)

## 2. Router Behaviour

the router is basically:

```php
include $page . '.php';
```

no blocklist on this one (the other open book variants added filters). so we control the include path.

tried `?page=../flag` and got "Access denied." so the include did happen, we reached `/var/www/flag.php`, but that file runs its own code, sets 403 and prints access denied. the actual flag is a php variable inside it, so we need the source, not the execution.

![access denied](screenshots/02-access-denied.png)

## 3. Stream Wrapper

since the router appends `.php` to whatever we give it, we can use `php://filter` so the file is read as a stream instead of being executed. the `.php` suffix just gets appended to the resource path.

```
http://localhost:8080/?page=php://filter/convert.base64-encode/resource=/var/www/flag
```

![base64 source of flag.php](screenshots/03-base64-source.png)

this reads `/var/www/flag.php` as base64 of its source. decoded it:

```php
$FLAG = 'rectf26{stream_wr4pp3rs_byp4ss_th3_suff1x}';
```

the flag name is literally the hint, the stream wrapper bypasses the suffix the router adds.

```
rectf26{stream_wr4pp3rs_byp4ss_th3_suff1x}
```
