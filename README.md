lsof -i :4000
npm start &


# Data Health Checklist (Mini Web App)

A tiny web app to track daily checklist items (for example, data pipeline checks, manual CSV tasks, or any recurring activities). Users can add items, see what’s due **today**, and mark them as done, with status stored in a local SQLite database.[web:22][web:25]

This project is built with:

- Backend: Node.js, Express, SQLite.[web:27][web:26]
- Frontend: Static HTML, CSS, vanilla JS.[web:28][web:31]

---

## 1. Project structure

```text
my-checklist-app/
  backend/
    server.js
    db.js
    schema.sql
    data.sqlite    # created automatically on first run
  frontend/
    index.html
    script.js
    styles.css
  package.json

Sample Data
Here are some concrete sample items you can type into the app to test different behaviors.

## 1. Sample checklist items to add

Paste/enter these via the “Add checklist item” form:

1. Title: `Check daily orders file in S3`  
   Notes: `Verify file orders_YYYYMMDD.csv exists in s3://company-data/orders/`

2. Title: `Run Starburst pipeline for sales`  
   Notes: `Trigger dbt job and confirm status is success`

3. Title: `Validate row counts for orders`  
   Notes: `Compare yesterday vs 7‑day average row count`

4. Title: `Export daily finance CSV`  
   Notes: `Download from accounting tool and put into /shared/finance/daily/`

5. Title: `Send daily status update to team`  
   Notes: `Post quick summary in #data-updates Slack channel`

You should see them appear under both **Today** and **All items**.

## 2. Checks to perform in the UI

- Creation flow  
  - Add the 5 items above.  
  - Confirm they all show up under “All items” and “Today” with unchecked boxes.

- Toggle behavior  
  - Tick `Check daily orders file in S3`.  
  - It should refresh and show that item as “Done” (and, in the UI I gave, optionally show the “Done” badge).  
  - Refresh the browser; the checked state for today should persist.

- Multiple items toggling  
  - Mark 3 of 5 items as done; leave 2 as not done.  
  - Confirm the pattern is preserved after refresh.

- Date behavior (quick manual test)  
  - At end of the day, you can temporarily change `today()` in `server.js` to return a different date string (e.g., `2026-02-03`) and restart the server, then load the app again.  
  - You should see all items reappear as unchecked for the new “today” while history for the old date remains in the DB.

If you’d like, I can also give you a small SQL snippet to pre‑populate the database with a few `checklist_items` rows so you can see data without using the form.