import './ErrorButton.css';

type Props = {
  onClickError: () => void;
};

export default function ErrorButton({ onClickError }: Props) {
  return (
    <button onClick={onClickError} className="error-button">
      Test Error
    </button>
  );
}
