import Link from 'next/link';
import { ExternalLink, Mail, Phone } from 'lucide-react';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="brand brand--light">
            <img src="/brand-logo.jpg" alt="" />
            <span>
              ESTAVO<small>BY SOFOTONIC</small>
            </span>
          </Link>
          <p>
            ESTAVO is a complete Real Estate Marketplace and Property Management SaaS by SOFOTONIC.
            Manage Properties. Simplify Living.
          </p>
          <a href="mailto:mtanveerdev@gmail.com">
            <Mail size={15} />
            mtanveerdev@gmail.com
          </a>
          <a href="tel:+923257048768">
            <Phone size={15} />
            +92 325 7048768
          </a>
          <a href="https://tanveer-49ddc.web.app/" target="_blank" rel="noreferrer">
            <ExternalLink size={15} />
            Created by Tanveer · Portfolio
          </a>
        </div>

        <div className="footer-column">
          <b>Platform</b>
          <Link href="/">Home</Link>
          <Link href="/properties">Properties</Link>
          <Link href="/agents">Agents</Link>
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/help">Help</Link>
        </div>

        <div className="footer-column">
          <b>Legal &amp; Account</b>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
          <Link href="/login">Login</Link>
          <Link href="/signup">Sign up</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} ESTAVO by SOFOTONIC. Created by Tanveer.</span>
        <span>Manage Properties. Simplify Living.</span>
      </div>
    </footer>
  );
}
