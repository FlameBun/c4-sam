# C4 - SAM

SAM, a Student Academic management system.

## Installation

1. There are 3 directories in this project, `frontend`, `backend`, and `scrape_code`. Run `npm install` on each directory.
2. Create a `.env` file under `frontend` directory. Copy and paste the following to the file:

```
VITE_SERVER_ORIGIN="http://localhost:8000"

VITE_GOOGLE_CLIENT_ID="648417610439-fsn6e6rfric537vcd5f6p18nuc352gf5.apps.googleusercontent.com"
```

3. Create a `.env` file under `backend` directory. Copy and paste the following to the file:

```
NODE_ENV="development"

CLIENT_URL="http://localhost:5173"
SERVER_PORT=8000
MONGO_URI="mongodb+srv://junjiehuang_db_user:JjMyvtVEjOux6dvL@sam.1vr992m.mongodb.net/sam"

# If ENABLE_GOOGLE_AUTH is true, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be provided.
# IF ENABLE_GOOGLE_AUTH if false, IMPERSONATE_USER_EMAIL must be provided; this will be the user you log in as.
ENABLE_GOOGLE_AUTH="false"
GOOGLE_CLIENT_ID="648417610439-fsn6e6rfric537vcd5f6p18nuc352gf5.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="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"
IMPERSONATE_USER_EMAIL="charlie.brown@stonybrook.edu"

JWT_SECRET="987d0a08653b8f5f6bd6320432baad8882a3e6d76061db12bce88637fb29e04f4cae0d165dcf19c016cf6c45d8db2c160d6a502fca0563d66b5289a0f624242b"
```

4. We simplify the login process during development. In the `backend`'s `.env` file, try to replace `IMPERSONATE_USER_EMAIL` with the email that is already imported to the database and set `ENABLE_GOOGLE_AUTH = false`. Then on the web page, you can login with any email you want and the login user would be always `IMPERSONATE_USER_EMAIL`.
5. Some email samples:

- Registrar: rob.rogers@stonybrook.edu
- Student: charlie.brown@stonybrook.edu
- Instructor: scott.stoller@stonybrook.edu
- Academic advisor: alan.alda@stonybrook.edu

6. Run `npm run dev` under `backend` and `frontend` directory respectively. (No needs for database Installation because it's in a remote server).
