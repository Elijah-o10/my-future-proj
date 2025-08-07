import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { UserWithStats } from "@shared/schema";

interface UserProfileCardProps {
  userId: number;
}

export default function UserProfileCard({ userId }: UserProfileCardProps) {
  const { data: user, isLoading } = useQuery<UserWithStats>({
    queryKey: ["/api/users", userId],
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-slate-200 p-6">
        <Skeleton className="w-20 h-20 rounded-full mx-auto mb-4" />
        <Skeleton className="h-6 w-3/4 mx-auto mb-2" />
        <Skeleton className="h-4 w-1/2 mx-auto mb-4" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 text-center">
        <div className="w-20 h-20 bg-slate-200 rounded-full mx-auto mb-4 flex items-center justify-center">
          <i className="fas fa-user text-slate-400"></i>
        </div>
        <p className="text-slate-600">User not found</p>
      </div>
    );
  }

  const rating = parseFloat(user.rating || "0");

  // Mock qualifications based on user data
  const getQualifications = () => {
    const qualifications = [];
    if (user.isVerified) qualifications.push({ icon: "fas fa-shield-alt", text: "Background Verified", color: "text-purple-500" });
    if (user.isServiceProvider) qualifications.push({ icon: "fas fa-check-circle", text: "Licensed & Insured", color: "text-emerald-500" });
    if (rating > 4.5) qualifications.push({ icon: "fas fa-award", text: "Top Rated Pro", color: "text-blue-500" });
    
    return qualifications.slice(0, 3);
  };

  const qualifications = getQualifications();

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-slate-200 p-6">
      <div className="w-20 h-20 rounded-full bg-slate-900 flex items-center justify-center mx-auto mb-4">
        {user.profileImage ? (
          <img
            src={user.profileImage}
            alt={`${user.firstName} ${user.lastName}`}
            className="w-20 h-20 rounded-full object-cover"
          />
        ) : (
          <span className="text-white text-xl font-medium">
            {user.firstName?.charAt(0)?.toUpperCase()}{user.lastName?.charAt(0)?.toUpperCase()}
          </span>
        )}
      </div>
      <h3 className="text-lg font-semibold text-slate-900 text-center mb-2">
        {user.firstName} {user.lastName}
      </h3>
      <p className="text-slate-600 text-center text-sm mb-4">
        {user.isServiceProvider ? "Service Provider" : "Community Member"}
      </p>
      
      <div className="text-center mb-4">
        <div className="flex justify-center text-amber-400 mb-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <i
              key={i}
              className={`fas fa-star ${i < Math.floor(rating) ? "" : "opacity-30"}`}
            ></i>
          ))}
        </div>
        <span className="text-sm text-slate-600">
          {rating.toFixed(1)} ({user.reviewCount} reviews)
        </span>
      </div>

      <div className="space-y-2 mb-4">
        {qualifications.map((qual, index) => (
          <div key={index} className="flex items-center text-sm">
            <i className={`${qual.icon} ${qual.color} mr-2`}></i>
            <span className="text-slate-600">{qual.text}</span>
          </div>
        ))}
      </div>

      <Link href={`/profile/${user.id}`}>
        <button className="w-full btn-primary">
          View Profile
        </button>
      </Link>
    </div>
  );
}
