import ContainerPara from "../ui/ContainerPara";
import AboutTagline from "./AboutTagline";

const AboutContent = () => {
  return (
    <>
      <ContainerPara>
        Vichaar is more than just a blogging site—it's a project built with
        passion, curiosity, and a deep desire to learn and create. As a student
        exploring full-stack web development, I wanted to build something
        meaningful: a place where anyone can share their thoughts, ideas, and
        experiences with the world.
      </ContainerPara>
      <AboutTagline>
        The internet is filled with noise, but here, the focus is on meaningful
        conversations.
      </AboutTagline>
      <ContainerPara>
        Whether you’re an aspiring writer, a tech enthusiast, or someone with a
        story to tell, this platform is designed to provide a seamless and
        engaging experience for sharing knowledge and insights.
      </ContainerPara>
      <ContainerPara>
        While developing this project, I explored modern web technologies,
        optimized user experience, and built features that empower writers and
        readers alike. This journey has been one of growth, problem-solving, and
        innovation.
      </ContainerPara>
      <ContainerPara>
        This platform is a reflection of my passion for web development,
        technology, and community-driven content. If you're interested in my
        work or want to connect, feel free to reach out on{" "}
        <a className="underline" href="https://www.linkedin.com/in/priyanshukumarsinha">LinkedIn</a> or{" "}
        <a className="underline" href="https://github.com/priyanshukumarsinha">GitHub</a>.
      </ContainerPara>
      <ContainerPara>
        So whether you're here to read, write, or just explore, welcome! This
        platform is a testament to continuous learning and the power of words.
      </ContainerPara>
    </>
  );
};

export default AboutContent;
