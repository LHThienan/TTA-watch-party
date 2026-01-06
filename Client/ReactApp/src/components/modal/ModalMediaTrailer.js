import "../../style/css/modal-media-trailer.css";
import ModalWindow from "./ModalWindow";

function ModalMediaTrailer({ visible, youtubeTrailerUrl, onCloseClick }) {
    const content = () => (
        <iframe
            className="media-trailer-container"
            src={visible ? youtubeTrailerUrl : ""}
            title="Media Trailer"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
        />
    );

    return <ModalWindow visible={visible} content={content()} onCloseClick={onCloseClick} />;
}

export default ModalMediaTrailer;