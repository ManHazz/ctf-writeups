# Trickster — picoCTF

**Category:** Web
**Difficulty:** Medium
**Flag:** `picoCTF{c3rt!fi3d_Xp3rt_tr1ckst3r_03d1d548}`

---

a web app that takes a .png file and upload it

nothing seems sus, checking robots.txt

```
/instructions.txt
/uploads/
```

`/instructions.txt`:

```
Let's create a web app for PNG Images processing.
It needs to:
Allow users to upload PNG images
	look for ".png" extension in the submitted files
	make sure the magic bytes match (not sure what this is exactly but wikipedia says that the first few bytes contain 'PNG' in hexadecimal: "50 4E 47" )
after validation, store the uploaded files so that the admin can retrieve them later and do the necessary processing.
```

`/uploads/` returns 403.

the web app's verification system checks the magic bytes of a file and checks if it's PNG, which when converted to hex is 50 4E 47

first thing that comes to mind is to upload a script file disguised as a .png file

however, based on my hypotheses and the verification system, simply renaming the file extension is not enough as it checks the magic bytes of the file.

we need to manually add the magic bytes into the file

searched for a webshell script online and found one .php script by joswr1ght on github

added the 'PNG' characters on top of the script so that it passes the verification. this works because the validator only checks the first few bytes, while PHP just treats the "PNG" as plain text and executes everything after it.

but, the file was rejected with this error:
```
Error: File name does not contain '.png'.
```

i guess it also checks the file extension. note the error says "contain", not "ends with" — so renaming to `script.png.php` should work

file was uploaded successfully. but how can we access the script if /uploads/ is forbidden?

i tried to append the script name in the upload url and voilà, we got a shell

```
/uploads/script.png.php?cmd=ls
```

`ls` confirms it's working as i can see both the script and previously uploaded pngs in the directory

```
?cmd=ls -la ..
```

went back one directory and saw an extra .txt file that was not included in robots.txt

```
?cmd=cat ../GAZWIMLEGU2DQ.txt
```

printed the contents and found the flag

```
/* picoCTF{c3rt!fi3d_Xp3rt_tr1ckst3r_03d1d548} */
```
