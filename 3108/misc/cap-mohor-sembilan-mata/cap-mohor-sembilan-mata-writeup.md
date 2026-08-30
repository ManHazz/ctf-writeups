# Cap Mohor Sembilan Mata — Writeup

**Flag:** `3108{MOHORDIRAJAMELAKABERMATASEMBILANEMAS}`

## Challenge

Dua kepingan tembaga:
- `petak_takhta.png` — 6×6 grid, 36 huruf.
- `cap_mohor.png` — cap mohor berlubang 9 mata, ditindih atas petak.

Tepi mohor:
> Mohor ini dipahat pada tahun raja Melaka yang mula-mula memakai gelaran Sultan menaiki takhta. Ambil digit ketiga tahun tersebut — itulah bilangan pusingan ikut arah jam yang perlu dikenakan pada mohor sebelum bacaan pertama dimulakan. Setelah setiap bacaan, putar sekali lagi ikut arah jam.

Baca setiap tindihan kiri→kanan, atas→bawah. Cantum keempat-empat bacaan.

## Langkah

### 1. Baca grid huruf

Dari `petak_takhta.png`:

```
E J R A M B
I M M O L A
H A O E T N
L R E A A S
D K E M I A
B M A R S A
```

### 2. Cari kedudukan 9 lubang mohor

Guna Pillow + scipy untuk detect blob hitam (threshold `< 30`, saiz `> 1000` px):

```python
from PIL import Image
import numpy as np
from scipy import ndimage

arr = np.array(Image.open("cap_mohor.png").convert("L"))
mask = arr < 30
labels, n = ndimage.label(mask)
holes = []
for i in range(1, n+1):
    ys, xs = np.where(labels == i)
    if len(xs) > 1000:
        holes.append((xs.mean(), ys.mean()))
```

9 blob dikesan. Grid mohor: kolum di x = 205, 355, 505, 655, 805, 955; baris di y = 326, 476, 626, 776, 926, 1076 (jarak 150 px). Mohor lebih tinggi daripada petak sebab ada header — tapi jarak sel sama, jadi tindihan aligned per-sel.

Lubang pada (col, row) 1-indeks:

| # | col | row |
|---|-----|-----|
| 1 | 1 | 1 |
| 2 | 3 | 1 |
| 3 | 2 | 2 |
| 4 | 6 | 2 |
| 5 | 5 | 3 |
| 6 | 4 | 4 |
| 7 | 6 | 4 |
| 8 | 3 | 5 |
| 9 | 2 | 6 |

### 3. Tahun sultan pertama Melaka

Sultan Muhammad Shah (Raja Tengah) — sultan pertama Melaka guna gelaran "Sultan" secara rasmi selepas memeluk Islam, menaiki takhta pada **1424**.

Digit ketiga "1424" = **2**. Jadi:
- Bacaan 1: 2 putaran CW (180°)
- Bacaan 2: 3 putaran CW (270°)
- Bacaan 3: 4 putaran CW = 0° (asal)
- Bacaan 4: 5 putaran CW = 90°

### 4. Transformasi putaran

Untuk grid 6×6 (1-indeks), putaran ikut arah jam:
- 90°:  `(c, r) → (7-r, c)`
- 180°: `(c, r) → (7-c, 7-r)`
- 270°: `(c, r) → (r, 7-c)`

### 5. Empat bacaan

Setiap bacaan: transform 9 lubang, susun mengikut (row, col), ambil huruf pada kedudukan itu.

| Putaran | Kedudukan lubang (col,row) selepas putar | Huruf |
|---------|------------------------------------------|-------|
| 180° | (6,6)(4,6)(5,5)(1,5)(2,4)(3,3)(1,3)(4,2)(5,1) | `MOHORDIRA` |
| 270° | (1,6)(1,4)(2,5)(2,1)(3,2)(4,3)(4,1)(5,4)(6,5) | `JAMELAKAB` |
| 0°   | (1,1)(3,1)(2,2)(6,2)(5,3)(4,4)(6,4)(3,5)(2,6) | `ERMATASEM` |
| 90°  | (6,1)(6,3)(5,2)(5,6)(4,5)(3,4)(3,6)(2,3)(1,2) | `BILANEMAS` |

### 6. Cantum

`MOHORDIRA` + `JAMELAKAB` + `ERMATASEM` + `BILANEMAS`
= `MOHORDIRAJAMELAKABERMATASEMBILANEMAS` (36 huruf = 9×4 ✓)

Pecah: **MOHOR DIRAJA MELAKA BERMATA SEMBILAN EMAS**

## Flag

```
3108{MOHORDIRAJAMELAKABERMATASEMBILANEMAS}
```
