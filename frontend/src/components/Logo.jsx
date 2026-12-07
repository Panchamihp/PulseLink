import { Link } from 'react-router-dom';

export default function Logo({ size = 'md', showText = true, linkTo = '/' }) {
  const sizes = {
    sm: { icon: 28, text: 'text-lg' },
    md: { icon: 36, text: 'text-xl' },
    lg: { icon: 48, text: 'text-2xl' }
  };
  const s = sizes[size] || sizes.md;

  return (
    <Link to={linkTo} className="flex items-center gap-2 no-underline">
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="64" height="64" rx="14" fill="#0F766E" />
        <path
          d="M32 48c-1.5 0-12-7.5-12-18 0-6 4.5-10 9-10 2.5 0 4.5 1.5 5.5 3.5C35.5 21.5 37.5 20 40 20c4.5 0 9 4 9 10 0 10.5-10.5 18-17 18z"
          fill="#ECFDF5"
        />
        <path
          d="M18 32h6l3-8 4 16 3-10 3 6h9"
          stroke="#F59E0B"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
      {showText && (
        <span className={`font-serif ${s.text} tracking-tight`}>
          <span className="text-teal-700">Pulse</span>
          <span className="text-amber-500">Link</span>
        </span>
      )}
    </Link>
  );
}
