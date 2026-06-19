import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Dashboard' },
  { path: '/shipments', label: 'Shipments' },
  { path: '/aircraft', label: 'Aircraft' },
  { path: '/telemetry', label: 'Telemetry' },
  { path: '/health', label: 'System Health' },
];

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className="bg-aerotitan-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-aerotitan-500 rounded-lg flex items-center justify-center font-bold text-lg">
              AT
            </div>
            <div>
              <h1 className="text-xl font-bold">AeroTitan</h1>
              <p className="text-xs text-aerotitan-100">Global Autonomous Cargo Aviation</p>
            </div>
          </div>
          <div className="flex gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === item.path
                    ? 'bg-aerotitan-600 text-white'
                    : 'text-aerotitan-100 hover:bg-aerotitan-800'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
