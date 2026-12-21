import { useState, useCallback, useEffect, useRef } from "react";
import { useUser } from "@/contexts/users/UserContext";
import { useAuthedSWRV2 } from "@/hooks/common/useAuthedSWRV2";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import type {
  OptimizationResult,
  OptimizerStrategy,
} from "@/types/bpi-optimizer";
import type { RadarCategory } from "@/types/stats/radar";
import type { IIDXVersion } from "@/types/iidx/version";

export type BpiOptimizerDatasetVersion = IIDXVersion | "self-best";
import { IIDX_LEVELS, IIDX_DIFFICULTIES } from "@/constants/iidx/bpiDifficulties";
import { ALL_RADAR_CATEGORIES as ALL_RADAR_ELEMENTS } from "@/constants/iidx/radars";
import { toast } from "sonner";

const DEFAULT_STRATEGIES: OptimizerStrategy[] = ["unplayed", "played"];
const DEFAULT_LEVELS = [...IIDX_LEVELS];
const DEFAULT_DIFFICULTIES = [...IIDX_DIFFICULTIES];

export function useBpiOptimizer() {
  const { fbUser, user } = useUser();

  const [targetBpiInput, setTargetBpiInput] = useState<string>("");
  const [searchMode, setSearchMode] = useState<"fastest" | "flexible">(
    "flexible",
  );
  const [committedSearchMode, setCommittedSearchMode] = useState<
    "fastest" | "flexible" | null
  >(null);
  const [committedTargetBpi, setCommittedTargetBpi] = useState<number | null>(
    null,
  );
  const [committedMaxSteps, setCommittedMaxSteps] = useState<number | null>(
    null,
  );

  const [result, setResult] = useState<OptimizationResult | null>(null);

  const [strategies, setStrategies] =
    useState<OptimizerStrategy[]>(DEFAULT_STRATEGIES);
  const [levels, setLevels] = useState<string[]>(DEFAULT_LEVELS);
  const [difficulties, setDifficulties] =
    useState<string[]>(DEFAULT_DIFFICULTIES);
  const [radarElements, setRadarElements] =
    useState<RadarCategory[]>(ALL_RADAR_ELEMENTS);
  const [maxStepsInput, setMaxStepsInput] = useState<string>("30");
  const [considerCurrentTotalBpi, setConsiderCurrentTotalBpi] = useState(true);
  const [datasetVersion, setDatasetVersionState] =
    useState<BpiOptimizerDatasetVersion>(latestVersion);

  const userId = fbUser?.uid;

  // SWRのキーは useAuthedSWRV2 が [url, uid] で組み立てる（Userオブジェクト全体を含めない）
  const swrUrl = (() => {
    if (!userId || !fbUser || committedTargetBpi === null) return null;
    const params = new URLSearchParams({
      targetBpi: String(committedTargetBpi),
      maxSteps: String(committedMaxSteps ?? 30),
      searchMode: committedSearchMode ?? "flexible",
      strategies: strategies.join(","),
      levels: levels.join(","),
      difficulties: difficulties.join(","),
      radarElements: radarElements.join(","),
      considerCurrentTotalBpi: String(considerCurrentTotalBpi),
      datasetVersion,
    });
    return `${API_V2_PREFIX}/users/${userId}/analytics/bpi-optimizer?${params}`;
  })();

  // 初期値は1回だけ入れる。入力を空にしても戻さない
  const targetBpiInitialized = useRef(false);
  useEffect(() => {
    if (targetBpiInitialized.current || user?.totalBpi === undefined) return;
    targetBpiInitialized.current = true;
    if (targetBpiInput === "") {
      // 現在BPI+1を初期値にする
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTargetBpiInput((Number(user.totalBpi) + 1).toFixed(2));
    }
  }, [user?.totalBpi, targetBpiInput]);

  const {
    data: _data,
    error,
    isValidating,
    mutate,
  } = useAuthedSWRV2<OptimizationResult>(swrUrl, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: false,
    onSuccess: (data) => {
      setResult(data);
    },
    onError: (err) => {
      toast.error("計算に失敗しました", {
        description:
          "条件を調整して再度お試しください。\n" + JSON.stringify(err.message),
      });
      setCommittedTargetBpi(null);
    },
  });

  const handleSubmit = useCallback(() => {
    const valBpi = parseFloat(targetBpiInput);
    const valSteps = parseInt(maxStepsInput);

    if (!isNaN(valBpi) && valBpi >= -15 && valBpi <= 100) {
      setCommittedTargetBpi(valBpi);
      setCommittedMaxSteps(!isNaN(valSteps) ? valSteps : 30);
      setCommittedSearchMode(searchMode);
      mutate();
    }
  }, [targetBpiInput, maxStepsInput, searchMode, mutate]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") handleSubmit();
    },
    [handleSubmit],
  );

  const toggleStrategy = useCallback((s: OptimizerStrategy) => {
    setStrategies((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );
    setCommittedTargetBpi(null);
  }, []);

  const toggleLevel = useCallback((level: string) => {
    setLevels((prev) =>
      prev.includes(level) ? prev.filter((x) => x !== level) : [...prev, level],
    );
    setCommittedTargetBpi(null);
  }, []);

  const toggleDifficulty = useCallback((diff: string) => {
    setDifficulties((prev) =>
      prev.includes(diff) ? prev.filter((x) => x !== diff) : [...prev, diff],
    );
    setCommittedTargetBpi(null);
  }, []);

  const toggleRadarElement = useCallback((cat: RadarCategory) => {
    setRadarElements((prev) =>
      prev.includes(cat) ? prev.filter((x) => x !== cat) : [...prev, cat],
    );
    setCommittedTargetBpi(null);
  }, []);

  const setDatasetVersion = useCallback((v: BpiOptimizerDatasetVersion) => {
    setDatasetVersionState(v);
    setCommittedTargetBpi(null);
  }, []);

  const inputError =
    targetBpiInput !== "" &&
    (isNaN(parseFloat(targetBpiInput)) ||
      parseFloat(targetBpiInput) < -15 ||
      parseFloat(targetBpiInput) > 100);

  return {
    targetBpiInput,
    setTargetBpiInput,
    committedTargetBpi,
    strategies,
    levels,
    difficulties,
    radarElements,
    maxStepsInput,
    setMaxStepsInput,
    searchMode,
    setSearchMode,
    handleSubmit,
    handleKeyDown,
    toggleStrategy,
    toggleLevel,
    toggleDifficulty,
    toggleRadarElement,
    result,
    setResult,
    isLoading: isValidating,
    isError: !!error,
    inputError,
    version: latestVersion,
    considerCurrentTotalBpi,
    setConsiderCurrentTotalBpi,
    datasetVersion,
    setDatasetVersion,
  };
}
