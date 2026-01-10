import Card from "../../components/Card";

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-extrabold text-white mb-8 tracking-tight">About BuildHub</h1>
      
      <Card className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-4">Our Mission</h2>
        <p className="text-gray-300 leading-relaxed mb-6">
          BuildHub is a specialized social platform designed specifically for developers, designers, and creators to collaborate on projects, share knowledge, and build meaningful products together.
        </p>
        <p className="text-gray-300 leading-relaxed mb-6">
          We believe that the best software is built through collaboration. Our platform simplifies the process of finding teammates, managing project lifecycles, and showcasing final results to the community.
        </p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <Card>
          <h3 className="text-xl font-bold text-white mb-3">For Project Owners</h3>
          <ul className="text-gray-400 space-y-2 list-disc list-inside">
            <li>Find skilled contributors for your ideas</li>
            <li>Manage team roles and responsibilities</li>
            <li>Showcase your completed projects in a dedicated gallery</li>
            <li>Connect with like-minded developers</li>
          </ul>
        </Card>
        <Card>
          <h3 className="text-xl font-bold text-white mb-3">For Contributors</h3>
          <ul className="text-gray-400 space-y-2 list-disc list-inside">
            <li>Discover interesting projects to work on</li>
            <li>Build your portfolio with real-world experience</li>
            <li>Network with project leaders and other talent</li>
            <li>Contribute to the developer ecosystem</li>
          </ul>
        </Card>
      </div>

      <Card>
        <h2 className="text-2xl font-bold text-white mb-4">The Story</h2>
        <p className="text-gray-300 leading-relaxed">
          BuildHub started as a vision to bridge the gap between "having an idea" and "having a team." We noticed that many great projects never see the light of day because creators struggle to find the right partners. We've built this tool to ensure every great idea has a chance to be built.
        </p>
      </Card>
    </div>
  );
}
