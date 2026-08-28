import base64, zlib

payload = ".eJwty0sKgCAQANC7zDpCS_xdJiQnEfzh2Cq6ey7aPngPpBoCerBwuUQIC9TRDsKz45gopRG_jZiRhssNLFdaGaaYZqvRGxf7AjdhLy7jPM7nWOD9AC6PHDY.apFMCA.GK9kmhxJWwgcPvI2HHNrzAB2NoA"

print(zlib.decompress(base64.urlsafe_b64decode(payload + "==")))
