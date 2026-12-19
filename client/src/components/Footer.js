import Link from "next/link";
import {
  FaRecycle,
  FaFacebookF,
  FaXTwitter,
  FaInstagram,
  FaLinkedinIn,
  FaEnvelope,
  FaPhone,
} from "react-icons/fa6";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Waste Categories", href: "/waste-categories" },
  { label: "Login", href: "/login" },
];

const socialLinks = [
  { label: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
  { label: "X", href: "https://x.com", icon: FaXTwitter },
  { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { label: "LinkedIn", href: "https://linkedin.com", icon: FaLinkedinIn },
];

export default function Footer() {
  return (
    <footer className="bg-neutral text-neutral-content">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
        {/* About */}
        <div className="space-y-3">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-success">
            <FaRecycle />
            EcoCollect
          </Link>
          <p className="text-sm opacity-80">
            A simple way to request waste pickup, track your collection, and
            help more waste get recycled.
          </p>
        </div>

        {/* Quick links */}
        <div>
          <h3 className="mb-3 font-semibold text-white">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-success">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Categories (will become dynamic once categories exist in the database) */}
        <div>
          <h3 className="mb-3 font-semibold text-white">Waste Categories</h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/waste-categories" className="hover:text-success">
                Plastic
              </Link>
            </li>
            <li>
              <Link href="/waste-categories" className="hover:text-success">
                Paper
              </Link>
            </li>
            <li>
              <Link href="/waste-categories" className="hover:text-success">
                Glass
              </Link>
            </li>
            <li>
              <Link href="/waste-categories" className="hover:text-success">
                Metal
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-3 font-semibold text-white">Contact Us</h3>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <FaEnvelope /> support@ecocollect.com
            </li>
            <li className="flex items-center gap-2">
              <FaPhone /> +880 1700-000000
            </li>
          </ul>

          <div className="mt-4 flex gap-3">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="btn btn-circle btn-sm btn-outline"
              >
                <social.icon />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 text-sm sm:flex-row lg:px-6">
          <p>© {new Date().getFullYear()} EcoCollect. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy-policy" className="hover:text-success">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-success">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}