export const metadata = {
  title: "Privacy Policy | EcoCollect",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <p className="opacity-80">
        This page explains what information EcoCollect collects and how we use it.
        This is a sample policy written for a learning project.
      </p>

      <section>
        <h2 className="text-xl font-semibold">Information we collect</h2>
        <p className="mt-2 opacity-80">
          When you register we collect your name, email address and phone number.
          When you request a pickup we also collect your pickup address and details
          about your waste, including any photos you upload.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">How we use it</h2>
        <p className="mt-2 opacity-80">
          We use your information to create your account, arrange and complete
          waste collections, process payments, and send you notifications about
          your requests.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Payments</h2>
        <p className="mt-2 opacity-80">
          Payments are handled by a third-party payment provider. We never see or
          store your full card details.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Sharing your information</h2>
        <p className="mt-2 opacity-80">
          Your details are shared only with the operator assigned to your request,
          and only as much as needed to collect your waste. We do not sell your
          personal information.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold">Your choices</h2>
        <p className="mt-2 opacity-80">
          You can view and update your profile information at any time from your
          dashboard. For questions, contact us at support@ecocollect.com.
        </p>
      </section>
    </div>
  );
}