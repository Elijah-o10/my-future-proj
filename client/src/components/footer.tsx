import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link href="/">
              <h3 className="text-2xl font-bold mb-4 cursor-pointer">The Neighborhood</h3>
            </Link>
            <p className="text-slate-400 mb-6">
              Connecting communities through trusted services and quality products. Find what you need, when you need it.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="bg-slate-800 hover:bg-slate-700 p-2 rounded transition-colors">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" className="bg-slate-800 hover:bg-slate-700 p-2 rounded transition-colors">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className="bg-slate-800 hover:bg-slate-700 p-2 rounded transition-colors">
                <i className="fab fa-instagram"></i>
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">For Users</h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <Link href="/services">
                  <span className="hover:text-white transition-colors cursor-pointer">Find Services</span>
                </Link>
              </li>
              <li>
                <Link href="/marketplace">
                  <span className="hover:text-white transition-colors cursor-pointer">Browse Products</span>
                </Link>
              </li>
              <li><a href="#" className="hover:text-white transition-colors">Safety Tips</a></li>
              <li><a href="/#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">For Providers</h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="#" className="hover:text-white transition-colors">List Your Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Sell Products</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Success Stories</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Resources</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-400 text-sm">© 2025 The Neighborhood. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors">Privacy Policy</a>
            <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors">Terms of Service</a>
            <a href="#" className="text-slate-400 hover:text-white text-sm transition-colors">Contact Us</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
