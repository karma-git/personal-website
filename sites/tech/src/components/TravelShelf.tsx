import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import BlogListPaginator from '@theme/BlogListPaginator';
import type {Props} from '@theme/BlogListPage';

export default function TravelShelf({items,metadata}:Props) {
  return <Layout title={metadata.blogTitle} description={metadata.blogDescription}>
    <main className="folio travel-shelf"><header className="mast"><h1>Travel <em>comics.</em></h1></header>
      {items.map(({content})=>{
        const {title,permalink,frontMatter,date}=content.metadata;
        return <Link key={permalink} className="journal-cover" to={permalink}>
          {frontMatter.image && <img alt="" src={frontMatter.image} />}
          <div><time dateTime={date}>{date.slice(0,4)}</time><h2>{title}</h2><span>Read the journal →</span></div>
        </Link>;
      })}
      <BlogListPaginator metadata={metadata}/>
    </main>
  </Layout>;
}
