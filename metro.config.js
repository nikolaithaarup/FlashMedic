const { getDefaultConfig } = require("expo/metro-config");
const { skillsReview } = require("./scripts/skillsReview.cjs");
const config = getDefaultConfig(__dirname);
const resolve = config.resolver.resolveRequest;
const review = skillsReview(process.env) && process.env.EXPO_PUBLIC_THEORY_PREVIEW !== "true";
// Exclude drafts from the dependency graph, including lazy chunks and offline cache.
config.resolver.resolveRequest = (context, name, platform) => {
  const request = review && platform === "web" && name.endsWith("/features/skills/entry")
    ? name + ".review" : name;
  return (resolve ?? context.resolveRequest)(context, request, platform);
};
module.exports = config;
