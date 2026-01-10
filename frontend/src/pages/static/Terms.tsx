import Card from "../../components/Card";

export default function Terms() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-extrabold text-white mb-8 tracking-tight">Terms of Usage</h1>
      
      <Card className="prose prose-invert max-w-none">
        <p className="text-gray-400 mb-8 italic">Last Updated: December 27, 2025</p>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
          <p className="text-gray-300">
            By accessing or using BuildHub, you agree to be bound by these Terms of Usage and all applicable laws and regulations.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">2. User Conduct</h2>
          <p className="text-gray-300 mb-4">
            You are responsible for your use of the platform and for any content you provide. You agree not to:
          </p>
          <ul className="text-gray-400 space-y-2 list-disc list-inside">
            <li>Harass, abuse, or harm other users.</li>
            <li>Post illegal, offensive, or harmful content.</li>
            <li>Attempt to interfere with the proper working of the platform.</li>
            <li>Use the platform for any unauthorized or illegal purpose.</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">3. Project Ownership</h2>
          <p className="text-gray-300">
            Project owners are responsible for the management of their projects. BuildHub does not claim ownership of any content you post. However, by posting content, you grant us a license to host and display it.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">4. Termination</h2>
          <p className="text-gray-300">
            We reserve the right to terminate or suspend your access to BuildHub at any time, without prior notice, for conduct that we believe violates these Terms.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">5. Limitation of Liability</h2>
          <p className="text-gray-300">
            BuildHub is provided "as is" without any warranties. We are not liable for any damages resulting from your use of the platform.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white mb-4">6. Changes to Terms</h2>
          <p className="text-gray-300">
            We may revise these terms at any time by updating this page. By continuing to use the platform, you agree to be bound by the revised terms.
          </p>
        </section>
      </Card>
    </div>
  );
}
