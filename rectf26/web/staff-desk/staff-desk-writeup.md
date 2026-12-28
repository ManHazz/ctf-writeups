# Staff Desk Writeup

*web: easy*

## 1. Initial Recon

a paperdesk staff sign in page. the description says there are two accounts, a technician and an admin, and the admin password is 16 random bytes so nobody is going to guess it. that usually means the bug is in the login query itself, not the password.

tried a few guesses like admin/admin, admin/password, tech/tech just in case, all failed with "no account matches those details".

![sign in page](screenshots/01-signin.png)

## 2. Testing the Login

the form posts `user` and `pass` to `/login`. since the app is php + sqlite and the login is probably built by hand, i tried putting a quote in the user field.

payload:

```
user: admin'--
pass: x
```

the query becomes something like:

```sql
SELECT user, role FROM users WHERE user = 'admin'--' AND pass = 'x'
```

the `--` comments out the password check, so it just selects the admin row.

## 3. Admin Page

after submitting we're logged in as admin. the page says "Signed in · administrator" and shows a deployment secret card:

![admin page with flag](screenshots/02-admin-flag.png)

```
rectf26{qu3ry_bu1ld1ng_15_not_4_f0rm4tt1ng}
```

so the password being unguessable doesnt matter when the query building is the bug.
