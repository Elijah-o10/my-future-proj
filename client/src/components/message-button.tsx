import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { MessageCircle, User } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
// Since useAuth might not exist yet, I'll implement basic auth check
// import { useAuth } from "@/hooks/useAuth";

interface MessageButtonProps {
  recipientUserId: number;
  recipientUser?: {
    id: number;
    firstName: string;
    lastName: string;
    username: string;
    profileImage?: string;
  };
  productId?: number;
  serviceId?: number;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "outline" | "secondary";
  className?: string;
}

export function MessageButton({
  recipientUserId,
  recipientUser,
  productId,
  serviceId,
  size = "default",
  variant = "default",
  className = "",
}: MessageButtonProps) {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  // For now, check if user is authenticated via query
  const { data: currentUser, isLoading: userLoading } = useQuery<any>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });
  const isAuthenticated = !!currentUser;

  const createConversationMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("User not authenticated");
      return apiRequest("/api/conversations", "POST", {
        user1Id: currentUser.id,
        user2Id: recipientUserId,
        productId,
        serviceId,
      });
    },
    onSuccess: (conversation: any) => {
      if (currentUser) {
        queryClient.invalidateQueries({
          queryKey: [`/api/users/${currentUser.id}/conversations`],
        });
      }
      setLocation(`/messages/${conversation.id}`);
      setIsLoading(false);
    },
    onError: () => {
      setIsLoading(false);
    },
  });

  const handleMessageClick = () => {
    if (!isAuthenticated || !currentUser) {
      setLocation("/auth");
      return;
    }
    
    if (recipientUserId === currentUser.id) {
      return; // Can't message yourself
    }
    
    setIsLoading(true);
    createConversationMutation.mutate();
  };

  // Don't show button if not authenticated or trying to message yourself
  if (!isAuthenticated || !currentUser || recipientUserId === currentUser.id) {
    return null;
  }

  return (
    <Button
      onClick={handleMessageClick}
      disabled={isLoading || createConversationMutation.isPending}
      size={size}
      variant={variant}
      className={className}
    >
      {isLoading || createConversationMutation.isPending ? (
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
      ) : (
        <MessageCircle className="h-4 w-4 mr-2" />
      )}
      Message
    </Button>
  );
}

interface MessagePreviewCardProps {
  recipientUser: {
    id: number;
    firstName: string;
    lastName: string;
    username: string;
    profileImage?: string;
    rating?: string;
    isVerified?: boolean;
  };
  productId?: number;
  serviceId?: number;
}

export function MessagePreviewCard({
  recipientUser,
  productId,
  serviceId,
}: MessagePreviewCardProps) {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  
  // Check authentication
  const { data: currentUser } = useQuery<any>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });
  const isAuthenticated = !!currentUser;
  
  const createConversationMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("User not authenticated");
      return apiRequest("/api/conversations", "POST", {
        user1Id: currentUser.id,
        user2Id: recipientUser.id,
        productId,
        serviceId,
      });
    },
    onSuccess: (conversation: any) => {
      setLocation(`/messages/${conversation.id}`);
      setIsLoading(false);
    },
    onError: () => {
      setIsLoading(false);
    },
  });

  const handleStartConversation = () => {
    if (!isAuthenticated || !currentUser) {
      setLocation("/auth");
      return;
    }
    
    if (recipientUser.id === currentUser.id) {
      return; // Can't message yourself
    }
    
    setIsLoading(true);
    createConversationMutation.mutate();
  };

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-lg">Contact Seller</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center space-x-3 mb-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={recipientUser.profileImage} alt={recipientUser.firstName} />
            <AvatarFallback className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
              <User className="h-6 w-6" />
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-gray-900">
              {recipientUser.firstName} {recipientUser.lastName}
            </p>
            <p className="text-sm text-gray-600">@{recipientUser.username}</p>
            {recipientUser.rating && (
              <p className="text-sm text-yellow-600">
                ⭐ {parseFloat(recipientUser.rating).toFixed(1)}
              </p>
            )}
          </div>
        </div>
        
        <Button 
          onClick={handleStartConversation}
          disabled={isLoading || createConversationMutation.isPending}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white"
        >
          {isLoading || createConversationMutation.isPending ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
          ) : (
            <MessageCircle className="h-4 w-4 mr-2" />
          )}
          Send Message
        </Button>
      </CardContent>
    </Card>
  );
}