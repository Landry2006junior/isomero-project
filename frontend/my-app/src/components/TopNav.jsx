import { FiBookOpen, FiClipboard, FiHome, FiLayers, FiPackage, FiUser } from 'react-icons/fi'

const NavLink = ({ href, icon: Icon, label }) => (
  <a className="nav-link" href={href}>
    <Icon aria-hidden="true" />
    <span>{label}</span>
  </a>
)

export default function TopNav({ showAdmin }) {
  return (
    <nav className="top-nav">
      <div className="nav-brand">
        <FiBookOpen aria-hidden="true" />
        <span>Isomero Library</span>
      </div>
      <div className="nav-links">
        <NavLink href="#overview" icon={FiHome} label="Overview" />
        <NavLink href="#catalog" icon={FiBookOpen} label="Catalog" />
        <NavLink href="#loans" icon={FiClipboard} label="Loans" />
        <NavLink href="#holds" icon={FiLayers} label="Holds" />
        <NavLink href="#profile" icon={FiUser} label="Profile" />
        {showAdmin && <NavLink href="#admin" icon={FiUser} label="Admin" />}
        {showAdmin && <NavLink href="#import" icon={FiPackage} label="Import" />}
      </div>
    </nav>
  )
}
