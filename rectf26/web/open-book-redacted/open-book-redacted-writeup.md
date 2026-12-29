# Open Book: Redacted Writeup | ReCTF 2026

Category: Web
Difficulty: Medium

same handbook as plain open book, except compliance got involved this time. so this is a variation of open-book, and honestly i didnt really need ai for this one, i just reused the php://filter idea from the first one and worked around the new filters.

## First look

the home page now tells you the page name is validated against a blocklist and the output runs through a "data-loss filter". the runbook still says the secret lives at `/var/www/flag.php` above the web root.

![redacted home](screenshots/01-home.png)

the router now checks the page name,

```php
if (!is_string($page) || preg_match('#\.\.|/etc|/proc|base64|string\.|dechunk|data:|expect://#i', $page))
```

and after the include, it scrubs the body,

```php
$body = preg_replace('/rectf26\{[^}]*\}/', 'rectf26{redacted}', $body);
```

so two walls now, a blocklist on the input and a regex that redacts the flag on the way out.

## Trying the old trick

`../` is in the blocklist, but absolute paths are not, so `page=/var/www/flag` still includes `/var/www/flag.php` just fine. problem is, it executes and the output gets rewritten to `rectf26{redacted}`. useless.

![redacted output](screenshots/02-redacted.png)

and the `base64` filter is dead too, `base64` is right there in the blocklist, so `convert.base64-encode` is out. but here's the gap, `convert.iconv` is not on the list. and that one's just as good.

## Iconv filter

the data-loss regex only redacts a literal `rectf26{...}` in the body. so if i make the output not look like that literal string, the regex has nothing to grab. iconv lets me re-encode the file's bytes into something like UTF-16, which scrambles the ascii enough that `rectf26{` never appears as a plain run of bytes,

```
http://localhost:8081/?page=php://filter/convert.iconv.UTF-8.UTF-16/resource=/var/www/flag
```

the router appends `.php` so it reads `/var/www/flag.php`, hands it back as UTF-16 bytes, and the `preg_replace` sails right over it because there's no literal flag pattern left to match.

![iconv response](screenshots/03-iconv-response.png)

saved the response and decoded it back,

```
$ iconv -f UTF-16 -t UTF-8 out.bin
rectf26{th3_f1lt3r_r3writ3s_wh4t_1t_s33s}
```

and the flag name is exactly the point, the filter only rewrites what it can see, so just make sure it cant see the flag.

```
rectf26{th3_f1lt3r_r3writ3s_wh4t_1t_s33s}
```

## Patching

blocklists are the bug here, both of them. for the input, whitelist the allowed page names instead of blacklisting scary substrings, you'll never enumerate every filter and wrapper php ships with (`convert.iconv` is proof of that). for the output, redacting the flag after the fact is treating the symptom, the real fix is to not let arbitrary files get read and returned in the first place. a redaction regex that works on utf-8 and nothing else was never going to hold.
