import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { MessageSquare, Users, Video, Phone } from 'lucide-react';

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="bg-white/5 p-6 rounded-lg backdrop-blur-sm border border-white/10 flex flex-col items-center text-center">
    <div className="bg-primary/20 text-primary p-3 rounded-full mb-4">
      {icon}
    </div>
    <h3 className="font-headline text-xl mb-2">{title}</h3>
    <p className="text-muted-foreground">{description}</p>
  </div>
);

export default function LandingPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/20 animated-gradient -z-10"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(98,0,238,0.2),transparent_50%),radial-gradient(circle_at_75%_75%,rgba(0,188,212,0.2),transparent_50%)] -z-10"></div>

      <main className="container mx-auto px-4 py-16 sm:py-24 text-center flex flex-col items-center justify-center min-h-screen">
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tighter mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
          Welcome to Test Chat
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground mb-8">
          Seamlessly connect with friends and groups. Experience real-time messaging, crystal-clear voice calls, and high-definition video chats.
        </p>
        <Link href="/chat">
          <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg px-8 py-6 rounded-full shadow-lg shadow-primary/20 transition-transform transform hover:scale-105">
            Get Started
          </Button>
        </Link>

        <div className="mt-24 w-full max-w-5xl">
          <h2 className="font-headline text-3xl font-bold mb-8">Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard 
              icon={<MessageSquare size={24} />} 
              title="Real-time Messaging" 
              description="Instantly send and receive messages with our low-latency chat." 
            />
            <FeatureCard 
              icon={<Users size={24} />} 
              title="Group Chats" 
              description="Create and join group conversations with multiple users." 
            />
            <FeatureCard 
              icon={<Phone size={24} />} 
              title="Voice Calling" 
              description="High-quality one-to-one voice calls powered by WebRTC." 
            />
            <FeatureCard 
              icon={<Video size={24} />} 
              title="Video Calling" 
              description="Face-to-face video conversations with a single click." 
            />
          </div>
        </div>
      </main>
    </div>
  );
}
