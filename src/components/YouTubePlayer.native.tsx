import { DSTAR_BASE_URL } from "@/constants/config";
import { StyleProp, ViewStyle } from "react-native";
import { WebView } from "react-native-webview";

type YouTubePlayerProps = {
  style?: StyleProp<ViewStyle>;
  title: string;
  videoId: string;
};

const FALLBACK_ORIGIN = "https://dstar.news";

function getEmbedSource(videoId: string) {
  const origin = DSTAR_BASE_URL || FALLBACK_ORIGIN;
  const encodedOrigin = encodeURIComponent(origin);
  const encodedVideoId = encodeURIComponent(videoId);

  return {
    headers: {
      Origin: origin,
      Referer: `${origin}/`,
    },
    uri:
      `https://www.youtube.com/embed/${encodedVideoId}` +
      `?playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${encodedOrigin}`,
  };
}

export default function YouTubePlayer({ style, title, videoId }: YouTubePlayerProps) {
  return (
    <WebView
      allowsFullscreenVideo
      allowsInlineMediaPlayback
      domStorageEnabled
      javaScriptEnabled
      mediaPlaybackRequiresUserAction={false}
      originWhitelist={["https://*", "http://*"]}
      setSupportMultipleWindows={false}
      source={getEmbedSource(videoId)}
      style={style}
      title={title}
    />
  );
}
