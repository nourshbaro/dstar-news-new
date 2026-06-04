import { enhanceEpaperHtml } from "@/utils/epaperHtml";
import { useState } from "react";
import { StyleSheet } from "react-native";
import { WebView, WebViewMessageEvent } from "react-native-webview";

export function EpaperHtmlView({
  html,
  logoSrc,
}: {
  html: string;
  logoSrc?: string;
  title: string;
}) {
  const [documentHeight, setDocumentHeight] = useState(900);

  const handleMessage = (event: WebViewMessageEvent) => {
    const nextHeight = Number(event.nativeEvent.data);
    if (Number.isFinite(nextHeight) && nextHeight > 0) {
      setDocumentHeight(Math.max(320, Math.ceil(nextHeight)));
    }
  };

  return (
    <WebView
      automaticallyAdjustContentInsets={false}
      bounces={false}
      builtInZoomControls={false}
      displayZoomControls={false}
      injectedJavaScript={heightScript}
      javaScriptEnabled
      key={`${html.length}-${logoSrc?.slice(0, 48) ?? "no-logo"}`}
      onMessage={handleMessage}
      originWhitelist={["*"]}
      scalesPageToFit={false}
      scrollEnabled={false}
      source={{ html: enhanceEpaperHtml(html, logoSrc) }}
      style={[styles.webview, { height: documentHeight }]}
      textZoom={100}
    />
  );
}

const heightScript = `
  (function() {
    var baseWidth = 1040;
    function scalePaper() {
      var page = document.querySelector('.paper-page');
      if (!page) return 1;
      var viewport = document.documentElement;
      var availableWidth = Math.max(320, viewport ? viewport.clientWidth : window.innerWidth);
      var scale = Math.min(1, availableWidth / baseWidth);
      page.style.transform = 'scale(' + scale + ')';
      page.style.width = baseWidth + 'px';
      document.body.style.height = Math.ceil(page.scrollHeight * scale) + 'px';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      return scale;
    }
    function sendHeight() {
      var scale = scalePaper();
      var page = document.querySelector('.paper-page');
      var body = document.body;
      var html = document.documentElement;
      var rawHeight = page ? page.scrollHeight * scale : Math.max(
        body ? body.scrollHeight : 0,
        body ? body.offsetHeight : 0,
        html ? html.clientHeight : 0,
        html ? html.scrollHeight : 0,
        html ? html.offsetHeight : 0
      );
      var height = Math.ceil(rawHeight);
      window.ReactNativeWebView.postMessage(String(height));
    }
    window.addEventListener('resize', sendHeight);
    sendHeight();
    setTimeout(sendHeight, 250);
    setTimeout(sendHeight, 1000);
  })();
  true;
`;

const styles = StyleSheet.create({
  webview: {
    backgroundColor: "transparent",
    width: "100%",
  },
});
