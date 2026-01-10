import { useState } from "react";
import Card from "../../components/Card";
import Button from "../../components/Button";

export default function FAQ() {
  const [showContact, setShowContact] = useState(false);
  const faqs = [
    {
      question: "What is BuildHub?",
      answer: "BuildHub is a platform where developers can create projects, recruit team members, and collaborate in real-time. It's designed to help you take your projects from idea to completion."
    },
    {
      question: "How do I join a project?",
      answer: "You can browse projects on the Explore page. When you find one you're interested in, click 'Request to Join'. The project owner will review your profile and can accept you into the team."
    },
    {
      question: "Is there a limit to team sizes?",
      answer: "Currently, projects are limited to a maximum of 4 members (1 owner + 3 contributors) to ensure effective collaboration and manageable team dynamics."
    },
    {
      question: "Can I edit my project after creation?",
      answer: "Yes! Project owners can edit the description, manage team members, and update the project status. Once a project is completed, you can also add showcase media and reports."
    },
    {
      question: "What are 'Roles' in a project?",
      answer: "Roles allow owners to specify what each team member is working on (e.g., Frontend, Backend, UI/UX). These roles are displayed in the project chat and team member list."
    },
    {
      question: "How does the project chat work?",
      answer: "Each project has a dedicated, real-time chat room for team members. It supports message grouping and role-based badges for easy identification."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="section-title mb-8">Frequently Asked Questions</h1>
      
      <div className="space-y-6">
        {faqs.map((faq, index) => (
          <Card key={index}>
            <h3 className="text-xl font-bold text-white mb-3">{faq.question}</h3>
            <p className="text-muted-text leading-relaxed">{faq.answer}</p>
          </Card>
        ))}
      </div>

      <div className="mt-12 text-center p-8 bg-primary/5 rounded-2xl border border-primary/10">
        <h2 className="text-xl font-bold text-white mb-2">Still have questions?</h2>
        <p className="text-gray-400 mb-6">We're here to help you get the most out of BuildHub.</p>
        <button 
          onClick={() => setShowContact(true)}
          className="text-primary hover:underline font-semibold"
        >
          Contact Support
        </button>
      </div>

      {showContact && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <Card className="w-full max-w-md text-center">
            <div className="text-4xl mb-4">📧</div>
            <h3 className="text-2xl font-bold text-white mb-2">Contact Us</h3>
            <p className="text-gray-400 mb-6">
              Have a question or feedback? Reach out to us at:
            </p>
            <div className="bg-secondary p-4 rounded-lg border border-gh mb-8 group">
              <a 
                href="mailto:contact@buildhub.com" 
                className="text-xl font-bold text-primary hover:text-primary-light transition-colors"
              >
                contact@buildhub.com
              </a>
            </div>
            <Button className="w-full" onClick={() => setShowContact(false)}>
              Close
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
