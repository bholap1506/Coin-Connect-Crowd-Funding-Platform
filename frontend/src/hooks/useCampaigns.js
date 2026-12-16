import { useCallback, useEffect, useState } from "react";
import { getAllCampaigns } from "../services/campaignService";
import { errorMessage } from "../utils/validators";

export default function useCampaigns({ q = "", status = "" } = {}) {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (q.trim()) params.q = q.trim();
      if (status) params.status = status;
      const { data } = await getAllCampaigns(params);
      setCampaigns(data);
    } catch (err) {
      setError(errorMessage(err, "Could not load campaigns"));
    } finally {
      setLoading(false);
    }
  }, [q, status]);

  useEffect(() => {
    load();
  }, [load]);

  return { campaigns, loading, error, reload: load };
}
