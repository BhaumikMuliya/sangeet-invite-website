# RSVPs into Google Sheets

The invite sends each RSVP to a small Google Apps Script attached to your Sheet.
It's free and needs no server or API keys, and the Sheet stays private.
The script URL can only add or update RSVPs; nobody can read the Sheet through it.

## Setup (about 5 minutes)

1. Create a new Google Sheet (for example "Sangeet RSVPs").
2. In the Sheet, open **Extensions → Apps Script**.
3. Delete the sample code, paste in everything from [`Code.gs`](./Code.gs), and click **Save**.
4. Click **Deploy → New deployment**. Click the gear next to "Select type" and choose **Web app**.
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Click **Deploy**. Google asks you to authorise the script; choose your account and allow it.
   (Google may show "Google hasn't verified this app" because it's your own script: click **Advanced → Go to … (unsafe)**.)
6. Copy the **Web app URL** (it ends in `/exec`).
7. Put it in a `.env` file at the project root (copy `.env.example` to start):

   ```bash
   NEXT_PUBLIC_RSVP_ENDPOINT=https://script.google.com/macros/s/XXXXXXXX/exec
   ```

   On Vercel (or any host), add the same variable under the project's **Environment Variables**: `.env` isn't committed, so the host never sees it. If the variable isn't set, the default URL in `app/_lib/event-config.ts` (`EVENT.rsvp.endpoint`) is used.

8. Rebuild and deploy the site. Send a test RSVP: a tab called **RSVPs** appears in your Sheet with a row for it.

Opening the web-app URL in a browser should show `{"ok":true,"message":"Sangeet RSVP endpoint is running"}`.

## What lands in the Sheet

| Submitted | Last updated | Name | Attending | Guests | Dance-floor promise | Note | Invite link name | RSVP ID |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

- **Guests** counts the person replying, so "2" means them plus one.
- **Invite link name** is the `?to=` name from the link you sent, handy when a guest types a nickname.
- When a guest taps **Edit** on the invite, their existing row is updated (matched by RSVP ID) instead of a new row being added.
- Headcount: `=SUM(RSVPs!E:E)`.

## Changing the script later

After editing `Code.gs`, use **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**.
That keeps the same URL. A *new deployment* would give you a new URL to paste into the config.

## Until it's set up

With the endpoint set to an empty value (`NEXT_PUBLIC_RSVP_ENDPOINT=`) the RSVP runs in **demo mode**: the whole flow and the pass work, but nothing is saved.
