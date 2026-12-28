# Status Desk Writeup

*web: easy*

## 1. Initial Recon

tiny internal status page for paperdesk. nav has Status, Deploy archive and Maintenance. the page says old tooling is kept under `/old/` until the rewrite is signed off, and the hint in the description says the previous deployment is still lying around next to it.

![status desk home](screenshots/01-home.png)

## 2. Browsing /old/

clicked Deploy archive -> `http://localhost:8103/old/` gives an apache directory listing with two files:

```
config.php.bak
notes.txt
```

![directory listing](screenshots/02-old-listing.png)

`notes.txt` just says the old config is kept there until the new deploy is signed off, do not delete /old.

opened `config.php.bak`. chrome tried to download it because of the `.bak` extension, so i just saved it and opened in a text editor (curl works too):

```php
<?php
// paperdesk status desk — config (backup from the old host, 2026-03)
return [
    'db_dsn'      => 'sqlite:/var/www/data/desk.sqlite',
    'staff_token' => 'pd-m4int-7f3a91',
    'flag_path'   => '/var/www/flag.txt',
];
```

![backup config in the browser](screenshots/03-config-bak.png)

the staff token is sitting right there.

## 3. Using the Token

the maintenance endpoint is `/staff/flag.php` and the page has a form asking for the staff token. went to:

```
http://localhost:8103/staff/flag.php?token=pd-m4int-7f3a91
```

and got:

![flag](screenshots/04-flag.png)

```
rectf26{b4ckup_f1l3s_d0nt_g3t_d3l3t3d}
```

the backup file was never deleted, and it had the token in it.
