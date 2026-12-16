import type { ToolHandler } from './app.js';

export const textStatistics: ToolHandler = async argumentsValue => {
    if (Object.keys(argumentsValue).length !== 1 || typeof argumentsValue.text !== 'string'
        || argumentsValue.text.length > 1000) {
        throw new TypeError('Invalid text_statistics arguments');
    }
    const text = argumentsValue.text;
    const trimmed = text.trim();
    return {
        characterCount: [...text].length,
        wordCount: trimmed ? trimmed.split(/\s+/u).length : 0,
    };
};
