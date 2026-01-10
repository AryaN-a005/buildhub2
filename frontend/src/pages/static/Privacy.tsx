import Card from "../../components/Card";

export default function Privacy() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-extrabold text-white mb-8 tracking-tight">Privacy Policy</h1>
      
      <Card className="prose prose-invert max-w-none">
        <p className="text-gray-400 mb-8 italic">Last Updated: December 27, 2025</p>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">1. Information We Collect</h2>
          <p className="text-gray-300 mb-4">
            We collect information you provide directly to us when you create an account, create or join a project, or communicate with other users.
          </p>
          <ul className="text-gray-400 space-y-2 list-disc list-inside">
            <li>Account Information: Name, email address, password, and profile details.</li>
            <li>Project Data: Content you post in projects, chat messages, and uploaded files.</li>
            <li>Usage Information: We log information about your use of the platform.</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">2. How We Use Your Information</h2>
          <p className="text-gray-300 mb-4">
            We use the information we collect to:
          </p>
          <ul className="text-gray-400 space-y-2 list-disc list-inside">
            <li>Provide, maintain, and improve our services.</li>
            <li>Facilitate collaboration between users.</li>
            <li>Communicate with you about products, services, and events.</li>
            <li>Monitor and analyze trends and usage.</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">3. Information Sharing</h2>
          <p className="text-gray-300 mb-4">
            Your profile information and project contributions are visible to other users of the platform. We do not sell your personal information to third parties.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">4. Data Security</h2>
          <p className="text-gray-300">
            We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">5. Contact Us</h2>
          <p className="text-gray-300">
            If you have any questions about this Privacy Policy, please contact us at privacy@buildhub.com.
          </p>
        </section>
      </Card>
    </div>
  );
}
