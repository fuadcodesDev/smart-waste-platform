export const metadata = {
  title: "Terms and Conditions | EcoCollect",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <h1 className="text-3xl font-bold">Terms and Conditions</h1>
      <p className="opacity-80">
        By using EcoCollect you agree to the terms below. These are sample terms
        written for a learning project.
      </p>

      <section>
        <h2 className="text-xl font-semibold">Using the service</h2>
        <p className="mt-2 opacity-80">
          You must give correct information when you register and request a pickup.
          Only waste types listed on our categories page can be requested.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Requests and scheduling</h2>
        <p className="mt-2 opacity-80">
          Each request is reviewed by an admin and may be approved or rejected.
          The operator confirms the final pickup date and time. You may cancel a
          request before collection starts.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Pricing and payment</h2>
        <p className="mt-2 opacity-80">
          The price you see when you submit a request is an estimate. The final
          fee is calculated from the actual weight recorded by the operator and
          the price per kg saved with your request. Payment is due after
          collection.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Prohibited waste</h2>
        <p className="mt-2 opacity-80">
          Please do not include hazardous, medical or illegal waste in your
          request. We may refuse to collect waste that does not match your request.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Changes</h2>
        <p className="mt-2 opacity-80">
          We may update these terms from time to time. Continuing to use the
          platform means you accept the updated terms.
        </p>
      </section>
    </div>
  );
}