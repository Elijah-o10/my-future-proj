import { Link } from "wouter";
import { ProductWithDetails } from "@shared/schema";

interface ProductCardProps {
  product: ProductWithDetails;
}

export default function ProductCard({ product }: ProductCardProps) {
  const hasImage = product.images && Array.isArray(product.images) && product.images.length > 0;
  const productImage = hasImage ? product.images![0] : null;

  const getConditionBadgeColor = (condition: string) => {
    switch (condition) {
      case "new": return "bg-green-100 text-green-800";
      case "like-new": return "bg-emerald-100 text-emerald-800";
      case "used": return "bg-blue-100 text-blue-800";
      case "handmade": return "bg-purple-100 text-purple-800";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  const formatCondition = (condition: string) => {
    switch (condition) {
      case "like-new": return "Like New";
      case "handmade": return "Handmade";
      default: return condition.charAt(0).toUpperCase() + condition.slice(1);
    }
  };

  return (
    <Link href={`/product/${product.id}`}>
      <div className="card-hover group overflow-hidden cursor-pointer">
        <div className="relative">
          {productImage ? (
            <img
              src={productImage}
              alt={product.title}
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
            <span className="text-lg font-bold gradient-text">${parseFloat(product.price).toFixed(0)}</span>
          </div>
          <div className="absolute top-4 left-4">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getConditionBadgeColor(product.condition)}`}>
              {formatCondition(product.condition)}
            </span>
          </div>
        </div>
      <div className="p-6">
        <h4 className="font-bold text-slate-900 mb-3 text-lg group-hover:text-purple-700 transition-colors">{product.title}</h4>
        <p className="text-slate-600 mb-4 line-clamp-2 leading-relaxed">{product.description}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div 
                className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center mr-3 cursor-pointer hover:ring-2 hover:ring-emerald-500 transition-all"
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.href = `/profile/${product.user.id}`;
                }}
              >
                {product.user.profileImage ? (
                  <img
                    src={product.user.profileImage}
                    alt={`${product.user.firstName} ${product.user.lastName}`}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-white text-xs font-medium">
                    {product.user.firstName?.charAt(0)?.toUpperCase()}{product.user.lastName?.charAt(0)?.toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <span className="text-sm text-slate-600 font-medium">
                  {product.user.firstName} {product.user.lastName.charAt(0)}.
                </span>
                <div className="flex text-amber-400 mt-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <i
                      key={i}
                      className={`fas fa-star text-xs ${i < Math.floor(parseFloat(product.user.rating || "0")) ? "" : "opacity-30"}`}
                    ></i>
                  ))}
                </div>
              </div>
            </div>
            <button 
              className="btn-emerald text-sm px-4 py-2"
              onClick={(e) => {
                e.stopPropagation();
                window.location.href = `/product/${product.id}`;
              }}
            >
              <i className="fas fa-shopping-cart mr-2"></i>View
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
