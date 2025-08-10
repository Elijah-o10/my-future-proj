import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export function useAuth() {
  const queryClient = useQueryClient();
  
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: async () => {
      // Get user from localStorage
      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        throw new Error("No user data found");
      }
      
      const userData = JSON.parse(storedUser);
      
      // Validate user exists on server by making a request with user ID
      try {
        const response = await fetch("/api/auth/user", {
          headers: {
            'Authorization': `Bearer ${userData.id}`
          }
        });
        
        if (!response.ok) {
          // Clear invalid user data
          localStorage.removeItem("user");
          throw new Error("User session invalid");
        }
        
        return await response.json();
      } catch (error) {
        // Clear invalid user data
        localStorage.removeItem("user");
        throw error;
      }
    },
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const logout = () => {
    localStorage.removeItem("user");
    queryClient.clear();
    window.location.href = "/auth";
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user && !error,
    logout
  };
}