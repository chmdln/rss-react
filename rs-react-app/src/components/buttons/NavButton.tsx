import './NavButton.css';

type Props = {
    name: string; 
}

export default function NavButton({name}: Props) {
    return (
        <>
            <button className="nav-button"> { name } </button>
        </>
    )
}