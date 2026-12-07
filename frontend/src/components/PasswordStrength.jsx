const RULES = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'An uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { label: 'A lowercase letter (a-z)', test: (p) => /[a-z]/.test(p) },
  { label: 'A number (0-9)', test: (p) => /[0-9]/.test(p) },
  { label: 'A special character (@ # $ % !)', test: (p) => /[^A-Za-z0-9]/.test(p) }
];

const LEVELS = {
  weak: { text: 'Weak', bar: 'bg-red-500', color: 'text-red-600', width: 'w-1/3' },
  medium: { text: 'Medium', bar: 'bg-yellow-500', color: 'text-yellow-600', width: 'w-2/3' },
  strong: { text: 'Strong', bar: 'bg-green-500', color: 'text-green-600', width: 'w-full' }
};

export default function PasswordStrength({ password = '' }) {
  if (!password) return null;

  const results = RULES.map((r) => ({ label: r.label, ok: r.test(password) }));
  const passed = results.filter((r) => r.ok).length;
  const key = passed === RULES.length ? 'strong' : passed >= 3 ? 'medium' : 'weak';
  const level = LEVELS[key];

  return (
    <div className="mt-2">
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className={`h-full transition-all ${level.bar} ${level.width}`} />
      </div>
      <p className={`text-xs font-medium mt-1 ${level.color}`}>
        Password strength: {level.text}
        {key !== 'strong' && ' (all 5 rules below are required)'}
      </p>
      <ul className="mt-1 space-y-0.5">
        {results.map((r) => (
          <li key={r.label} className={`text-xs ${r.ok ? 'text-green-600' : 'text-gray-500'}`}>
            {r.ok ? '✓' : '✗'} {r.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
