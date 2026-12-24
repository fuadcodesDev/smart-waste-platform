const tips = [
  { title: "Rinse before you recycle", text: "Food left on bottles and containers can spoil a whole batch of recyclables." },
  { title: "Separate your waste", text: "Keep plastic, paper, glass and metal apart. It makes sorting faster and cleaner." },
  { title: "Reuse what you can", text: "Jars, bags and boxes often have a second life before they need recycling." },
  { title: "Buy with less packaging", text: "Choosing items with less wrapping means less waste to deal with later." },
];

export default function WasteTips() {
  return (
    <section className="px-4 py-16">
      <div className="mx-auto max-w-7xl lg:px-6">
        <h2 className="mb-10 text-center text-3xl font-bold">Simple Ways to Reduce Waste</h2>

        <div className="grid gap-6 sm:grid-cols-2">
          {tips.map((tip, index) => (
            <div
              key={tip.title}
              className="flex items-start gap-4 rounded-lg bg-base-100 p-5 shadow-md"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success font-bold text-white">
                {index + 1}
              </span>
              <div>
                <h3 className="font-semibold">{tip.title}</h3>
                <p className="mt-1 text-sm opacity-80">{tip.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}