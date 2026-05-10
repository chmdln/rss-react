import { Component } from "react";
import "./MovieCard.css";

type Props = {
    uid: string;
    title: string;
    mainDirector: {
      name: string;
    }
    usReleaseDate: number
}

export default class MovieCard extends Component<Props> {

    render() {
        return (
            <div
              id="movie-card"
              key={this.props.uid}
              className="movie-card"
            >
              <h2>Title: {this.props.title}</h2>
              <p>
                Director: {this.props.mainDirector?.name || 'Unknown director'}
              </p>
              <p>Release date: {this.props.usReleaseDate}</p>
            </div>
        )
    }
}