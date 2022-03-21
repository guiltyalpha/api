import React, {ReactElement} from "react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm'
import remarkGemoji from 'remark-gemoji'

import './Markdown.scss';

function Markdown(props: {children: string}) {
  const customCodeBlock = ({node, inline, className, children, ...props}: any): ReactElement => {
    const match = /(^#\w{6})\s(.*)/.exec(children.toString());
    return inline && match ? (
      <span className="c-code-style" style={{color: match[1]}}>{match[2]}</span>
    ) : (
      <code className={className} {...props}>{children}</code>
    )
  };

  return (
    <ReactMarkdown className="c-markdown"
                   rehypePlugins={[remarkGfm, remarkGemoji]}
                   children={props.children}
                   components={{code: customCodeBlock}} />
  );
}

export default Markdown;
