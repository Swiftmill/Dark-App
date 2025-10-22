interface Props {
  title: string;
  body: string;
}

const Intro = ({ title, body }: Props) => (
  <section id="intro" className="section">
    <h2>{title}</h2>
    <p>{body}</p>
  </section>
);

export default Intro;
