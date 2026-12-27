# Studio CMS

## Run it on this computer
    npm run server     # CMS server, port 4100
    npm run dev        # website; open /admin to sign in

On the first start the server creates the admin account and writes its password to `server/data/admin-login.txt`.

## What you can change
Pages (drag and drop editor, drafts, history, hide, new pages), media, enquiries, company details, logo,
accent colour, custom CSS, the main menu and the password.

## Put it online
The host must run Node 22.13 or newer. Upload the project, then:

    npm install && npm run build && npm start

Environment variables: `PORT`, `HOST` (use `0.0.0.0` if the host needs it), `DATA_DIR` (a folder that survives
redeploys), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and for MariaDB/MySQL `DB_HOST`, `DB_PORT`, `DB_USER`,
`DB_PASSWORD`, `DB_NAME`. Without `DB_HOST` it uses a SQLite file in `DATA_DIR`. Serve it over HTTPS.

Uploaded files are stored in `DATA_DIR/uploads`, even with MariaDB. Back up that folder and the database.
