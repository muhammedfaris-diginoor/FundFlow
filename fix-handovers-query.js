const fs = require('fs');
let code = fs.readFileSync('src/app/(admin)/dashboard/handovers/page.tsx', 'utf8');

const queryImport = 'import { useQuery, useQueryClient } from "@tanstack/react-query";\n';
if(!code.includes('@tanstack')) {
    code = code.replace('import React', queryImport + 'import React');
}

// Remove local states that will be handled by React Query
code = code.replace(/const \[handovers, setHandovers\] = useState<any\[\]>\(\[\]\);\n/g, '');
code = code.replace(/const \[members, setMembers\] = useState<any\[\]>\(\[\]\);\n/g, '');
code = code.replace(/const \[stats, setStats\] = useState\(\{ totalFundDistributed: 0, membersReceived: 0, membersPending: 0 \}\);\n/g, '');
code = code.replace(/const \[loading, setLoading\] = useState\(true\);\n/g, '');

const newFetch = `  const queryClient = useQueryClient();
  const { data: handoversRes, isLoading: loadingHandovers } = useQuery({
    queryKey: ['handovers'],
    queryFn: () => getHandoversList(),
    staleTime: 5 * 60 * 1000,
  });
  const handovers = handoversRes?.data || [];

  const { data: membersRes, isLoading: loadingMembers } = useQuery({
    queryKey: ['members', 'ACTIVE'],
    queryFn: () => getMembersList("", "ACTIVE"),
    staleTime: 5 * 60 * 1000,
  });
  const members = membersRes?.data || [];

  const { data: statsRes, isLoading: loadingStats } = useQuery({
    queryKey: ['handoverStats'],
    queryFn: () => getHandoverStats(),
    staleTime: 5 * 60 * 1000,
  });
  const stats = statsRes || { totalFundDistributed: 0, membersReceived: 0, membersPending: 0 };
  
  const loading = loadingHandovers || loadingMembers || loadingStats;

  const refetchData = () => {
    queryClient.invalidateQueries({ queryKey: ['handovers'] });
    queryClient.invalidateQueries({ queryKey: ['handoverStats'] });
  };
`;

code = code.replace(/const fetchInitialData = async \(\) => \{[\s\S]*?\}, \[isModalOpen\]\);/m, newFetch);
code = code.replace(/fetchInitialData\(\)/g, 'refetchData()');

fs.writeFileSync('src/app/(admin)/dashboard/handovers/page.tsx', code);
