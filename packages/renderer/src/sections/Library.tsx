interface Props {
  title: string;
  body: string;
}

const Library = ({ title, body }: Props) => (
  <section id="library" className="section">
    <h2>{title}</h2>
    <p>{body}</p>
  </section>
);

export default Library;
