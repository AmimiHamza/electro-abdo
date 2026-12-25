// Sets a new password on an existing admin account, in the database that
// DATABASE_URL points to (including the live one).
// Usage: npm run admin:password            (when there is one admin)
//        npm run admin:password -- <name>  (when there are several)
const path = require("path");
const readline = require("readline");
const { Writable } = require("stream");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const MIN_LENGTH = 12;
const MAX_BYTES = 72; // bcrypt ignores everything after 72 bytes

try {
  process.loadEnvFile(path.join(__dirname, "..", ".env"));
} catch {
  // No .env file: rely on the environment
}

// Asks without showing what is typed
function askHidden(question) {
  return new Promise((resolve, reject) => {
    const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
    const rl = readline.createInterface({ input: process.stdin, output: silent, terminal: true });
    let answer = null;
    process.stdout.write(question);
    rl.on("line", (line) => {
      answer = line;
      rl.close();
    });
    rl.on("SIGINT", () => rl.close());
    rl.on("close", () => {
      process.stdout.write("\n");
      if (answer === null) reject(new Error("Cancelled."));
      else resolve(answer);
    });
  });
}

async function main() {
  const prisma = new PrismaClient();
  try {
    const username = process.argv[2];
    const admins = await prisma.adminUser.findMany({
      where: username ? { username } : {},
      select: { id: true, username: true },
    });
    if (admins.length === 0) {
      throw new Error(username ? `No admin named "${username}".` : "There is no admin account.");
    }
    if (admins.length > 1) {
      const names = admins.map((a) => a.username).join(", ");
      throw new Error(`There are several admins (${names}). Run: npm run admin:password -- <name>`);
    }

    const [admin] = admins;
    console.log(`\nDatabase: ${new URL(process.env.DATABASE_URL).hostname}`);
    console.log(`Admin:    ${admin.username}\n`);

    const password = await askHidden(`New password (at least ${MIN_LENGTH} characters, typing is hidden): `);
    if (password.length < MIN_LENGTH) {
      throw new Error(`The password needs at least ${MIN_LENGTH} characters.`);
    }
    if (Buffer.byteLength(password) > MAX_BYTES) throw new Error("The password is too long.");
    if ((await askHidden("Type it again: ")) !== password) {
      throw new Error("The two passwords don't match.");
    }

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { password: await bcrypt.hash(password, 12) },
    });
    console.log(`\n✅ Password changed for "${admin.username}".\n`);
  } finally {
    process.stdin.destroy(); // otherwise open input keeps the command running
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(`\n❌ Password not changed. ${error.message}\n`);
  process.exitCode = 1;
});
