import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import logoImage from "@assets/Screenshot 2025-08-06 235300_1754549599860.png";

export default function Header() {
  const [location] = useLocation();
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
  }, []);
  const [isOpen, setIsOpen] = useState(false);

  const isActiveLink = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  const handleLinkClick = (path: string, isScroll?: boolean) => {
    if (isScroll) {
      // Navigate to home first if not already there
      if (location !== "/") {
        window.location.href = "/#how-it-works";
        return;
      }
      // Smooth scroll to the section
      const element = document.getElementById("how-it-works");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const navLinks = [
    { path: "/services", label: "Services" },
    { path: "/marketplace", label: "Marketplace" },
    { path: "/messages", label: "Messages" },
    { path: "#how-it-works", label: "How it Works", isScroll: true },
    { path: "/help", label: "Help" },
  ];

  return (
    <header className="bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-50 w-full header-mobile">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Link href="/">
                <img 
                  src={logoImage} 
                  alt="The Neighborhood - Local Services & Marketplace" 
                  className="h-12 sm:h-16 w-auto cursor-pointer border-2 border-black rounded-lg transition-transform duration-200 hover:scale-110 hover:shadow-lg"
                />
              </Link>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              link.isScroll ? (
                <span
                  key={link.path}
                  onClick={() => handleLinkClick(link.path, link.isScroll)}
                  className="font-semibold transition-colors cursor-pointer text-slate-700 hover:text-purple-600"
                >
                  {link.label}
                </span>
              ) : (
                <Link key={link.path} href={link.path}>
                  <span className={`font-semibold transition-colors cursor-pointer ${
                    isActiveLink(link.path)
                      ? "text-purple-600"
                      : "text-slate-700 hover:text-purple-600"
                  }`}>
                    {link.label}
                  </span>
                </Link>
              )
            ))}
          </nav>

          <div className="hidden md:flex items-center space-x-4">
            {currentUser ? (
              <div className="flex items-center space-x-4">
                <Link href="/dashboard">
                  <Button variant="ghost" className="text-slate-700 hover:text-purple-600 font-semibold">
                    <i className="fas fa-tachometer-alt mr-2"></i>
                    Dashboard
                  </Button>
                </Link>
                <Link href={`/profile/${currentUser.id}`}>
                  <div className="flex items-center space-x-2 cursor-pointer hover:opacity-80 transition-opacity">
                    <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center">
                      {currentUser.profileImage ? (
                        <img
                          src={currentUser.profileImage}
                          alt={currentUser.firstName}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-white text-sm font-medium">
                          {currentUser.firstName?.charAt(0)?.toUpperCase() || "U"}
                        </span>
                      )}
                    </div>
                    <span className="text-slate-700 font-medium">
                      {currentUser.firstName}
                    </span>
                  </div>
                </Link>
              </div>
            ) : (
              <>
                <Link href="/auth">
                  <Button variant="ghost" className="text-slate-700 hover:text-purple-600 font-semibold">
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth">
                  <Button className="btn-primary">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
          
          {/* Mobile menu */}
          <div className="md:hidden flex items-center space-x-2">
            {currentUser && (
              <Link href={`/profile/${currentUser.id}`}>
                <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center">
                  {currentUser.profileImage ? (
                    <img
                      src={currentUser.profileImage}
                      alt={currentUser.firstName}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-sm font-medium">
                      {currentUser.firstName?.charAt(0)?.toUpperCase() || "U"}
                    </span>
                  )}
                </div>
              </Link>
            )}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="p-3 min-h-[44px] min-w-[44px] flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg"
                  style={{ WebkitTapHighlightColor: 'transparent' }}
                >
                  <i className="fas fa-bars text-xl text-slate-700"></i>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px] bg-white shadow-2xl border-l-2 border-gray-200" style={{ zIndex: 99999 }}>
                <nav className="flex flex-col space-y-6 mt-8 px-2">
                  {navLinks.map((link) => (
                    link.isScroll ? (
                      <div
                        key={link.path}
                        onClick={() => {
                          handleLinkClick(link.path, link.isScroll);
                          setIsOpen(false);
                        }}
                        className="font-semibold text-lg py-3 px-2 cursor-pointer block text-slate-700 hover:text-purple-600 bg-gray-50 hover:bg-purple-50 rounded-lg transition-all duration-200 border border-gray-200 mobile-menu-item"
                      >
                        {link.label}
                      </div>
                    ) : (
                      <Link key={link.path} href={link.path}>
                        <div
                          className={`font-semibold text-lg py-3 px-2 cursor-pointer block rounded-lg transition-all duration-200 border mobile-menu-item ${
                            isActiveLink(link.path)
                              ? "text-purple-600 bg-purple-50 border-purple-200"
                              : "text-slate-700 hover:text-purple-600 bg-gray-50 hover:bg-purple-50 border-gray-200"
                          }`}
                          onClick={() => setIsOpen(false)}
                        >
                          {link.label}
                        </div>
                      </Link>
                    )
                  ))}
                  <div className="pt-6 border-t border-gray-300 space-y-3">
                    {currentUser ? (
                      <div className="space-y-3">
                        <Link href="/dashboard">
                          <div className="w-full font-semibold text-lg py-3 px-2 text-slate-700 hover:text-purple-600 bg-gray-50 hover:bg-purple-50 rounded-lg transition-all duration-200 border border-gray-200 flex items-center mobile-menu-item" onClick={() => setIsOpen(false)}>
                            <i className="fas fa-tachometer-alt mr-3"></i>Dashboard
                          </div>
                        </Link>
                        <Link href={`/profile/${currentUser.id}`}>
                          <div className="w-full font-semibold text-lg py-3 px-2 text-slate-700 hover:text-purple-600 bg-gray-50 hover:bg-purple-50 rounded-lg transition-all duration-200 border border-gray-200 flex items-center mobile-menu-item" onClick={() => setIsOpen(false)}>
                            <i className="fas fa-user mr-3"></i>My Profile
                          </div>
                        </Link>
                      </div>
                    ) : (
                      <>
                        <Link href="/auth">
                          <div className="w-full font-semibold text-lg py-3 px-2 text-slate-700 hover:text-purple-600 bg-gray-50 hover:bg-purple-50 rounded-lg transition-all duration-200 border border-gray-200 flex items-center justify-center mobile-menu-item" onClick={() => setIsOpen(false)}>
                            Sign In
                          </div>
                        </Link>
                        <Link href="/auth">
                          <div className="w-full font-semibold text-lg py-3 px-2 text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg transition-all duration-200 border border-purple-600 flex items-center justify-center mobile-menu-item" onClick={() => setIsOpen(false)}>
                            Get Started
                          </div>
                        </Link>
                      </>
                    )}
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
