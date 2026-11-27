import React from 'react';
import { Link } from 'react-router-dom';
import Brand from '../../components/Brand';

export default function NotFoundPage() {
  return <main className="min-h-screen grid place-items-center bg-[#f5f8f8] px-6 text-center"><div><Brand /><p className="mt-12 text-sm font-bold uppercase tracking-widest text-[#41767d]">404 · Page not found</p><h1 className="mt-3 text-4xl font-extrabold text-[#0b2e33]">This page isn’t here.</h1><p className="mt-3 text-[#587377]">The link may be old, or the address may have a typo.</p><Link to="/" className="mt-7 inline-flex rounded-xl bg-[#0b2e33] px-5 py-3 font-bold text-white">Back to home</Link></div></main>;
}
