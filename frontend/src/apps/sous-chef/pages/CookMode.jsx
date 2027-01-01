// src/apps/recipes/pages/CookMode.jsx
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  Play,
  Pause,
  ChefHat,
  Plus,
  ListOrdered,
  Minus,
} from "lucide-react";
import { useApi } from "../../../shared/hooks/useApi";
import { toast } from "sonner";
import {
  INGREDIENT_CATEGORIES,
  classifyIngredientCategory,
  formatTimer,
} from "../components/CookMode/cookModeUtils";
import CookModeHeader from "../components/CookMode/CookModeHeader";
import MiseEnPlaceList from "../components/CookMode/MiseEnPlaceList";
import CookModeStepStage from "../components/CookMode/CookModeStepStage";
import CookModeBottomDock from "../components/CookMode/CookModeBottomDock";
import CookModeSheets from "../components/CookMode/CookModeSheets";
import "../styles/theme.css";
import "../styles/font.css";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-[var(--chef-ink)] focus-visible:outline-offset-2";

const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
const getSessionKey = (id) => `shahi_cook_session_${id}`;
const PREFS_KEY = "shahi_cook_prefs";

const readPrefs = () => {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
  } catch {
    return {};
  }
};

const GENERIC_INGREDIENT_MODIFIERS = new Set([
  "red",
  "green",
  "black",
  "white",
  "fresh",
  "dried",
  "powder",
  "chopped",
  "minced",
  "paste",
  "oil",
  "water",
  "salt",
]);

const CookMode = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { request } = useApi();
  const recipeId = searchParams.get("recipeId");
  const initialServingsParam = Number(searchParams.get("servings"));

  // Recipe & Catalog State
  const [recipe, setRecipe] = useState(null);
  const [allRecipes, setAllRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryNonce, setRetryNonce] = useState(0);
  const [isHydrated, setIsHydrated] = useState(false);

  // Cooking Progression (Explicit step completion only)
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState({});
  const [servings, setServings] = useState(4);

  // Video & Mobile Sheets
  const [showMobileVideo, setShowMobileVideo] = useState(false);
  const [activeSheet, setActiveSheet] = useState(null);
  const [pendingRecipeId, setPendingRecipeId] = useState(null);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const closeSheet = useCallback(() => {
    setActiveSheet(null);
    setPendingRecipeId(null);
  }, []);

  // Timestamp-Backed Parallel Multi-Timer Engine
  const [timers, setTimers] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(
    () => readPrefs().soundEnabled ?? true
  );
  const [notifPermission, setNotifPermission] = useState(() =>
    typeof Notification !== "undefined" ? Notification.permission : "denied"
  );

  // Kitchen Ergonomics
  const [largeText, setLargeText] = useState(
    () => readPrefs().largeText ?? false
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockRef = useRef(null);
  const audioCtxRef = useRef(null);
  const timersRef = useRef([]);
  const speechWatchdogRef = useRef(null);
  const activeStepBtnRef = useRef(null);
  const touchStartRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ largeText, soundEnabled })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [largeText, soundEnabled]);

  // Request OS / Browser Notification Permission
  const requestNotificationPermission = useCallback(async () => {
    if (typeof Notification === "undefined") {
      toast.error("Notifications are not supported on this browser");
      return false;
    }
    if (Notification.permission === "granted") {
      setNotifPermission("granted");
      return true;
    }
    if (Notification.permission !== "denied") {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
      if (result === "granted") {
        toast.success("Phone timer alerts enabled!");
        return true;
      }
    }
    toast.error("Enable notifications in browser settings for timer alerts");
    return false;
  }, []);

  // Send Phone Banner Notification
  const sendPhoneNotification = useCallback((title, body, tag) => {
    if (
      typeof Notification === "undefined" ||
      Notification.permission !== "granted"
    ) {
      return;
    }
    try {
      if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.ready
          .then((reg) =>
            reg.showNotification(title, {
              body,
              tag,
              vibrate: [250, 120, 250],
              renotify: true,
            })
          )
          .catch(() => {});
      } else {
        new Notification(title, { body, tag });
      }
    } catch {
      // Handled silently
    }
  }, []);

  // Unlock & reuse AudioContext on user gesture so mobile browsers chime reliably
  const ensureAudioContext = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  // Audio + Vibration Chime
  const playChime = useCallback(
    (isWarning = false) => {
      try {
        if ("vibrate" in navigator) {
          navigator.vibrate(
            isWarning ? [150, 80, 150] : [250, 120, 250, 120, 400]
          );
        }
      } catch {
        // Ignore unsupported vibration
      }

      if (!soundEnabled) return;
      try {
        const ctx = ensureAudioContext();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        if (isWarning) {
          osc.frequency.setValueAtTime(523.25, ctx.currentTime);
          osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15);
        } else {
          osc.frequency.setValueAtTime(587.33, ctx.currentTime);
          osc.frequency.setValueAtTime(880, ctx.currentTime + 0.16);
          osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.32);
        }

        gain.gain.setValueAtTime(0.32, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.95);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.95);
      } catch {
        // Handled silently
      }
    },
    [soundEnabled, ensureAudioContext]
  );

  // Screen Wake Lock API
  const requestWakeLock = useCallback(async (showFeedback = false) => {
    try {
      if ("wakeLock" in navigator) {
        wakeLockRef.current = await navigator.wakeLock.request("screen");
        setWakeLockActive(true);
        wakeLockRef.current.addEventListener("release", () => {
          setWakeLockActive(false);
        });
        if (showFeedback) toast.success("Screen will stay awake while cooking");
        return true;
      }
    } catch {
      setWakeLockActive(false);
    }
    if (showFeedback) {
      toast.info("Keep-awake is not supported on this browser; screen may auto-lock.");
    }
    return false;
  }, []);

  useEffect(() => {
    requestWakeLock(false);
    const onVisibility = () => {
      if (document.visibilityState === "visible") requestWakeLock(false);
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (wakeLockRef.current) wakeLockRef.current.release().catch(() => {});
    };
  }, [requestWakeLock]);

  // Accidental Tab Close / Refresh Guard
  useEffect(() => {
    const hasRunningTimer = timers.some(
      (t) => t.isRunning && t.remainingSeconds > 0
    );
    if (!hasRunningTimer) return;

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [timers]);

  const updateTimers = useCallback((updater) => {
    const next =
      typeof updater === "function" ? updater(timersRef.current) : updater;
    timersRef.current = next;
    setTimers(next);
  }, []);

  // Cleanup Speech Synthesis & Watchdog
  useEffect(() => {
    if (speechWatchdogRef.current) {
      clearTimeout(speechWatchdogRef.current);
      speechWatchdogRef.current = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    return () => {
      if (speechWatchdogRef.current) {
        clearTimeout(speechWatchdogRef.current);
        speechWatchdogRef.current = null;
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentStepIndex, recipe]);

  // Auto-scroll active desktop step ribbon pill into view
  useEffect(() => {
    activeStepBtnRef.current?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  }, [currentStepIndex]);

  // Fetch Recipe & Restore Saved Cooking Session
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setLoading(true);
      setLoadError("");
      setRecipe(null);
      setIsHydrated(false);
      try {
        const listRes = await request("/recipes", "GET");
        let availableList = [];
        if (listRes?.success && Array.isArray(listRes.data)) {
          availableList = listRes.data;
        } else if (Array.isArray(listRes?.data)) {
          availableList = listRes.data;
        } else if (Array.isArray(listRes)) {
          availableList = listRes;
        }

        if (!isMounted) return;
        setAllRecipes(availableList);

        const isValidId =
          recipeId && recipeId !== "cook-mode" && recipeId !== "undefined";
        const targetId = isValidId
          ? recipeId
          : availableList.length > 0
          ? availableList[0]._id
          : null;

        if (targetId && targetId !== "cook-mode") {
          const detailRes = await request(`/recipes/${targetId}`, "GET");
          const recipeData = detailRes?.data || detailRes;

          if (!isMounted) return;

          if (recipeData && recipeData.title) {
            setRecipe(recipeData);

            let restored = false;
            try {
              const rawSaved = localStorage.getItem(
                getSessionKey(recipeData._id)
              );
              if (rawSaved) {
                const parsed = JSON.parse(rawSaved);
                const isFresh =
                  parsed.updatedAt &&
                  Date.now() - parsed.updatedAt < SESSION_TTL_MS;

                if (isFresh) {
                  const maxStep = Math.max(
                    0,
                    (recipeData.instructions?.length || 1) - 1
                  );
                  setCurrentStepIndex(
                    Math.min(parsed.currentStepIndex || 0, maxStep)
                  );
                  setCompletedSteps(parsed.completedSteps || {});
                  setCheckedIngredients(parsed.checkedIngredients || {});
                  setServings(
                    initialServingsParam > 0
                      ? initialServingsParam
                      : parsed.servings || recipeData.baseServings || 4
                  );

                  const now = Date.now();
                  const restoredTimers = (parsed.timers || []).map((t) => {
                    if (t.isRunning && t.endTimestamp) {
                      const rem = Math.max(
                        0,
                        Math.round((t.endTimestamp - now) / 1000)
                      );
                      return {
                        ...t,
                        remainingSeconds: rem,
                        isRunning: rem > 0,
                      };
                    }
                    return t;
                  });
                  updateTimers(restoredTimers);
                  restored = true;
                  toast.info("Resumed your active cooking session");
                } else {
                  localStorage.removeItem(getSessionKey(recipeData._id));
                }
              }
            } catch {
              // Ignore storage parse error
            }

            if (!restored) {
              setServings(
                initialServingsParam > 0
                  ? initialServingsParam
                  : recipeData.baseServings || 4
              );
              setCurrentStepIndex(0);
              setCompletedSteps({});
              setCheckedIngredients({});
              updateTimers([]);
            }

            setShowMobileVideo(false);
            setIsHydrated(true);
          } else if (isValidId) {
            setLoadError("We couldn’t find that recipe.");
          }
        }
      } catch (err) {
        if (isMounted) {
          const msg = err?.message || "Failed to load recipe for Cook Mode";
          setLoadError(msg);
          toast.error(msg);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, [recipeId, initialServingsParam, retryNonce, request, updateTimers]);

  // Auto-Persist Session State
  useEffect(() => {
    if (!isHydrated || !recipe?._id) return;
    try {
      localStorage.setItem(
        getSessionKey(recipe._id),
        JSON.stringify({
          updatedAt: Date.now(),
          currentStepIndex,
          completedSteps,
          checkedIngredients,
          servings,
          timers,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    isHydrated,
    recipe?._id,
    currentStepIndex,
    completedSteps,
    checkedIngredients,
    servings,
    timers,
  ]);

  const hasActiveTimers = useMemo(
    () => timers.some((t) => t.isRunning && t.remainingSeconds > 0),
    [timers]
  );

  // Timestamp-Accurate Parallel Multi-Timer Tick Engine (side-effect pure updater)
  useEffect(() => {
    if (!hasActiveTimers) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const events = [];
      const nextTimers = timersRef.current.map((t) => {
        if (!t.isRunning || t.remainingSeconds <= 0) return t;

        const next = t.endTimestamp
          ? Math.max(0, Math.round((t.endTimestamp - now) / 1000))
          : Math.max(0, t.remainingSeconds - 1);

        if (
          next <= 60 &&
          next > 0 &&
          t.totalSeconds >= 120 &&
          !t.warned1Min
        ) {
          events.push({ type: "warn", label: t.label, id: t.id });
          return { ...t, remainingSeconds: next, warned1Min: true };
        }

        if (next === 0) {
          events.push({ type: "done", label: t.label, id: t.id });
          return {
            ...t,
            remainingSeconds: 0,
            endTimestamp: null,
            isRunning: false,
          };
        }

        return { ...t, remainingSeconds: next };
      });

      timersRef.current = nextTimers;
      setTimers(nextTimers);

      events.forEach((ev) => {
        if (ev.type === "warn") {
          playChime(true);
          toast.info(`1 Minute Left: ${ev.label}`);
          sendPhoneNotification(
            `1 Minute Left • ${recipe?.title || "Cook Mode"}`,
            `${ev.label} finishes in 1 minute.`,
            `warn-${ev.id}`
          );
        } else if (ev.type === "done") {
          playChime(false);
          toast.success(`Timer Done: ${ev.label}`, { duration: 7000 });
          sendPhoneNotification(
            `Timer Done! • ${recipe?.title || "Cook Mode"}`,
            `${ev.label} has finished.`,
            `done-${ev.id}`
          );
        }
      });
    }, 500);

    return () => clearInterval(interval);
  }, [hasActiveTimers, playChime, sendPhoneNotification, recipe?.title]);

  const totalSteps = recipe?.instructions?.length || 0;
  const currentStep = recipe?.instructions?.[currentStepIndex];

  const goToNextStep = useCallback(() => {
    if (currentStepIndex < totalSteps - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  }, [currentStepIndex, totalSteps]);

  const goToPrevStep = useCallback(() => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  }, [currentStepIndex]);

  const toggleStepDone = (idx) =>
    setCompletedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const toggleIngredientCheck = (idx) =>
    setCheckedIngredients((prev) => ({ ...prev, [idx]: !prev[idx] }));

  // Keyboard Navigation (isolated while modal sheets are open)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeSheet) return;
      const tag = e.target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        e.target?.isContentEditable
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goToNextStep();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPrevStep();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNextStep, goToPrevStep, activeSheet]);

  // Touch Swipe Handlers (single-touch guarded)
  const handleTouchStart = (e) => {
    if (activeSheet || e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e) => {
    if (activeSheet || !touchStartRef.current || e.changedTouches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(deltaX) > 65 && Math.abs(deltaX) > Math.abs(deltaY) * 1.4) {
      if (deltaX < 0) goToNextStep();
      else goToPrevStep();
    }
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
  };

  // Text-to-Speech Read Aloud (with silent-failure watchdog for mobile)
  const toggleSpeakStep = () => {
    if (!("speechSynthesis" in window) || !currentStep) {
      toast.error("Voice readout not supported on this browser");
      return;
    }

    if (speechWatchdogRef.current) {
      clearTimeout(speechWatchdogRef.current);
      speechWatchdogRef.current = null;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToRead = [
      `Step ${currentStepIndex + 1}.`,
      currentStep.title ? `${currentStep.title}.` : "",
      currentStep.instruction || "",
      currentStep.chefTip ? `Chef's tip: ${currentStep.chefTip}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 0.96;
    utterance.onstart = () => {
      if (speechWatchdogRef.current) {
        clearTimeout(speechWatchdogRef.current);
        speechWatchdogRef.current = null;
      }
    };
    utterance.onend = () => {
      if (speechWatchdogRef.current) {
        clearTimeout(speechWatchdogRef.current);
        speechWatchdogRef.current = null;
      }
      setIsSpeaking(false);
    };
    utterance.onerror = () => {
      if (speechWatchdogRef.current) {
        clearTimeout(speechWatchdogRef.current);
        speechWatchdogRef.current = null;
      }
      setIsSpeaking(false);
    };

    window.speechSynthesis.cancel();
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);

    speechWatchdogRef.current = setTimeout(() => {
      if (!window.speechSynthesis.speaking) {
        setIsSpeaking(false);
        toast.info("Voice readout unavailable on this device right now.");
      }
    }, 900);
  };

  // Timer Handlers
  const ensureNotificationsPrompted = () => {
    if (
      typeof Notification !== "undefined" &&
      Notification.permission === "default"
    ) {
      Notification.requestPermission()
        .then((res) => setNotifPermission(res))
        .catch(() => {});
    }
  };

  const startOrToggleStepTimer = () => {
    if (!currentStep?.timerDurationSeconds) return;
    ensureAudioContext();
    ensureNotificationsPrompted();
    const stepTimerId = `step-${currentStepIndex}`;
    const existing = timersRef.current.find((t) => t.id === stepTimerId);
    const now = Date.now();

    if (existing) {
      updateTimers((prev) =>
        prev.map((t) => {
          if (t.id !== stepTimerId) return t;
          const nextRunning = !t.isRunning;
          const nextRem =
            t.remainingSeconds === 0 ? t.totalSeconds : t.remainingSeconds;
          return {
            ...t,
            remainingSeconds: nextRem,
            endTimestamp: nextRunning ? now + nextRem * 1000 : null,
            isRunning: nextRunning,
            warned1Min: nextRem > 60 ? false : t.warned1Min,
          };
        })
      );
    } else {
      const dur = currentStep.timerDurationSeconds;
      updateTimers((prev) => [
        ...prev,
        {
          id: stepTimerId,
          label: currentStep.title || `Step ${currentStepIndex + 1}`,
          totalSeconds: dur,
          remainingSeconds: dur,
          endTimestamp: now + dur * 1000,
          isRunning: true,
          stepIndex: currentStepIndex,
          warned1Min: false,
        },
      ]);
    }
  };

  const addCustomTimer = (minutes, labelOverride) => {
    ensureAudioContext();
    ensureNotificationsPrompted();
    const secs = minutes * 60;
    updateTimers((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        label: labelOverride || `${minutes}m Kitchen Timer`,
        totalSeconds: secs,
        remainingSeconds: secs,
        endTimestamp: Date.now() + secs * 1000,
        isRunning: true,
        stepIndex: null,
        warned1Min: false,
      },
    ]);
    toast.success(`Started ${minutes} min timer`);
  };

  const toggleTimerById = (id) => {
    ensureAudioContext();
    const now = Date.now();
    updateTimers((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextRunning = !t.isRunning;
        const nextRem =
          t.remainingSeconds === 0 ? t.totalSeconds : t.remainingSeconds;
        return {
          ...t,
          remainingSeconds: nextRem,
          endTimestamp: nextRunning ? now + nextRem * 1000 : null,
          isRunning: nextRunning,
          warned1Min: nextRem > 60 ? false : t.warned1Min,
        };
      })
    );
  };

  const addMinuteToTimer = (id) => {
    ensureAudioContext();
    updateTimers((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const wasFinished = t.remainingSeconds === 0;
        const nextRem = t.remainingSeconds + 60;
        const nextRunning = wasFinished ? true : t.isRunning;
        return {
          ...t,
          totalSeconds: wasFinished ? 60 : t.totalSeconds + 60,
          remainingSeconds: nextRem,
          endTimestamp: nextRunning ? Date.now() + nextRem * 1000 : null,
          isRunning: nextRunning,
          warned1Min: false,
        };
      })
    );
  };

  const resetTimerById = (id) => {
    updateTimers((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              isRunning: false,
              remainingSeconds: t.totalSeconds,
              endTimestamp: null,
              warned1Min: false,
            }
          : t
      )
    );
  };

  const removeTimerById = (id, allowUndo = true) => {
    const removed = timersRef.current.find((t) => t.id === id);
    updateTimers((prev) => prev.filter((t) => t.id !== id));
    if (allowUndo && removed && removed.remainingSeconds > 0) {
      toast(`Removed "${removed.label}"`, {
        duration: 5000,
        action: {
          label: "Undo",
          onClick: () => {
            updateTimers((prev) =>
              prev.some((t) => t.id === removed.id)
                ? prev
                : [
                    ...prev,
                    {
                      ...removed,
                      endTimestamp: removed.isRunning
                        ? Date.now() + removed.remainingSeconds * 1000
                        : null,
                    },
                  ]
            );
          },
        },
      });
    }
  };

  const handleResetSession = () => {
    if (!recipe) return;
    localStorage.removeItem(getSessionKey(recipe._id));
    setCurrentStepIndex(0);
    setCompletedSteps({});
    setCheckedIngredients({});
    setServings(recipe.baseServings || 4);
    updateTimers([]);
    closeSheet();
    toast.success("Cooking session reset");
  };

  const handleExitCookMode = () => {
    const runningTimers = timersRef.current.filter(
      (t) => t.isRunning && t.remainingSeconds > 0
    );
    if (runningTimers.length > 0) {
      setActiveSheet("confirm-exit");
      return;
    }
    navigate(`/sous-chef/recipes/${recipe._id}`);
  };

  const handleSelectRecipe = (selectedId) => {
    if (selectedId === recipe?._id) {
      closeSheet();
      return;
    }
    const runningTimers = timersRef.current.filter(
      (t) => t.isRunning && t.remainingSeconds > 0
    );
    if (runningTimers.length > 0) {
      setPendingRecipeId(selectedId);
      setActiveSheet("confirm-switch");
      return;
    }
    closeSheet();
    setSearchParams({ recipeId: selectedId });
  };

  // Scaling & Ingredient Grouping
  const scaleRatio = useMemo(() => {
    if (!recipe?.baseServings || recipe.baseServings === 0) return 1;
    return servings / recipe.baseServings;
  }, [servings, recipe?.baseServings]);

  const formatScaledQty = (qty) => {
    if (!qty || qty <= 0) return "";
    const scaled = qty * scaleRatio;
    const whole = Math.floor(scaled);
    const frac = scaled - whole;
    const fractions = [
      [0.25, "¼"],
      [1 / 3, "⅓"],
      [0.5, "½"],
      [2 / 3, "⅔"],
      [0.75, "¾"],
    ];
    for (const [val, glyph] of fractions) {
      if (Math.abs(frac - val) < 0.04) {
        return whole > 0 ? `${whole} ${glyph}` : glyph;
      }
    }
    return Number(scaled.toFixed(2));
  };

  const stepIngredients = useMemo(() => {
    if (!recipe?.ingredients || !currentStep?.instruction) return [];
    const instruction = currentStep.instruction;
    const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    return recipe.ingredients.filter((ing) => {
      if (!ing.name) return false;
      const nameTrimmed = ing.name.trim();
      const fullPattern = new RegExp(
        `\\b${escapeRegex(nameTrimmed)}(?:s|es)?\\b`,
        "i"
      );
      if (fullPattern.test(instruction)) return true;
      const words = nameTrimmed
        .split(/\s+/)
        .filter(
          (w) =>
            w.length >= 3 &&
            !GENERIC_INGREDIENT_MODIFIERS.has(w.toLowerCase())
        );
      return words.some((w) =>
        new RegExp(`\\b${escapeRegex(w)}(?:s|es)?\\b`, "i").test(instruction)
      );
    });
  }, [recipe?.ingredients, currentStep?.instruction]);

  const groupedIngredients = useMemo(() => {
    const rawList = recipe?.ingredients || [];
    const buckets = {};
    INGREDIENT_CATEGORIES.forEach((cat) => {
      buckets[cat.id] = [];
    });
    rawList.forEach((ing, idx) => {
      const catId = classifyIngredientCategory(ing);
      buckets[catId].push({ ...ing, originalIdx: idx });
    });
    return INGREDIENT_CATEGORIES.map((cat) => ({
      ...cat,
      items: buckets[cat.id] || [],
    })).filter((g) => g.items.length > 0);
  }, [recipe?.ingredients]);

  if (loading) {
    return (
      <div
        style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
        className="h-[100dvh] w-screen bg-[var(--chef-bg)] flex flex-col items-center justify-center text-[var(--chef-accent-text)] gap-3"
      >
        <div
          aria-hidden="true"
          className="w-9 h-9 border-2 border-[var(--chef-accent-text)] border-t-transparent rounded-full animate-spin"
        />
        <p className="text-sm font-semibold text-[var(--chef-ink-muted)]">
          Loading kitchen cockpit…
        </p>
      </div>
    );
  }

  if (!recipe || !currentStep) {
    const isZeroStepRecipe = Boolean(recipe) && !currentStep;
    const headingText = loadError
      ? "Couldn’t Load Kitchen Cockpit"
      : isZeroStepRecipe
      ? "No Cooking Steps Yet"
      : "Select a Dish to Cook";
    const subText = loadError
      ? loadError
      : isZeroStepRecipe
      ? `${recipe.title} doesn’t have step-by-step instructions yet.`
      : "Choose a recipe from your Shahi Rasoi collection to start Cook Mode.";

    return (
      <div
        style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
        className="h-[100dvh] w-screen bg-[var(--chef-bg)] flex flex-col items-center justify-center text-[var(--chef-ink)] p-6 text-center space-y-5"
      >
        <ChefHat
          size={44}
          aria-hidden="true"
          className="text-[var(--chef-accent-text)] mx-auto"
        />
        <div className="space-y-1">
          <span className="text-[11px] font-semibold text-[var(--chef-accent-text)] block">
            Shahi Rasoi · शाही रसोई
          </span>
          <h1
            style={{
              fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
              fontWeight: 575,
              letterSpacing: "-0.025em",
            }}
            className="text-2xl text-[var(--chef-ink)]"
          >
            {headingText}
          </h1>
          <p className="text-xs text-[var(--chef-ink-muted)] max-w-xs mx-auto">
            {subText}
          </p>
        </div>

        {!loadError && !isZeroStepRecipe && allRecipes.length > 0 && (
          <div className="w-full max-w-sm space-y-2 max-h-72 overflow-y-auto no-scrollbar">
            {allRecipes.map((r) => (
              <button
                key={r._id}
                type="button"
                onClick={() => handleSelectRecipe(r._id)}
                className={`w-full min-h-11 p-3 rounded-[0.65em] bg-[var(--chef-surface)] border border-[var(--chef-border-subtle)] hover:bg-[var(--chef-surface-warm)] text-left transition-colors cursor-pointer flex items-center justify-between gap-3 ${FOCUS_RING}`}
              >
                <span className="font-semibold text-sm text-[var(--chef-ink)] truncate">
                  {r.title}
                </span>
                <span className="text-xs font-semibold text-[var(--chef-accent-text)] shrink-0">
                  {r.cuisine}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {loadError && (
            <button
              type="button"
              onClick={() => setRetryNonce((n) => n + 1)}
              className={`h-11 px-5 rounded-[0.48em] bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)] font-semibold text-sm cursor-pointer ${FOCUS_RING}`}
            >
              Retry
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              navigate(
                isZeroStepRecipe
                  ? `/sous-chef/recipes/${recipe._id}`
                  : "/sous-chef/recipes"
              )
            }
            className={`h-11 px-5 rounded-[0.48em] ${
              loadError
                ? "border border-[var(--chef-border)] bg-[var(--chef-surface)] text-[var(--chef-ink)] hover:bg-[var(--chef-surface-warm)]"
                : "bg-[var(--chef-ink)] hover:bg-[var(--chef-accent-hover)] text-[var(--chef-bg)]"
            } font-semibold text-sm cursor-pointer ${FOCUS_RING}`}
          >
            {isZeroStepRecipe ? "View Recipe Details" : "Back to Recipes"}
          </button>
        </div>
      </div>
    );
  }

  const hasVideo = Boolean(recipe.video?.embedUrl);
  const currentStepTimerObj = timers.find(
    (t) => t.id === `step-${currentStepIndex}`
  );
  const finishedTimers = timers.filter((t) => t.remainingSeconds === 0);
  const backgroundTimers = timers.filter(
    (t) => t.id !== `step-${currentStepIndex}` && t.remainingSeconds > 0
  );
  const pendingRecipeTitle = pendingRecipeId
    ? allRecipes.find((r) => r._id === pendingRecipeId)?.title || ""
    : "";
  const nextStep =
    currentStepIndex < totalSteps - 1
      ? recipe.instructions[currentStepIndex + 1]
      : null;
  const checkedIngredientsCount =
    Object.values(checkedIngredients).filter(Boolean).length;
  const totalIngredientsCount = recipe.ingredients?.length || 0;
  const completedStepsCount =
    Object.values(completedSteps).filter(Boolean).length;

  return (
    <div
      style={{ fontFamily: '"Familjen Grotesk", system-ui, sans-serif' }}
      className="h-[100dvh] w-screen bg-[var(--chef-bg)] text-[var(--chef-ink)] flex flex-col overflow-hidden relative"
    >
      {/* 1. UNIFIED TOP KITCHEN HUD */}
      <CookModeHeader
        recipeTitle={recipe.title}
        wakeLockActive={wakeLockActive}
        onRetryWakeLock={() => requestWakeLock(true)}
        hasVideo={hasVideo}
        showMobileVideo={showMobileVideo}
        onToggleMobileVideo={() => setShowMobileVideo((prev) => !prev)}
        isSpeaking={isSpeaking}
        onToggleSpeak={toggleSpeakStep}
        largeText={largeText}
        onToggleLargeText={() => setLargeText((prev) => !prev)}
        runningTimersCount={timers.filter((t) => t.isRunning && t.remainingSeconds > 0).length}
        onOpenSheet={setActiveSheet}
        onExit={handleExitCookMode}
      />

      {/* 2. MOBILE COLLAPSIBLE VIDEO DRAWER */}
      {hasVideo && showMobileVideo && (
        <div className="lg:hidden bg-black border-b border-[var(--chef-border-subtle)] shrink-0 z-20">
          <div className="max-w-lg mx-auto aspect-video w-full">
            <iframe
              src={recipe.video.embedUrl}
              title={recipe.title}
              className="w-full h-full border-none"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* 2.5 PERSISTENT TIMER DONE BANNER (PINNED ABOVE SCROLL) */}
      {finishedTimers.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="px-3.5 sm:px-6 py-2 bg-[var(--chef-success)] text-white border-b border-[var(--chef-success)] flex flex-wrap items-center justify-between gap-2 shrink-0 z-20"
        >
          <span className="text-xs sm:text-sm font-semibold">
            Timer Done:{" "}
            {finishedTimers.map((t) => t.label).join(", ")}
          </span>
          <div className="flex items-center gap-2">
            {finishedTimers.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => removeTimerById(t.id, false)}
                className={`min-h-11 px-3 rounded-[0.42em] bg-white text-emerald-950 font-semibold text-xs cursor-pointer ${FOCUS_RING}`}
              >
                Dismiss{finishedTimers.length > 1 ? ` ${t.label}` : ""}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. BACKGROUND RUNNING TIMERS BAR */}
      {backgroundTimers.length > 0 && (
        <div className="px-3 sm:px-6 py-1.5 bg-[var(--chef-accent-glow)] border-b border-[var(--chef-border-subtle)] flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          {backgroundTimers.map((t) => (
            <div
              key={t.id}
              className="inline-flex items-center gap-1 pl-3 pr-1 py-0.5 rounded-[0.42em] border text-xs shrink-0 bg-[var(--chef-surface)] border-[var(--chef-border-subtle)] text-[var(--chef-accent-text)]"
            >
              <button
                type="button"
                onClick={() => {
                  if (t.id.startsWith("step-") && typeof t.stepIndex === "number") {
                    setCurrentStepIndex(t.stepIndex);
                  } else {
                    setActiveSheet("timer");
                  }
                }}
                className={`min-h-11 text-xs font-semibold hover:underline cursor-pointer flex items-center gap-1.5 ${FOCUS_RING}`}
              >
                <span className="truncate max-w-[130px]">{t.label}</span>
                <span className="font-bold tabular-nums shrink-0">
                  {formatTimer(t.remainingSeconds)}
                </span>
              </button>
              <button
                type="button"
                aria-label={t.isRunning ? `Pause ${t.label}` : `Resume ${t.label}`}
                onClick={() => toggleTimerById(t.id)}
                className={`w-11 h-11 flex items-center justify-center text-[var(--chef-accent-text)] hover:bg-[var(--chef-surface-warm)] cursor-pointer rounded-[0.35em] ${FOCUS_RING}`}
              >
                {t.isRunning ? (
                  <Pause size={15} aria-hidden="true" />
                ) : (
                  <Play size={15} aria-hidden="true" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 4. MAIN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden">
        {/* DESKTOP LEFT RAIL: PINNED VIDEO + MISE-EN-PLACE CHECKLIST (lg+) */}
        <aside className="hidden lg:flex lg:w-[390px] xl:w-[430px] flex-col border-r border-[var(--chef-border-subtle)] bg-[var(--chef-bg)] shrink-0 overflow-hidden">
          {hasVideo && (
            <div className="p-4 pb-2 shrink-0">
              <div className="p-2 rounded-[0.75em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface)] shadow-[0_8px_24px_rgba(18,14,12,0.04)]">
                <div className="w-full aspect-video rounded-[0.48em] overflow-hidden bg-black">
                  <iframe
                    src={recipe.video.embedUrl}
                    title={recipe.title}
                    className="w-full h-full border-none"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>
          )}

          <div className="px-4 py-3 border-b border-[var(--chef-border-subtle)] flex items-center justify-between gap-2 shrink-0">
            <div>
              <h2
                style={{
                  fontFamily: '"Bricolage Grotesque", system-ui, sans-serif',
                  fontWeight: 575,
                }}
                className="text-base text-[var(--chef-ink)] leading-none"
              >
                Mise-en-Place
              </h2>
              <span className="text-xs text-[var(--chef-ink-muted)]">
                {checkedIngredientsCount} of {totalIngredientsCount} prepped
              </span>
            </div>

            <div className="inline-flex items-center rounded-[0.48em] overflow-hidden border border-[var(--chef-border)] bg-[var(--chef-surface)]">
              <button
                type="button"
                aria-label="Decrease servings"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
                className={`w-11 h-11 flex items-center justify-center hover:bg-[var(--chef-ink)] hover:text-[var(--chef-bg)] cursor-pointer transition-colors ${FOCUS_RING}`}
              >
                <Minus size={13} strokeWidth={2.5} aria-hidden="true" />
              </button>
              <span
                aria-label={`${servings} ${servings === 1 ? "serving" : "servings"}`}
                className="px-2.5 text-xs font-semibold text-[var(--chef-accent-text)] tabular-nums border-x border-[var(--chef-border-subtle)] whitespace-nowrap"
              >
                {servings} {servings === 1 ? "srv" : "servings"}
              </span>
              <button
                type="button"
                aria-label="Increase servings"
                onClick={() => setServings((s) => s + 1)}
                className={`w-11 h-11 flex items-center justify-center hover:bg-[var(--chef-ink)] hover:text-[var(--chef-bg)] cursor-pointer transition-colors ${FOCUS_RING}`}
              >
                <Plus size={13} strokeWidth={2.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
            <MiseEnPlaceList
              groupedIngredients={groupedIngredients}
              checkedIngredients={checkedIngredients}
              onToggleIngredient={toggleIngredientCheck}
              formatScaledQty={formatScaledQty}
              largeText={largeText}
            />
          </div>
        </aside>

        {/* RIGHT / PRIMARY STAGE */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <div className="sr-only" aria-live="polite">
            Step {currentStepIndex + 1} of {totalSteps}
            {currentStep.title ? `: ${currentStep.title}` : ""}
          </div>

          {/* Mobile Story Progress Bar */}
          <div className="lg:hidden px-3.5 py-2 bg-[var(--chef-bg)] border-b border-[var(--chef-border-subtle)] shrink-0 space-y-1.5">
            <div className="flex items-center gap-1 w-full" aria-hidden="true">
              {recipe.instructions.map((_, idx) => {
                const isCurrent = idx === currentStepIndex;
                const isDone = Boolean(completedSteps[idx]);
                return (
                  <span
                    key={idx}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-200 ${
                      isCurrent
                        ? "bg-[var(--chef-ink)] scale-y-125"
                        : isDone
                        ? "bg-[var(--chef-success)]"
                        : "bg-[var(--chef-surface-warm-hover)]"
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[var(--chef-accent-text)] tabular-nums">
                Step {String(currentStepIndex + 1).padStart(2, "0")} of{" "}
                {String(totalSteps).padStart(2, "0")}
                {completedStepsCount > 0 && ` · ${completedStepsCount} Done`}
              </span>

              <button
                type="button"
                onClick={() => setActiveSheet("steps")}
                className={`inline-flex items-center gap-1.5 min-h-11 px-3 rounded-[0.42em] border border-[var(--chef-border-subtle)] bg-[var(--chef-surface-warm)] text-[var(--chef-ink)] cursor-pointer ${FOCUS_RING}`}
              >
                <ListOrdered size={13} aria-hidden="true" />
                <span>All Steps</span>
              </button>
            </div>
          </div>

          {/* Desktop Horizontal Step Ribbon */}
          <nav
            aria-label="Recipe steps"
            className="hidden lg:flex items-center justify-between gap-4 px-6 py-2 bg-[var(--chef-bg)] border-b border-[var(--chef-border-subtle)] shrink-0"
          >
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1">
              {recipe.instructions.map((step, idx) => {
                const isCurrent = idx === currentStepIndex;
                const isDone = Boolean(completedSteps[idx]);
                const timerMins =
                  step.timerDurationSeconds > 0
                    ? Math.max(1, Math.round(step.timerDurationSeconds / 60))
                    : 0;
                return (
                  <button
                    key={step._id || step.stepNumber || idx}
                    ref={isCurrent ? activeStepBtnRef : null}
                    type="button"
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => setCurrentStepIndex(idx)}
                    className={`inline-flex items-center gap-1.5 min-h-11 px-3 py-1.5 rounded-[0.42em] border text-xs font-medium transition-colors cursor-pointer shrink-0 ${FOCUS_RING} ${
                      isCurrent
                        ? "bg-[var(--chef-ink)] text-[var(--chef-bg)] border-[var(--chef-ink)] font-semibold"
                        : isDone
                        ? "bg-[var(--chef-success-soft)] text-emerald-800 border-[var(--chef-success)]/30 font-semibold"
                        : "bg-[var(--chef-surface)] text-[var(--chef-ink-muted)] border-[var(--chef-border-subtle)] hover:bg-[var(--chef-surface-warm)] hover:text-[var(--chef-ink)]"
                    }`}
                  >
                    <span className="tabular-nums">
                      {isDone ? "✓" : String(idx + 1).padStart(2, "0")}
                    </span>
                    {step.title && (
                      <span className="truncate max-w-[140px]">
                        {step.title}
                      </span>
                    )}
                    {timerMins > 0 && (
                      <span
                        className={`text-[10px] tabular-nums px-1 rounded ${
                          isCurrent
                            ? "bg-white/15 text-amber-200"
                            : "bg-[var(--chef-accent-glow)] text-[var(--chef-accent-text)]"
                        }`}
                      >
                        {timerMins}m
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <span className="text-xs font-semibold text-[var(--chef-accent-text)] shrink-0 tabular-nums">
              {completedStepsCount}/{totalSteps} Done
            </span>
          </nav>

          {/* Swipeable Step Stage */}
          <CookModeStepStage
            currentStep={currentStep}
            currentStepIndex={currentStepIndex}
            isStepCompleted={Boolean(completedSteps[currentStepIndex])}
            onToggleStepDone={toggleStepDone}
            largeText={largeText}
            servings={servings}
            stepIngredients={stepIngredients}
            formatScaledQty={formatScaledQty}
            currentStepTimerObj={currentStepTimerObj}
            onStartOrToggleStepTimer={startOrToggleStepTimer}
            onAddMinuteToTimer={addMinuteToTimer}
            onResetTimerById={resetTimerById}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
          />

          {/* Bottom Thumb-Zone Dock */}
          <CookModeBottomDock
            currentStepIndex={currentStepIndex}
            totalSteps={totalSteps}
            nextStepTitle={nextStep?.title}
            checkedIngredientsCount={checkedIngredientsCount}
            totalIngredientsCount={totalIngredientsCount}
            onOpenIngredients={() => setActiveSheet("ingredients")}
            onPrevStep={goToPrevStep}
            onNextStep={goToNextStep}
            onFinishDish={() => setActiveSheet("finish")}
          />
        </div>
      </div>

      {/* 5. UNIFIED MOBILE BOTTOM SHEETS */}
      <CookModeSheets
        activeSheet={activeSheet}
        onClose={closeSheet}
        recipe={recipe}
        allRecipes={allRecipes}
        onSelectRecipe={handleSelectRecipe}
        servings={servings}
        onChangeServings={setServings}
        groupedIngredients={groupedIngredients}
        checkedIngredients={checkedIngredients}
        checkedIngredientsCount={checkedIngredientsCount}
        totalIngredientsCount={totalIngredientsCount}
        onToggleIngredient={toggleIngredientCheck}
        formatScaledQty={formatScaledQty}
        currentStepIndex={currentStepIndex}
        completedSteps={completedSteps}
        completedStepsCount={completedStepsCount}
        totalSteps={totalSteps}
        onSelectStep={setCurrentStepIndex}
        onToggleStepDone={toggleStepDone}
        timers={timers}
        onAddCustomTimer={addCustomTimer}
        onToggleTimerById={toggleTimerById}
        onAddMinuteToTimer={addMinuteToTimer}
        onResetTimerById={resetTimerById}
        onRemoveTimerById={removeTimerById}
        notifPermission={notifPermission}
        onRequestNotifPermission={requestNotificationPermission}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onResetSession={handleResetSession}
        onConfirmFinishDish={() => {
          localStorage.removeItem(getSessionKey(recipe._id));
          closeSheet();
          toast.success("Dish Completed! Great job in the kitchen!");
          navigate(`/sous-chef/recipes/${recipe._id}`);
        }}
        onConfirmExit={() => {
          closeSheet();
          navigate(`/sous-chef/recipes/${recipe._id}`);
        }}
        pendingRecipeTitle={pendingRecipeTitle}
        onConfirmSwitchDish={() => {
          const targetId = pendingRecipeId;
          closeSheet();
          if (targetId) setSearchParams({ recipeId: targetId });
        }}
        largeText={largeText}
      />
    </div>
  );
};

export default CookMode;