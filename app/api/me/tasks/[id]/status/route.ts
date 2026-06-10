import type { NextRequest } from "next/server";
import { run, readJson, numericId } from "@/lib/route-helpers";
import { ServiceError } from "@/lib/service-error";
import { backendFetch, toTask, taskStatusToBackend, type BackendTask } from "@/lib/auth";
import { STATUSES, type TaskStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Backend gateway: forwards to `${BACKEND_API_URL}/me/tasks/{id}/status` so a
 *  user can update the status of a task assigned to them. The backend enforces
 *  that the task is actually assigned to the signed-in user. */
export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/me/tasks/[id]/status">) {
  const { id } = await ctx.params;
  return run(async () => {
    const { status } = await readJson<{ status?: TaskStatus }>(req);
    if (!status || !(STATUSES as string[]).includes(status)) {
      throw new ServiceError("Invalid status");
    }

    const body = await backendFetch<BackendTask>(`/me/tasks/${numericId(id)}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskStatus: taskStatusToBackend(status) }),
    });
    return toTask(body);
  });
}
