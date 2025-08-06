import Header from "../components/header";
import Footer from "../components/footer";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function ComingSoon() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-emerald-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <div className="mb-8">
            <i className="fas fa-tools text-6xl text-purple-600 mb-6"></i>
            <h1 className="text-4xl font-bold gradient-text mb-4">Coming Soon</h1>
            <p className="text-xl text-slate-600 mb-8">
              We're working hard to bring you this feature. It will be available soon!
            </p>
          </div>
          
          <div className="bg-white/50 backdrop-blur-sm rounded-2xl p-8 shadow-lg mb-8">
            <h2 className="text-2xl font-semibold text-slate-900 mb-4">What to expect:</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              <div className="flex items-start">
                <i className="fas fa-plus text-emerald-600 mt-1 mr-3"></i>
                <div>
                  <h3 className="font-semibold text-slate-900">Create Listings</h3>
                  <p className="text-slate-600">Add your services and products with detailed information</p>
                </div>
              </div>
              <div className="flex items-start">
                <i className="fas fa-edit text-blue-600 mt-1 mr-3"></i>
                <div>
                  <h3 className="font-semibold text-slate-900">Edit Listings</h3>
                  <p className="text-slate-600">Update your listings anytime with new photos and details</p>
                </div>
              </div>
              <div className="flex items-start">
                <i className="fas fa-chart-line text-purple-600 mt-1 mr-3"></i>
                <div>
                  <h3 className="font-semibold text-slate-900">Analytics</h3>
                  <p className="text-slate-600">Track views, inquiries, and performance metrics</p>
                </div>
              </div>
              <div className="flex items-start">
                <i className="fas fa-bell text-amber-600 mt-1 mr-3"></i>
                <div>
                  <h3 className="font-semibold text-slate-900">Notifications</h3>
                  <p className="text-slate-600">Get instant alerts for new inquiries and messages</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="space-x-4">
            <Link href="/">
              <Button className="btn-primary">
                <i className="fas fa-home mr-2"></i>Return Home
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline">
                <i className="fas fa-tachometer-alt mr-2"></i>Go to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}