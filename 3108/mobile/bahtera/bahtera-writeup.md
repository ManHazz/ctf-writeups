# Bahtera Pomodoro — Writeup

- **Category:** Mobile / Android
- **Points:** 100
- **Flag:** `3108{y0u_f0und_m3_gr4tzz}`

## Challenge

> Deep within the digital vaults of the modern Malay Heritage Directorate, an
> ancient royal manuscript has been digitized into a sleek, experimental
> mobile application. Designed for modern scholars and strategists, the app
> features a built-in focus timer to help researchers maintain deep
> concentration while navigating centuries of classical texts, maritime trade
> routes, and royal decrees. Rumor has it that the app reveals a hidden
> digital key required to unlock the ultimate royal manuscript (the flag).

Provided file: `bahtera.apk` (~6.5 MB Android package).

## Recon

Quick look at the artifact:

```
$ file bahtera.apk
bahtera.apk: Android package (APK), with APK Signing Block
```

Unzipping shows a standard Kotlin/Android app — multi-DEX (`classes.dex` …
`classes6.dex`), no native `lib/` and no `assets/` or `res/raw/`. So all
interesting logic lives in the DEX files.

A `strings` sweep across the DEXes surfaces some very promising hits in
`classes4.dex`:

```
BAHTERA_SECRET
Error decoding flag
Challenge Solved!
Flag:
Hidden Clue: The flag format is 3108{...}. You found the shadow intent!
```

Together with class names like `PomodoroViewModel`, `FirstFragment`,
`SecondFragment`, and `SecretReceiver`, this tells us the flag is embedded in
the app and gated behind some in-app trigger — not fetched from a server.

## Decompiling

Used `jadx` v1.5.0 to decompile:

```
jadx -d jadx-out --no-res bahtera.apk
```

The interesting package is `com.example.bahtera`. Two files matter:

- `PomodoroViewModel.java` — where the flag lives
- `FirstFragment.java` — where the trigger lives

## The flag logic

From `PomodoroViewModel.java`:

```java
private final String SEGMENT_A = "MzEwOHt5MHVfZjB1";
private final String SEGMENT_B = "bmRfbTNfZ3I0dHp6fQ==";

private final String getSecretFlag() {
    String combined = this.SEGMENT_A + this.SEGMENT_B;
    byte[] data = Base64.decode(combined, 0);
    return new String(data, Charsets.UTF_8);
}
```

The flag is just Base64 of the two segments concatenated. No obfuscation, no
key derivation — the "hidden digital key" is literally sitting in two string
constants.

Decoding statically:

```
$ python3 -c "import base64; \
    print(base64.b64decode('MzEwOHt5MHVfZjB1bmRfbTNfZ3I0dHp6fQ==').decode())"
3108{y0u_f0und_m3_gr4tzz}
```

## The intended trigger (for completeness)

If you wanted to see the flag in-app rather than static-decoding it, the
`FirstFragment` wires the "Touch Me" button to `onTouchMeClicked()`:

```java
public final void onTouchMeClicked() {
    long now = System.currentTimeMillis();
    this.clickTimestamps.add(Long.valueOf(now));
    if (this.clickTimestamps.size() > 20) {
        this.clickTimestamps.remove(0);
    }
    if (this.clickTimestamps.size() == 20) {
        long firstClick = this.clickTimestamps.get(0).longValue();
        if (now - firstClick <= 60000) {
            this._flagTriggered.setValue(getSecretFlag());
            this.clickTimestamps.clear();
        }
    }
}
```

Tap "Touch Me" 20 times within 60 seconds and the `_flagTriggered` flow
emits the decoded flag, which `FirstFragment.showFlagDialog(...)` then pops
in an `AlertDialog` titled *Challenge Solved!*. The `Toast` shown on each
click even says "not implemented" as misdirection — the handler *is*
counting your clicks.

## Takeaways

- Static analysis wins here. The Pomodoro timer, the "shadow intent" clue,
  the `SecretReceiver`, and the 20-click gesture are all runtime theater —
  the flag material is plaintext string constants that anyone with `jadx`
  (or even `strings` + a bit of grep) can pull out.
- Storing secrets as split Base64 segments in a client is not a security
  boundary; splitting `SEGMENT_A` / `SEGMENT_B` doesn't add entropy, it just
  slightly rearranges where the bytes sit in the string pool.

## Tools

- `unzip` — inspect APK layout
- `strings` — cheap first pass for hardcoded flag hints
- `jadx` 1.5.0 — DEX → Java decompilation
- `python3 base64` — decode the concatenated segments
