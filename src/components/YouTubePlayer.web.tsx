import type React from "react";

type YouTubePlayerProps = {
  style?: React.CSSProperties;
  title: string;
  videoId: string;
};

export default function YouTubePlayer({ style, title, videoId }: YouTubePlayerProps) {
  const source = `https://www.youtube.com/embed/${encodeURIComponent(
    videoId,
  )}?playsinline=1&rel=0&modestbranding=1`;

  return (
    <div style={{ ...styles.shell, ...style }}>
      <iframe
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        src={source}
        style={styles.frame}
        title={title}
      />
    </div>
  );
}

const styles = {
  shell: {
    backgroundColor: "#000",
    height: "100%",
    margin: 0,
    overflow: "hidden",
    width: "100%",
  },
  frame: {
    border: 0,
    height: "100%",
    width: "100%",
  },
} satisfies Record<string, React.CSSProperties>;
