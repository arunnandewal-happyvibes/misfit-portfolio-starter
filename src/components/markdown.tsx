import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Raw HTML in Markdown is ignored, so a pasted <script> cannot run.
export function Markdown({ children }: { children: string }) {
  return (
    <div className="pf-prose">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ h1: "h2", a: ({ node: _, ...p }) => <a {...p} rel="noopener noreferrer" />, img: ({ node: _, alt, ...p }) => <img alt={alt ?? ""} loading="lazy" {...p} /> }}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
