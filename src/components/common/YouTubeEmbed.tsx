import React from "react";
import LiteYouTubeEmbed from "react-lite-youtube-embed";
import "react-lite-youtube-embed/dist/LiteYouTubeEmbed.css";

interface YoutubeEmbedProps {
  // A bare ID or one carrying a share suffix such as "abc123?si=..."
  videoId: string;
  title?: string;
  className?: string;
  // YouTube only generates maxresdefault (1280x720) for HD uploads. If a video's
  // thumbnail shows as a grey placeholder, pass "hqdefault" (480x360) instead.
  poster?: "maxresdefault" | "sddefault" | "hqdefault";
}

// Shows the video thumbnail and loads the YouTube player only when the visitor presses play.
const YoutubeEmbed: React.FC<YoutubeEmbedProps> = ({
  videoId,
  title = "YouTube video player",
  className,
  poster = "maxresdefault",
}) => {
  const id = videoId.split("?")[0];
  return (
    <div className={`youtube-video-container ${className ?? ""}`}>
      <div className="youtube-video">
        <LiteYouTubeEmbed id={id} title={title} poster={poster} webp />
      </div>
    </div>
  );
};

export default YoutubeEmbed;
