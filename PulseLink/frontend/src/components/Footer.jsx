import Logo from './Logo';
import { Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-teal-800 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="mb-4">
              <span className="font-serif text-2xl">
                <span className="text-white">Pulse</span>
                <span className="text-amber-400">Link</span>
              </span>
            </div>
            <p className="text-teal-100 text-sm leading-relaxed">
              Connecting blood donors, hospitals, and communities through a smarter blood donation management platform.
            </p>
          </div>
          <div>
            <h4 className="font-heading font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm text-teal-100">
              <li><a href="/" className="hover:text-white">Home</a></li>
              <li><a href="/about" className="hover:text-white">About</a></li>
              <li><a href="/contact" className="hover:text-white">Contact</a></li>
              <li><a href="/register/donor" className="hover:text-white">Become a Donor</a></li>
              <li><a href="/register/hospital" className="hover:text-white">Hospital Registration</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-heading font-semibold mb-3">Project Info</h4>
            <p className="text-sm text-teal-100 leading-relaxed">
              PulseLink is a college mini-project demonstrating a full-stack blood donation management system.
            </p>
            <p className="text-sm text-teal-200 mt-3 flex items-center gap-1">
              Made with <Heart size={14} className="text-amber-400 fill-amber-400" /> for saving lives
            </p>
          </div>
        </div>
        <div className="border-t border-teal-700 mt-8 pt-6 text-center text-sm text-teal-200">
          © {new Date().getFullYear()} PulseLink. Connecting Donors. Saving Lives.
        </div>
      </div>
    </footer>
  );
}
