import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { MessageCircle, User } from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Header from "../components/header";
import Footer from "../components/footer";

export default function Messages() {
  // Get current authenticated user
  const { data: currentUser } = useQuery<any>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  const isAuthenticated = !!currentUser;

  const { data: conversations, isLoading } = useQuery({
    queryKey: [`/api/users/${currentUser?.id}/conversations`],
    enabled: !!currentUser,
  });

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-12 text-center">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Please sign in to access messages
              </h3>
              <Link href="/auth">
                <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all duration-200">
                  Sign In
                </button>
              </Link>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading conversations...</p>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Messages
            </h1>
            <p className="text-gray-600 mt-2">
              Connect with service providers and buyers
            </p>
          </div>

          {!conversations || !Array.isArray(conversations) || conversations.length === 0 ? (
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardContent className="p-12 text-center">
                <MessageCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No conversations yet
                </h3>
                <p className="text-gray-600 mb-6">
                  Start conversations by messaging service providers or buyers on their listings.
                </p>
                <div className="space-x-4">
                  <Link href="/services">
                    <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all duration-200">
                      Browse Services
                    </button>
                  </Link>
                  <Link href="/marketplace">
                    <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all duration-200">
                      Browse Products
                    </button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {Array.isArray(conversations) && conversations.map((conversation: any) => (
                <Link
                  key={conversation.id}
                  href={`/messages/${conversation.id}`}
                >
                  <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-200 cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage
                            src={conversation.otherUser?.profileImage}
                            alt={conversation.otherUser?.firstName}
                          />
                          <AvatarFallback className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                            <User className="h-6 w-6" />
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900 truncate">
                              {conversation.otherUser?.firstName} {conversation.otherUser?.lastName}
                            </h3>
                            {conversation.lastMessage && (
                              <span className="text-sm text-gray-500 flex-shrink-0">
                                {formatDistanceToNow(new Date(conversation.lastMessage.createdAt), {
                                  addSuffix: true,
                                })}
                              </span>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-sm text-gray-600">
                              @{conversation.otherUser?.username}
                            </span>
                            {conversation.otherUser?.isVerified && (
                              <Badge variant="secondary" className="text-xs">
                                Verified
                              </Badge>
                            )}
                          </div>
                          
                          {conversation.lastMessage && (
                            <p className="text-sm text-gray-600 mt-2 truncate">
                              {conversation.lastMessage.content}
                            </p>
                          )}
                          
                          {(conversation.productId || conversation.serviceId) && (
                            <div className="mt-2">
                              <Badge variant="outline" className="text-xs">
                                {conversation.productId ? "Product" : "Service"} Discussion
                              </Badge>
                            </div>
                          )}
                        </div>
                        
                        {conversation.lastMessage && !conversation.lastMessage.isRead && 
                         conversation.lastMessage.fromUserId !== CURRENT_USER_ID && (
                          <div className="h-3 w-3 bg-purple-600 rounded-full flex-shrink-0"></div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}