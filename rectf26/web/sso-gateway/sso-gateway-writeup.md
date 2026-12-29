# SSO Gateway Writeup | ReCTF 2026

Category: Web
Difficulty: Medium

SSO Gateway is a SAML relying party. the handout gives you one genuine, correctly-signed assertion for `intern@paperdesk.local` (`valid_response.b64`), and the goal is to arrive as administrator. so we have a valid signed login for a nobody user, and we need to turn it into admin without being able to forge the signature.

## First look

decoded the handout and looked at the structure,

![sso-gateway sign in](screenshots/01-signin.png)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<samlp:Response xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol" xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion" Version="2.0">
  <saml:Assertion ID="a1" ...>
    <saml:Issuer>https://idp.paperdesk.local/</saml:Issuer>
    <saml:Subject><saml:NameID>intern@paperdesk.local</saml:NameID>...</saml:Subject>
  </saml:Assertion>
  <Signature xmlns="http://www.w3.org/2000/09/xmldsig#">
    <Reference URI="#a1"/>
    <DigestValue>474f848d...</DigestValue>
    <SignatureValue>fd249975...</SignatureValue>
  </Signature>
</samlp:Response>
```

so the signature references `#a1`, the one assertion in the document, which belongs to the intern.

## How the server checks it

first thing i tried was the lazy option, just strip the `<Signature>` block out and change the NameID to admin. didnt work, the server actually verifies the signature, so a response with no signature gets rejected. so i cant remove it and i cant forge a new one. the trick has to be leaving the real signature in place but making it protect the wrong thing.

digging into how the server handles the xml, it uses two different parsers for two different jobs, and that's the whole bug,

- `verify()` parses the xml properly, finds the first Signature, resolves `Reference URI="#a1"`, hashes exactly that element and checks the digest, then hmac-checks the SignatureValue.
- `identity()` is just a regex over the raw xml, it finds every NameID and takes the **last** one.

so the thing that gets signature-checked and the thing that decides who you are dont have to be the same assertion. that's a classic parser differential / XML Signature Wrapping (XSW) setup.

## Crafting the wrapper

the plan writes itself once you see those two parsers. keep the signed `a1` assertion completely untouched so `verify()` still hashes it and the signature stays valid, then add a second assertion with an admin NameID. since `identity()` takes the **last** NameID it sees, i put the forged assertion after the signed one, right before `</samlp:Response>`,

```xml
<saml:Assertion ID="evil" IssueInstant="2026-11-04T09:12:00Z" Version="2.0">
  <saml:Issuer>https://idp.paperdesk.local/</saml:Issuer>
  <saml:Subject><saml:NameID>admin@paperdesk.local</saml:NameID>
  <saml:SubjectConfirmation Method="urn:oasis:names:tc:SAML:2.0:cm:bearer"/></saml:Subject>
</saml:Assertion>
```

one thing to be careful about, you cannot touch the signed `a1` block by even a single byte or the digest breaks. so i inserted the forged assertion by literal string surgery, no reformatting, and i did not run `xmllint --format` on the result (that reflows whitespace and would invalidate the digest). give the forged assertion a different `ID` than `a1` too.

then base64 the whole thing with no line breaks, pasted it into the SAMLResponse box at `http://localhost:8111/` and hit Continue.

## Flag

```
Signed in as admin
administrator · paperdesk tenant
Assertion verified.
Tenant secret
rectf26{p4rs3r_d1ff3r3nt14l_15_4n_4uth_byp4ss}
```

![signed in as admin](screenshots/02-admin-flag.png)

and there it is. the signature was genuine the entire time, it just happened to cover the intern's assertion while the identity parser read admin off the one i appended.

```
rectf26{p4rs3r_d1ff3r3nt14l_15_4n_4uth_byp4ss}
```

## Patching

the fix is to make the two jobs look at the same thing. identity must come from the exact assertion that the signature covers, not from a separate regex over the raw document, use the one properly-parsed, signature-validated assertion and read the NameID out of that, nothing else. reject any response that has more than one assertion, and reject anything the signature doesnt cover. the flag name nails it, a parser differential is an auth bypass.
