const fs = require('fs');
let code = fs.readFileSync('src/app/(admin)/dashboard/cycles/page.tsx', 'utf8');

const queryImport = 'import { useQuery, useQueryClient } from "@tanstack/react-query";\n';
if(!code.includes('@tanstack')) {
    code = code.replace('import React', queryImport + 'import React');
}

// Remove local states
code = code.replace(/const \[cycles, setCycles\] = useState<any\[\]>\(\[\]\);\n/g, '');
code = code.replace(/const \[activeStats, setActiveStats\] = useState<any>\(null\);\n/g, '');
code = code.replace(/const \[members, setMembers\] = useState<any\[\]>\(\[\]\);\n/g, '');

const newFetch = `  const queryClient = useQueryClient();
  
  const { data: cycles = [] } = useQuery({
    queryKey: ['cycles'],
    queryFn: () => getCycles(),
    staleTime: 5 * 60 * 1000,
  });

  const activeCycle = cycles.find((c: any) => c.status === "ACTIVE");

  const { data: activeStats = null } = useQuery({
    queryKey: ['cycleStats', activeCycle?.id],
    queryFn: () => activeCycle ? getCycleStats(activeCycle.id) : null,
    enabled: !!activeCycle,
    staleTime: 5 * 60 * 1000,
  });

  const { data: membersRes } = useQuery({
    queryKey: ['members', 'ACTIVE'],
    queryFn: () => getMembersList("", "ACTIVE"),
    staleTime: 5 * 60 * 1000,
  });
  const members = membersRes?.data || [];

  const fetchCycles = () => {
    queryClient.invalidateQueries({ queryKey: ['cycles'] });
    queryClient.invalidateQueries({ queryKey: ['cycleStats'] });
  };
`;

code = code.replace(/const fetchCycles = async \(\) => \{[\s\S]*?\}, \[\]\);/m, newFetch);

fs.writeFileSync('src/app/(admin)/dashboard/cycles/page.tsx', code);
