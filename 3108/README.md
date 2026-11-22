# 3108CTF

Malaysia-themed CTF (Merdeka weekend). Flavor text and challenge names are in Malay; flag format `3108{...}`.

| Category | Challenge | Points | Core vuln | Writeup |
|---|---|---|---|---|
| Crypto | Surat Pahlawan | 100 | Diffie-Hellman with tiny private-key + IV search spaces, all cracked inside a 60 s session window | [crypto/surat-pahlawan](crypto/surat-pahlawan/surat-pahlawan-writeup.md) |
| Crypto | Surat Pertabalan | 100 | Vigenère (key `KERAJAAN`) chained through a macro-laden `.docm` hex tree | [crypto/surat-pertabalan](crypto/surat-pertabalan/surat-pertabalan-writeup.md) |
| Crypto | Warkah Tergulung | 100 | RSA LSB decryption oracle on outer seal + Coppersmith on `e=3` inner seal sharing a 256-bit prefix | [crypto/warkah-tergulung](crypto/warkah-tergulung/warkah-tergulung-writeup.md) |
| Forensics | Risalah Istana Anak Bukit | 500 | Hidden URL buried in a Thunderbird syslog + wordlist-cracked archive password | [forensics/risalah-istana-anak-bukit](forensics/risalah-istana-anak-bukit/risalah-istana-anak-bukit-writeup.md) |
| Misc | Cap Mohor Sembilan Mata | — | Rotating-stencil (grille) cipher over a 6×6 letter grid, rotation count derived from Melaka sultanate trivia | [misc/cap-mohor-sembilan-mata](misc/cap-mohor-sembilan-mata/cap-mohor-sembilan-mata-writeup.md) |
| Misc | Persemadian Seorang Raja | — | Pure OSINT/sejarah — genealogy clues pin Sultan Alauddin Riayat Shah I's burial site | [misc/persemadian-seorang-raja](misc/persemadian-seorang-raja/persemadian-seorang-raja-writeup.md) |
| Misc | Titah Raja | — | Client-side timing bypass — server measures WPM between `/api/start` and `/api/submit`, fire them back-to-back | [misc/titah-raja](misc/titah-raja/titah-raja-writeup.md) |
| Mobile | Bahtera | 100 | Flag stored as two Base64 string constants in `PomodoroViewModel` — static DEX/jadx extraction | [mobile/bahtera](mobile/bahtera/bahtera-writeup.md) |
| Pwn | Cogan Alam | 100 | Adjacent-buffer overflow — writing past the *nama* field clobbers the *darjat* rank | [pwn/cogan-alam](pwn/cogan-alam/cogan-alam-writeup.md) |
| RE | Adat Istiadat Raja | 100 | Stripped PIE ELF taking 16 bytes; constraint-solve the per-byte checks to derive the flag input | [re/adat-istiadat-raja](re/adat-istiadat-raja/adat-istiadat-raja-writeup.md) |
| RE | House Of | 100 | Plaintext flag sitting unreferenced in `.rdata` — `strings` reveals it directly | [re/house-of](re/house-of/house-of-writeup.md) |
| RE | Istana Guard | 100 | .NET assembly hiding `MaterialiseFlag` behind an `IsDebuggerPresent` gate; flip the check or reverse the build logic | [re/istana-guard](re/istana-guard/istana-guard-writeup.md) |
| RE | Kuning Berdaulat | 100 | Un-stripped ELF with AES routines — answer 12 Panji/Jata questions correctly to unlock `flag.txt` | [re/kuning-berdaulat](re/kuning-berdaulat/kuning-berdaulat-writeup.md) |
| Web | Titah Laju 2 | 100 | Python `eval` sandbox behind `/rate` — bypass the character/keyword blocklist to execute arbitrary code | [web/titah-laju-2](web/titah-laju-2/titah-laju-2-writeup.md) |

[Back to all CTFs](../README.md)
