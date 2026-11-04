import type { ReactNode } from 'react';
import { Redirect } from '@docusaurus/router';

// The tech site has no landing of its own: www.andrewhorbach.com is the landing.
export default function Home(): ReactNode {
  return <Redirect to="/blog" />;
}
