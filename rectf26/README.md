# ReCTF 2026

Web challenges from RE:UN10N CTF 2026, run against local docker instances (ports 8080–8111). Flag format `rectf26{...}`.

| Category | Challenge | Points | Core vuln | Writeup |
|---|---|---|---|---|
| Web | Portal | 500 | Unsigned base64 JSON session cookie — flip `role` to `admin` | [web/portal](web/portal/portal-writeup.md) |
| Web | Staff Desk | 500 | Login SQL injection (`admin'--`) skips the random admin password | [web/staff-desk](web/staff-desk/staff-desk-writeup.md) |
| Web | Status Desk | 500 | Leftover `/old/config.php.bak` leaks the staff token | [web/status-desk](web/status-desk/status-desk-writeup.md) |
| Web | Open Book | 500 | `include $page . '.php'` + `php://filter` base64 source read | [web/open-book](web/open-book/open-book-writeup.md) |
| Web | Open Book: Redacted | 500 | Blocklist misses `convert.iconv` — iconv filter dodges the flag redaction regex | [web/open-book-redacted](web/open-book-redacted/open-book-redacted-writeup.md) |
| Web | Open Book: Veil | 500 | iconv source leak → ops token → `<?=` short tag note → include it through the router | [web/open-book-veil](web/open-book-veil/open-book-veil-writeup.md) |
| Web | Notebox | 500 | Second-order `unserialize()` via `Draft::__wakeup` → `Theme::__destruct` writes a webshell into `/cache` | [web/notebox](web/notebox/notebox-writeup.md) |
| Web | Metadata Uploader | 500 | Unauthenticated upload + `FILENAME` path traversal → PHP webshell | [web/metadata-uploader](web/metadata-uploader/metadata-uploader-writeup.md) |
| Web | Paperdesk | 500 | Blade `@php` compiles and evals operator markup → `system('cat /app/.env')` | [web/paperdesk](web/paperdesk/paperdesk-writeup.md) |
| Web | Forms Desk | 500 | Raw `criteria[where]` SQL in the unpatched `search` controller → UNION SQLi | [web/forms-desk](web/forms-desk/forms-desk-writeup.md) |
| Web | flowbench | 500 | Code validation `exec()`s the script — bypass token blocklist with `__builtins__.open` | [web/flowbench](web/flowbench/flowbench-writeup.md) |
| Web | atlas | 500 | `x-middleware-subrequest` middleware bypass (CVE-2025-29927) + `X-Forwarded-For: 127.0.0.1` | [web/atlas](web/atlas/atlas-writeup.md) |
| Web | Gateway | 500 | Malformed login memory overread leaks admin `NSC_AAA` token + tenant scope bypass | [web/gateway](web/gateway/gateway-writeup.md) |
| Web | sso-gateway | 500 | SAML XSW — parser differential (signature verifies `a1`, identity takes the last NameID) | [web/sso-gateway](web/sso-gateway/sso-gateway-writeup.md) |
| Web | Kestrel (boss) | 500 | `ORDER BY` SQLi error leak → `lo_export` config overwrite → `ssl_passphrase_command` RCE → docker.sock → host flag | [web/kestrel](web/kestrel/kestrel-writeup.md) |

[Back to all CTFs](../README.md)
