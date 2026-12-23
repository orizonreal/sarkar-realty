# Send website enquiries to a Google Sheet

This takes about 15 minutes. Use a computer, and sign in to the Google account that should own the enquiries.

## 1. Make a secret

The secret is a long password shared by the website and the sheet. It stops strangers from adding fake enquiries.

1. Press the Windows key, type `PowerShell`, and open it.
2. Copy this line, paste it in, and press Enter:

   ```powershell
   [guid]::NewGuid().ToString("N") + [guid]::NewGuid().ToString("N")
   ```

3. Copy the long line of letters and numbers it shows. Keep it somewhere private. You need it twice.

## 2. Make the sheet and add the script

1. Open <https://sheets.new>. A new empty sheet opens.
2. Click **Untitled spreadsheet** at the top left. Name it `Sarkar Realty enquiries`.
3. In the menu, click **Extensions**, then **Apps Script**. A new tab opens.
4. Click inside the code box. Press **Ctrl + A**, then **Delete**, so the box is empty.
5. Open the file `google-sheet/Code.gs` from this project. Copy everything in it and paste it into the empty box.
6. Near the top, replace `PASTE-YOUR-SECRET-HERE` with your secret. Keep the quote marks.
7. On the next line, replace `PASTE-YOUR-EMAIL-HERE` with the email address that should get the alerts. Keep the quote marks.
8. Click the **Save** icon (the small disk).

## 3. Test it once inside Google

1. Above the code there is a box with a function name. Click it and choose **testSetup**.
2. Click **Run**.
3. Google asks for permission. Click **Review permissions** and choose your account.
4. Google may say it has not verified this app. That is normal, because the script is your own. Click **Advanced**, then **Go to (project name)**, then **Allow**.
5. Wait for the message **All good** at the bottom.
6. Go back to the sheet. There is a new tab called **Enquiries** with one test row. The name must read `=1+1 (test row, please delete)`, not `2`.
7. Check that the test email arrived. Look in Spam too.
8. Delete the test row.

## 4. Get the web address

1. In the Apps Script tab, click **Deploy** at the top right, then **New deployment**.
2. Click the gear icon next to **Select type**, then **Web app**.
3. Set **Execute as** to **Me**.
4. Set **Who has access** to **Anyone**. The website needs this. The secret keeps strangers out.
5. Click **Deploy**.
6. Copy the **Web app URL**. It starts with `https://script.google.com/` and ends with `/exec`.

## 5. Connect the website

Add these two settings where the website is hosted, under **Environment variables**. To test on this computer, put them in a file called `.env.local` in the project folder.

```
LEAD_WEBHOOK_URL=the web app URL from step 4
LEAD_WEBHOOK_SECRET=the secret from step 1
```

Restart or redeploy the website afterwards, because it reads these settings when it starts.

Do not put the secret in an email, a chat group or any public page.

## 6. Try it for real

1. Open the Contact page of the website and send an enquiry with your own name and number.
2. The page must say **Thank you. Your request has reached us.**
3. Check the new row in the sheet and the alert email.

If the page says it could not send your request, check these three things:

- The secret is exactly the same in both places, with no spaces.
- **Who has access** is set to **Anyone**.
- The web address ends with `/exec`, not `/dev`.

## If you change the script later

Saving is not enough. Click **Deploy**, then **Manage deployments**, then the pencil icon. Under **Version** choose **New version**, and click **Deploy**. The web address stays the same.

## Good to know

- Do not rename the **Enquiries** tab or move its columns. You can add your own columns after the last one.
- Share the sheet only with people who should see customers' phone numbers.
- Google limits how many emails a script can send in a day. If an alert cannot be sent, the enquiry is still saved in the sheet.
