import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = "founder@demo.saas";
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Demo Founder" },
  });
  console.info(`Seeded demo user: ${email} (password: demo via credentials provider)`);
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
