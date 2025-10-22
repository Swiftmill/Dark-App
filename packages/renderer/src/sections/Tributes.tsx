interface Props {
  title: string;
  body: string;
}

const Tributes = ({ title, body }: Props) => (
  <section id="tributes" className="section">
    <h2>{title}</h2>
    <p>{body}</p>
  </section>
);

export default Tributes;
