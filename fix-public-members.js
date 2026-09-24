const fs = require('fs');
let code = fs.readFileSync('src/app/(public)/members/page.tsx', 'utf8');

const queryImport = 'import { useQuery } from "@tanstack/react-query";\n';
if(!code.includes('@tanstack')) {
    code = code.replace('import React', queryImport + 'import React');
}

// Remove state members and loading
code = code.replace(/const \[members, setMembers\] = useState<any\[\]>\(\[\]\);\n/g, '');
code = code.replace(/const \[loading, setLoading\] = useState\(true\);\n/g, '');

const newFetch = `  const { data: membersRes, isLoading: loading } = useQuery({
    queryKey: ['publicMembers'],
    queryFn: () => getMembersList(),
    staleTime: 5 * 60 * 1000,
  });
  
  const members = (membersRes?.data || []).filter((m: any) => m.status === 'ACTIVE');
`;

code = code.replace(/useEffect\(\(\) => \{[\s\S]*?\}, \[\]\);/m, newFetch);

fs.writeFileSync('src/app/(public)/members/page.tsx', code);
