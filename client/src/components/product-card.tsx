import { Link } from "wouter";
import { ProductWithDetails } from "@shared/schema";

interface ProductCardProps {
  product: ProductWithDetails;
}

export default function ProductCard({ product }: ProductCardProps) {
  const defaultImage = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=600&fit=crop";
  const productImage = product.images?.[0] || defaultImage;
  const userImage = product.user.profileImage || `https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face`;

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
    <div className="card-hover">
      <img
        src={productImage}
        alt={product.title}
        className="w-full h-48 object-cover rounded-t-xl"
      />
      <div className="p-4">
        <h4 className="font-semibold text-slate-900 mb-2">{product.title}</h4>
        <p className="text-slate-600 text-sm mb-3 line-clamp-2">{product.description}</p>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xl font-bold text-slate-900">
            ${parseFloat(product.price).toFixed(0)}
          </span>
          <span className={`px-2 py-1 rounded text-xs font-medium ${getConditionBadgeColor(product.condition)}`}>
            {formatCondition(product.condition)}
          </span>
        </div>
        <div className="flex items-center mb-3">
          <Link href={`/profile/${product.user.id}`}>
            <img
              src={userImage}
              alt={`${product.user.firstName} ${product.user.lastName}`}
              className="w-6 h-6 rounded-full object-cover mr-2 cursor-pointer hover:ring-2 hover:ring-emerald-500 transition-all"
            />
          </Link>
          <span className="text-sm text-slate-600">
            {product.user.firstName} {product.user.lastName.charAt(0)}.
          </span>
          <div className="flex text-amber-400 ml-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <i
                key={i}
                className={`fas fa-star text-xs ${i < Math.floor(parseFloat(product.user.rating || "0")) ? "" : "opacity-30"}`}
              ></i>
            ))}
          </div>
        </div>
        <button className="w-full btn-emerald">
          View Details
        </button>
      </div>
    </div>
  );
}
