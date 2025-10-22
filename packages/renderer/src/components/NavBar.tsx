const links = [
  { href: '#intro', label: 'Intro' },
  { href: '#library', label: 'Library' },
  { href: '#board', label: 'Board' },
  { href: '#tributes', label: 'Tributes' },
  { href: '#contact', label: 'Contact' }
];

const NavBar = () => (
  <nav className="navbar" aria-label="Navigation principale">
    <div className="nav-links">
      {links.map((link) => (
        <a key={link.href} href={link.href}>
          {link.label}
        </a>
      ))}
    </div>
  </nav>
);

export default NavBar;
