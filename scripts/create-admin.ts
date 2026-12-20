import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { requireDb } from '../src/db/index.ts';
import { users } from '../src/db/schema.ts';
import { hashPassword } from '../server/auth.ts';

const adminEnvSchema = z.object({
  ADMIN_NAME: z.string().trim().min(2, 'ADMIN_NAME must be at least 2 characters.').max(120),
  ADMIN_EMAIL: z.string().trim().email('ADMIN_EMAIL must be a valid email address.').max(200),
  ADMIN_PASSWORD: z
    .string()
    .min(8, 'ADMIN_PASSWORD must be at least 8 characters long.')
    .max(200),
});

async function main() {
  const parsed = adminEnvSchema.safeParse({
    ADMIN_NAME: process.env.ADMIN_NAME,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
  });

  if (!parsed.success) {
    console.error('Invalid administrator provisioning input:');
    for (const issue of parsed.error.issues) {
      console.error(`- ${issue.path.join('.')}: ${issue.message}`);
    }
    console.error(
      '\nUsage:\n  ADMIN_NAME="Hospital Admin" ADMIN_EMAIL="admin@example.com" ADMIN_PASSWORD="StrongPassword123!" npm run admin:create'
    );
    process.exit(1);
  }

  const db = requireDb();
  const emailNormalized = parsed.data.ADMIN_EMAIL.toLowerCase();

  const [existing] = await db
    .select({ id: users.id, email: users.email, role: users.role, isActive: users.isActive })
    .from(users)
    .where(eq(users.email, emailNormalized))
    .limit(1);

  if (existing) {
    console.error(`Account already exists for ${existing.email} (id: ${existing.id}).`);
    console.error('No duplicate account was created.');
    process.exit(1);
  }

  const passwordHash = await hashPassword(parsed.data.ADMIN_PASSWORD);

  const [created] = await db
    .insert(users)
    .values({
      fullName: parsed.data.ADMIN_NAME,
      email: emailNormalized,
      passwordHash,
      role: 'admin',
      isActive: true,
    })
    .returning({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      role: users.role,
      isActive: users.isActive,
    });

  console.log('Administrator account provisioned successfully:');
  console.log(`- ID: ${created.id}`);
  console.log(`- Name: ${created.fullName}`);
  console.log(`- Email: ${created.email}`);
  console.log(`- Role: ${created.role}`);
}

main().catch((err) => {
  console.error('Failed to provision administrator account:', err instanceof Error ? err.message : err);
  process.exit(1);
});
