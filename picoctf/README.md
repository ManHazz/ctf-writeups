# picoCTF

Individual picoCTF challenges.

| Challenge | Category | Difficulty | Core vuln | Writeup |
|---|---|---|---|---|
| More SQLi | Web | Medium | Login-form SQLi via `UNION SELECT` on `sqlite_master` to enumerate tables and dump the flag row | [web/medium/More SQLi](web/medium/More%20SQLi/writeup/moresqli-writeup.md) |
| No FA | Web | Medium | SHA-256 cred crack + Flask session-cookie decode (zlib+base64) exposing OTP | [web/medium/No FA](web/medium/No%20FA/writeup/nofa-writeup.md) |
| Secret Box | Web | Medium | INSERT-based PostgreSQL SQLi via `\|\|` string concatenation to exfiltrate admin password into own record | [web/medium/Secret Box](web/medium/Secret%20Box/writeup/secretbox-writeup.md) |
| SQL Direct | Web | Medium | Direct psql access — enumerate DBs/tables with `\l \c \dt` and `SELECT * FROM flag` | [web/medium/SQL Direct](web/medium/SQL%20Direct/writeup/sqldirect-writeup.md) |
| SQLiLite | Web | Medium | Classic `' OR '1'='1'--` sqlite login bypass; flag hidden in the DOM | [web/medium/SQLiLite](web/medium/SQLiLite/writeup/sqlilite-writeup.md) |
| Trickster | Web | Medium | Magic-byte + double-extension bypass (`script.png.php`) → PHP webshell in uploads dir | [web/medium/Trickster](web/medium/Trickster/writeup/trickster-writeup.md) |

[Back to all CTFs](../README.md)
