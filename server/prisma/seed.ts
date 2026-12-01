import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { CAREER_ROLES_SEED } from './seedData.js';

const prisma = new PrismaClient();

export async function seedDatabase(client: PrismaClient = prisma): Promise<void> {
  for (const roleSeed of CAREER_ROLES_SEED) {
    const role = await client.careerRole.upsert({
      where: { slug: roleSeed.slug },
      update: {
        title: roleSeed.title,
        subtitle: roleSeed.subtitle,
        description: roleSeed.description,
        category: roleSeed.category,
        estimatedTimeline: roleSeed.estimatedTimeline
      },
      create: {
        slug: roleSeed.slug,
        title: roleSeed.title,
        subtitle: roleSeed.subtitle,
        description: roleSeed.description,
        category: roleSeed.category,
        estimatedTimeline: roleSeed.estimatedTimeline
      }
    });

    for (const skill of roleSeed.skills) {
      await client.roleSkill.upsert({
        where: {
          roleId_skillSlug: {
            roleId: role.id,
            skillSlug: skill.skillSlug
          }
        },
        update: {
          skillName: skill.skillName,
          category: skill.category,
          requiredProficiency: skill.requiredProficiency,
          weight: skill.weight,
          priority: skill.priority,
          rationale: skill.rationale
        },
        create: {
          roleId: role.id,
          skillName: skill.skillName,
          skillSlug: skill.skillSlug,
          category: skill.category,
          requiredProficiency: skill.requiredProficiency,
          weight: skill.weight,
          priority: skill.priority,
          rationale: skill.rationale
        }
      });
    }

    // Replace seeded resources and seeded projects cleanly for idempotency
    await client.learningResource.deleteMany({
      where: { roleId: role.id }
    });
    await client.learningResource.createMany({
      data: roleSeed.resources.map((res) => ({
        roleId: role.id,
        topic: res.topic,
        skillSlug: res.skillSlug,
        title: res.title,
        platform: res.platform,
        difficulty: res.difficulty,
        url: res.url
      }))
    });

    await client.projectRecommendation.deleteMany({
      where: { roleId: role.id, userId: null, source: 'SEEDED' }
    });
    await client.projectRecommendation.createMany({
      data: roleSeed.projects.map((proj) => ({
        userId: null,
        roleId: role.id,
        title: proj.title,
        description: proj.description,
        skillsCovered: proj.skillsCovered,
        difficulty: proj.difficulty,
        estimatedDuration: proj.estimatedDuration,
        mainFeatures: proj.mainFeatures,
        source: 'SEEDED'
      }))
    });
  }
}

const isDirectRun =
  process.argv[1]?.endsWith('seed.ts') || process.argv[1]?.endsWith('seed.js');

if (isDirectRun) {
  seedDatabase()
    .then(() => {
      console.log('Seeded SkillLensAI career roles, role skills, resources, and projects.');
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
