
"use client";
import React from 'react';

const COLOR_MAP: Record<string, string> = {
    'قرمز': '#e53935',    // red-600
    'نارنجی': '#fb8c00', // orange-500
    'زرد': '#fdd835',    // yellow-400
    'سبز': '#43a047',    // green-600
    'آبی': '#1e88e5',    // blue-600
    'نیلی': '#3949ab',   // indigo-600
    'بنفش': '#8e24aa',   // purple-600
    'سفید': '#ffffff',
    'سیاه': '#000000',
};

interface ColoredTextProps {
    text: string;
}

export function ColoredText({ text }: ColoredTextProps) {
    if (!text) return null;
    
    const regex = /\[(قرمز|نارنجی|زرد|سبز|آبی|نیلی|بنفش|سفید|سیاه)\](.*?)\[\/\1\]/g;
    
    let lastIndex = 0;
    const parts = [];
    let match;

    while ((match = regex.exec(text)) !== null) {
        // Add the text before the match
        if (match.index > lastIndex) {
            parts.push(<span key={`text-${lastIndex}`}>{text.substring(lastIndex, match.index)}</span>);
        }
        
        const colorName = match[1];
        const content = match[2];
        const colorValue = COLOR_MAP[colorName];

        parts.push(<span key={`color-${match.index}`} style={{ color: colorValue, fontWeight: 'bold' }}>{content}</span>);

        lastIndex = regex.lastIndex;
    }

    // Add any remaining text after the last match
    if (lastIndex < text.length) {
        parts.push(<span key={`text-${lastIndex}`}>{text.substring(lastIndex)}</span>);
    }
    
    if (parts.length === 0) {
        return <span>{text}</span>;
    }

    return <>{parts}</>;
}
