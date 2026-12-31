import { Link } from "react-router-dom";
import LegalPage, { LegalSection } from "../Legal/LegalPage";

const issuesLink = "https://github.com/priyanshukumarsinha/Vichaar/issues";

const intro = (
  <>
    <p>
      This page explains what Vichaar (“we” or “us”) knows about you, why we
      need it, who can see it, and what you can do about it.
    </p>
    <p>
      <strong>
        In short: we keep only what we need to run the site, and we don't sell
        it.
      </strong>{" "}
      It goes together with our <Link to="/terms">Terms of Service</Link>.
    </p>
  </>
);

const sections: LegalSection[] = [
  {
    id: "collect",
    title: "What we collect",
    content: (
      <>
        <h3>What you give us</h3>
        <ul>
          <li>
            <strong>Account details:</strong> your name, username, email address
            and password.
          </li>
          <li>
            <strong>Profile details:</strong> your bio and pronouns, if you add
            them.
          </li>
          <li>
            <strong>Your posts:</strong> everything you publish, and when you
            published it.
          </li>
        </ul>
        <h3>What your browser keeps</h3>
        <p>
          Vichaar saves a few things in your own browser, to keep you signed in
          and protect your work:
        </p>
        <ul>
          <li>
            <strong>A sign-in token,</strong> so you don't have to sign in on
            every visit.
          </li>
          <li>
            <strong>Your basic profile details,</strong> so pages can show your
            name.
          </li>
          <li>
            <strong>The draft you are writing.</strong> It stays in your browser
            until you publish it.
          </li>
        </ul>
        <p>Logging out clears all of this, including the draft.</p>
        <h3>What our hosting companies record</h3>
        <p>
          Like most websites, Vichaar runs on other companies' servers. They may
          record technical details when you visit, such as your IP address and
          the type of browser you use.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    content: (
      <>
        <p>We use your information to:</p>
        <ul>
          <li>create your account and sign you in</li>
          <li>show your profile and publish your posts</li>
          <li>find and fix problems with the site</li>
          <li>deal with posts or accounts that break our terms</li>
        </ul>
        <h3>What we don't do</h3>
        <p>
          We don't show ads, use tracking tools, sell your information or ask
          for payment details.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who can see it",
    content: (
      <ul>
        <li>
          <strong>Everyone:</strong> your name, username, bio, pronouns and
          published posts are public. We don't show your email address on the
          site.
        </li>
        <li>
          <strong>Companies that run the site for us:</strong> Vercel and
          Cloudflare host Vichaar, and a hosted database stores its data. Their
          servers may be in other countries.
        </li>
        <li>
          <strong>The authorities:</strong> only if the law requires us to share
          something.
        </li>
      </ul>
    ),
  },
  {
    id: "security",
    title: "Keeping it safe",
    content: (
      <p>
        Vichaar is still being built, and some protections are not finished yet.
        These include how we store passwords and keep email addresses hidden.{" "}
        <strong>
          For now, use a password that you don't use anywhere else.
        </strong>
      </p>
    ),
  },
  {
    id: "choices",
    title: "Your choices",
    content: (
      <ul>
        <li>
          <strong>Change your details.</strong> You can edit your name,
          username, email address, bio and pronouns in Settings.
        </li>
        <li>
          <strong>Remove a post.</strong> There is no delete button for posts
          yet, so contact us and we will remove it.
        </li>
        <li>
          <strong>Delete your account.</strong> You can do this in Settings. For
          now it only works if you have no posts. If you do, contact us and we
          will remove your account and your posts.
        </li>
        <li>
          <strong>Ask what we have.</strong> Contact us and we will tell you
          what information we keep about you.
        </li>
      </ul>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    content: (
      <p>
        We will update this page when something changes, along with the date at
        the top.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    content: (
      <p>
        For questions or requests about your information,{" "}
        <a href={issuesLink}>open an issue on GitHub</a>. Issues are public, so
        only give your username there.
      </p>
    ),
  },
];

const PrivacyPolicy = () => (
  <LegalPage
    title="Vichaar Privacy Policy"
    effective="31 December 2026"
    readTime={3}
    intro={intro}
    sections={sections}
  />
);

export default PrivacyPolicy;