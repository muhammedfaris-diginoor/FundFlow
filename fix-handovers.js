const fs = require('fs');
let code = fs.readFileSync('src/app/actions/handovers.ts', 'utf8');

const regex = /export async function getHandoversList\(\) \{[\s\S]*?return \[\];\n  \}\n\}/;
const newCode = `export async function getHandoversList(page = 1, pageSize = 50) {
  try {
    const [data, total] = await Promise.all([
      prisma.fundHandover.findMany({
        include: {
          recipient: { select: { name: true, memberId: true } },
          cycle: { select: { name: true } }
        },
        orderBy: { handoverDate: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      prisma.fundHandover.count()
    ]);
    return { data: data || [], total };
  } catch (error) {
    console.error("Database Error:", error);
    return { data: [], total: 0 };
  }
}`;

code = code.replace(regex, newCode);
fs.writeFileSync('src/app/actions/handovers.ts', code);
