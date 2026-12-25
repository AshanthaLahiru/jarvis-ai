export interface GuiConfig {
  graphqlUrl: string;
}

export async function loadGuiConfig(): Promise<GuiConfig> {
  const response = await fetch("/runtime-config.json", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`GUI runtime configuration could not be loaded (${response.status})`);
  }
  const value: unknown = await response.json();
  if (
    typeof value !== "object" ||
    value === null ||
    !("graphqlUrl" in value) ||
    typeof value.graphqlUrl !== "string" ||
    !value.graphqlUrl.trim()
  ) {
    throw new Error("GUI runtime configuration must include a non-empty graphqlUrl");
  }
  const graphqlUrl = value.graphqlUrl.trim();
  const absolute = new URL(graphqlUrl, window.location.origin);
  if (!["http:", "https:"].includes(absolute.protocol)) {
    throw new Error("GUI GraphQL URL must use HTTP or HTTPS");
  }
  return { graphqlUrl };
}
