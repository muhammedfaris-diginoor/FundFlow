const fs = require('fs');
let code = fs.readFileSync('src/app/(admin)/dashboard/contributions/page.tsx', 'utf8');

const queryImport = 'import { useQuery, useQueryClient } from "@tanstack/react-query";\n';
if(!code.includes('@tanstack')) {
    code = code.replace('import React', queryImport + 'import React');
}

// Remove local states
code = code.replace(/const \[contributions, setContributions\] = useState<any\[\]>\(\[\]\);\n/g, '');
code = code.replace(/const \[members, setMembers\] = useState<any\[\]>\(\[\]\);\n/g, '');
code = code.replace(/const \[loading, setLoading\] = useState\(true\);\n/g, '');

const newFetch = `  const queryClient = useQueryClient();
  const { data: contributionsRes, isLoading: loadingConts } = useQuery({
    queryKey: ['contributions'],
    queryFn: () => getContributionsList(),
    staleTime: 5 * 60 * 1000,
  });
  const contributions = contributionsRes?.data || [];

  const { data: membersRes, isLoading: loadingMembers } = useQuery({
    queryKey: ['members', 'ACTIVE'],
    queryFn: () => getMembersList("", "ACTIVE"),
    staleTime: 5 * 60 * 1000,
  });
  const members = membersRes?.data || [];
  
  const loading = loadingConts || loadingMembers;

  const refetchData = () => {
    queryClient.invalidateQueries({ queryKey: ['contributions'] });
  };
`;

code = code.replace(/const fetchInitialData = async \(\) => \{[\s\S]*?\}, \[isModalOpen\]\);/m, newFetch);
code = code.replace(/fetchInitialData\(\)/g, 'refetchData()');

fs.writeFileSync('src/app/(admin)/dashboard/contributions/page.tsx', code);
