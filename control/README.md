# Drill control files

The orders service runs clean unless a file with one of these names exists in this folder:

- `no-user`: sends a profile request with no signed-in user every 5 seconds.
- `warehouse-down`: makes the warehouse refuse every order, and places one every 5 seconds.
- `cache-flood`: asks for 5,000 new prices every 5 seconds.

Never commit a control file.
