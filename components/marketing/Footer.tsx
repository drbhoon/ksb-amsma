export function Footer() {
  return (
    <footer className="amsma-footer">
      <div className="amsma-footer-inner">
        <div>
          <img src="/assets/brand/AMSMA_QuarryStrata_Option3_Reversed.svg" alt="AMSMA" width="96" height="91" className="amsma-footer-mark" />
          <p className="amsma-footer-tag">Knowledge, standards and responsible practice for the aggregate and M sand sector.</p>
        </div>
        <nav className="amsma-footer-nav" aria-label="Footer navigation">
          <Link href="/">Home</Link><Link href="/about">About</Link><Link href="/committee">Committee</Link><Link href="/resources">Resources</Link><Link href="/forum">Forum</Link><Link href="/membership">Membership</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/portal/login">Login</Link>
        </nav>
        <div className="amsma-footer-contact"><p>Flat No. 1609, Panchmukhi SRA CHS</p><p>Mumbai 400 078, Maharashtra, India</p><p><a href="mailto:amsma2026@gmail.com">amsma2026@gmail.com</a></p></div>
      </div>
      <div className="amsma-footer-legal">© 2026 AMSMA. Registered under the Societies Registration Act, 1860 · Reg. No. Greater Mu/0001978/2026</div>
    </footer>
  );
}
import Link from 'next/link';
