// Safety checks for `npm run seed` and `npm run reset`, which erase all data.
// Exits before anything is touched unless the database is on this computer
// and an admin password has been chosen.
const path = require("path");

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];
const MIN_PASSWORD_LENGTH = 12;

function refuse(message) {
  console.error(`\n❌ Stopped, nothing was changed. ${message}\n`);
  process.exit(1);
}

// Like Prisma, variables that are already set win over the ones in .env
try {
  process.loadEnvFile(path.join(__dirname, "..", ".env"));
} catch {
  // No .env file: rely on the environment
}

let url;
try {
  url = new URL(process.env.DATABASE_URL);
} catch {
  refuse("DATABASE_URL is missing or is not a valid address.");
}

// A `host` parameter can override the host in the address
if (!LOCAL_HOSTS.includes(url.hostname) || url.searchParams.has("host")) {
  refuse(
    `Seed and reset erase all data, so they only run on a local database. DATABASE_URL points to "${url.hostname}".`
  );
}

if ((process.env.SEED_ADMIN_PASSWORD || "").length < MIN_PASSWORD_LENGTH) {
  refuse(
    `Set SEED_ADMIN_PASSWORD in .env to a password of at least ${MIN_PASSWORD_LENGTH} characters for the admin account.`
  );
}
