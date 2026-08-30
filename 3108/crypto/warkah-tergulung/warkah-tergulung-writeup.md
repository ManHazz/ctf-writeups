# Warkah Tergulung — Writeup

- **Category:** Crypto
- **Points:** 100
- **Author:** Qbyy
- **Flag:** `3108{tr3ngg4nu_rsa_c0pp3rsm1th_b78adbeab693fe07a8e01a8e34eea5de}`

## Challenge

> Sepucuk warkah dari istana Terengganu dihantar bermeterai dua lapis: meterai
> luar yang terlepas sedikit rahsia setiap kali anda bertanya, dan meterai
> dalam yang menyimpan isi warkah itu sendiri. Jurutulis istana yakin warkah
> ini tak mungkin dibuka. Buktikan mereka silap.

Connecting to `nc 167.99.71.153 31117` yields:

```
Lapis 1 (meterai): c1 = PREFIX^e1 mod n1        (n1 1024-bit, e1 = 65537)
Lapis 2 (warkah) : c2 = (PREFIX*2^1024 + FLAG)^e2 mod n2   (n2 3072-bit, e2 = 3)

Arahan:  lsb <hex>   -> bit rendah (hex^d1 mod n1)   [oracle]
Kuota 'lsb' = 3000 panggilan/sesi.
```

Two seals share a **256-bit secret `PREFIX`**:

- **Outer seal:** a textbook LSB decryption oracle on `n1`.
- **Inner seal:** an `e = 3` RSA encryption of `PREFIX·2^1024 + FLAG`.

Both layers are independently weak. Chain them.

## Attack 1 — LSB oracle on layer 1 (Bleichenbacher '98)

The oracle `lsb(c) = (c^d mod n1) & 1` leaks one bit of the plaintext. This
is a classic setting: we can recover the whole plaintext with `~log2(n1)`
queries by binary-searching.

**Idea.** Multiplying a ciphertext by `2^e mod n` corresponds to doubling
the plaintext mod `n`. Since `n` is odd, the parity of `2m mod n` tells us
whether `2m < n` (parity 0, `m < n/2`) or `2m ≥ n` (parity 1, `m ≥ n/2`).
Iterate.

```python
lo, hi = Fraction(0), Fraction(n1)
mult  = pow(2, e1, n1)
c     = c1
for _ in range(n1.bit_length()):
    c = (c * mult) % n1
    b = oracle(c)                # send `lsb <hex>`
    mid = (lo + hi) / 2
    if b == 0: hi = mid
    else:      lo = mid
# floor(lo) or ceil(hi)-1 is PREFIX
```

Rational arithmetic (`Fraction`) avoids any rounding drift over 1024
iterations. Verified with `pow(PREFIX, e1, n1) == c1`. Cost: **1024 queries**,
well inside the 3000-call session quota.

Result: 256-bit `PREFIX` recovered exactly.

## Attack 2 — Coppersmith on layer 2 (`e = 3`, known high bits)

With `PREFIX` known, define `A = PREFIX · 2^1024`. The second ciphertext is

$$c_2 \equiv (A + \text{FLAG})^3 \pmod{n_2}$$

Everything except FLAG is known, and FLAG is *small* compared to `n_2`:

- `n2` is 3072 bits, so `n2^(1/3) ≈ 2^1024`.
- Any reasonable flag is `<< 2^1024`.

That's exactly the setting for **Coppersmith's small-roots theorem** on the
polynomial

$$f(x) = (A + x)^3 - c_2 \bmod n_2.$$

FLAG is a root of `f` mod `n2` with `|FLAG| < n2^(1/e) = n2^(1/3)`, so
Coppersmith recovers it.

### Howgrave-Graham construction

Build the lattice basis from polynomials that share FLAG as a root modulo
`n2^m`:

```
g_{i,j}(x) = n2^(m-i) · x^j · f(x)^i   for  0 ≤ i < m,  0 ≤ j < deg f
h_k(x)    = x^k · f(x)^m               for  0 ≤ k < t
```

With `m = 3, t = 1` and `deg f = 3` this is a 10-dimensional lattice. Each
row of the basis matrix stores the coefficients of `g(xX)` (i.e. the
variable is pre-scaled by the bound `X`), so short LLL vectors correspond
to polynomials whose evaluation at FLAG is small enough to force
`Q(FLAG) = 0` over `Z` (Howgrave-Graham's bound).

Run LLL via `fpylll`, take the shortest reduced vector, divide column `j`
by `X^j` to unscale, and factor with SymPy:

```python
from fpylll import IntegerMatrix, LLL
B = IntegerMatrix(nn, dim)
# fill rows with (g_i(xX)) coefficients ...
LLL.reduction(B)
Q = [B[0, j] // X**j for j in range(dim)]      # short polynomial over Z
root = sympy.Poly(reversed(Q), x, domain="ZZ").factor_list()  # pick linear factor
```

`sympy.factor_list` finds the linear factor `(x − FLAG)` cleanly.
Final check: `pow(A + FLAG, 3, n2) == c2`. ✅

## The full solver

Roughly 200 lines of Python (`solve.py`):

1. TCP-connect to the challenge, parse `n1, e1, c1, n2, e2, c2, L` from the banner.
2. Bleichenbacher LSB loop → `PREFIX`.
3. Build the Howgrave-Graham lattice, `LLL.reduction`, factor with SymPy → `FLAG`.
4. `long_to_bytes(FLAG)`.

Dependencies: `pycryptodome`, `fpylll` (needs `cysignals`), `sympy`.

Run:

```
$ python3 solve.py
[+] connecting 167.99.71.153:31117
[+] parsed banner. n1 bits=1024, n2 bits=3072, L=1024
[+] n1 has 1024 bits; running 1024 oracle queries
  step  128: window ~2^895 bits
  ...
  step 1024: window ~2^-1 bits
[+] PREFIX recovered: 0xdf295d153a5511885d4189b859f4f1f117dab98a50c7d85ea79ec47acb30651
[+] LLL on 10x10 lattice
[+] LLL-reduced polynomial has degree 9, top coeff bit-length 1918
[+] FLAG: b'3108{tr3ngg4nu_rsa_c0pp3rsm1th_b78adbeab693fe07a8e01a8e34eea5de}'
```

## Lessons for the box's designer

- **Never expose a decryption-oracle bit** — even a single bit is enough
  to plaintext-recover any ciphertext (Bleichenbacher '98). If you must
  leak side information, use OAEP + constant-time parsing and never
  branch on plaintext bits.
- **`e = 3` is a footgun** whenever any part of the plaintext is
  attacker-known/structured. Padding schemes (OAEP, PSS) exist for a
  reason; textbook RSA + fixed high bits ≡ free Coppersmith.
- Chaining the two layers here didn't add security — the outer oracle
  fully reveals `PREFIX`, and once `PREFIX` is known the inner layer
  degenerates to a stereotyped-message attack.

## Files

- `solve.py` — full end-to-end solver.
- `probe.py` — small connection sanity check used during development.
