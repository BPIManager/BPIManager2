import type { NextApiRequest, NextApiResponse } from "next";
import { withAuth } from "@/middlewares/api/withAuth";
import {
  handleDeleteOptimizeMemo,
  handleRenameOptimizeMemo,
  handleUpdateOptimizeMemo,
} from "@/lib/subhandlers/bpiOptimizer";
import { buildMeta, withMeta, writeV2Result, err } from "@/middlewares/api/apiResult";

const deleteHandler = withAuth(async (req, res) => {
  const { result, targetUserId, viewerId } =
    await handleDeleteOptimizeMemo(req);
  writeV2Result(res, withMeta(result, buildMeta(viewerId, targetUserId)));
});

const putHandler = withAuth(async (req, res) => {
  const { result, targetUserId, viewerId } =
    await handleUpdateOptimizeMemo(req);
  writeV2Result(res, withMeta(result, buildMeta(viewerId, targetUserId)));
});

const patchHandler = withAuth(async (req, res) => {
  const { result, targetUserId, viewerId } =
    await handleRenameOptimizeMemo(req);
  writeV2Result(res, withMeta(result, buildMeta(viewerId, targetUserId)));
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method === "DELETE") {
    return deleteHandler(req, res);
  }
  if (req.method === "PUT") {
    return putHandler(req, res);
  }
  if (req.method === "PATCH") {
    return patchHandler(req, res);
  }
  return writeV2Result(res, err(405, "Method Not Allowed"));
}
