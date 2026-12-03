import Link from 'next/link';
import SiteHeader from './ui/SiteHeader';
import SiteFooter from './ui/SiteFooter';
export default function NotFound() { return <><SiteHeader /><main className="not-found"><span>404</span><h1>This page isn’t here.</h1><p>The link may be old, or the address may contain a typo.</p><Link href="/">Back to home</Link></main><SiteFooter /></> }
