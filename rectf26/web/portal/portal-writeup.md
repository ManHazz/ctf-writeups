# Portal Writeup

*web: easy*

## 1. Initial Recon

we land on a small paperdesk portal with a sign in form. the challenge says the session is a cookie the browser keeps for you and the frontend team liked not needing a database. that basically tells us the cookie is the whole session.

![sign in page](screenshots/01-signin.png)

signed in with just a username (`guest`, no password needed) and it drops us on the overview page. our session card shows User: guest, Role: guest. `/admin` exists in the nav.

![guest overview](screenshots/02-guest-overview.png)

## 2. Looking at the Cookie

opened devtools -> application -> cookies and there it was:

```
pd_auth = eyJ1c2VyIjoiZ3Vlc3QiLCJyb2xlIjoiZ3Vlc3QifQ%3D%3D
```

base64 decode it and its literally:

```json
{"user":"guest","role":"guest"}
```

so the entire auth is just base64 json in a cookie, no signature at all.

## 3. Forging the Session

clicked Admin while still guest and got 403 admins only, your session does not carry the admin role.

so i changed the cookie value in devtools to the base64 of:

```json
{"user":"admin","role":"admin"}
```

which is:

```
eyJ1c2VyIjoiYWRtaW4iLCJyb2xlIjoiYWRtaW4ifQ==
```

refreshed `/admin` and now we get the admin console with a "Deployment secret" card on it.

![admin console with flag](screenshots/03-admin-flag.png)

```
rectf26{c00k13s_4r3_n0t_4uth3nt1c4t10n}
```
