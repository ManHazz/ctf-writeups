# Adat Istiadat Raja

**Category:** Reverse Engineering
**Points:** 100
**Flag:** `3108{4d4t_1st14d4t_d1junjung_t1ngg1}`

## Challenge

> Gulungan adat menetapkan tertib istiadat: setiap aturan ada bentuknya, dan setiap bentuk ada tempatnya. Juru adat tidak menyimpan restu di mana-mana, kerana restu itu terbit hanya daripada istiadat yang dilaksana dengan sempurna. Sesiapa yang mengubah kata juru adat tetap tidak beroleh apa-apa, kerana yang menentukan bukan pengakuannya, melainkan tertib itu sendiri.

We are given a single ELF binary `adat` (stripped, PIE, x86-64).

## Initial recon

```
$ file adat
adat: ELF 64-bit LSB pie executable, x86-64, ..., stripped
```

Running it:

```
$ ./adat
=== Adat Istiadat ===
Gulungan adat menetapkan tertib istiadat. Ajukan atur cara.
Bilangan aturan: 16 (nombor 0-255, dipisah ruang)
Atur cara:
```

So it wants **16 numbers (0-255) separated by spaces**. Interesting strings inside:

```
3108{
[*] Restu dikurniakan: %s
[!] Gulungan adat rosak.
[-] Tertib istiadat menyimpang daripada gulungan.
[!] Istiadat tidak sempurna. Majlis dibatalkan.
```

`3108{` is the flag prefix, and `Restu dikurniakan: %s` prints something — presumably the flag.

## Reversing the VM

`objdump -d adat` reveals the whole logic lives in one function (~0x1140–0x148f). The main loop is a **register-based virtual machine** with 8 registers (stored at `rsp+0x10`..`rsp+0x2c`, one dword each) and 8-byte instructions:

```
byte[0]      = opcode
byte[1] & 7  = a (destination register index)
byte[2] & 7  = b (source register index, if any)
byte[3]      = padding
byte[4..8]   = imm32 (little-endian)
```

The dispatcher chain (`cmp $0xXX,%dil / je / jbe / ja`) gives us the opcode table:

| Opcode | Semantics |
|--------|-----------|
| `0x1a` | `reg[a] = imm32` (MOV imm) |
| `0x2b` | `reg[a] = input[imm & 0xF]` (LOAD input byte) |
| `0x3c` | `reg[a] += reg[b]` |
| `0x4d` | `reg[a] -= reg[b]` |
| `0x5e` | `reg[a] ^= reg[b]` |
| `0x6f` | `reg[a] = rol32(reg[a], imm)` |
| `0x7a` | `reg[a] *= imm32` |
| `0x8b` | `esi |= (reg[a] ^ imm32)` (halt-check accumulator) |
| `0x9c` | `rbp = rbp*33 + reg[a]` (polynomial hash) |
| `0xbe` | `reg[a] += imm32` |
| `0xcf` | `reg[a] = reg[b]` |
| `0xad` | HALT: if `esi != 0` print "Gulungan adat rosak", then jump to output |

The VM initialises `rbp = 0x1b0d5eeda1ad1707` (the hash accumulator) and the bytecode lives at `.rodata + 0x21c0`.

## Bytecode structure

Extracting the bytecode reveals a clean repeating pattern — one block per input byte:

```
LOAD  reg[0] = input[i]
HASH  rbp = rbp*33 + reg[0]
MUL   reg[0] *= mul[i]
XOR   reg[0] ^= reg[1]        ; reg[1] carries the previous block's result
ROL   reg[0] = rol32(reg[0], rot[i])
ADD   reg[0] += add[i]
CHECK esi |= reg[0] ^ exp[i]  ; must be zero for esi to stay clean
MOV   reg[1] = reg[0]         ; chain into next block
```

Block 0 additionally seeds `reg[1] = 0x5a1ad107` beforehand. The very last instruction is `HALT` (`0xad`).

## The output stage

After HALT, regardless of `esi`, the binary:

1. Seeds a **splitmix64** with the final `rbp`.
2. Generates 37 bytes, XORing each against a table at `.rodata + 0x2180`.
3. `memcmp` the first 5 bytes against the literal `"3108{"`.
4. If they match, prints `[*] Restu dikurniakan: <buffer>`.

So the flag is only ever printed when the input produces a `rbp` whose splitmix64 stream begins with `3108{`. Since `rbp` depends deterministically on the input bytes, there is a **unique** input that both (a) satisfies all the check constants and (b) produces the correct seed.

## Solving

Each per-block transform is fully invertible:

- `mul[i]` is odd → has a modular inverse mod 2³².
- `xor`, `rol`, `add` are all trivially reversible.

Given the chain, we can walk forward from block 0 (where `prev = 0x5a1ad107`), and for each block use `prev = exp[i-1]`:

```python
x = exp[i]
x = (x - add[i])          & 0xFFFFFFFF
x = ror32(x, rot[i])
x ^= prev                  # prev = 0x5a1ad107 for i=0, else exp[i-1]
x = (x * modinv(mul[i]))  & 0xFFFFFFFF
input[i] = x               # must be 0..255
```

Extracted constants (mul, rot, add, exp) per block:

| i  | mul     | rot | add        | exp        |
|----|---------|-----|------------|------------|
| 0  | 0x86bb  | 30  | 0x6b8a036d | 0x82119ed2 |
| 1  | 0x7427  | 17  | 0x1f8d52bb | 0xa4dc56dc |
| 2  | 0xece7  | 26  | 0x48cc24f5 | 0x7f5f8da7 |
| 3  | 0xf673  | 6   | 0xa7ec75ad | 0x7fcb6acc |
| 4  | 0x7c87  | 18  | 0x245b00a8 | 0x16bcffe2 |
| 5  | 0x5ea9  | 16  | 0x7b0786dd | 0xa1b69d9a |
| 6  | 0x26a5  | 12  | 0xa9033bd3 | 0xf6e655ee |
| 7  | 0x888b  | 19  | 0xcee56ab2 | 0x7e5d21e4 |
| 8  | 0x01a5  | 22  | 0x68a9ae32 | 0x9bc9457d |
| 9  | 0x8dff  | 27  | 0xe5b5e445 | 0x02942739 |
| 10 | 0xd55f  | 23  | 0x2018a4f6 | 0x2599f4bc |
| 11 | 0xb177  | 11  | 0xe0a9d3cb | 0xcf8d84f7 |
| 12 | 0xcec5  | 29  | 0x03a1004f | 0x1d91ad1f |
| 13 | 0x7d51  | 30  | 0x1644fc24 | 0xdda9123a |
| 14 | 0x463b  | 2   | 0x8f8fe501 | 0x0639f018 |
| 15 | 0x3ded  | 22  | 0x6e26020d | 0x44a790f3 |

### Solver

```python
MASK = 0xFFFFFFFF

def ror32(x, n): n &= 31; return ((x >> n) | (x << (32 - n))) & MASK

def ext_gcd(a, b):
    if b == 0: return (a, 1, 0)
    g, x1, y1 = ext_gcd(b, a % b)
    return (g, y1, x1 - (a // b) * y1)

def modinv(a, m=1 << 32):
    g, x, _ = ext_gcd(a % m, m); assert g == 1; return x % m

blocks = [
    (0x86bb, 30, 0x6b8a036d, 0x82119ed2),
    (0x7427, 17, 0x1f8d52bb, 0xa4dc56dc),
    (0xece7, 26, 0x48cc24f5, 0x7f5f8da7),
    (0xf673,  6, 0xa7ec75ad, 0x7fcb6acc),
    (0x7c87, 18, 0x245b00a8, 0x16bcffe2),
    (0x5ea9, 16, 0x7b0786dd, 0xa1b69d9a),
    (0x26a5, 12, 0xa9033bd3, 0xf6e655ee),
    (0x888b, 19, 0xcee56ab2, 0x7e5d21e4),
    (0x01a5, 22, 0x68a9ae32, 0x9bc9457d),
    (0x8dff, 27, 0xe5b5e445, 0x02942739),
    (0xd55f, 23, 0x2018a4f6, 0x2599f4bc),
    (0xb177, 11, 0xe0a9d3cb, 0xcf8d84f7),
    (0xcec5, 29, 0x03a1004f, 0x1d91ad1f),
    (0x7d51, 30, 0x1644fc24, 0xdda9123a),
    (0x463b,  2, 0x8f8fe501, 0x0639f018),
    (0x3ded, 22, 0x6e26020d, 0x44a790f3),
]

prev, inputs = 0x5a1ad107, []
for mul, rot, add, exp in blocks:
    x = (exp - add) & MASK
    x = ror32(x, rot) ^ prev
    x = (x * modinv(mul)) & MASK
    inputs.append(x)
    prev = exp

print(' '.join(str(b) for b in inputs))
```

Output:

```
9 3 7 1 12 5 15 0 8 2 14 6 11 4 13 10
```

Every value cleanly lands in `0..15` — a **permutation of 0–15**. Very fitting for the "tertib istiadat" (order of ceremony) flavour text: the adat only grants restu when its rules are performed in the correct order.

## Getting the flag

```
$ echo "9 3 7 1 12 5 15 0 8 2 14 6 11 4 13 10" | ./adat
=== Adat Istiadat ===
Gulungan adat menetapkan tertib istiadat. Ajukan atur cara.
Bilangan aturan: 16 (nombor 0-255, dipisah ruang)
Atur cara: [*] Restu dikurniakan: 3108{4d4t_1st14d4t_d1junjung_t1ngg1}
```

**Flag:** `3108{4d4t_1st14d4t_d1junjung_t1ngg1}`

## Notes

- The `esi != 0` path only prints `Gulungan adat rosak` and *still* proceeds to the output stage — but with the wrong `rbp` seed, the `memcmp("3108{", ...)` fails and you get `menyimpang daripada gulungan` instead. The XOR checks are effectively redundant *if* your solver derives `rbp` correctly (which it does, since satisfying the checks pins down the input which pins down `rbp`).
- The polynomial hash constant `0x1b0d5eeda1ad1707` and multiplier `33` are just a DJB2-style rolling hash; the real crypto is splitmix64 keyed by whatever `rbp` becomes after all 16 rounds.
- Because the per-block transform is bijective, there's exactly one valid 16-byte input — no brute force needed.
