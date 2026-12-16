import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const API = `${process.env.EXPO_PUBLIC_BACKEND_URL}/api`;

export type Box = { name: string; cells: (string | null)[] };
export type Plan = { year: number; title: string; notes: string; inground: string[]; boxes: Box[]; done: string[] };
export type Settings = {
  nickname: string; zip: string; zone: string; place: string; last_frost: string; first_frost: string; active_year: number;
};
export type ChatMsg = { id: string; role: "user" | "assistant"; text: string; created_at: string };

export async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, { ...init, headers: { "Content-Type": "application/json" } });
  if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.detail ?? "Request failed");
  return res.json();
}

export const useSettings = () => useQuery({ queryKey: ["settings"], queryFn: () => req<Settings>("/settings") });
export const usePlans = () => useQuery({ queryKey: ["plans"], queryFn: () => req<Plan[]>("/plans") });

export function useActivePlan() {
  const s = useSettings();
  const plans = usePlans();
  const plan = plans.data?.find((p) => p.year === s.data?.active_year) ?? plans.data?.[plans.data.length - 1];
  return { settings: s.data, plans: plans.data, plan, loading: s.isLoading || plans.isLoading, error: s.error || plans.error, refetch: () => Promise.all([s.refetch(), plans.refetch()]) };
}

function setPlanCache(qc: ReturnType<typeof useQueryClient>, plan: Plan) {
  qc.setQueryData<Plan[]>(["plans"], (old) => (old ?? []).map((p) => (p.year === plan.year ? plan : p)));
}

export function useUpdatePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ year, ...body }: Partial<Plan> & { year: number }) => req<Plan>(`/plans/${year}`, { method: "PUT", body: JSON.stringify(body) }),
    onMutate: ({ year, ...body }) => qc.setQueryData<Plan[]>(["plans"], (old) => (old ?? []).map((p) => (p.year === year ? { ...p, ...body } : p))),
    onSuccess: (plan) => setPlanCache(qc, plan),
  });
}

export function useToggleTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ year, task_id }: { year: number; task_id: string }) => req<Plan>(`/plans/${year}/toggle`, { method: "POST", body: JSON.stringify({ task_id }) }),
    onMutate: ({ year, task_id }) => qc.setQueryData<Plan[]>(["plans"], (old) => (old ?? []).map((p) => (p.year === year ? { ...p, done: p.done.includes(task_id) ? p.done.filter((d) => d !== task_id) : [...p.done, task_id] } : p))),
    onSuccess: (plan) => setPlanCache(qc, plan),
  });
}

export function useSaveSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (s: Settings) => req<Settings>("/settings", { method: "PUT", body: JSON.stringify(s) }),
    onSuccess: (s) => qc.setQueryData(["settings"], s),
  });
}

export function useCreatePlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { year: number; copy_from?: number }) => req<Plan>("/plans", { method: "POST", body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["plans"] }),
  });
}
