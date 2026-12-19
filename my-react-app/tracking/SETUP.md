# Vibisri order tracking

## Owner setup

1. In the Google account that should receive reports, open https://sheets.new and name the blank private spreadsheet Vibisri Orders. Keep General access set to Restricted.
2. Open Extensions → Apps Script. Replace the example code with the entire contents of Code.gs. Save.
3. Select setup in the function dropdown and click Run. Review and authorize Sheets, triggers and email for your own script. The Orders and Dashboard tabs should appear. The daily report goes to the Google account that ran setup. Run dailyReport once to test delivery.
4. In Apps Script choose Deploy → New deployment → Web app. Set Execute as to Me and Who has access to Anyone. Click Deploy. Copy the web app URL ending in /exec. Do not publish the spreadsheet or share account credentials. If your organization blocks anonymous web apps, this guest integration needs a different deployment account or backend.
5. In your hosting project's environment variables add VITE_ORDER_WEB_APP_URL with that /exec URL, then rebuild and redeploy the React app. For local testing put the line below in my-react-app/.env.local and restart Vite. Replace the example ID.

    VITE_ORDER_WEB_APP_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec

6. Test one order using your own phone. Send the WhatsApp message, return to the same store tab and click Yes, I sent it. Verify one Submitted row with the same ID and subtotal. Check the Dashboard and change Status in column F to Confirmed only after checking WhatsApp. Set test orders to Cancelled or remove their rows. Verify that a cancelled order adds no sales.
7. If saving fails, check the deployment permissions and URL. Retry saving the same order without sending WhatsApp again. If you change Code.gs, deploy a new version through Manage deployments. Keep the product IDs and prices in sync with the storefront.

## What counts

* The website uses the deployed Google web app by default. VITE_ORDER_WEB_APP_URL overrides it. Earlier orders are not imported.
* Only a customer clicking Yes submits a record. Missing confirmations will not be counted. This cannot verify WhatsApp delivery. The public write endpoint can receive false submissions, so match the ID, products and amount against WhatsApp. Do not automatically fulfil orders.
* Names, phones and addresses stay out of the sheet. The store uses a random browser identifier for approximate repeat counts. Multiple browsers or shared devices can skew the number. Mention this in your privacy notice.
* Submitted means self-reported. Confirmed and Delivered contribute to sales once per order. Cancelled contributes zero. Use the dropdown in column F. Keep order IDs intact for duplicate protection.
* The report runs between 8 and 9 AM India time for yesterday's submissions at their current status. The dashboard updates when later status changes are made. Google account quotas apply.
* The web app URL is public. Never put a password, Google credential or private key in a VITE variable. This is for modest traffic. Monitor quotas and consider a rate-limited backend if you see spam.

