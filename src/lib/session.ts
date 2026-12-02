import { prisma } from "./db";

// There is no sign-in yet. Until auth lands, every request acts as the seeded
// demo agent (or DEMO_USER_EMAIL if set). Replace this one function when
// adding real auth; everything else asks it who the viewer is.
export async function getCurrentUser() {
  const email = process.env.DEMO_USER_EMAIL ?? "taylor.brooks@example.com";
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error(`No user ${email}. Run "npm run setup" to create the database and seed data.`);
  }
  return user;
}
