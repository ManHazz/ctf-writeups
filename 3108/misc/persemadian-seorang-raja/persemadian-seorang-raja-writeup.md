# Persemadian Seorang Raja — Writeup

## Challenge

Flag format: `3108{NAMASULTAN_MUKIM_DAERAH_NEGERI}`

No files. Pure OSINT / sejarah puzzle. All clues are in the description.

## Clue breakdown

| Clue | What it points to |
|---|---|
| "Hanya satu makam Sultan Melaka masih wujud di Malaysia" | Portuguese razed everything in Melaka after 1511 — only one royal tomb survived elsewhere |
| "Tidak berada di negeri Melaka" | The tomb is outside Melaka state |
| "Memerintah 11 tahun, mangkat ~30 tahun, dipertikaikan" | Short reign, young death, suspected poisoning |
| "Ayahandanya sultan ketika empayar di kemuncak wilayahnya" | Father = **Sultan Mansur Shah** (Melaka's territorial peak) |
| "Anakandanya sultan yang kehilangan segala-galanya 1511" | Son = **Sultan Mahmud Shah** (fall of Melaka) |
| "Disemadikan di atas tapak istananya sendiri di puncak bukit" | Tomb on his own palace hilltop |
| "Kampung yang namanya sendiri sudah mengaku kehadiran raja" | **Kampung Raja** |
| "Batu nisan dibawa masuk dari Aceh" | Acehnese-style headstone |
| "Masjid jamek yang dinamakan sempena baginda" | Masjid Jamek Sultan Alauddin Riayat Shah |

## Deduction

The genealogy pins it exactly:
- Mansur Shah (father, peak) → **Alauddin Riayat Shah I** → Mahmud Shah (son, 1511)
- Alauddin Riayat Shah I reigned 1477–1488 (~11 years), died ~30, rumoured poisoned.

Historical account: after falling ill, he sailed south to Pagoh seeking traditional treatment from the orang asal there, but died before treatment could proceed. Buried on the hill that had been his istana site.

## Location

- **Kampung**: Kampung Raja
- **Mukim**: Pagoh
- **Daerah**: Muar
- **Negeri**: Johor

Beside the tomb: Masjid Jamek Sultan Alauddin Riayat Shah.

## Flag

Primary:
```
3108{ALAUDDINRIAYATSHAH_PAGOH_MUAR_JOHOR}
```

Fallback variants if the primary is rejected:
1. `3108{ALAUDDIN_PAGOH_MUAR_JOHOR}` — if "Riayat Shah" is stripped as gelaran
2. `3108{ALAUDDINRIAYATSYAH_PAGOH_MUAR_JOHOR}` — Malay "Syah" spelling
3. `3108{ALAUDDINRIAYATSHAHI_PAGOH_MUAR_JOHOR}` — with the ordinal "I"

## Sources

- https://malaycivilization.com.my/items/show/135423
- https://www.penang-traveltips.com/malaysia/johor/pagoh/makam-sultan-alauddin-riayat-shah.htm
- https://www.sinarharian.com.my/article/8011/edisi/johor/makam-sultan-melaka-di-pagoh
