import { Link } from "wouter";
import { ServiceWithDetails } from "@shared/schema";

interface ServiceCardProps {
  service: ServiceWithDetails;
}

export default function ServiceCard({ service }: ServiceCardProps) {
  const defaultImage = "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=400&fit=crop";
  const serviceImage = service.images?.[0] || defaultImage;
  const userImage = service.user.profileImage || `https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face`;

  return (
    <div className="card-hover">
      <img
        src={serviceImage}
        alt={service.title}
        className="w-full h-48 object-cover rounded-t-xl"
      />
      <div className="p-6">
        <div className="flex items-center mb-3">
          <Link href={`/profile/${service.user.id}`}>
            <img
              src={userImage}
              alt={`${service.user.firstName} ${service.user.lastName}`}
              className="w-12 h-12 rounded-full object-cover mr-3 cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all"
            />
          </Link>
          <div>
            <h4 className="font-semibold text-slate-900">{service.title}</h4>
            <div className="flex items-center">
              <div className="flex text-amber-400 mr-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <i
                    key={i}
                    className={`fas fa-star ${i < Math.floor(service.avgRating) ? "" : "opacity-30"}`}
                  ></i>
                ))}
              </div>
              <span className="text-sm text-slate-600">
                {service.avgRating.toFixed(1)} ({service.reviewCount} reviews)
              </span>
            </div>
          </div>
        </div>
        <p className="text-slate-600 mb-4 line-clamp-3">{service.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold text-slate-900">
            Starting at ${parseFloat(service.startingPrice).toFixed(0)}
          </span>
          <button className="btn-primary">
            Contact
          </button>
        </div>
      </div>
    </div>
  );
}
