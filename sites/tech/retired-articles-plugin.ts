import type {LoadContext, Plugin} from '@docusaurus/types';
import retiredPaths from './retired-articles.json';

export default function retiredArticles({baseUrl}: LoadContext): Plugin {
  return {
    name: 'retired-articles',
    contentLoaded({actions}) {
      for (const path of retiredPaths) {
        actions.addRoute({
          path: baseUrl + path.slice(1),
          component: '@site/src/components/RetiredArticle',
          exact: true,
        });
      }
    },
  };
}
