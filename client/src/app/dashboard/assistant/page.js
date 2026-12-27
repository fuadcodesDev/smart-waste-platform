import ChatBot from "@/components/ChatBot";

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">AI Waste Assistant</h1>
        <p className="text-sm opacity-80">
          Ask about waste categories, recycling and how EcoCollect works. The
          assistant cannot see your requests or payments, so check My Requests and
          Payments for those.
        </p>
      </div>

      <ChatBot />
    </div>
  );
}