# Kuning Berdaulat — Writeup

**Category:** Reverse Engineering
**Points:** 100

## Deskripsi

> Sebagai Ketua Negara, Seri Paduka Baginda Yang di-Pertuan Agong adalah simbol kepada
> ketaatan warga Malaysia kepada Undang-undang dan Perlembagaan. Panji-panji Diraja
> adalah simbol kepada kewujudan Institusi Yang di-Pertuan Agong.
>
> Di hadapan anda, sebuah program kecil yang menyatakan maksud di sebalik Panji Rasmi
> KDYMM Seri Paduka Baginda Yang di-Pertuan Agong. Program ini akan bertanyakan soalan
> tentang maksud setiap komponen panji dan jata negara. Jawapan yang betul... ada
> tersimpan di dalamnya.

Kita diberikan sebuah binary bernama `panji` dan sebuah instance `nc` yang menghos
program tersebut. Selepas menjawab 12 soalan berkenaan Panji dan Jata Negara dengan
betul, server akan cetak isi `flag.txt`.

## Tinjauan awal

```
$ file panji
panji: ELF 64-bit LSB executable, x86-64, ..., not stripped
```

Binary tidak di-strip — jadi simbol-simbol seperti `panji_data`, `seg_sz`, `soalan`,
`susun_warna`, `papar_makna`, dan `kemas` semuanya kelihatan. `strings` menunjukkan
soalan-soalan dalam Bahasa Melayu, plus simbol AES (`KeyExpansion`, `AddRoundKey`,
`InvCipher`, ...) — jadi jawapan-jawapan disimpan ter-enkrip AES di dalam binary.

Struktur peringkat tinggi (`main`):

1. Cetak 3 baris header (tajuk cabaran + link Wikipedia).
2. Loop 12 kali: cetak soalan → `fgets` jawapan → `kemas` → panggil `papar_makna`
   untuk decrypt jawapan → `strchr('|')` untuk pisahkan `jawapan|penerangan` →
   `strcmp` dengan input pengguna.
3. Kalau semua 12 betul, `fopen("flag.txt")` dan cetak isinya.

## Kunci AES: `susun_warna`

Fungsi `susun_warna` mengisi 16-byte buffer dari array global `warna` (di `.rodata`
pada `0x4034b0`) dengan operasi mudah: `key[i] = warna[i] ^ 0x80`.

```
0000000000401207 <papar_makna>:
  ...
  40122a:  call   4011c6 <susun_warna>
  ...
  40133b:  call   401a20 <AES_init_ctx>       ; guna hasil susun_warna sebagai key
  ...
  401382:  call   4028fa <AES_ECB_decrypt>    ; decrypt block-by-block
```

Byte-byte `warna`:

```
0x4034b0: c4 e9 f2 e7 e1 e8 e1 f9 f5 a0 d4 f5 e1 ee eb f5
```

Selepas XOR dengan `0x80`:

```
44 69 72 67 61 68 61 79 75 20 54 75 61 6e 6b 75
 D  i  r  g  a  h  a  y  u  _  T  u  a  n  k  u
```

**Kunci AES-128-ECB = `Dirgahayu Tuanku`** (16 bait tepat — sangat konsisten dengan
tema cabaran).

## Data ter-enkrip: `panji_data` + `seg_sz`

- `panji_data` (di `.data`, `0x405080`): array 12 slot × `0xb0` bait ciphertext.
- `seg_sz` (di `.rodata`, `0x403020`): array 12 × `uint32_t` — saiz sebenar
  ciphertext bagi setiap soalan.

`papar_makna(i, out)` salin slot `i` ke stack, kemudian decrypt `seg_sz[i] / 16`
block AES-ECB, dan strip PKCS#7 padding.

## Format jawapan: `answer|explanation`

Selepas decrypt, `main` panggil `strchr(plaintext, '|')`:

- bahagian **sebelum** `|` = jawapan yang di-`strcmp` dengan input pengguna
- bahagian **selepas** `|` = penerangan yang dicetak selepas jawapan betul

## Normalisasi input: `kemas`

Sebelum bandingkan, `main` panggil `kemas(input)`:

1. Buang trailing `\n`, `\r`, ` `, `\t`.
2. Loop setiap bait: kalau `> '@'` dan `<= 'Z'`, tambah `0x20` (uppercase → lowercase).

Semua jawapan plaintext memang sudah lowercase, jadi kita boleh hantar seadanya.

## Decrypt jawapan

```python
from Crypto.Cipher import AES
import struct, subprocess

with open("panji","rb") as f:
    d = f.read()

# Petakan VA → file offset melalui LOAD segments
segs = []
for line in subprocess.check_output(["readelf","-lW","panji"]).decode().splitlines():
    if "LOAD" in line and "0x" in line:
        p = line.split()
        segs.append((int(p[1],16), int(p[2],16), int(p[4],16)))

def va2f(va):
    for off, va0, fs in segs:
        if va0 <= va < va0 + fs:
            return off + (va - va0)

key    = bytes(b ^ 0x80 for b in d[va2f(0x4034b0):va2f(0x4034b0)+16])
seg_sz = struct.unpack("<12I", d[va2f(0x403020):va2f(0x403020)+48])
qptrs  = struct.unpack("<12Q", d[va2f(0x4058c0):va2f(0x4058c0)+96])

def cstr(va):
    o = va2f(va); return d[o:d.find(b"\x00", o)].decode()

for i in range(12):
    ct = d[va2f(0x405080) + i*0xb0 : va2f(0x405080) + i*0xb0 + seg_sz[i]]
    pt = AES.new(key, AES.MODE_ECB).decrypt(ct)
    pt = pt[:-pt[-1]]                                # PKCS#7 unpad
    ans = pt.split(b"|", 1)[0].decode()
    print(f"Q{i+1}: {cstr(qptrs[i])}\n     -> {ans}\n")
```

## Semua jawapan

| # | Soalan | Jawapan |
|---|--------|---------|
| 1 | Warna kuning pada panji ialah warna kebesaran yang dikhaskan untuk siapa? | `raja-raja melayu yang berdaulat` |
| 2 | Susunan tangkai padi yang BERSILANG di bahagian bawah kalungan membawa maksud apa? | `perpaduan sesama kita` |
| 3 | Selepas Singapura keluar pada 1965, bucu ke-14 bintang kini ditafsirkan mewakili apa? | `kerajaan persekutuan` |
| 4 | Lima bilah keris mewakili kumpulan negeri yang manakah? | `negeri-negeri melayu tidak bersekutu` |
| 5 | Pada empat petak warna perisai, petak yang berwarna HITAM dan PUTIH sahaja mewakili negeri mana? | `pahang darul makmur` |
| 6 | Petak berwarna MERAH, HITAM dan KUNING pada perisai mewakili negeri mana? | `negeri sembilan: beradat, muafakat, berkat` |
| 7 | Dua ekor harimau pendukung jata merujuk kepada spesies rasmi yang manakah? | `harimau malaya` |
| 8 | Petak kiri perisai (pokok pinang & jambatan) dan petak kanan (Pokok Melaka) dahulunya tergolong dalam kumpulan negeri apa? | `negeri-negeri selat` |
| 9 | Bunga kebangsaan di tengah bahagian bawah perisai mula diisytiharkan sebagai bunga kebangsaan pada tahun berapa? | `pada tahun 1960` |
| 10 | Jata Sabah (kiri) dan Sarawak (kanan) ditambah pada bahagian bawah perisai menandakan peristiwa pada tahun berapa? | `tahun 1963` |
| 11 | Pada skrol cogan kata, tulisan Jawi terletak di sebelah mana? | `kanan` |
| 12 | Jata Negara dalam bentuk moden ini mula diperkenankan dan diwartakan oleh Raja-Raja Melayu pada tahun berapa? | `tahun 1952` |

Hantar kesemuanya melalui `nc` dan server cetak flag dari `flag.txt`.

## Pengajaran

- Binary tidak di-strip = simbol-simbol memberi peta lengkap struktur data.
- Bila terjumpa AES dalam binary CTF, cari kunci pada tempat "biasa": array global,
  hasil transformasi mudah dari string yang kelihatan (di sini, XOR `0x80`).
- Kunci `Dirgahayu Tuanku` panjangnya tepat 16 bait — hint tema yang bersepadu
  dengan cerita cabaran.
