import { Link } from "react-router-dom";
import LegalPage, { LegalSection } from "../Legal/LegalPage";

const issuesLink = "https://github.com/priyanshukumarsinha/Vichaar/issues";

const intro = (
  <>
    <p>
      Welcome to Vichaar. The name means “thought”, and that is what this place
      is for: sharing yours, on any topic, without judgement.
    </p>
    <p>
      This page is the agreement between you and Vichaar (“we” or “us”).{" "}
      <strong>
        By creating an account or publishing a post, you agree to these terms.
      </strong>{" "}
      If you don't agree with them, please don't use the site.
    </p>
    <p>
      Our <Link to="/privacy">Privacy Policy</Link> explains what we do with
      your data.
    </p>
  </>
);

const sections: LegalSection[] = [
  {
    id: "account",
    title: "Your account",
    content: (
      <>
        <p>You need an account to write on Vichaar. When you create one:</p>
        <ul>
          <li>
            <strong>Use an email address that is yours.</strong> You need it to
            sign in.
          </li>
          <li>
            <strong>Keep your password safe.</strong> If you share it, you are
            responsible for what happens in your account.
          </li>
          <li>
            <strong>Be yourself.</strong> You can have more than one account,
            but don't create fake or spam accounts, and don't pretend to be
            someone else.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "ownership",
    title: "Who owns your posts",
    content: (
      <>
        <p>
          You do. Publishing something here doesn't change that. We don't claim
          your writing as ours, and we don't sell it.
        </p>
        <p>
          We only need your permission to run the site. When you publish a post,
          you allow Vichaar to store it, format it and show it to readers here,
          for free, for as long as the post is on Vichaar.
        </p>
      </>
    ),
  },
  {
    id: "rules",
    title: "House rules",
    content: (
      <>
        <p>
          Write about anything you like. You are responsible for what you
          publish, so please follow these rules:
        </p>
        <ul>
          <li>
            <strong>Post your own work.</strong> Don't copy someone else's
            writing or pictures. If you quote someone, keep it short and say
            where it came from.
          </li>
          <li>
            <strong>Respect people.</strong> Disagree with ideas as much as you
            like, but don't abuse, threaten or bully anyone. Hateful language is
            not allowed.
          </li>
          <li>
            <strong>Protect privacy.</strong> Don't share anyone's private
            details, such as a phone number, home address or password.
          </li>
          <li>
            <strong>Keep it legal.</strong> No spam, no scams, and nothing
            against the law.
          </li>
          <li>
            <strong>Don't harm the site.</strong> Don't try to break it, get
            into other people's accounts or put harmful code in a post.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "removal",
    title: "Removing posts and accounts",
    content: (
      <>
        <p>
          We can remove any post or account that breaks these terms. We will try
          to be fair about it, but we may not be able to tell you first.
        </p>
        <h3>If someone copied your work</h3>
        <p>
          Tell us which post it is and where your original is. If it is a copy,
          we will take it down. Accounts that keep doing this will be removed.
        </p>
      </>
    ),
  },
  {
    id: "leaving",
    title: "Leaving Vichaar",
    content: (
      <>
        <p>
          You can stop using Vichaar at any time, and delete your account in
          Settings.
        </p>
        <p>
          For now, deleting only works if your account has no posts. If it does,
          contact us and we will remove your account and your posts.
        </p>
      </>
    ),
  },
  {
    id: "guarantees",
    title: "What we can't promise",
    content: (
      <>
        <p>
          Vichaar is a small personal project, and you use it as it is. We work
          to keep it running well, but:
        </p>
        <ul>
          <li>It may change, stop working for a while or close.</li>
          <li>
            Posts can be lost, so keep your own copy of anything important.
          </li>
          <li>
            Posts are the views of the people who wrote them. We don't check
            that they are correct.
          </li>
        </ul>
        <p>
          As far as the law allows, we are not responsible for losses caused by
          using Vichaar or by relying on something you read here.
        </p>
      </>
    ),
  },
  {
    id: "problems",
    title: "If there is a problem",
    content: (
      <p>
        Please talk to us first. Most problems can be sorted out with a message,
        and we will do our best to fix them.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    content: (
      <p>
        These terms may change as Vichaar grows. When they do, we will update
        the date at the top of this page. If you keep using Vichaar after that,
        the new terms apply to you.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    content: (
      <p>
        To ask a question or report a post,{" "}
        <a href={issuesLink}>open an issue on GitHub</a>. Issues are public, so
        don't put private details in them.
      </p>
    ),
  },
];

const Terms = () => (
  <LegalPage
    title="Vichaar Terms of Service"
    effective="31 December 2026"
    readTime={3}
    intro={intro}
    sections={sections}
  />
);

export default Terms;