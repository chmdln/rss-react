import './ErrorMessage.css';

type Props = {
  message: string;
};

export default function ErrorMessage({ message }: Props) {
  return (
    <div className="error-container">
      <p className="error-message">{message}</p>
    </div>
  );
}
