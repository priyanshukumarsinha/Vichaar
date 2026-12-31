import ContainerPara from "../ui/ContainerPara";

const sections = [
  {
    title: "What we keep",
    text: "Your name, username, email address and password, plus your bio and pronouns if you add them. We also keep the posts you publish.",
  },
  {
    title: "What other people can see",
    text: "Your name, username, bio, pronouns and published posts are public. We don't show your email address on the site.",
  },
  {
    title: "What stays in your browser",
    text: "Your browser stores a sign-in token, your basic profile details and the draft you are writing. This keeps you signed in and saves your work. Logging out clears all of it, including the draft.",
  },
  {
    title: "How we use it",
    text: "We use your details only to run Vichaar: to sign you in, show your profile and publish your posts. We don't show ads, use tracking tools or sell your data.",
  },
  {
    title: "Who helps us run the site",
    text: "Vercel and Cloudflare host Vichaar, and a hosted database stores its data. Like most hosting companies, they may record technical details such as your IP address.",
  },
  {
    title: "Vichaar is still being built",
    text: "Some protections are not finished yet, including how we store passwords and keep email addresses hidden. For now, use a password that you don't use anywhere else.",
  },
  {
    title: "Deleting your data",
    text: "You can delete your account in Settings. For now this only works if you have no posts. If you do, contact us and we will remove your account and your posts.",
  },
  {
    title: "Changes to this page",
    text: "We will update this page when something changes. The date at the top shows when it was last updated.",
  },
];

const PrivacyPolicyContent = () => {
  return (
    <>
      <p className="text-sm opacity-70">Last updated: 31 December 2026</p>
      <ContainerPara>
        This page explains what Vichaar knows about you, and what happens to it.
      </ContainerPara>

      {sections.map((section) => (
        <section key={section.title} className="mt-10">
          <h2 className="font-source-serif text-2xl font-semibold">
            {section.title}
          </h2>
          <ContainerPara>{section.text}</ContainerPara>
        </section>
      ))}

      <section className="mt-10">
        <h2 className="font-source-serif text-2xl font-semibold">Contact</h2>
        <ContainerPara>
          Have a question, or want your data removed?{" "}
          <a
            href="https://github.com/priyanshukumarsinha/Vichaar/issues"
            className="underline"
          >
            Open an issue on GitHub
          </a>
          . Issues are public, so only give your username there.
        </ContainerPara>
      </section>
    </>
  );
};

export default PrivacyPolicyContent;