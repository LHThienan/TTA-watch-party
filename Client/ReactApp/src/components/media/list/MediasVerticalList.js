import "../../../style/css/media-vertical-list.css";
import PlusIcon from "../../../assets/plus.svg";

import MediaLitePresentation from "../presentation/MediaLitePresentation";
import CircularProgressBar from "../../common/CircularProgressBar";
import Button from "../../common/Button";

export default function MediasVerticalList({
  title,
  medias,
  loadingProgressVisible,
  moreButtonVisible,
  showRemoveButton = false,
  onRemove,
  onMediaClick,
  onMoreButtonClick
}) {
  return (
    <div className="media-vertical-list-container">
      <CircularProgressBar
        size="x-large"
        position="center"
        visible={loadingProgressVisible}
      />
      <h2>{title}</h2>
      <div className="media-vertical-list-wrapper">
        <div className="media-vertical-list">
          {medias.map(media => (
            <div key={media.id} className="media-vertical-item">
              <MediaLitePresentation
                media={media}
                onMediaClick={() => onMediaClick(media)}
              />
              {showRemoveButton && onRemove && (
                <button
                  className="vertical-remove-btn"
                  onClick={() => onRemove(media)}
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>

        {moreButtonVisible && (
          <div className="more-button-container visible">
            <Button
              imgSrc={PlusIcon}
              color="gray"
              onClick={onMoreButtonClick}
            />
          </div>
        )}
      </div>
    </div>
  );
}
