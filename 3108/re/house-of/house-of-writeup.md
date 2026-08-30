# House of — Writeup

- **Category:** Reverse Engineering
- **Points:** 100
- **Description:** *Semuanya bermula dengan langkah PERTAMA.* ("Everything starts with the FIRST step.")
- **File:** `house-of.exe`
- **Flag:** `3108{HOUSE_OF_JAMALULLAIL}`

## TL;DR
The flag is stored as a plaintext ASCII string in the binary's `.rdata` section and is not referenced by any code. `strings house-of.exe` reveals it directly. The hint "*langkah PERTAMA*" ("first step") points to the very first step of any RE workflow: dumping strings.

## Recon
```
$ file house-of.exe
house-of.exe: PE32+ executable for MS Windows 5.02 (console), x86-64
              (stripped to external PDB), 10 sections
```

64-bit Windows console app, symbols stripped, no packer.

## Step 1 — strings
```
$ strings -a -n 6 house-of.exe
...
whatsthepassword:
secret123
Access Granted!
Wrong Password!
3108{HOUSE_OF_JAMALULLAIL}
...
```

Five interesting strings jump out — the prompt, a hardcoded password, two result messages, and what looks like the flag.

At this point the challenge is effectively over, but it's worth confirming whether the flag is a decoy that gets transformed, or truly the plaintext flag.

## Step 2 — locate the strings in the PE
Get file offsets of each candidate string:
```
$ grep -abo "whatsthepassword\|secret123\|Access Granted\|Wrong Password\|HOUSE_OF_JAMALULLAIL\|3108{" house-of.exe
7680:whatsthepassword
7704:secret123
7714:Access Granted
7730:Wrong Password
7746:3108{
7751:HOUSE_OF_JAMALULLAIL
```

Map file offsets to virtual addresses using the section table:
```
$ objdump -h house-of.exe
...
  2 .rdata  00000568  0000000140004000  ...  File off 00001e00
```

So `.rdata` maps file `0x1e00` → VA `0x140004000`. The strings live at:

| String | VA |
|---|---|
| `whatsthepassword: ` | `0x140004000` |
| `%s` (scanf fmt) | `0x140004013` |
| `secret123` | `0x140004018` |
| `Access Granted!` | `0x140004022` |
| `Wrong Password!` | `0x140004032` |
| `3108{HOUSE_OF_JAMALULLAIL}` | `0x140004042` |

## Step 3 — check who references what
Grep the disassembly for LEA references into `.rdata`:
```
$ objdump -d -M intel house-of.exe | grep '0x14000400\|0x14000401\|0x14000402\|0x14000403\|0x14000404'
140002769:  lea rcx,[rip+0x1890]  # 0x140004000   "whatsthepassword: "
14000277a:  lea rcx,[rip+0x1892]  # 0x140004013   "%s"
14000278f:  lea rdx,[rip+0x1882]  # 0x140004018   "secret123"
14000279b:  lea rcx,[rip+0x1880]  # 0x140004022   "Access Granted!"
1400027a6:  lea rcx,[rip+0x1885]  # 0x140004032   "Wrong Password!"
```

Note what's **missing**: `0x140004042` — the flag string — is **never referenced by any code**.

## Step 4 — read the main routine

At `0x140002760`:

```asm
140002760:  sub  rsp,0x68
140002764:  call 0x140001580             ; setup / io init
140002769:  lea  rcx,[rip+0x1890]        ; "whatsthepassword: "
140002770:  call 0x1400024e0             ; printf
140002775:  lea  rdx,[rsp+0x20]          ; input buffer
14000277a:  lea  rcx,[rip+0x1892]        ; "%s"
140002781:  call 0x140002490             ; scanf
140002786:  dec  eax                     ; scanf return - 1
140002788:  jne  0x1400027b2             ; if scanf != 1, bail
14000278a:  lea  rcx,[rsp+0x20]          ; input
14000278f:  lea  rdx,[rip+0x1882]        ; "secret123"
140002796:  call 0x140002650             ; strcmp
14000279b:  lea  rcx,[rip+0x1880]        ; "Access Granted!"
1400027a2:  test eax,eax
1400027a4:  je   0x1400027ad             ; if match, jump past next lea
1400027a6:  lea  rcx,[rip+0x1885]        ; "Wrong Password!"
1400027ad:  call 0x140002698             ; printf(result)
1400027b2:  xor  eax,eax
1400027b4:  add  rsp,0x68
1400027b8:  ret
```

Equivalent C:
```c
int main(void) {
    char buf[64];
    printf("whatsthepassword: ");
    if (scanf("%s", buf) != 1) return 0;
    puts(strcmp(buf, "secret123") == 0 ? "Access Granted!" : "Wrong Password!");
    return 0;
}
```

The "Access Granted" path just prints a string — **it never touches the flag**. The flag is dead data compiled into `.rdata`, put there so it shows up in `strings`.

## The theme
- Challenge category is **"House of"** — a nod to the classic heap-exploit family (*House of Force, House of Spirit, House of Orange*, ...), which lures RE folks into looking for something complicated.
- The real House of is **[Jamalullail](https://en.wikipedia.org/wiki/Jamalullail_(Perlis))**, the royal house of Perlis — a real Malaysian *House of*.
- *"Semuanya bermula dengan langkah PERTAMA"* — the **first step** of RE is `strings`. That's the whole puzzle.

## Flag
```
3108{HOUSE_OF_JAMALULLAIL}
```
