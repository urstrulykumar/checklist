INSERT INTO checklist_items (title, notes) VALUES
  ('Check daily orders file in S3',
   'Verify orders_YYYYMMDD.csv exists in s3://company-data/orders/'),
  ('Run Starburst pipeline for sales',
   'Trigger dbt job and confirm status is success'),
  ('Validate row counts for orders',
   'Compare yesterday vs 7-day average row count'),
  ('Export daily finance CSV',
   'Download from accounting tool and put into /shared/finance/daily/'),
  ('Send daily status update to team',
   'Post quick summary in #data-updates Slack channel');
