import { useState } from 'react';
import AvatarPanel from '@/components/AvatarPanel';
import ChatInterface from '@/components/ChatInterface';
import MessageInput from '@/components/MessageInput';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [avatarStatus, setAvatarStatus] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const handleSendMessage = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: getCurrentTime(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    setAvatarStatus('thinking');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: content }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from AI tutor');
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        timestamp: getCurrentTime(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
      setAvatarStatus('speaking');

      // Simulate speech duration (in real app, this would be audio duration)
      setTimeout(() => {
        setAvatarStatus('idle');
      }, Math.min(data.response.length * 50, 10000));
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I apologize, but I encountered an error. Please try again.",
        timestamp: getCurrentTime(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      setIsLoading(false);
      setAvatarStatus('idle');
    }
  };

  const handleTopicClick = (topic: string) => {
    handleSendMessage(topic);
  };

  return (
    <div className="h-screen flex overflow-hidden">
      <div className="hidden lg:block w-2/5 border-r border-border">
        <AvatarPanel status={avatarStatus} modelPath={undefined} />
      </div>

      <div className="flex-1 flex flex-col">
        <div className="lg:hidden border-b border-border">
          <div className="h-64">
            <AvatarPanel status={avatarStatus} modelPath={undefined} />
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          <ChatInterface
            messages={messages}
            isLoading={isLoading}
            onTopicClick={handleTopicClick}
          />
        </div>

        <MessageInput onSend={handleSendMessage} disabled={isLoading} />
      </div>
    </div>
  );
}
