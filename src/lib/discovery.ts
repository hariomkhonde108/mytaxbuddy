import { pages } from './pages';
import { learning, updated } from './learning';
import { brandDescription } from './brand';
export const entries = [
  {path:'/',title:'MyTaxBuddy',desc:brandDescription},
  ...pages.map(page => ({path:'/' + page.slug + '/',title:page.title,desc:page.desc})),
  ...learning.map(page => ({path:'/learn/' + page.slug + '/',title:page.title,desc:page.description})),
  ...[['resources','Resources','Official portals, communities and video explainers'],['learn','Learn','Quick explainers'],['about','About','Why and by whom the site is built'],['privacy','Privacy','Local data and sharing'],['methodology','Methodology','Formulas, assumptions and sources'],['disclaimer','Disclaimer','Estimate limitations'],['contact','Contact','Corrections and feedback'],['my-plan','My Plan','Local offer comparisons'],['tax-calendar','Tax calendar','Official dates and calendar downloads']].map(([slug,title,desc]) => ({path:'/' + slug + '/',title,desc}))
].map(entry => ({...entry,updated}));
