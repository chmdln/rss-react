import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleItem } from '../../store/selectedItemsSlice'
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
  const dispatch = useAppDispatch(); 
  const isSelected = useAppSelector((state) => 
    state.selectedItems.items.some((m) => m.uid === uid)
  ); 

  function handleCheckbox(e: React.ChangeEvent<HTMLInputElement>) {
    e.stopPropagation();
    dispatch(toggleItem({ uid, title, mainDirector, usReleaseDate }));
  }

  return (
    <div
      id="movie-card"
      className={`${last ? 'last-item' : ''}`}
      onClick={handleOpenDetail}
    >
      <div className="card-header-wrapper">
        <h2>Title: {title}</h2>
        <input 
          type="checkbox"
          checked={isSelected}
          onChange={handleCheckbox}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
      <p>Director: {mainDirector?.name || 'Unknown director'}</p>
      <p>Release date: {usReleaseDate}</p>
    </div>
  );
}
