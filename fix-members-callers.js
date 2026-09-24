const fs = require('fs');

const files = [
  'src/app/(admin)/dashboard/members/page.tsx',
  'src/app/(admin)/dashboard/contributions/page.tsx',
  'src/app/(admin)/dashboard/handovers/page.tsx',
  'src/app/(admin)/dashboard/cycles/page.tsx',
  'src/app/(public)/members/page.tsx'
];

for (const file of files) {
  if (!fs.existsSync(file)) continue;
  let code = fs.readFileSync(file, 'utf8');

  // Fix: const data = await getMembersList(...) => const res = await getMembersList(...); const data = res.data;
  code = code.replace(/const data = await getMembersList\((.*?)\);/g, 'const res = await getMembersList($1);\n        const data = res.data;');
  
  // Fix: getMembersList().then(data => setMembers(data || []))
  code = code.replace(/getMembersList\(\)\.then\(data => setMembers\(data \|\| \[\]\)\);/g, 'getMembersList().then(res => setMembers(res.data || []));');
  
  // Fix Promise.all arrays
  code = code.replace(/const \[contributionsData, membersData\] = await Promise\.all\(\[/g, 'const [contributionsData, membersRes] = await Promise.all([');
  code = code.replace(/setMembers\(membersData \|\| \[\]\);/g, 'setMembers(membersRes?.data || []);');
  
  code = code.replace(/const \[handoversData, membersData, activeCycleData\] = await Promise\.all\(\[/g, 'const [handoversData, membersRes, activeCycleData] = await Promise.all([');
  
  fs.writeFileSync(file, code);
}
