# Risalah Istana Anak Bukit — Writeup

**Category:** Forensics
**Points:** 500
**Flag:** `3108{ALMARHUM_SULTAN_ABDUL_HALIM_MU'ADZAM_SHAH}`

## Description

> Risalah istana anak bukit telah di kawasan sekitar istana. Namun risalah tersebut
> bukan sebarang risalah. Sudah ramai yang cuba untuk tafsirkan risalah tersebut
> namun gagal dan ade sebahgiannya tidak mampu buka risalah tersebut. Adakah anda
> calon yang mampu membuka risalah tersebut.

Given files:

- `surat.log` — ~2000 lines of a Sandia Thunderbird supercomputer syslog
- `wordlist_5k.txt` — 5 000 candidate passwords (released as a hint)

The description drops two clues in Malay:

- *"ramai yang cuba tafsirkan… namun gagal"* → **decoding** the leaflet
- *"ada sebahagiannya tidak mampu buka"* → **opening** the leaflet

So the challenge has two layers: get to the file, then decode its contents.

## Stage 1 — Find the hidden link in the log

`surat.log` looks like an ordinary Thunderbird log (crond, ntpd, sendmail,
gmetad, ib\_sm, ACPI boot spam). Grepping for anything with a domain in it
immediately surfaces the anomaly:

```console
$ grep -nE '\.(com|net|org|io|my)' surat.log
1593:- 1131567095 2005.11.09 dadmin1 Nov  9 12:11:35 src@dadmin1 sendmail[27337]: jA9JBXVI027337:
      from=root, size=1597080, class=0, nrcpts=1, msgid=<200511091911.jA9JBXVI027337@dadmin1>,
      relay=#7#@https://docs.google.com/document/d/1feU1iiluZimWSzJlA9Np43k1hnamxMjN/edit?usp=drive_link&ouid=116170083263065474247&rtpof=true&sd=true
```

Every other sendmail line in the log uses `relay=#7#@localhost` — this one hides
a Google Drive URL in the `relay=` field.

Downloading the file (needs `confirm=t` because Drive flags it as an encrypted
archive it can't virus-scan):

```console
$ curl -sL -o risalah.docx \
    "https://drive.usercontent.google.com/download?id=1feU1iiluZimWSzJlA9Np43k1hnamxMjN&export=download&confirm=t"
$ file risalah.docx
risalah.docx: CDFV2 Encrypted
```

`Risalah Istana Anak Bukit.docx` — Office 2007 with encryption enabled.

## Stage 2 — Crack the docx password

Extract the John/Hashcat-format hash:

```console
$ office2john risalah.docx
risalah.docx:$office$*2007*20*128*16*08d124b5112efc45cdfefa30d98e6d23*f939b61cac62e50e7b900bd03701a951*30b9aeb53f2091ce710eb8d896ecddf0348f59d5
```

Plain rockyou (14M) exhausts with no hit, and no obvious in-log token works
either. This is where the released `wordlist_5k.txt` hint comes in — it's a
targeted list of Malay-flavoured passwords (`Cinta007`, `pahang@`,
`selangor-12345`, `a6_123`, …). Run it through hashcat mode `9400` (Office
2007):

```console
$ cut -d: -f2 hash > hash.only
$ hashcat -m 9400 hash.only wordlist_5k.txt
...
Status...........: Cracked
$office$*2007*20*128*16*08d124...:a6_123
```

Password: **`a6_123`**.

## Stage 3 — Open the docx and decode the text

```python
import msoffcrypto
with open('risalah.docx','rb') as f:
    of = msoffcrypto.OfficeFile(f)
    of.load_key(password='a6_123')
    with open('risalah_dec.docx','wb') as out:
        of.decrypt(out)
```

Extracting `word/document.xml` shows the doc is full of exotic symbols like
`⏃⌰⋔⏃⍀⊑⎍⋔`, `⌇⎍⌰⏁⏃⋏`, and — crucially — ends with `⎎⌰⏃☌{ … }`.

That `⎎⌰⏃☌{…}` pattern gives it away: `F L A G { … }` in the **Standard
Galactic Alphabet** (the Minecraft enchanting-table cipher). The characters are
regular Latin letters displayed through a symbol font, so the substitution is a
simple A–Z table.

```python
import re, subprocess

sga = dict(zip(
    '⏃⏚☊⎅⟒⎎☌⊑⟟⟊☍⌰⋔⋏⍜⌿⑁⍀⌇⏁⎍⎐⍙⌖⊬⋉',
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
))

xml = subprocess.check_output(
    ['unzip','-p','risalah_dec.docx','word/document.xml']
).decode()
text = ''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', xml))
text = text.replace('&apos;', "'")
print(''.join(sga.get(c, c) for c in text))
```

Output (excerpt + flag):

```
ISTANA ANAK BUKIT: MERCU TANDA KEDAULATAN KESULTANAN KEDAH
ISTANA ANAK BUKIT MERUPAKAN SALAH SATU LAMBANG KEMEGAHAN, KEDAULATAN,
DAN WARISAN SEJARAH YANG AMAT PENTING BAGI NEGERI KEDAH DARUL AMAN...
...
FLAG{ALMARHUM_SULTAN_ABDUL_HALIM_MU'ADZAM_SHAH}
```

## Flag

```
3108{ALMARHUM_SULTAN_ABDUL_HALIM_MU'ADZAM_SHAH}
```

## Recap

1. **Log stego** — one injected sendmail line hides a Google Drive URL in `relay=`.
2. **Encrypted docx** — download the `.docx`, extract the Office-2007 hash with `office2john`, crack it against the provided `wordlist_5k.txt` → `a6_123`.
3. **Cipher font** — the plaintext is written in Latin letters styled with a Standard Galactic Alphabet font; substitute A–Z to reveal a Malay essay about Istana Anak Bukit ending in the flag.

## Tools

- `curl` — pull the file off Drive with `confirm=t`
- `office2john`, `hashcat -m 9400` — Office 2007 password recovery
- `msoffcrypto-tool` — decrypt the docx once the password is known
- `unzip` + a bit of Python — pull `word/document.xml` and apply the SGA substitution
