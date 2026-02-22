import { useMutation } from "@tanstack/react-query";
import { api, type RagQueryInput } from "@shared/routes";

export function useRagQuery() {
  return useMutation({
    mutationFn: async (data: RagQueryInput) => {
      const res = await fetch(api.rag.query.path, {
        method: api.rag.query.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("AI query failed");
      return res.json();
    },
  });
}
