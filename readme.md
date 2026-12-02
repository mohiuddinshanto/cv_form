# সিভি তৈরির ফর্ম (CV Form)

একটি সাধারণ ওয়েব ফর্ম। ব্যবহারকারী নিজের তথ্য দিলে স্বয়ংক্রিয়ভাবে একটি সুন্দর সিভি তৈরি হয়, যা PDF বা ছবি হিসেবে ডাউনলোড করা যায়। জমা দেওয়া তথ্য Google Sheet-এ সংরক্ষিত হয়।

## বৈশিষ্ট্য

- বাংলা ফর্ম, তথ্য দিলেই সিভি তৈরি (বাঁ পাশে সাইডবার, ডানে হেডারসহ ডিজাইন)
- একাধিক ডিগ্রি যোগ করার সুবিধা
- ছবি আপলোড (imgbb) এবং সিভিতে গোল ফ্রেমে প্রদর্শন
- PDF ও PNG ডাউনলোড
- জমা দেওয়া তথ্য Google Sheet-এ জমা
- গোপন কোড সার্ভারে থাকে, ব্রাউজারে দেখা যায় না

## ফোল্ডার কাঠামো

```
index.html        ফর্ম ও সিভি তৈরির পুরো কোড
api/submit.js     Vercel ফাংশন (গোপন কোডসহ ডাটা Apps Script-এ পাঠায়)
Code.gs           Google Apps Script (ডাটা Google Sheet-এ লেখে)
README.md         এই ফাইল
```

## ডাটা কীভাবে চলে

```
ব্রাউজার (index.html)
   ↓ JSON
/api/submit (Vercel ফাংশন, গোপন কোড বসায়)
   ↓
Google Apps Script (কোড না মিললে ফেলে দেয়)
   ↓
Google Sheet-এ নতুন সারি
```

## সেটআপ

### ১. imgbb API key

1. https://api.imgbb.com/ থেকে API key নিন।
2. `index.html`-এ এই লাইনে বসান:
   ```js
   var IMGBB_API_KEY="আপনার_key";
   ```

### ২. Google Sheet ও Apps Script

1. Google Drive-এ নতুন একটি Google Sheet বানান।
2. শিট থেকে **Extensions → Apps Script** খুলুন (শিটের ভেতর থেকেই খুলতে হবে)।
3. `Code.gs`-এর কোড পেস্ট করে Save করুন।
4. বাঁ পাশে ⚙ **Project Settings → Script properties → Add property**:
   - নাম: `SECRET`
   - মান: আপনার বানানো লম্বা গোপন কোড
5. **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Deploy করে অনুমতি দিন এবং `/exec` দিয়ে শেষ হওয়া **Web app URL** কপি করুন।

> কোড বদলালে **Deploy → Manage deployments → ✏ → New version → Deploy** করতে হবে।

### ৩. Vercel-এ ডিপ্লয়

1. প্রজেক্ট ফোল্ডারটি GitHub-এ পুশ করে Vercel-এ ইমপোর্ট করুন (Framework: **Other**)।
2. **Settings → Environment Variables** এ দুটি ভ্যালু দিন (Production টিক সহ):

   | নাম | মান |
   |---|---|
   | `APPS_SCRIPT_URL` | Apps Script Web app URL (`/exec` দিয়ে শেষ) |
   | `SUBMIT_SECRET` | `SECRET`-এর সাথে হুবহু একই গোপন কোড |

3. **Redeploy** করুন। Environment Variable বদলালে পুনরায় ডিপ্লয় না করলে নতুন মান কাজ করে না।

## সমস্যা হলে

ফর্ম জমা দেওয়ার পর পেজে সেভের অবস্থা বা একটি `reason` দেখাবে।

| বার্তা / কোড | অর্থ ও সমাধান |
|---|---|
| `server_configuration` | Vercel-এ `APPS_SCRIPT_URL` বা `SUBMIT_SECRET` নেই। নাম মিলিয়ে দিন, Production টিক দিন, Redeploy করুন। |
| `invalid_apps_script_url` | URL `/exec` দিয়ে শেষ হয়নি। |
| `denied` | গোপন কোড মেলেনি। `SECRET` ও `SUBMIT_SECRET` হুবহু এক হতে হবে। |
| `bad_payload` | পাঠানো ডাটা ঠিক ফরম্যাটে নেই। |
| `apps_script_unreachable` | Apps Script পর্যন্ত পৌঁছায়নি। Access "Anyone" আছে কিনা এবং URL ঠিক আছে কিনা দেখুন। |
| Network ট্যাবে 404 | `api/submit.js` প্রজেক্টের রুটে `api` ফোল্ডারের ভেতরে নেই। |

আরও যাচাই করতে:

- **Apps Script → Executions** (ঘড়ির আইকন): `doPost` চলেছে কিনা দেখুন।
- **Vercel → Deployments → Functions/Logs**: `/api/submit` এর লগ দেখুন।

## নিরাপত্তা

- গোপন কোড (`SUBMIT_SECRET`, `SECRET`) কখনো `index.html`-এ বা GitHub-এ রাখবেন না।
- imgbb API key ব্রাউজারে থাকে, তাই কেউ সোর্স দেখলে পাবে। ছোট ব্যবহারে চলে, তবে চাইলে নতুন key দিয়ে বদলে নিতে পারেন।
- জাতীয় পরিচয়পত্র ও পাসপোর্ট নম্বর সংবেদনশীল। Google Sheet শুধু আপনার কাছে রাখুন, শেয়ার করবেন না।
- ফর্মে লুকানো একটি ঘর আছে (বট ধরার জন্য), এবং ডাটার আকারে সীমা আছে।
- বেশি স্প্যাম এলে Vercel-এর **Firewall** থেকে রেট লিমিট চালু করুন।

## প্রযুক্তি

- HTML, CSS, JavaScript (কোনো বিল্ড স্টেপ নেই)
- [html2canvas](https://html2canvas.hertzen.com/) ও [jsPDF](https://github.com/parallax/jsPDF) (PDF/PNG তৈরি)
- Vercel Serverless Function (Node.js)
- Google Apps Script ও Google Sheets
- imgbb API (ছবি আপলোড)