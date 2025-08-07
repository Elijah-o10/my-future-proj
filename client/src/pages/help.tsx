import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Header from "../components/header";
import Footer from "../components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";

export default function Help() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const submitHelpMessage = useMutation({
    mutationFn: async (data: { name: string; email: string; subject: string; message: string; messageType: string }) => {
      return await apiRequest("/api/help-messages", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Message Sent Successfully!",
        description: "Thank you for your feedback. I'll get back to you soon.",
      });
      // Reset form
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setMessageType("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !email || !subject || !message || !messageType) {
      toast({
        title: "Error",
        description: "Please fill in all fields.",
        variant: "destructive",
      });
      return;
    }

    submitHelpMessage.mutate({
      name,
      email,
      subject,
      message,
      messageType
    });
  };

  return (
    <div className="min-h-screen" style={{ background: 'hsl(0, 0%, 96%)' }}>
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-slate-900 mb-6">
            Help & Support
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Need help with the platform? Have suggestions? Found a bug? I'd love to hear from you!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Send Me a Message</CardTitle>
                <CardDescription>
                  I'm here to help! Whether you need assistance, have suggestions, or found something that needs fixing.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Your Name
                      </label>
                      <Input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Email Address
                      </label>
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your.email@example.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Message Type
                    </label>
                    <Select value={messageType} onValueChange={setMessageType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select the type of message" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bug">Bug Report</SelectItem>
                        <SelectItem value="feature">Feature Request</SelectItem>
                        <SelectItem value="suggestion">General Suggestion</SelectItem>
                        <SelectItem value="help">Need Help</SelectItem>
                        <SelectItem value="feedback">General Feedback</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Subject
                    </label>
                    <Input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Brief description of your message"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Message
                    </label>
                    <Textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Please provide details about your issue, suggestion, or feedback..."
                      rows={6}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full btn-primary text-lg py-3"
                    disabled={submitHelpMessage.isPending}
                  >
                    {submitHelpMessage.isPending ? (
                      <div className="flex items-center">
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                        Sending Message...
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <i className="fas fa-paper-plane mr-2"></i>
                        Send Message
                      </div>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Help Information */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-clock mr-2 text-blue-600"></i>
                  Response Time
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  I typically respond to messages within 24-48 hours. For urgent issues, please mention it in your subject line.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-lightbulb mr-2 text-yellow-600"></i>
                  Common Issues
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="font-medium text-slate-900">Login Problems</h4>
                  <p className="text-sm text-slate-600">Try refreshing your browser or clearing cache</p>
                </div>
                <div>
                  <h4 className="font-medium text-slate-900">Images Not Loading</h4>
                  <p className="text-sm text-slate-600">Check your internet connection and try again</p>
                </div>
                <div>
                  <h4 className="font-medium text-slate-900">Search Not Working</h4>
                  <p className="text-sm text-slate-600">Make sure you're using specific keywords</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-heart mr-2 text-red-600"></i>
                  About the Creator
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  This platform was built with love to connect local communities. Your feedback helps make it better for everyone!
                </p>
                <div className="mt-4">
                  <a href="/nearby" className="text-blue-600 hover:text-blue-800 font-medium">
                    Learn more about the creator →
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}