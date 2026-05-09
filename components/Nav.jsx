// components/Nav.jsx — Bottom navigation bar (mobile-first)
'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', icon: '🏠', label: 'Home' },
  { href: '/houses', icon: '🏡', label: 'Houses' },
  { href: '/recipes', icon: '📖', label: 'Recipes' },
  { href: '/plan', icon: '📋', label: 'Meal Plan' },
  { href: '/shopping', icon: '🛒', label: 'Shop' },
  { href: '/deliveries', icon: '📦', label: 'Deliveries' },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 safe-area-inset-bottom">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center flex-1 h-full tap-target transition-colors ${
                active ? 'text-nest-600' : 'text-gray-400'
              }`}
            >
              <span className="text-xl leading-none">{item.icon}</span>
              <span className="text-[10px] mt-1 font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
