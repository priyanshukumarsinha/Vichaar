import { ReactNode } from "react";
import Footer from "../Home/Footer/Footer";
import Navbar from "../Home/Navbar/Navbar";

export interface LegalSection {
  id: string;
  title: string;
  content: ReactNode;
}

interface LegalPageProps {
  title: string;
  effective: string;
  readTime: number;
  intro: ReactNode;
  sections: LegalSection[];
}

// Styles every p, h3, ul and a inside the page, so the text files stay plain.
const textStyles = `
  font-source-serif text-lg md:text-xl leading-8 md:leading-9 text-gray-800
  [&_p]:mt-2 [&_p+p]:mt-7 [&_ul+p]:mt-7
  [&_h3]:mt-8 [&_h3]:font-sans [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-black
  [&_ul]:mt-5 [&_ul]:list-disc [&_ul]:pl-8 [&_li]:mt-4 [&_li]:pl-1
  [&_strong]:font-semibold [&_strong]:text-black
  [&_a]:underline [&_a]:underline-offset-4
`;

const headingStyles =
  "font-sans text-xl md:text-2xl font-extrabold tracking-tight text-black";

const LegalPage = ({
  title,
  effective,
  readTime,
  intro,
  sections,
}: LegalPageProps) => {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-[728px] px-6 pt-10 pb-20 md:pt-16">
        <h1 className="text-[32px] md:text-[42px] font-extrabold leading-tight tracking-tight">
          {title}
        </h1>
        <p className="mt-2 text-lg md:text-xl text-gray-500">
          Effective: {effective}
        </p>
        <p className="mt-6 border-b border-gray-200 pb-8 text-sm text-gray-500">
          {readTime} min read · Vichaar
        </p>

        <div className={`mt-6 ${textStyles}`}>
          {intro}

          <nav aria-label="Contents" className="mt-12">
            <h2 className={headingStyles}>Contents</h2>
            <ul>
              {sections.map(({ id, title }) => (
                <li key={id}>
                  <a href={`#${id}`}>{title}</a>
                </li>
              ))}
            </ul>
          </nav>

          {sections.map(({ id, title, content }) => (
            <section key={id} id={id} className="mt-12 scroll-mt-24">
              <h2 className={headingStyles}>{title}</h2>
              {content}
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default LegalPage;