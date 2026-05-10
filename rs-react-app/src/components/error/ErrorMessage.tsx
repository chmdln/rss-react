import { Component } from "react";
import "./ErrorMessage.css";

type Props = {
    message: string; 
}

export default class ErrorMessage extends Component<Props> {
    render() {
        return (
            <div className="error-container">
                <p className="error-message">{this.props.message}</p>
            </div>
        );
    }
}