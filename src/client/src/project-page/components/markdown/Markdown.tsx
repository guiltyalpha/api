import React, {ReactElement} from "react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkGemoji from 'remark-gemoji';

import './Markdown.scss';

function Markdown(props: {children: string, bucket: string}) {
  const md = props.children ? props.children.replace(/\\n/g, '&nbsp;\n\r') : '';

  const customCodeBlock = ({node, inline, className, children, ...props}: any): ReactElement => {
    const match = /(^#\w{6})\s(.*)/.exec(children.toString());
    return inline && match ? (
      <span className="c-code-style" style={{color: match[1]}}>{match[2]}</span>
    ) : (
      <code className={className} {...props}>{children}</code>
    )
  };

  const customImageBlock = ({src, alt}: any): ReactElement => {
    const fullUrl = `https://${props.bucket}.s3.amazonaws.com/${src}`;
    return <img src={fullUrl} alt={alt} />
  };

  return (
    <ReactMarkdown className="c-markdown"
                   rehypePlugins={[remarkGfm, remarkGemoji]}
                   children={md}
                   components={{code: customCodeBlock, img: customImageBlock}} />
  );
}

export default Markdown;
