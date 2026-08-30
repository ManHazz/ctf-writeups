# Surat Pahlawan — 3108CTF (Crypto, 100)

**Flag:** `3108{S4nd1_B3nd4h4r4_Cr4cked_Time_Attack_Master}`

## Challenge

Melaka-era flavor text. Sultan sends royal edicts to his Panglima using
Diffie-Hellman key exchange; an enemy spy intercepts them. Two "leaks":

- The spy's private-key search space rarely exceeds **14,000,605**.
- The spy's IV codebook only holds numbers **1..5000**.

Endpoints on the instance:

- `GET /intercept` — returns `p, g, A, B, iv, encrypted_payload` and starts a
  session.
- `POST /verify {"secret_phrase": "..."}` — accepts the decrypted phrase
  within a 60-second window and returns a base64 zip + password containing
  the flag.

Session is cookie-tracked and expires after ~60 s, so the whole solve has to
run in one shot.

## Recon on the intercept

A sample payload:

```json
{
  "p": "0xc75cb54bed9b08f28c52220302c1f4e19b52cd",
  "g": "0xbcfc5ca1abd1a014e9a0a1ee2a2996720",
  "A": "0x86d7345b93909b4c2d8fd4f7ecfa972e8b9bf8",
  "B": "0x42d170b7cc07e80fdbc812b31e408c1ee23ce1",
  "iv": "75d2a5a3c528920d00425f29099eed11",
  "encrypted_payload": "e626...  (32 bytes = 2 AES blocks)"
}
```

Two things jumped out:

1. **`p` isn't prime.** Trial division shows `p = 7 · 9029 · 267012501389624197 · 263446708630633182196739`.
   Because `gcd(g, p) = 7`, `g` isn't invertible modulo `p` — the usual BSGS
   that computes `g^{-m}` fails.
2. The DH private key is bounded by `14,000,605 ≈ 2^{23.7}`. That's a
   straight baby-step giant-step target: `√N ≈ 3742` — trivial.

The "IV in 1..5000" hint pointed me at how the *server* generates its IV.
A quick sanity check:

```python
sha1(b"725").hexdigest()[:32] == "75d2a5a3c528920d00425f29099eed11"
```

So the server picks a random `n ∈ [1, 5000]` and uses `iv = sha1(n)[:16]`.
The IV is already handed to us in the response, so no brute-force is needed
on that dimension.

## Discrete log (inverse-free BSGS)

Because `g^{-1} mod p` doesn't exist, use the BSGS variant that only needs
forward multiplication. To find `x` with `g^x ≡ h (mod p)`:

- Baby steps: store `h · g^j mod p → j` for `j = 0..m-1` where `m = ⌈√N⌉`.
- Giant steps: iterate `y = (g^m)^i mod p`. If `y = h · g^j` is in the
  table, then `g^{im - j} = h`, so `x = im - j`.

```python
def bsgs(g, h, p, N):
    m = int(math.isqrt(N)) + 1
    table = {}
    e = h % p
    for j in range(m):
        table.setdefault(e, j)
        e = (e * g) % p
    gm = pow(g, m, p)
    y = 1
    for i in range(1, m + 2):
        y = (y * gm) % p
        if y in table:
            j = table[y]; x = i*m - j
            if 1 <= x <= N and pow(g, x, p) == h:
                return x
```

`a = bsgs(g, A, p, 14_000_605)` returns in ~0.2 s. Both sides happen to have
private keys inside the bound, but we only need one.

Shared secret: `shared = pow(B, a, p)`.

## Recovering the AES key

Brute-forcing `(key derivation, cipher mode, key length)` while looking for
readable plaintext produced exactly one hit on the first live session:

- **Key:** `sha1(str(shared_int).encode())[:16]` (AES-128)
- **Mode:** AES-CBC with the given `iv`

Decrypting yields `Bahtera_Lancang_Kuning` padded with `\x0a\x0a…` — clean
PKCS#7. Every fresh session rotates the phrase; other captures gave
`Hikayat_Hang_Tuah_Sakti`, `Tanah_Melayu_Berdaulat`, etc.

## Full solve script

```python
import requests, hashlib, math
from Crypto.Cipher import AES

BASE = 'http://IP:PORT'
s = requests.Session()
data = s.get(BASE + '/intercept').json()

p  = int(data['p'],  16)
g  = int(data['g'],  16)
A  = int(data['A'],  16)
B  = int(data['B'],  16)
iv = bytes.fromhex(data['iv'])
ct = bytes.fromhex(data['encrypted_payload'])

def bsgs(g, h, p, N):
    m = int(math.isqrt(N)) + 1
    table = {}
    e = h % p
    for j in range(m):
        table.setdefault(e, j)
        e = (e * g) % p
    gm = pow(g, m, p); y = 1
    for i in range(1, m + 2):
        y = (y * gm) % p
        if y in table:
            j = table[y]; x = i*m - j
            if 1 <= x <= N and pow(g, x, p) == h:
                return x

a       = bsgs(g, A, p, 14_000_605)
shared  = pow(B, a, p)
key     = hashlib.sha1(str(shared).encode()).digest()[:16]
pt      = AES.new(key, AES.MODE_CBC, iv).decrypt(ct)
phrase  = pt[:-pt[-1]].decode()

r = s.post(BASE + '/verify', json={'secret_phrase': phrase})
print(r.json())
```

The `/verify` response contains a base64 zip + password. Extract:

```bash
base64 -d <<<"$ZIP_B64" > flag.zip
7z x -pKunci_Rahsia_Bendahara flag.zip   # password rotates too
cat final_flag.txt
```

`3108{S4nd1_B3nd4h4r4_Cr4cked_Time_Attack_Master}`

## Notes

- The "spy has 14M possible thoughts" is the actual attack vector — the DH
  private key is confined to a `~2^24` search space, so BSGS wins.
- The "IV codebook 1..5000" line is a *lore* description of how the server
  generated the IV (`sha1(int)[:16]`), not something we brute-force. The IV
  comes back in the intercept response.
- Session cookies from `Session().get('/intercept')` must be reused on
  `POST /verify`. If you call the two hits in separate `curl` invocations,
  the session is lost and you get `"No active session found"`.
- The 60-second verification window is tight — do BSGS + decrypt + POST in
  a single script.
