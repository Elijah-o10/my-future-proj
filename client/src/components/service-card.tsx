import { Link } from "wouter";
import { ServiceWithDetails } from "@shared/schema";

interface ServiceCardProps {
  service: ServiceWithDetails;
}

export default function ServiceCard({ service }: ServiceCardProps) {
  const hasImage = service.images && Array.isArray(service.images) && service.images.length > 0;
  const serviceImage = hasImage ? service.images![0] : null;

  return (
    <Link href={`/service/${service.id}`}>
      <div className="card-hover group overflow-hidden cursor-pointer">
        <div className="relative">
          {serviceImage ? (
            <img
              src={serviceImage}
              alt={service.title}
              className="w-full h-52 object-cover rounded-t-2xl group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-52 bg-gradient-to-br from-slate-100 to-slate-200 rounded-t-2xl flex items-center justify-center group-hover:from-slate-200 group-hover:to-slate-300 transition-all duration-300">
              <div className="text-center">
                <i className="fas fa-camera text-4xl text-slate-400 mb-2"></i>
                <p className="text-slate-500 text-sm font-medium">No image uploaded</p>
              </div>
            </div>
          )}
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
            <span className="text-lg font-bold gradient-text">${parseFloat(service.startingPrice).toFixed(0)}</span>
          </div>
        </div>
      <div className="p-6">
        <div className="flex items-center mb-4">
          <div 
            className="w-14 h-14 rounded-full bg-slate-900 flex items-center justify-center mr-4 cursor-pointer hover:ring-4 hover:ring-purple-200 transition-all"
            onClick={(e) => {
              e.stopPropagation();
              window.location.href = `/profile/${service.user.id}`;
            }}
          >
            {service.user.profileImage ? (
              <img
                src={service.user.profileImage}
                alt={`${service.user.firstName} ${service.user.lastName}`}
                className="w-14 h-14 rounded-full object-cover"
              />
            ) : (
              <span className="text-white text-lg font-medium">
                {service.user.firstName?.charAt(0)?.toUpperCase()}{service.user.lastName?.charAt(0)?.toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-lg group-hover:text-purple-700 transition-colors">{service.title}</h4>
            <div className="flex items-center mt-1">
              <div className="flex text-amber-400 mr-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <i
                    key={i}
                    className={`fas fa-star text-sm ${i < Math.floor(Number(service.avgRating || 0)) ? "" : "opacity-30"}`}
                  ></i>
                ))}
              </div>
              <span className="text-sm text-slate-600 font-medium">
                {Number(service.avgRating || 0).toFixed(1)} ({service.reviewCount} reviews)
              </span>
            </div>
          </div>
        </div>
        <p className="text-slate-600 mb-6 line-clamp-3 leading-relaxed">{service.description}</p>
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-500">
              <i className="fas fa-map-marker-alt mr-1"></i>
              {service.location}
            </div>
            <button 
              className="btn-primary text-sm px-4 py-2"
              onClick={(e) => {
                e.stopPropagation();
                window.location.href = `/service/${service.id}`;
              }}
            >
              <i className="fas fa-envelope mr-2"></i>Contact
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
