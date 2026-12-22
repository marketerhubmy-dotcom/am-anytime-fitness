# Simpan lead ke Google Sheet (percuma, ~5 minit)

Bila orang isi borang di landing page, nama, nombor, umur dan goal mereka akan
masuk ke Google Sheet kau dulu, kemudian mereka terus dibawa ke WhatsApp.

## Langkah

1. Buka https://sheets.new (Google Sheet baru). Namakan contohnya **Lead Coach Am**.
2. Menu **Extensions → Apps Script**.
3. Padam semua kod yang ada, kemudian tampal semua isi fail
   [`google-apps-script/Code.gs`](google-apps-script/Code.gs). Tekan ikon **Save** (💾).
4. Tekan **Deploy → New deployment**.
   - Klik ikon gear ⚙️ di sebelah "Select type", pilih **Web app**.
   - **Execute as:** Me
   - **Who has access:** Anyone
   - Tekan **Deploy**, kemudian **Authorize access** dan pilih akaun Google kau.
     (Kalau keluar "Google hasn't verified this app", tekan **Advanced → Go to … (unsafe)**.
     Ini normal sebab script ni kau sendiri yang buat.)
5. Salin **Web app URL** (bermula dengan `https://script.google.com/macros/s/...`)
   dan hantar kepada Claude, atau tampal sendiri dalam `js/main.js`:

   ```js
   var SHEET_URL = "https://script.google.com/macros/s/XXXX/exec";
   ```

6. Test: buka landing page, isi borang. Dalam beberapa saat, satu baris baru
   akan keluar dalam tab **Leads**.

## Kolum dalam Sheet

Masa · Nama · No. WhatsApp · Umur · Goal · Minat (PT / membership / belum pasti) · Butang yang ditekan · UTM (kempen iklan) · fbclid · Page · Status

Kolum **Status** bermula dengan "Baru". Kau boleh tukar sendiri kepada
"Dah WhatsApp", "Datang konsultasi", "Sign up" dan lain-lain untuk follow up.

## Tips

- Letak UTM pada link iklan Facebook, contohnya
  `...am-anytime-fitness/?utm_source=facebook&utm_campaign=raya2027`,
  supaya kau tahu kempen mana yang bawa lead.
## Kemas kini script (tanpa tukar URL)

1. Buka Sheet → **Extensions → Apps Script**.
2. Padam semua kod, tampal kod terbaru dari `google-apps-script/Code.gs`, tekan **Save**.
3. **Deploy → Manage deployments** → klik ikon ✏️ (Edit) pada deployment yang ada.
4. **Version:** pilih **New version** → **Deploy**.

URL kekal sama, jadi tak perlu ubah apa-apa di landing page.
Jangan guna "New deployment", sebab itu akan cipta URL baru.
