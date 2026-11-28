# Zenna Global Trade

Next.js site for the Zenna export catalogue, trade journal and enquiry desk. The admin area manages products, product galleries, articles and incoming enquiries.

## Local setup

Use Node.js 22 or newer. Copy `.env.example` to `.env.local` wherever a local configuration is needed. Keep `.env.local` private.

```powershell
npm.cmd ci
npm.cmd run db:setup
npm.cmd run dev
```

Open [the local site](http://localhost:3000). On macOS and Linux use `npm` in the commands above. `db:setup` creates the schema and adds seven products and 20 articles. Running it again preserves edited descriptions, images, and publication settings. It upgrades the original starter product descriptions to the buyer guides. The category migration fills missing categories on existing products. To apply the schema without adding starter content, run only [db/schema.sql](db/schema.sql) in the Neon SQL editor.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `ADMIN_EMAIL` | Email for the admin login at `/admin/login` |
| `ADMIN_PASSWORD_HASH` | Salt and scrypt password hash |
| `ADMIN_SESSION_SECRET` | Independent random session secret, at least 32 characters |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials for authenticated uploads by the admin area |
| `MAILERSEND_API_KEY` | MailerSend API token with permission to send emails |
| `MAILERSEND_FROM_EMAIL` | Sender address on a verified MailerSend domain |
| `ENQUIRY_TO_EMAIL` | Trade desk inbox. Defaults to the existing `zennaglobaltrade@gmail.com` address |
| `NEXT_PUBLIC_SITE_URL` | Canonical public URL |
| `LEGACY_IMAGE_BASE_URL` | Optional public base URL for relative image paths retained from the previous storage bucket |

### Admin login

Set `ADMIN_EMAIL` and generate the two secret values locally. In PowerShell, the command prompts for the password without echoing it.

```powershell
$zennaPassword = Read-Host "Choose the Zenna admin password" -AsSecureString
([pscredential]::new("zenna", $zennaPassword)).GetNetworkCredential().Password |
  node -e "const c=require('node:crypto');const f=require('node:fs');const p=f.readFileSync(0,'utf8').replace(/\r?\n$/,'');if(p.length<14)throw new Error('Use at least 14 characters');const s=c.randomBytes(16);console.log('ADMIN_PASSWORD_HASH='+s.toString('hex')+':'+c.scryptSync(p,s,64).toString('hex'));console.log('ADMIN_SESSION_SECRET='+c.randomBytes(32).toString('hex'))"
Remove-Variable zennaPassword
```

Put the generated values in `.env.local` or in your hosting provider’s server-side environment and restart the app. Keep the password in your password manager.

### Images and email

The admin accepts JPEG, PNG, WebP and AVIF files up to 8 MB per file, with a 25 MB limit per form submission. The server normalizes new images to WebP, signs the Cloudinary request and stores the returned HTTPS URL. [Cloudinary upload documentation](https://cloudinary.com/documentation/upload_images)

Both enquiry entry points save the submission in Neon before sending a MailerSend notification. The admin Enquiries page displays notification status and can retry pending notifications. MailerSend reporting can be used to follow queued deliveries. [MailerSend Email API](https://developers.mailersend.com/api/v1/email)

The checkout contained no legacy Supabase credentials or export. The seed entries are new. If importing existing content, review slug conflicts, preserve the original IDs when copying gallery data, and set `LEGACY_IMAGE_BASE_URL` for old relative paths until those images are moved.

Run `npm run build` before deploying to a Node.js host with the same environment variables. Use HTTPS for the production admin session cookie.


## Photography

The built-in image generator created the editorial photographs in [public/images/editorial](public/images/editorial). The prompts asked for realistic 3:2 documentary photographs, natural lighting, imperfect agricultural textures, and no logos or visible text.

- The site photographs cover a coconut harvest shelter, orange king coconuts on a sorting bench, mature brown coconuts, cinnamon quills, black pepper, a palm grove just after rain, hand sorting, packed cartons, and a produce loading bay.
- The journal adds a coconut tasting sample, harvest crates, a buyer’s notebook, carton fit, measuring a coconut, palletized cold freight, paperwork, lot labeling, bulk spice packing, a foodservice kitchen, a produce sample crate, quote preparation, label proofs and a collection shed stocked for repeat orders.
- The original leadership portraits and company logo come from the project.

Four additional WebP images use documentary prompts for Sri Lankan Mauritius pineapple, sliced papaya, freshly harvested cassava roots, and crates of tropical produce at a Sri Lankan collection shed.

## Hero footage

The home and services headers use short, silent background loops with an optimized still-image fallback. Visitors can pause playback. Reduced-motion and data-saving preferences load the still until the visitor starts the video.

- [Coconut tree close-up by 8 K via Pexels](https://www.pexels.com/video/close-up-of-a-coconut-tree-3725910/)
- [Shipping port footage by Wildo Ríos Méndez via Pexels](https://www.pexels.com/video/aerial-view-of-a-shipping-port-5091870/)

Both clips are illustrative stock footage edited for the site under the [Pexels Content License](https://www.pexels.com/license/).
