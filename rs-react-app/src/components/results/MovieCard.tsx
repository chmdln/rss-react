import { useSearchParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  toggleItem,
  addPendingUid,
  removePendingUid,
} from '../../store/selectedItemsSlice';
import { type Movie } from '../../types';
import './MovieCard.css';

type Props = Movie & {
  handleOpenDetail: () => void;
  last: boolean;
};

export default function MovieCard({
  uid,
  title,
  mainDirector,
  usReleaseDate,
  handleOpenDetail,
  last,
}: Props) {
  const dispatch = useAppDispatch();
  const isSelected = useAppSelector((state) =>
    state.selectedItems.items.some((m) => m.uid === uid)
  );
  const isPending = useAppSelector((state) =>
    state.selectedItems.pendingUids.includes(uid)
  );
  const [params] = useSearchParams();
  const checked = isSelected || isPending;

  async function handleCheckbox(e: React.ChangeEvent<HTMLInputElement>) {
    e.stopPropagation();

    if (isSelected) {
      dispatch(
        toggleItem({
          uid,
          title,
          mainDirector,
          usReleaseDate,
          screenplayAuthors: [],
          storyAuthors: [],
          directors: [],
          producers: [],
          performers: [],
          characters: [],
          detailsUrl: '',
        })
      );
      return;
    }

    dispatch(addPendingUid(uid));

    try {
      const res = await fetch(`https://stapi.co/api/v1/rest/movie?uid=${uid}`);
      if (!res.ok) throw new Error('Failed to fetch movie data.');
      const data = await res.json();
      const currentPage = params.get('page') || '1';
      dispatch(
        toggleItem({
          ...data.movie,
          detailsUrl: `${window.location.origin}/?page=${currentPage}&details=${uid}`,
        })
      );
    } catch {
      dispatch(removePendingUid(uid));
    }
  }

  return (
    <div
      id="movie-card"
      className={`${last ? 'last-item' : ''} ${checked ? 'selected' : ''}`}
      onClick={handleOpenDetail}
    >
      <div className="card-header-wrapper">
        <h2>Title: {title}</h2>
        <input
          type="checkbox"
          checked={checked}
          onChange={handleCheckbox}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
      <p>Director: {mainDirector?.name || 'Unknown director'}</p>
      <p>Release date: {usReleaseDate}</p>
    </div>
  );
}
