# SQL Direct — picoCTF

**Category:** Web
**Difficulty:** Medium
**Flag:** `picoCTF{L3arN_S0m3_5qL_t0d4Y_73b0678f}`

---

given a postgresql server and password.

logged in the server as postgre

```
\l
```

inspected the available database, which contains a pico db that can be accessed.

![](../screenshots/1.png)

```
\c
```

connect to the pico db

![](../screenshots/2.png)

```
\dt
```

viewed the contents of the database and reveals a table named 'flag'

![](../screenshots/3.png)

```
SELECT * FROM flag;
```

viewed all the table contents as user postgre is the owner of the db

![](../screenshots/4.png)

flag found

```
picoCTF{L3arN_S0m3_5qL_t0d4Y_73b0678f}
```
