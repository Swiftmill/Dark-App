interface Props {
  title: string;
  body: string;
}

const Board = ({ title, body }: Props) => (
  <section id="board" className="section">
    <h2>{title}</h2>
    <p>{body}</p>
  </section>
);

export default Board;
