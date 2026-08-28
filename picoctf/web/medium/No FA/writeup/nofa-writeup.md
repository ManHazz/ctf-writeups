# No FA — picoCTF

**Category:** Web
**Difficulty:** Medium
**Flag:** `picoCTF{n0_r4t3_n0_4uth_d4a8be75}`

---

## Recon

`/login` at first launch — normal login page.

- `admin:admin` failed
- `random:random` failed

No cookies to tamper with on the initial hit. Two sources provided: `app.py` and `users.db`.

---

## Reading the source

Snippet from `app.py`:

```python
@app.route("/")
def home():
    if 'username' not in session or session['logged'] == 'false':
        flash('Please login to access this page', 'red')
        return redirect(url_for('login'))

    flag = "No flag for you!!"
    if session.get('username') == 'admin':
        flag = os.getenv('FLAG')

    return render_template("index.html", flag=flag)
```

We need access to the admin acc to get the flag from env.

```python
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        user = db.get_user_by_username(username)
        if user and hashlib.sha256(password.encode()).hexdigest() == user['password']:
            if user['two_fa']:
                # Generate OTP
                otp = str(random.randint(1000, 9999))
                session['otp_secret'] = otp
                session['otp_timestamp'] = time.time()
                session['username'] = username
                session['logged'] = 'false'
                # send OTP to mail ---
                return redirect(url_for('two_fa'))
            else:
                session['username'] = username
                session['logged'] = 'true'
                flash('Login successful!', 'green')
                return redirect(url_for('home'))
        else:
            flash('Invalid username or password', 'red')
    return render_template('login.html')
```

Based on the code, it may be possible to skip the 2FA if `user['two_fa']` is false.

---

## users.db

```
$ sqlite3 users.db
sqlite> .tables
users
sqlite> SELECT * FROM users;
```

Only the admin row has `two_fa = 1`, everyone else is `0`:

```
5 | admin | iamadmin@nfs.com
    | c20fa16907343eef642d10f0bdb81bf629e6aaf6c906f26eabda079ca9e5ab67 | 1
```

Based on the sqlite3 table, only admin has a requirement for 2FA — which is the target acc.

However, I tried putting in the username and the password but it said not valid. Hmm, unsure.

Ah noticed the mistake. The password is a sha256 hash. Let's crack it:

```
c20fa16907343eef642d10f0bdb81bf629e6aaf6c906f26eabda079ca9e5ab67  →  apple@123
```

(cracked on crackstation.net)

---

## The 2FA wall

Login worked, but the OTP prompt hit because `two_fa` is set to `true` for admin. We can't avoid this because we don't have any access to modify the database.

I launched Burpsuite and logged in as admin again. The session cookie was:

```
.eJwty0sKgCAQANC7zDpCS_xdJiQnEfzh2Cq6ey7aPngPpBoCerBwuUQIC9TRDsKz45gopRG_jZiRhssNLFdaGaaYZqvRGxf7AjdhLy7jPM7nWOD9AC6PHDY.apFMCA.GK9kmhxJWwgcPvI2HHNrzAB2NoA
```

I asked AI what this could be decoded to, and the response was that this is a zlib-compressed cookie encoded using base64.

Hence I used this script to crack the cookie encoding:

```python
import base64, zlib

payload = ".eJwty0sKgCAQANC7zDpCS_xdJiQnEfzh2Cq6ey7aPngPpBoCerBwuUQIC9TRDsKz45gopRG_jZiRhssNLFdaGaaYZqvRGxf7AjdhLy7jPM7nWOD9AC6PHDY.apFMCA.GK9kmhxJWwgcPvI2HHNrzAB2NoA"

print(zlib.decompress(base64.urlsafe_b64decode(payload + "==")))
```

Response:

```
b'{"logged":"false","otp_secret":"6694","otp_timestamp":1787907080.982143,"username":"admin"}'
```

The OTP is sitting inside the session cookie itself (`otp_secret`).

I entered the OTP and got the flag:

```
picoCTF{n0_r4t3_n0_4uth_d4a8be75}
```
