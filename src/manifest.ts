import { parseToolServiceManifest } from '@helloerik-ai/tool-service-runtime';

export const manifest = parseToolServiceManifest({
    version: 1,
    service: {
        id: 'tool-service-example',
        name: 'Tool service example',
        description: 'Independent proof service for the Erik tool-service protocol.',
    },
    tools: [{
        name: 'text_statistics',
        title: 'Calculate text statistics',
        description: 'Returns deterministic character and word counts for bounded input text.',
        inputSchema: {
            type: 'object',
            properties: { text: { type: 'string', maxLength: 1000 } },
            required: ['text'],
            additionalProperties: false,
        },
        outputSchema: {
            type: 'object',
            properties: {
                characterCount: { type: 'integer', minimum: 0 },
                wordCount: { type: 'integer', minimum: 0 },
            },
            required: ['characterCount', 'wordCount'],
            additionalProperties: false,
        },
        api: [],
    }],
});
