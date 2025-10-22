interface Props {
  title: string;
  body: string;
}

const Contact = ({ title, body }: Props) => (
  <section id="contact" className="section">
    <h2>{title}</h2>
    <p>{body}</p>
  </section>
);

export default Contact;
