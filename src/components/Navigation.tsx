import Link from 'next/link';

export default function Navigation() {
  return (
    <nav className="nav-container">
      <div className="nav-content">
        <Link href="/" className="nav-title">
          Buyer Lead Intake
        </Link>
        <div className="nav-links">
          <Link href="/buyers" className="nav-link">
            All Buyers
          </Link>
          <Link href="/buyers/import" className="nav-link">
            Import
          </Link>
          <Link href="/buyers/export" className="nav-link">
            Export
          </Link>
          <Link href="/buyers/new" className="nav-button">
            Add New Buyer
          </Link>
        </div>
      </div>
    </nav>
  );
}
