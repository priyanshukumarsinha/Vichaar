import { REPOSITORY_URL } from "../../constant";
import useTitle from "../../hooks/useTitle";
import Footer from "../Home/Footer/Footer";
import Navbar from "../Home/Navbar/Navbar";
import ContainerDiv from "../ui/ContainerDiv";

const pages = {
  privacy: {
    title: "Privacy Policy",
    sections: [
      ["What Vichaar stores", "Your name, username, email, a protected form of your password that cannot be read back, and your bio and pronouns if you add them. Also your posts, drafts, comments, likes, saved posts and pictures."],
      ["What other people can see", "Your name, username, bio, pronouns, published posts, comments and the number of likes. Your email, drafts and saved posts are not shown to readers."],
      ["What stays in your browser", "Your sign-in, for up to 30 days, and text you have not saved yet. Vichaar does not use advertising or tracking cookies."],
      ["Who handles the data", "The site runs on Vercel, the server on Cloudflare and the database on Prisma. When someone uses “Ask this blog”, the question and parts of published posts go to Google Gemini to prepare the answer. Vichaar keeps the time of a question for a day, to limit how many are asked, but not its words."],
      ["Pictures in posts", "Location details are removed when you upload a picture. A writer can also show a picture from another website, and that website can then see that you opened it."],
      ["Deleting your data", "You can delete a post at any time. Settings has a button that deletes your account and everything listed here. Copies in the providers' backups may stay for a while."],
    ],
  },
  terms: {
    title: "Terms of Service",
    sections: [
      ["What this is", "Vichaar is a personal project, free to use. It comes as it is, without a promise that it will always be available. Keep a copy of anything important."],
      ["Your posts are yours", "You keep all rights to what you write. By publishing, you allow Vichaar to store it, show it to readers and use it to answer questions in “Ask this blog”."],
      ["What not to post", "Do not post anything illegal, hateful or harassing, other people's private information, or work that you do not have permission to share. Do not send spam or try to break the service."],
      ["Removing content", "Posts and accounts that break these rules can be removed."],
      ["Answers written by AI", "“Ask this blog” can be wrong. It links the posts it used, so check them before you rely on an answer."],
    ],
  },
};

const Legal = ({ page }: { page: keyof typeof pages }) => {
  const { title, sections } = pages[page];
  useTitle(title);
  return (
    <>
      <Navbar />
      <ContainerDiv className="my-12 lg:my-20 min-h-[60vh]">
        <div className="max-w-[720px]">
          <h1 className="font-serif text-4xl sm:text-5xl mb-3">{title}</h1>
          <p className="text-sm opacity-70">Last changed on 24 December 2026</p>
          {sections.map(([heading, text]) => (
            <section key={heading}>
              <h2 className="font-bold mt-8 mb-2">{heading}</h2>
              <p className="leading-7">{text}</p>
            </section>
          ))}
          <h2 className="font-bold mt-8 mb-2">Questions</h2>
          <p className="leading-7">
            Open an issue on <a href={`${REPOSITORY_URL}/issues`} className="underline">GitHub</a>. Issues are public, so leave out private details.
          </p>
        </div>
      </ContainerDiv>
      <Footer />
    </>
  );
};

export default Legal;
