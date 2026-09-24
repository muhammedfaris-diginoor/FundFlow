const fs = require('fs');
let code = fs.readFileSync('src/app/(admin)/dashboard/members/page.tsx', 'utf8');

const queryImport = 'import { useQuery, useQueryClient } from "@tanstack/react-query";\n';
if(!code.includes('@tanstack')) {
    code = code.replace('import React', queryImport + 'import React');
}

// Remove state members and loading
code = code.replace(/const \[members, setMembers\] = useState<any\[\]>\(\[\]\);\n/g, '');
code = code.replace(/const \[loading, setLoading\] = useState\(true\);\n/g, '');

// The fetch function replacement
const newFetch = `  const queryClient = useQueryClient();
  const { data: membersRes, isLoading: loading } = useQuery({
    queryKey: ['members', searchQuery, filterStatus],
    queryFn: () => getMembersList(searchQuery, filterStatus),
    staleTime: 5 * 60 * 1000,
  });
  const members = membersRes?.data || [];

  const refetchData = () => {
    queryClient.invalidateQueries({ queryKey: ['members'] });
  };
`;

code = code.replace(/const fetchMembers = async \(\) => \{[\s\S]*?\}, \[searchQuery, filterStatus\]\);/m, newFetch);
code = code.replace(/fetchMembers\(\)/g, 'refetchData()');
code = code.replace(/onSuccess=\{fetchMembers\}/g, 'onSuccess={refetchData}');

fs.writeFileSync('src/app/(admin)/dashboard/members/page.tsx', code);
