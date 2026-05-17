import './MovieCard.css';

type Props = {
  uid: string;
  title: string;
  mainDirector: {
    name: string;
  };
  usReleaseDate: string;
  handleOpenDetail: () => void;
  last: boolean; 
};

export default function MovieCard({
  uid,
  handleOpenDetail,
  title,
  mainDirector,
  usReleaseDate,
  last
}: Props) {
  return (
    <div
      id="movie-card"
      key={uid}
      className={`${last ? 'last-item' : ''}`}
      onClick={handleOpenDetail}
    >
      <h2>Title: {title}</h2>
      <p>Director: {mainDirector?.name || 'Unknown director'}</p>
      <p>Release date: {usReleaseDate}</p>
    </div>
  );
}
