# HackMyVM

Boot2root boxes, recon through root. Grouped by difficulty.

| Box | Difficulty | Core vuln | Writeup |
|---|---|---|---|
| Artig | Easy | WordPress plugin LFI (CVE-2018-7422) + credential-reuse chain + tar wildcard privesc | [Easy/Artig](Easy/Artig/artig-writeup.md) |
| Baby | Easy | File manager upload RCE + password reuse (`root`) + sudo `wc --files0-from` file read | [Easy/Baby](Easy/Baby/baby-writeup.md) |
| Bonjour | Easy | mDNS TXT-record credential leak + capability-based privesc | [Easy/Bonjour](Easy/Bonjour/bonjour-writeup.md) |
| Fuxa | Easy | JWT auth bypass (CVE) + command injection + git-blob key extraction | [Easy/Fuxa](Easy/Fuxa/fuxa-writeup.md) |
| Longshao | Easy | Source-code cred leak + hydra pivot + sudo script logic flaw + custom SUID binary + filtered-eval tokenization bypass | [Easy/Longshao](Easy/Longshao/longshao-writeup.md) |
| Rooted | Easy | UPnP/SSDP device-description credential leak + SUID binary executing arbitrary programs as root | [Easy/Rooted](Easy/Rooted/rooted-writeup.md) |
| Yuan114 | Easy | Read-only LFI + `/proc` credential leak + sudo script logic flaw | [Easy/Yuan114](Easy/Yuan114/yuan114-writeup.md) |

[Back to all CTFs](../README.md)
