export async function delay(): Promise<void> {
  if (import.meta.env.MODE === "test") return;
  const ms = 300 + Math.floor(Math.random() * 301);
  await new Promise((resolve) => window.setTimeout(resolve, ms));
}
