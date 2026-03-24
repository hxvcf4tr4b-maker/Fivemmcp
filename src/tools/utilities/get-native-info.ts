import { NATIVES_DB } from '../../data/natives.js';
import type { GetNativeInfoInput } from '../../schemas/framework.js';

type McpContent = { content: Array<{ type: 'text'; text: string }> };

export async function handleGetNativeInfo(args: GetNativeInfoInput): Promise<McpContent> {
  const query = args.query.trim().toUpperCase();

  const found = NATIVES_DB.find(
    (n) =>
      n.name.toUpperCase() === query ||
      n.hash.toUpperCase() === query ||
      n.altHashes?.some((h) => h.toUpperCase() === query)
  );

  if (!found) {
    // Fuzzy search: find natives that contain the query
    const fuzzy = NATIVES_DB.filter(
      (n) =>
        n.name.toUpperCase().includes(query) ||
        n.hash.toUpperCase().includes(query)
    ).slice(0, 10);

    if (fuzzy.length === 0) {
      return {
        content: [
          {
            type: 'text',
            text: `No native found matching: ${args.query}\n\nTip: Try searching by partial name, e.g. "PLAYER_PED" or "0x43A6"`,
          },
        ],
      };
    }

    return {
      content: [
        {
          type: 'text',
          text: [
            `No exact match found for '${args.query}'. Did you mean one of these?`,
            ``,
            ...fuzzy.map(
              (n) =>
                `  ${n.name} (${n.hash}) - ${n.namespace} - ${n.returnType}`
            ),
          ].join('\n'),
        },
      ],
    };
  }

  const params =
    found.parameters.length > 0
      ? found.parameters.map((p) => `${p.type} ${p.name}`).join(', ')
      : 'void';

  const lines: string[] = [
    `Native: ${found.name}`,
    `Hash: ${found.hash}`,
    `Namespace: ${found.namespace}`,
    `Signature: ${found.returnType} ${found.name}(${params})`,
    ``,
    `Description:`,
    `  ${found.description}`,
    ``,
    `Available on: ${found.apisets?.join(', ') ?? 'client'}`,
  ];

  if (found.parameters.length > 0) {
    lines.push(``, `Parameters:`);
    found.parameters.forEach((p) => {
      lines.push(`  ${p.type} ${p.name}${p.description ? ` - ${p.description}` : ''}`);
    });
  }

  if (found.examples && found.examples.length > 0) {
    lines.push(``, `Example:`);
    lines.push('```lua');
    lines.push(found.examples[0]);
    lines.push('```');
  }

  return {
    content: [
      {
        type: 'text',
        text: lines.join('\n'),
      },
    ],
  };
}
