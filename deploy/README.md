# Server setup

The shop runs behind nginx as two systemd services: `electroabdo` (Next.js) and
`electroabdo-db` (Postgres, reachable only from the server itself).

| File | Installed as |
|---|---|
| `electroabdo.service`, `electroabdo-db.service` | `/etc/systemd/system/` |
| `nginx.conf` | `/etc/nginx/sites-available/electroabdo.pxrhub.online`, then `certbot --nginx` |
| `build.sh` | `/opt/electroabdo/build.sh` |
| `backup/electroabdo-backup`, `backup/electroabdo-restore` | `/usr/local/sbin/` |
| `backup/*.service`, `backup/*.timer` | `/etc/systemd/system/` |

Settings (database address, `NEXTAUTH_SECRET`, public address) are in
`/etc/electroabdo/env` on the server and are never committed.

## Update the shop

1. Put the code on the server as `/opt/electroabdo/src.tgz` (`git archive --format=tar.gz HEAD`).
2. Run `build.sh`. It builds into `app.new` while the current version keeps running.
3. Stop `electroabdo`, move `app` aside, rename `app.new` to `app`, and start it again.

Changing the domain also needs a rebuild: `NEXT_PUBLIC_BASE_URL` is fixed at build time.

## Backups

Every night, with a test restore each time. To restore one:

```
electroabdo-restore --test FILE   # temporary database only
electroabdo-restore --live FILE   # replaces the live data, asks first
```
