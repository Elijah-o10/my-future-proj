import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "../components/header";
import Footer from "../components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { HelpMessage } from "@shared/schema";

export default function AdminMessages() {
  const [filterType, setFilterType] = useState<string>("all");
  const [filterRead, setFilterRead] = useState<string>("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: helpMessages = [], isLoading } = useQuery<HelpMessage[]>({
    queryKey: ["/api/help-messages", filterType, filterRead],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filterType !== "all") params.append("messageType", filterType);
      if (filterRead !== "all") params.append("isRead", filterRead === "read" ? "true" : "false");
      
      const response = await fetch(`/api/help-messages?${params}`);
      if (!response.ok) throw new Error("Failed to fetch help messages");
      return response.json();
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest(`/api/help-messages/${id}/read`, {
        method: "PATCH",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/help-messages"] });
      toast({
        title: "Message marked as read",
        description: "The help message has been marked as read.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark message as read.",
        variant: "destructive",
      });
    },
  });

  const getMessageTypeColor = (type: string) => {
    switch (type) {
      case "bug": return "bg-red-100 text-red-800";
      case "feature": return "bg-blue-100 text-blue-800";
      case "suggestion": return "bg-green-100 text-green-800";
      case "help": return "bg-yellow-100 text-yellow-800";
      case "feedback": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen" style={{ background: 'hsl(0, 0%, 96%)' }}>
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-6">
            Help Messages Admin
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            View and manage help messages from users
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-700">Type:</label>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="bug">Bug Report</SelectItem>
                <SelectItem value="feature">Feature Request</SelectItem>
                <SelectItem value="suggestion">Suggestion</SelectItem>
                <SelectItem value="help">Help</SelectItem>
                <SelectItem value="feedback">Feedback</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-slate-700">Status:</label>
            <Select value={filterRead} onValueChange={setFilterRead}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="unread">Unread</SelectItem>
                <SelectItem value="read">Read</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Messages List */}
        <div className="space-y-6">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              <p className="mt-2 text-slate-600">Loading messages...</p>
            </div>
          ) : helpMessages.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <i className="fas fa-inbox text-4xl text-slate-400 mb-4"></i>
                <p className="text-slate-600">No help messages found with the current filters.</p>
              </CardContent>
            </Card>
          ) : (
            helpMessages.map((message) => (
              <Card key={message.id} className={`border-l-4 ${message.isRead ? 'border-l-gray-300' : 'border-l-purple-500'}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <CardTitle className="text-lg">{message.subject}</CardTitle>
                        <Badge className={getMessageTypeColor(message.messageType)}>
                          {message.messageType}
                        </Badge>
                        {!message.isRead && (
                          <Badge variant="secondary">Unread</Badge>
                        )}
                      </div>
                      <CardDescription>
                        From: {message.name} ({message.email}) • {formatDate(message.createdAt)}
                      </CardDescription>
                    </div>
                    {!message.isRead && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markAsReadMutation.mutate(message.id)}
                        disabled={markAsReadMutation.isPending}
                      >
                        Mark as Read
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="whitespace-pre-wrap text-slate-700 leading-relaxed">
                    {message.message}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}