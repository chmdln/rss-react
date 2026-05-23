import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { toggleItem } from '../../store/selectedItemsSlice';
import { incrementPending, decrementPending } from '../../store/selectedItemsSlice';
import './MovieCard.css';


type Person = {
  name: string;
};

type Props = {
  uid: string;
  title: string;
  mainDirector: Person;
  usReleaseDate: string;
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
  const isSelected = useAppSelector((state) => {
    const found = state.selectedItems.items.some((m) => m.uid === uid);
    console.log(uid, found, state.selectedItems.items.length);
    return found;
  });
  const [optimistic, setOptimistic] = useState(isSelected);
  const clearedAt = useAppSelector((state) => state.selectedItems.clearedAt);
  const [params, setParams] = useSearchParams(); 
  const isFirstRender = useRef(true);

  useEffect(() => {
    setOptimistic(isSelected);
  }, [isSelected]);


  // useEffect(() => {
  //   if (isFirstRender.current) {
  //     isFirstRender.current = false;
  //     return;
  //   }
  //   setOptimistic(false);
  // }, [clearedAt]);


  async function handleCheckbox(e: React.ChangeEvent<HTMLInputElement>) {
    e.stopPropagation();
  
    if (isSelected) {
      setOptimistic(false);
      dispatch(toggleItem({ uid, title, mainDirector, usReleaseDate,
        screenplayAuthors: [], storyAuthors: [], directors: [],
        producers: [], performers: [], characters: [], detailsUrl: ''
      }));
      return;
    }
  
    setOptimistic(true);
    dispatch(incrementPending());
  
    try {
      const res = await fetch(`https://stapi.co/api/v1/rest/movie?uid=${uid}`);
      if (!res.ok) throw new Error('Failed to fetch movie data.');
      const data = await res.json();
      const currentPage = params.get('page') || '1';
      dispatch(toggleItem({
        ...data.movie,
        detailsUrl: `${window.location.origin}/?page=${currentPage}&details=${uid}`,
      })); // resets pendingCount to 0 inside
    } catch {
      setOptimistic(false);
      dispatch(decrementPending());
    }
  }

  return (
    <div
      id="movie-card"
      className={`${last ? 'last-item' : ''} ${optimistic ? 'selected' : ''}`}
      onClick={handleOpenDetail}
    >
      <div className="card-header-wrapper">
        <h2>Title: {title}</h2>
        <input
          type="checkbox"
          checked={optimistic}
          onChange={handleCheckbox}
          onClick={(e) => e.stopPropagation()}
        />
      </div>
      <p>Director: {mainDirector?.name || 'Unknown director'}</p>
      <p>Release date: {usReleaseDate}</p>
    </div>
  );
}