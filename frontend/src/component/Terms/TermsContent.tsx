import ContainerPara from "../ui/ContainerPara";

const sections = [
  {
    title: "Your posts are yours",
    text: "You own everything you write here. When you publish a post, you allow Vichaar to store it and show it to readers on this site.",
  },
  {
    title: "Post your own work",
    text: "Don't copy someone else's writing or pictures and post them as yours. If you quote someone, keep it short and say where it came from.",
  },
  {
    title: "Be respectful",
    text: "You can disagree with an idea, but don't abuse, threaten or bully the person behind it. Hateful language is not allowed.",
  },
  {
    title: "Keep private things private",
    text: "Don't share anyone's private details, such as a phone number, home address or password. Posts can be seen by other people, so think before sharing your own details too.",
  },
  {
    title: "Your account",
    text: "Keep your password safe and don't share it. If you share it, you are responsible for what happens in your account. You can have more than one account, but don't create fake or spam accounts, and don't pretend to be someone else.",
  },
  {
    title: "Nothing harmful or illegal",
    text: "Don't use Vichaar for spam, scams or anything against the law.",
  },
  {
    title: "What we can remove",
    text: "We can remove any post or account that breaks these rules, and we may not be able to tell you first.",
  },
  {
    title: "No guarantees",
    text: "Vichaar is a small personal project. It can change, stop working or lose data, so keep your own copy of anything important to you.",
  },
  {
    title: "Changes to these terms",
    text: "These terms may change as Vichaar grows. The date at the top shows when they were last updated.",
  },
];

const TermsContent = () => {
  return (
    <>
      <p className="text-sm opacity-70">Last updated: 31 December 2026</p>
      <ContainerPara>
        Vichaar is a place to share your thoughts. By creating an account or
        publishing a post, you agree to these terms.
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
        <h2 className="font-source-serif text-2xl font-semibold">Questions</h2>
        <ContainerPara>
          Something unclear, or want to report a post?{" "}
          <a
            href="https://github.com/priyanshukumarsinha/Vichaar/issues"
            className="underline"
          >
            Open an issue on GitHub
          </a>
          . Issues are public, so don't put private details in them.
        </ContainerPara>
      </section>
    </>
  );
};

export default TermsContent;