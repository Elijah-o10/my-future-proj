import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { Send, ArrowLeft, User } from "lucide-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import Header from "../components/header";
import Footer from "../components/footer";

export default function Chat() {
  const [match, params] = useRoute("/messages/:conversationId");
  const conversationId = params?.conversationId ? parseInt(params.conversationId) : null;
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  // Get current authenticated user
  const { data: currentUser } = useQuery<any>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  const isAuthenticated = !!currentUser;

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: [`/api/conversations/${conversationId}/messages`],
    enabled: !!conversationId,
  });

  const { data: conversations } = useQuery({
    queryKey: [`/api/users/${currentUser?.id}/conversations`],
    enabled: !!currentUser,
  });

  const currentConversation = Array.isArray(conversations) ? 
    conversations.find((conv: any) => conv.id === conversationId) : null;

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      if (!currentUser) throw new Error("User not authenticated");
      return apiRequest(`/api/conversations/${conversationId}/messages`, "POST", {
        fromUserId: currentUser.id, 
        content,
      });
    },
    onSuccess: () => {
      setNewMessage("");
      queryClient.invalidateQueries({
        queryKey: [`/api/conversations/${conversationId}/messages`],
      });
      if (currentUser) {
        queryClient.invalidateQueries({
          queryKey: [`/api/users/${currentUser.id}/conversations`],
        });
      }
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async () => {
      if (!currentUser) throw new Error("User not authenticated");
      return apiRequest(`/api/conversations/${conversationId}/read`, "PATCH", {
        userId: currentUser.id,
      });
    },
  });

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (conversationId && messages) {
      markAsReadMutation.mutate();
    }
  }, [conversationId, messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim() && !sendMessageMutation.isPending && currentUser) {
      sendMessageMutation.mutate(newMessage.trim());
    }
  };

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
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                  Sign In
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  if (!conversationId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-12 text-center">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Conversation not found
              </h3>
              <Link href="/messages">
                <Button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                  Back to Messages
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  if (messagesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading conversation...</p>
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
      <div className="container mx-auto px-4 py-4">
        <div className="max-w-4xl mx-auto h-[calc(100vh-2rem)] flex flex-col">
          {/* Chat Header */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm mb-4">
            <CardHeader className="p-4">
              <div className="flex items-center space-x-4">
                <Link href="/messages">
                  <Button variant="ghost" size="icon">
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                </Link>
                
                <Avatar className="h-10 w-10">
                  <AvatarImage
                    src={currentConversation?.otherUser?.profileImage}
                    alt={currentConversation?.otherUser?.firstName}
                  />
                  <AvatarFallback className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
                    <User className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-gray-900">
                    {currentConversation?.otherUser?.firstName} {currentConversation?.otherUser?.lastName}
                  </h2>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">
                      @{currentConversation?.otherUser?.username}
                    </span>
                    {currentConversation?.otherUser?.isVerified && (
                      <Badge variant="secondary" className="text-xs">
                        Verified
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          {/* Messages */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm flex-1 flex flex-col">
            <CardContent className="p-4 flex-1 overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {messages && Array.isArray(messages) && messages.length > 0 ? (
                  messages.map((message: any) => {
                    const isFromCurrentUser = message.fromUserId === CURRENT_USER_ID;
                    
                    return (
                      <div
                        key={message.id}
                        className={`flex ${isFromCurrentUser ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            isFromCurrentUser
                              ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                              : "bg-gray-100 text-gray-900"
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <p
                            className={`text-xs mt-1 ${
                              isFromCurrentUser ? "text-purple-100" : "text-gray-500"
                            }`}
                          >
                            {formatDistanceToNow(new Date(message.createdAt), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form onSubmit={handleSendMessage} className="flex space-x-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1"
                  disabled={sendMessageMutation.isPending}
                />
                <Button
                  type="submit"
                  disabled={!newMessage.trim() || sendMessageMutation.isPending}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4"
                >
                  {sendMessageMutation.isPending ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
}