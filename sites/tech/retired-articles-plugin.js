const retiredPaths = require('./retired-articles.json');

module.exports = function retiredArticles({baseUrl}) {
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
};
