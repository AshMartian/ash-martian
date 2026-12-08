import { type ReactNode } from 'react';

import { parseMarkdown, tokenizeInline, type InlinePart } from '~/lib/markdown';

function RichText({ text }: { text: string }) {
  const parts = tokenizeInline(text);
  return (
    <>
      {parts.map((part, index) => (
        <Inline key={`${part.type}-${index}`} part={part} />
      ))}
    </>
  );
}

function Inline({ part }: { part: InlinePart }) {
  if (part.type === 'code') {
    return <code className="rounded bg-white/10 px-1 py-0.5 text-sm">{part.value}</code>;
  }
  if (part.type === 'bold') {
    return <strong>{part.value}</strong>;
  }
  if (part.type === 'link') {
    const external = part.href.startsWith('http');
    return (
      <a
        href={part.href}
        className="underline decoration-white/40 underline-offset-4 hover:decoration-white"
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {part.label}
      </a>
    );
  }
  return <>{part.value}</>;
}

export function Markdown({ source }: { source: string }) {
  const blocks = parseMarkdown(source);
  return (
    <div className="selectable space-y-4 leading-relaxed">
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </div>
  );
}

function Block({ block }: { block: ReturnType<typeof parseMarkdown>[number] }): ReactNode {
  if (block.type === 'heading') {
    if (block.level === 1) return <h3 className="text-2xl font-bold">{block.text}</h3>;
    if (block.level === 2) return <h3 className="text-xl font-bold">{block.text}</h3>;
    return <h4 className="text-lg font-semibold">{block.text}</h4>;
  }
  if (block.type === 'list') {
    return (
      <ul className="list-disc space-y-2 pl-6">
        {block.items.map((item) => (
          <li key={item}>
            <RichText text={item} />
          </li>
        ))}
      </ul>
    );
  }
  if (block.type === 'code') {
    return (
      <pre className="overflow-x-auto rounded-lg bg-white/5 p-4 text-sm whitespace-pre-wrap">
        {block.text}
      </pre>
    );
  }
  if (block.type === 'table') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr>
              {block.headers.map((header) => (
                <th key={header} className="border border-white/20 px-3 py-2 font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {block.headers.map((_, cellIndex) => (
                  <td key={cellIndex} className="border border-white/20 px-3 py-2 align-top">
                    <RichText text={row[cellIndex] ?? ''} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <p>
      <RichText text={block.text} />
    </p>
  );
}
