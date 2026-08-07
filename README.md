# CTF Writeups

A collection of CTF and boot2root writeups, recon through root/flag, dead ends included. Mostly HackMyVM boxes and live CTF challenges I've worked through as part of learning pentesting and red teaming.

## Index

### HackMyVM

| Box | Difficulty | Core vuln | Writeup |
|---|---|---|---|
| Artig | Easy | WordPress plugin LFI (CVE-2018-7422) + credential-reuse chain + tar wildcard privesc | [hackmyvm/Easy/Artig](hackmyvm/Easy/Artig/artig-writeup.md) |
| Bonjour | Easy | mDNS TXT-record credential leak + capability-based privesc | [hackmyvm/Easy/Bonjour](hackmyvm/Easy/Bonjour/bonjour-writeup.md) |
| Fuxa | Easy | JWT auth bypass (CVE) + command injection + git-blob key extraction | [hackmyvm/Easy/Fuxa](hackmyvm/Easy/Fuxa/fuxa-writeup.md) |
| Longshao | Medium | Source-code cred leak + hydra pivot + sudo script logic flaw + custom SUID binary + filtered-eval tokenization bypass | [hackmyvm/Easy/Longshao](hackmyvm/Easy/Longshao/longshao-writeup.md) |
| Rooted | Easy | UPnP/SSDP device-description credential leak + SUID binary executing arbitrary programs as root | [hackmyvm/Easy/Rooted](hackmyvm/Easy/Rooted/rooted-writeup.md) |
| Yuan114 | Easy | Read-only LFI + `/proc` credential leak + sudo script logic flaw | [hackmyvm/Easy/Yuan114](hackmyvm/Easy/Yuan114/yuan114-writeup.md) |

### HackTheBox

| Event | Category | Challenge | Core vuln | Writeup |
|---|---|---|---|---|
| Cyber Apocalypse | Web | Gatery | Signed-cookie verification bypass in a pinned Elysia version | [hackthebox/cyber-apocalypse/web/gatery](hackthebox/cyber-apocalypse/web/gatery/gatery-writeup.md) |

## About this repo

Every writeup here follows the same shape: recon, the actual attack chain, and a lessons-learned section that keeps dead ends and mistakes in rather than editing them out. The point is to document the real process, not just the clean solve path.

More writeups get added as I work through more boxes and CTFs.
