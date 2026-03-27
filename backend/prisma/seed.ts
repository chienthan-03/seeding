import { PrismaClient, Platform } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const settings: Array<{
    key: string;
    value: string | number;
    description: string;
  }> = [
    {
      key: 'openrouter_api_key',
      value: '',
      description: 'OpenRouter API key for AI generation',
    },
    {
      key: 'telegram_bot_token',
      value: '',
      description: 'Telegram bot token for notifications',
    },
    {
      key: 'telegram_chat_id',
      value: '',
      description: 'Telegram chat ID for alerts',
    },
    {
      key: 'default_delay_min',
      value: 120,
      description: 'Minimum delay between comments (seconds)',
    },
    {
      key: 'default_delay_max',
      value: 300,
      description: 'Maximum delay between comments (seconds)',
    },
  ];

  for (const row of settings) {
    await prisma.setting.upsert({
      where: { key: row.key },
      create: {
        key: row.key,
        value: row.value,
        description: row.description,
      },
      update: {
        description: row.description,
      },
    });
  }

  const templates: Array<{
    name: string;
    content: string;
    variables: Record<string, string[]>;
    platform: Platform | null;
  }> = [
    {
      name: 'Friendly Greeting',
      content: 'Hay quá! {{emoji}}',
      variables: {
        emoji: ['😊', '👍', '🔥', '❤️', '👏'],
      },
      platform: Platform.FACEBOOK,
    },
    {
      name: 'Question',
      content: 'Bạn nghĩ sao về {{topic}}?',
      variables: {
        topic: ['điều này', 'vấn đề', 'ý tưởng'],
      },
      platform: null,
    },
  ];

  for (const t of templates) {
    const existing = await prisma.template.findFirst({
      where: { name: t.name },
    });
    if (!existing) {
      await prisma.template.create({
        data: {
          name: t.name,
          content: t.content,
          variables: t.variables,
          isActive: true,
          platform: t.platform,
        },
      });
    }
  }

  console.log('Database seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
