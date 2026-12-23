# DOD Studio CEO - encrypted daily numbers

`daily.enc.json` feeds the DOD Studio CEO brain app:
https://dod-studio-ceo-a8qiv7.freebuff.site

The app loads this file when it opens (and with the "Refresh numbers" button on Today and Money), decrypts it on Deod's phone, and merges the numbers into the copy saved on his phone.

The file is encrypted with AES-256-GCM. The key comes from a passphrase with PBKDF2-SHA256 (600,000 rounds). Only the app on Deod's phone can read it, because the passphrase is saved on that phone only.

Raw URL the app reads:
https://raw.githubusercontent.com/denimks/dod-studio-ceo-vault/main/daily.enc.json

## Morning routine (Buffy, 09:00 Europe/Amsterdam)

1. Check the shop, Instagram and TikTok numbers. Write them to a local plaintext file `daily.json` with the shape below. Numbers only.
2. Get the passphrase from the secret/cloud folder (env var `DOD_DAILY_PASSPHRASE`). Never write the passphrase into a file or a commit.
3. Run the encrypt script in this repo:
   `DOD_DAILY_PASSPHRASE='<passphrase>' node encrypt.mjs daily.json daily.enc.json`
4. Commit the new `daily.enc.json` to `denimks/dod-studio-ceo-vault` on branch `main` (replace the old file). Do not commit `daily.json` and do not commit the passphrase.

The first file in this repo is a locked sample. Replace it with the first real encrypted file.

## Shape of the plaintext numbers JSON (before encryption)

```json
{
  "date": "2026-12-24",
  "shop": { "views": 612, "checkouts": 1, "orders": 0, "revenue": null, "preorders": null },
  "instagram": {
    "dodd_official": { "followers": 5, "views30": 305 },
    "dogofficial693": { "followers": 206, "views30": 2910 }
  },
  "tiktok": { "views7d": 14050 }
}
```

| Key | Meaning |
| --- | --- |
| `date` | Day of the check, `YYYY-MM-DD` |
| `shop.views` | Shop total views |
| `shop.checkouts` | Started checkouts |
| `shop.orders` | Completed orders |
| `shop.revenue` | Money in from orders, EUR (number or null) |
| `shop.preorders` | Pre-order count (number or null) |
| `instagram.dodd_official.followers` | IG @dodd.official followers |
| `instagram.dodd_official.views30` | IG @dodd.official views, 30 days |
| `instagram.dogofficial693.followers` | IG @dogofficial693 followers |
| `instagram.dogofficial693.views30` | IG @dogofficial693 views, 30 days |
| `tiktok.views7d` | TikTok @dogofficial96 views, 7 days |

Use a JSON number, or `null` when the value is not known. Unknown stays unknown; the app never shows `null` as 0. A key left out keeps the saved value.

## Privacy rules

- Numbers only in the plaintext JSON. No passwords, keys, emails, card numbers or notes.
- The passphrase stays on Deod's phone and in Buffy's secret storage. It never goes into this repo, the encrypted file, the app source or an export.
- Updating the file never posts, sends, spends, approves or changes anything live. Approvals stay in Deod's hand.
