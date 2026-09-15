const { PrismaClient } = require('./src/generated/client');
const prisma = new PrismaClient();

const generateTransactionId = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
  return 'TXN-' + timestamp + '-' + randomStr;
};

async function main() {
  console.log('Clearing existing data...');
  await prisma.transaction.deleteMany();
  await prisma.fundHandover.deleteMany();
  await prisma.contribution.deleteMany();
  await prisma.member.deleteMany();
  await prisma.cycle.deleteMany();

  console.log('Creating Master Cycle...');
  const cycle = await prisma.cycle.create({
    data: {
      name: 'Master Fund 2026',
      startDate: new Date('2026-07-01'),
      targetAmount: 100000,
      contributionAmount: 5000,
      maxCollections: 1,
      status: 'ACTIVE'
    }
  });


  const memberNames = [
    'Muhammed Faris', 'Midlaj', 'Zakaria', 'Shareef', 'Ajsal',
    'Shahin', 'Rashid M', 'Nafeel', 'Shaheem', 'Iyas',
    'Rinshad', 'Badarudheen', 'Naseef', 'Faris Rahman', 'Nasl',
    'Nafih', 'Safeer U', 'Irshad', 'Farhan', 'Fayis Kamal'
  ];

  console.log('Creating Members...');
  const members = {};
  for (let i = 0; i < memberNames.length; i++) {
    const name = memberNames[i];
    const memberId = 'MEM-' + (1001 + i).toString();
    const m = await prisma.member.create({
      data: {
        name,
        memberId,
        status: 'ACTIVE',
        portfolioTarget: 100000
      }
    });
    members[name] = m;
  }

  const contributions = [
    { date: '2026-07-01', name: 'Muhammed Faris', amount: 5000 },
    { date: '2026-07-06', name: 'Midlaj', amount: 1000 },
    { date: '2026-07-15', name: 'Zakaria', amount: 2000 },
    { date: '2026-07-15', name: 'Zakaria', amount: 2000 },
    { date: '2026-07-15', name: 'Zakaria', amount: 1000 },
    { date: '2026-07-21', name: 'Shareef', amount: 5000 },
    { date: '2026-08-02', name: 'Ajsal', amount: 1000 },
    { date: '2026-08-02', name: 'Shahin', amount: 2000 },
    { date: '2026-08-02', name: 'Shahin', amount: 3000 },
    { date: '2026-08-02', name: 'Rashid M', amount: 5000 },
    { date: '2026-08-04', name: 'Nafeel', amount: 5000 },
    { date: '2026-08-04', name: 'Shaheem', amount: 5000 },
    { date: '2026-08-05', name: 'Iyas', amount: 5000 },
    { date: '2026-08-05', name: 'Rinshad', amount: 5000 },
    { date: '2026-08-05', name: 'Badarudheen', amount: 5000 },
    { date: '2026-08-06', name: 'Ajsal', amount: 4000 },
    { date: '2026-08-06', name: 'Naseef', amount: 5000 },
    { date: '2026-08-08', name: 'Faris Rahman', amount: 5000 },
    { date: '2026-08-09', name: 'Nasl', amount: 5000 },
    { date: '2026-08-12', name: 'Midlaj', amount: 4000 },
    { date: '2026-08-22', name: 'Nafih', amount: 5000 },
    { date: '2026-09-07', name: 'Safeer U', amount: 5000 },
    { date: '2026-09-07', name: 'Midlaj', amount: 800 },
    { date: '2026-09-09', name: 'Irshad', amount: 10000 }
  ];

  console.log('Inserting Contributions and Transactions...');
  for (const c of contributions) {
    const member = members[c.name];
    if (!member) throw new Error('Member not found: ' + c.name);

    await prisma.contribution.create({
      data: {
        amount: c.amount,
        paymentDate: new Date(c.date),
        memberId: member.id,
        cycleId: cycle.id
      }
    });

    await prisma.transaction.create({
      data: {
        reference: generateTransactionId(),
        amount: c.amount,
        type: 'Contribution',
        status: 'COMPLETED',
        description: 'Fund Contribution',
        date: new Date(c.date),
        memberId: member.id
      }
    });

    await prisma.member.update({
      where: { id: member.id },
      data: { totalContribution: { increment: c.amount } }
    });
  }

  console.log('Inserting Fund Handover...');
  const farhan = members['Farhan'];
  const handoverAmount = 95000;
  const handoverDate = new Date('2026-09-09');

  await prisma.fundHandover.create({
    data: {
      amount: handoverAmount,
      handoverDate: handoverDate,
      recipientId: farhan.id,
      cycleId: cycle.id
    }
  });

  await prisma.transaction.create({
    data: {
      reference: generateTransactionId(),
      amount: -Math.abs(handoverAmount),
      type: 'Fund Handover',
      status: 'COMPLETED',
      description: 'Fund Handover',
      date: handoverDate,
      memberId: farhan.id
    }
  });

  await prisma.member.update({
    where: { id: farhan.id },
    data: {
      totalReceived: { increment: handoverAmount },
      currentCollections: { increment: 1 },
      hasReceivedHandover: true
    }
  });

  console.log('Validating totals...');
  const totalContributions = await prisma.contribution.aggregate({ _sum: { amount: true } });
  const totalHandovers = await prisma.fundHandover.aggregate({ _sum: { amount: true } });

  const sumCont = totalContributions._sum.amount || 0;
  const sumHand = totalHandovers._sum.amount || 0;
  const balance = sumCont - sumHand;

  if (sumCont !== 95800) throw new Error('Validation failed: Total Contributions = ' + sumCont);
  if (sumHand !== 95000) throw new Error('Validation failed: Total Handovers = ' + sumHand);
  if (balance !== 800) throw new Error('Validation failed: Balance = ' + balance);

  console.log('SUCCESS! Database seeded and validated.');
  console.log('Total Contributions: ₹' + sumCont);
  console.log('Total Handovers: ₹' + sumHand);
  console.log('Balance: ₹' + balance);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
