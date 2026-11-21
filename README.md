# CTF Writeups

A collection of CTF and boot2root writeups, recon through root/flag, dead ends included. Mostly HackMyVM boxes and live CTF challenges I've worked through as part of learning pentesting and red teaming.

## Index

### HackMyVM

| Box | Difficulty | Core vuln | Writeup |
|---|---|---|---|
| Artig | Easy | WordPress plugin LFI (CVE-2018-7422) + credential-reuse chain + tar wildcard privesc | [hackmyvm/Easy/Artig](hackmyvm/Easy/Artig/artig-writeup.md) |
| Baby | Easy | File manager upload RCE + password reuse (`root`) + sudo `wc --files0-from` file read | [hackmyvm/Easy/Baby](hackmyvm/Easy/Baby/baby-writeup.md) |
| Bonjour | Easy | mDNS TXT-record credential leak + capability-based privesc | [hackmyvm/Easy/Bonjour](hackmyvm/Easy/Bonjour/bonjour-writeup.md) |
| Fuxa | Easy | JWT auth bypass (CVE) + command injection + git-blob key extraction | [hackmyvm/Easy/Fuxa](hackmyvm/Easy/Fuxa/fuxa-writeup.md) |
| Longshao | Easy | Source-code cred leak + hydra pivot + sudo script logic flaw + custom SUID binary + filtered-eval tokenization bypass | [hackmyvm/Easy/Longshao](hackmyvm/Easy/Longshao/longshao-writeup.md) |
| Rooted | Easy | UPnP/SSDP device-description credential leak + SUID binary executing arbitrary programs as root | [hackmyvm/Easy/Rooted](hackmyvm/Easy/Rooted/rooted-writeup.md) |
| Yuan114 | Easy | Read-only LFI + `/proc` credential leak + sudo script logic flaw | [hackmyvm/Easy/Yuan114](hackmyvm/Easy/Yuan114/yuan114-writeup.md) |

### picoCTF

| Challenge | Category | Difficulty | Core vuln | Writeup |
|---|---|---|---|---|
| More SQLi | Web | Medium | Login-form SQLi via `UNION SELECT` on `sqlite_master` to enumerate tables and dump the flag row | [picoctf/web/medium/More SQLi](picoctf/web/medium/More%20SQLi/writeup/moresqli-writeup.md) |
| No FA | Web | Medium | SHA-256 cred crack + Flask session-cookie decode (zlib+base64) exposing OTP | [picoctf/web/medium/No FA](picoctf/web/medium/No%20FA/writeup/nofa-writeup.md) |
| Secret Box | Web | Medium | INSERT-based PostgreSQL SQLi via `\|\|` string concatenation to exfiltrate admin password into own record | [picoctf/web/medium/Secret Box](picoctf/web/medium/Secret%20Box/writeup/secretbox-writeup.md) |
| SQL Direct | Web | Medium | Direct psql access — enumerate DBs/tables with `\l \c \dt` and `SELECT * FROM flag` | [picoctf/web/medium/SQL Direct](picoctf/web/medium/SQL%20Direct/writeup/sqldirect-writeup.md) |
| SQLiLite | Web | Medium | Classic `' OR '1'='1'--` sqlite login bypass; flag hidden in the DOM | [picoctf/web/medium/SQLiLite](picoctf/web/medium/SQLiLite/writeup/sqlilite-writeup.md) |
| Trickster | Web | Medium | Magic-byte + double-extension bypass (`script.png.php`) → PHP webshell in uploads dir | [picoctf/web/medium/Trickster](picoctf/web/medium/Trickster/writeup/trickster-writeup.md) |

### HackTheBox

| Event | Category | Challenge | Core vuln | Writeup |
|---|---|---|---|---|
| Cyber Apocalypse | Web | Gatery | Signed-cookie verification bypass in a pinned Elysia version | [hackthebox/cyber-apocalypse/web/gatery](hackthebox/cyber-apocalypse/web/gatery/gatery-writeup.md) |

### 3108CTF

Malaysia-themed CTF (Merdeka weekend). Flavor text and challenge names are in Malay; flag format `3108{...}`.

| Category | Challenge | Points | Core vuln | Writeup |
|---|---|---|---|---|
| Crypto | Surat Pahlawan | 100 | Diffie-Hellman with tiny private-key + IV search spaces, all cracked inside a 60 s session window | [3108/crypto/surat-pahlawan](3108/crypto/surat-pahlawan/surat-pahlawan-writeup.md) |
| Crypto | Surat Pertabalan | 100 | Vigenère (key `KERAJAAN`) chained through a macro-laden `.docm` hex tree | [3108/crypto/surat-pertabalan](3108/crypto/surat-pertabalan/surat-pertabalan-writeup.md) |
| Crypto | Warkah Tergulung | 100 | RSA LSB decryption oracle on outer seal + Coppersmith on `e=3` inner seal sharing a 256-bit prefix | [3108/crypto/warkah-tergulung](3108/crypto/warkah-tergulung/warkah-tergulung-writeup.md) |
| Forensics | Risalah Istana Anak Bukit | 500 | Hidden URL buried in a Thunderbird syslog + wordlist-cracked archive password | [3108/forensics/risalah-istana-anak-bukit](3108/forensics/risalah-istana-anak-bukit/risalah-istana-anak-bukit-writeup.md) |
| Misc | Cap Mohor Sembilan Mata | — | Rotating-stencil (grille) cipher over a 6×6 letter grid, rotation count derived from Melaka sultanate trivia | [3108/misc/cap-mohor-sembilan-mata](3108/misc/cap-mohor-sembilan-mata/cap-mohor-sembilan-mata-writeup.md) |
| Misc | Persemadian Seorang Raja | — | Pure OSINT/sejarah — genealogy clues pin Sultan Alauddin Riayat Shah I's burial site | [3108/misc/persemadian-seorang-raja](3108/misc/persemadian-seorang-raja/persemadian-seorang-raja-writeup.md) |
| Misc | Titah Raja | — | Client-side timing bypass — server measures WPM between `/api/start` and `/api/submit`, fire them back-to-back | [3108/misc/titah-raja](3108/misc/titah-raja/titah-raja-writeup.md) |
| Mobile | Bahtera | 100 | Flag stored as two Base64 string constants in `PomodoroViewModel` — static DEX/jadx extraction | [3108/mobile/bahtera](3108/mobile/bahtera/bahtera-writeup.md) |
| Pwn | Cogan Alam | 100 | Adjacent-buffer overflow — writing past the *nama* field clobbers the *darjat* rank | [3108/pwn/cogan-alam](3108/pwn/cogan-alam/cogan-alam-writeup.md) |
| RE | Adat Istiadat Raja | 100 | Stripped PIE ELF taking 16 bytes; constraint-solve the per-byte checks to derive the flag input | [3108/re/adat-istiadat-raja](3108/re/adat-istiadat-raja/adat-istiadat-raja-writeup.md) |
| RE | House Of | 100 | Plaintext flag sitting unreferenced in `.rdata` — `strings` reveals it directly | [3108/re/house-of](3108/re/house-of/house-of-writeup.md) |
| RE | Istana Guard | 100 | .NET assembly hiding `MaterialiseFlag` behind an `IsDebuggerPresent` gate; flip the check or reverse the build logic | [3108/re/istana-guard](3108/re/istana-guard/istana-guard-writeup.md) |
| RE | Kuning Berdaulat | 100 | Un-stripped ELF with AES routines — answer 12 Panji/Jata questions correctly to unlock `flag.txt` | [3108/re/kuning-berdaulat](3108/re/kuning-berdaulat/kuning-berdaulat-writeup.md) |
| Web | Titah Laju 2 | 100 | Python `eval` sandbox behind `/rate` — bypass the character/keyword blocklist to execute arbitrary code | [3108/web/titah-laju-2](3108/web/titah-laju-2/titah-laju-2-writeup.md) |

## About this repo

Every writeup here follows the same shape: recon, the actual attack chain, and a lessons-learned section that keeps dead ends and mistakes in rather than editing them out. The point is to document the real process, not just the clean solve path.

More writeups get added as I work through more boxes and CTFs.
