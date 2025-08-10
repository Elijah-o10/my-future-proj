import Header from "../components/header";
import Footer from "../components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Github, Linkedin, Mail, MapPin, Calendar, Code, Briefcase } from "lucide-react";
import creatorPhotoPath from "@assets/Screenshot 2025-08-09 182053_1754788867528.png";

export default function AboutCreator() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-emerald-50/20">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
            About the Creator
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Meet the developer behind The Neighborhood - a platform built to connect communities through trusted services and quality products.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardContent className="p-8 text-center">
                <div className="mb-6">
                  <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 p-1">
                    <img 
                      src={creatorPhotoPath} 
                      alt="Creator photo"
                      className="w-full h-full rounded-full object-contain"
                    />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Elijah Rivera Alonzo</h2>
                  <p className="text-purple-600 font-semibold mb-2">Full-Stack Developer</p>
                  <div className="flex items-center justify-center text-gray-600 mb-4">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>AZ, United States</span>
                  </div>
                </div>

                {/* Contact Links */}
                <div className="space-y-3">
                  <a 
                    href="mailto:elijahriv010@gmail.com" 
                    className="flex items-center justify-center space-x-2 w-full p-3 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg transition-all duration-200"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Email Me</span>
                  </a>
                  
                  <div className="flex space-x-2">
                    <a 
                      href="[your-github]" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center p-3 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                    >
                      <Github className="h-4 w-4" />
                    </a>
                    <a 
                      href="[your-linkedin]" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center p-3 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                    >
                      <Linkedin className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* About & Skills */}
          <div className="lg:col-span-2 space-y-8">
            {/* About Section */}
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <Briefcase className="h-5 w-5 mr-2 text-purple-600" />
                  About Me
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed mb-4">
                  The Neighborhood was built with the vision of creating stronger community connections through trusted local services and marketplace transactions. The platform combines modern web technologies with user-centered design to deliver an intuitive and reliable experience.
                </p>
                <p className="text-gray-700 leading-relaxed">Hello I am Elijah and I was born on June,6 in 2010 and i always dreamed of making my own website that I can be proud of so now that I know how to code and made a website that I'm proud of is like a dream come true. And I hope this website is just as useful for you as it was fun making it for me.</p>
              </CardContent>
            </Card>

            {/* Technical Skills */}
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <Code className="h-5 w-5 mr-2 text-purple-600" />
                  Technical Stack
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    "React", "TypeScript", "Node.js", "Express.js", "PostgreSQL", "Drizzle ORM",
                    "Tailwind CSS", "Shadcn/ui", "TanStack Query", "Vite", "Git", "Replit"
                  ].map((tech) => (
                    <Badge 
                      key={tech} 
                      variant="secondary" 
                      className="justify-center py-2 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200"
                    >
                      {tech}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Project Info */}
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <Calendar className="h-5 w-5 mr-2 text-purple-600" />
                  Project Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">The Neighborhood Features</h4>
                    <ul className="text-gray-700 space-y-1">
                      <li>• Local service provider marketplace</li>
                      <li>• Product buying and selling platform</li>
                      <li>• Real-time messaging system</li>
                      <li>• User profiles with reviews and ratings</li>
                      <li>• Location-based service discovery</li>
                      <li>• Responsive design for all devices</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Development Approach</h4>
                    <p className="text-gray-700">
                      Built with modern full-stack technologies focusing on type safety, 
                      developer experience, and scalable architecture. The platform emphasizes 
                      clean code, comprehensive testing, and user-centered design principles.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}