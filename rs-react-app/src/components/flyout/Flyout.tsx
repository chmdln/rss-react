import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { clearAll } from '../../store/selectedItemsSlice';
import './Flyout.css';

export default function Flyout() {
  const dispatch = useAppDispatch();
  const selectedItems = useAppSelector((state) => state.selectedItems.items);
  const count = selectedItems.length;

  if (count === 0) return null;

  return (
    <div className="flyout">
      <span>{count} item{count !== 1 ? 's' : ''} selected</span>
      <div className="flyout-actions">
        <button onClick={() => dispatch(clearAll())}>Unselect all</button>
        <button>Download</button>
      </div>
    </div>
  );
}