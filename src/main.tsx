import { createRoot } from "react-dom/client";
import { AppI18nProvider, initIntl } from "@canva/app-i18n-kit";
import { AppUiProvider } from "@canva/app-ui-kit";
import "@canva/app-ui-kit/styles.css";
import * as asset from "@canva/asset";
import * as design from "@canva/design";
import { features, requestOpenExternalUrl } from "@canva/platform";
import { prepareDesignEditor } from "@canva/intents/design";
import { canvaHost } from "./host";
import { App } from "./app";
import { DesignVideo } from "@magichourhq/editor-kit";
const intl = initIntl();
prepareDesignEditor({
  render: () => {
    const key = "magic-hour-canva-video-project-v1";
    const { host, dispose } = canvaHost(
      { asset, design, features },
      {
        load: async () => localStorage.getItem(key),
        save: async (id) => {
          if (id) localStorage.setItem(key, id);
          else localStorage.removeItem(key);
        },
      },
      undefined,
      undefined,
      intl.formatMessage
    );
    const panel = new DesignVideo.VideoPanel(host, {
      formatMessage: intl.formatMessage,
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (String(input).startsWith("https://api.magichour.ai/v1/") && headers.has("Authorization")) {
          headers.set("X-MagicHour-Source", "canva");
          init = { ...init, headers };
        }
        return fetch(input, init);
      },
    });
    createRoot(document.getElementById("root")!).render(
      <AppI18nProvider>
        <AppUiProvider>
          <App
            panel={panel}
            formatMessage={intl.formatMessage}
            openLink={(url) => {
              void requestOpenExternalUrl({ url }).catch(() => {});
            }}
          />
        </AppUiProvider>
      </AppI18nProvider>
    );
    addEventListener(
      "pagehide",
      () => {
        dispose();
        panel.dispose();
      },
      { once: true }
    );
  },
});
