import type { ReactNode } from "react";

// The frozen copy uses exactly two inline constructs: [text](href) links and
// **bold**. Everything else renders as plain text (React escapes it by default).
export function Md({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g);
  const nodes: ReactNode[] = parts.map((part, index) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      return (
        <a key={index} href={link[2]}>
          {link[1]}
        </a>
      );
    }
    const bold = part.match(/^\*\*([^*]+)\*\*$/);
    if (bold) {
      return <strong key={index}>{bold[1]}</strong>;
    }
    return part;
  });
  return <>{nodes}</>;
}
