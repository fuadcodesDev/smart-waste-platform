const questions = [
  {
    question: "How do I request a pickup?",
    answer: "Create a free account, open Request Pickup, choose your waste types, enter the estimated weight and your address, and submit.",
  },
  {
    question: "How is the price decided?",
    answer: "Each waste category has a price per kg. You see an estimate when you submit, and the final fee is based on the real weight the operator records.",
  },
  {
    question: "When do I pay?",
    answer: "After the operator collects and weighs your waste, you receive the final fee and can pay securely online.",
  },
  {
    question: "Can I cancel a request?",
    answer: "Yes, as long as collection has not started. After that, the request can no longer be cancelled.",
  },
  {
    question: "Can businesses use the platform too?",
    answer: "Yes. Households and businesses both register as customers and use the same request process.",
  },
];

export default function Faq() {
  return (
    <section className="bg-base-200 px-4 py-16">
      <div className="mx-auto max-w-3xl">
        <h2 className="mb-10 text-center text-3xl font-bold">Frequently Asked Questions</h2>

        <div className="space-y-3">
          {questions.map((item) => (
            <div key={item.question} className="collapse collapse-arrow bg-base-100 shadow-sm">
              <input type="checkbox" />
              <div className="collapse-title font-semibold">{item.question}</div>
              <div className="collapse-content text-sm opacity-80">{item.answer}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}