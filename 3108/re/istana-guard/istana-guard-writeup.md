# Istana Guard — Writeup

- **Category:** Reverse Engineering
- **Points:** 100
- **File:** `IstanaGuard.exe`

## Description

> Sistem akses istana Istana Besar Seri Menanti menggunakan perisian sistem yang menyembunyikan kata laluan berdasarkan sistem memory.

## Recon

```sh
$ file IstanaGuard.exe
IstanaGuard.exe: PE32+ executable for MS Windows 6.00 (console),
                 x86-64 Mono/.Net assembly, 2 sections
```

A 64-bit .NET Framework 4.7.2 assembly. The PDB path even leaks the author:

```
C:\Users\adleman\source\repos\IstanaGuard\obj\x64\Release\IstanaGuard.pdb
```

`strings` on the raw file only shows the metadata table names (`Program`, `Main`,
`MaterialiseFlag`, `IsDebuggerPresent`, `kernel32.dll`, ...). Nothing that looks
like a flag. Two names are interesting:

- `MaterialiseFlag` — a method that presumably builds the flag at runtime.
- `IsDebuggerPresent` from `kernel32.dll` — an anti-debug (or, as we'll see,
  *pro*-debug) check.

## The trick — UTF-16 user strings

.NET stores string literals in the `#US` (User Strings) heap as **UTF-16 LE**,
so ASCII `strings` misses them. Re-run with the little-endian flag:

```sh
$ strings -e l IstanaGuard.exe
p.#y.+
.Cy.K
3108{
n3g3r1_
s3mb1l4n_
d4rul_
khusus_
d3bugg3r_
c4nt_
h1d3_m3
3108 CTF - Istana Guard
==============================================
  Istana Seri Menanti Access Terminal v1.0
  Yang Dipertuan Besar Negeri Sembilan
[!] A debugger has been detected!
[!] The Royal Guard has been alerted...
[!] But the seal is already on your desk.
[*] No debugger detected.
Press any key to exit...
```

The flag is split into fragments so it can't be grepped as a whole string:

```
3108{  n3g3r1_  s3mb1l4n_  d4rul_  khusus_  d3bugg3r_  c4nt_  h1d3_m3
```

A quick check confirms the closing `}` is stored as its own literal
immediately after `h1d3_m3` in the heap:

```py
data = open('IstanaGuard.exe','rb').read()
i = data.find('h1d3_m3'.encode('utf-16le'))
print(data[i-4:i+40].decode('utf-16le', 'ignore'))
# _ༀh1d3_m3̀}⼀3108 CTF - ...
```

## The logic inversion

The output banner reads:

```
[!] A debugger has been detected!
[!] The Royal Guard has been alerted...
[!] But the seal is already on your desk.
```

Normally anti-debug bails out when a debugger is attached. Here the wording
("the seal is already on your desk") tells you the opposite: `MaterialiseFlag`
is called **only when `IsDebuggerPresent` returns true**. Run naked and you get
`[*] No debugger detected.` — the fragments never get concatenated.

Since we already recovered the fragments from the `#US` heap, we don't actually
need to attach a debugger. Concatenating them in source order yields the flag.

## Flag

```
3108{n3g3r1_s3mb1l4n_d4rul_khusus_d3bugg3r_c4nt_h1d3_m3}
```

("Negeri Sembilan Darul Khusus" is the official title of the state whose
ruler is the Yang Dipertuan Besar — matching the challenge theme.)

## Takeaways

- On .NET binaries, always run `strings -e l` (UTF-16 LE) in addition to plain
  `strings`. The `#US` heap is where every string literal lives.
- `MaterialiseFlag` + `IsDebuggerPresent` is a strong hint that the check has
  been inverted — the flag ships in the binary, gated on the debugger flag.
- Splitting a flag into many small literals is a cheap trick to defeat a
  single `grep`, but the fragments are still adjacent in the heap.
