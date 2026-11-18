import { queryOptions } from "@tanstack/react-query";
import { listLevelFolders, listResources } from "./resources.functions";

export const resourcesQuery = queryOptions({
  queryKey: ["resources"],
  queryFn: () => listResources(),
});

export const levelFoldersQuery = queryOptions({
  queryKey: ["level_folders"],
  queryFn: () => listLevelFolders(),
});

export type ResourceRow = Awaited<ReturnType<typeof listResources>>[number];
