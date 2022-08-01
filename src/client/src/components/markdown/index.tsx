import React, { ReactElement } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkDirective from 'remark-directive';
import remarkDirectiveRehype from 'remark-directive-rehype';
import remarkUnwrapImages from 'remark-unwrap-images';

import { Image, Button } from '../UI';

import st from './markdown.module.css';

type Props = {
  children: string
  bucket: string
}

export const Markdown = ({
  children,
  bucket,
}: Props) => {
  const customImageBlock = ({ src, alt }: any): ReactElement => {
    const fullUrl = `https://${ bucket }.s3.amazonaws.com/${ src }`;

    return <Image src={ fullUrl } alt={ alt }/>;
  };

  const customSection = ({ className, children }: any) => {
    return <section className={ st[className] }>{ children }</section>
  };

  const customDiv = ({ className, children }: any) => {
    return <div className={ st[className] }>{ children }</div>
  };

  const customP = ({ className, children }: any) => {
    if(children && children[0] && children.length > 1) {
      return children;
    }

    return <p className={ st[className] }>{ children }</p>;
  };

  const customA = ({ children }: any) => {
    const { type, href, title } = JSON.parse(children[0]);

    if(!(type && href && title)) {
      return '';
    }

    if(type === 'link') {
      return <a
        className={ st.link }
        rel="noreferrer"
        target="_blank"
        href={ href }
      >
        { title }
      </a>
    }

    if(type === 'button') {
      return <Button
        className="c-button"
        style="primary"
        href={ href }
        target='_blank'
      >{ title }</Button>
    }
  };

  return (
    <ReactMarkdown
      className={ st.markdown }
      remarkPlugins={ [remarkDirective, remarkDirectiveRehype, remarkUnwrapImages ] }
      components={ {
        img: customImageBlock,
        div: customDiv,
        section: customSection,
        p: customP,
        a: customA as any,
      } }
      unwrapDisallowed
    >
      { children }
    </ReactMarkdown>
  );
}

export default Markdown;
