import { enhanceEpaperHtml } from "@/utils/epaperHtml";
import { useEffect, useId, useState } from "react";

export function EpaperHtmlView({
  html,
  logoSrc,
  title,
}: {
  html: string;
  logoSrc?: string;
  title: string;
}) {
  const [documentHeight, setDocumentHeight] = useState(900);
  const frameId = useId();

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type !== "epaper-height" || event.data?.id !== frameId) {
        return;
      }

      const nextHeight = Number(event.data.height);
      if (Number.isFinite(nextHeight) && nextHeight > 0) {
        setDocumentHeight(Math.max(320, Math.ceil(nextHeight)));
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [frameId]);

  return (
    <>
      {createFrame({
        html: withHeightReporter(enhanceEpaperHtml(html, logoSrc), frameId),
        height: documentHeight,
        title,
      })}
    </>
  );
}

function createFrame({ html, height, title }: { html: string; height: number; title: string }) {
  return (
    // React Native Web can host DOM elements in a web build, but TypeScript does
    // not expose iframe as a React Native component.
    <iframe
      srcDoc={html}
      style={{
        backgroundColor: "transparent",
        border: 0,
        display: "block",
        height,
        overflow: "hidden",
        width: "100%",
      }}
      scrolling="no"
      title={title}
    />
  );
}

function withHeightReporter(html: string, frameId: string) {
  const script = `
    <script>
      (function() {
        var baseWidth = 1040;
        function scalePaper() {
          var page = document.querySelector('.paper-page');
          if (!page) return 1;
          var availableWidth = Math.max(320, window.innerWidth);
          var scale = Math.min(1, availableWidth / baseWidth);
          page.style.transform = 'scale(' + scale + ')';
          page.style.width = baseWidth + 'px';
          page.style.height = 'auto';
          document.body.style.height = Math.ceil(page.scrollHeight * scale) + 'px';
          document.documentElement.style.overflow = 'hidden';
          document.body.style.overflow = 'hidden';
          return scale;
        }
        function sendHeight() {
          var scale = scalePaper();
          var page = document.querySelector('.paper-page');
          var body = document.body;
          var root = document.documentElement;
          var rawHeight = page ? page.scrollHeight * scale : Math.max(
            body ? body.scrollHeight : 0,
            body ? body.offsetHeight : 0,
            root ? root.clientHeight : 0,
            root ? root.scrollHeight : 0,
            root ? root.offsetHeight : 0
          );
          var height = Math.ceil(rawHeight);
          parent.postMessage({ type: "epaper-height", id: ${JSON.stringify(frameId)}, height: height }, "*");
        }
        window.addEventListener("resize", sendHeight);
        window.addEventListener("load", sendHeight);
        if (window.ResizeObserver) {
          new ResizeObserver(sendHeight).observe(document.documentElement);
        }
        sendHeight();
        setTimeout(sendHeight, 250);
        setTimeout(sendHeight, 1000);
      })();
    </script>
  `;

  if (html.includes("</body>")) {
    return html.replace("</body>", `${script}</body>`);
  }

  return `${html}${script}`;
}
