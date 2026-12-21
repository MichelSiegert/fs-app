/* eslint-disable react-hooks/refs */
/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useState, useEffect, useMemo, useRef } from 'react'
import { COMPONENT_PRIORITIES } from '../constants/componentPriorities';
import { COMPONENT_DURATIONS } from '../constants/componentDuration';
import { DASHBOARD_COMPONENTS } from '../registry';

function useNow(refreshMs = 60000) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), refreshMs);
    return () => clearInterval(timer);
  }, [refreshMs]);

  return now;
}

type MensaMeal = { meal: string; price: string };

let currentMensaMeals: MensaMeal[] | undefined;
const mensaListeners = new Set<() => void>();

export function getMensaMeals() {
  return currentMensaMeals;
}

export function useMensaMeals(refreshMs = 60000) {
  const [meals, setMeals] = useState<MensaMeal[] | undefined>(currentMensaMeals);

  useEffect(() => {
    const onChange = () => setMeals(currentMensaMeals);
    mensaListeners.add(onChange);

    let active = true;
    const controller = new AbortController();

    const fetchMeals = async () => {
      try {
        const res = await fetch('/api/mensa', { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        currentMensaMeals = data.meals;
        mensaListeners.forEach((fn) => fn());
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    };

    fetchMeals();
    const timer = refreshMs > 0 ? setInterval(fetchMeals, refreshMs) : undefined;

    return () => {
      active = false;
      mensaListeners.delete(onChange);
      controller.abort();
      if (timer) clearInterval(timer);
    };
  }, [refreshMs]);

  return meals;
}

function useCoffeeCups(refreshMs = 60000) {
  const [cups, setCups] = useState<number | undefined>(undefined);

  useEffect(() => {
    const fetchCoffee = async () => {
      try {
        const res = await fetch('https://api.fsie-kiel.de/coffee');
        const data = await res.json();
        setCups(typeof data?.cups === 'number' ? data.cups : undefined);
      } catch {}
    };

    fetchCoffee();
    const timer = setInterval(fetchCoffee, refreshMs);
    return () => clearInterval(timer);
  }, [refreshMs]);

  return cups;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getPriority(id: string, coffeeCups?: number, hasFood? : any) {
  if (id === 'coffee') return coffeeCups === 0 ? 9000 : -1;
  if (id === 'mensa')return hasFood?.length ? 1 : -1;
  return COMPONENT_PRIORITIES[id] ?? 0;
}

export function useDashboardRotation(defaultIntervalMs = 30000) {
  const now = useNow();
  const coffeeCups = useCoffeeCups();
  const mensaMeals = useMensaMeals();

  const [step, setStep] = useState(0);
  const [slot, setSlot] = useState(0);
  const [paused, setPaused] = useState(false);
  const lastRolledIds = useRef<Record<string, string>>({});
  const remainingMs = useRef(defaultIntervalMs);
  const startedAt = useRef(0);
  const timerSlot = useRef(-1);

  const isMounted = now !== null;

  const visibleComponents = useMemo(() => {
    if (!now) return DASHBOARD_COMPONENTS;
    return DASHBOARD_COMPONENTS.filter((item) => item.isVisible?.(now) ?? true);
  }, [now]);

  const priorityItem = useMemo(() => {
    if (!now) return undefined;
    return visibleComponents
      .filter((item) => item.priorityReason?.(now))
      .sort((a, b) => getPriority(b.id, coffeeCups, mensaMeals) - getPriority(a.id, coffeeCups, mensaMeals))[0];
  }, [now, visibleComponents, coffeeCups, mensaMeals]);

  const poolComponents = useMemo(
    () => visibleComponents.filter((item) => item.id !== priorityItem?.id),
    [visibleComponents, priorityItem]
  );

  const entry = poolComponents[step % poolComponents.length] ?? visibleComponents[0];

  const rotatingItem = useMemo(() => {
    if (!entry?.pool) return entry;
    if (!isMounted) return entry.pool.items[0];
    return entry.pool.pick(lastRolledIds.current[entry.id]);
  }, [entry, isMounted]);

  useEffect(() => {
    if (entry?.pool && rotatingItem) {
      lastRolledIds.current[entry.id] = rotatingItem.id;
    }
  }, [entry, rotatingItem]);

  const rotationInterval =
    (rotatingItem && COMPONENT_DURATIONS[rotatingItem.id]) || defaultIntervalMs;
  const rotationIntervalRef = useRef(rotationInterval);
  rotationIntervalRef.current = rotationInterval;

  useEffect(() => {
    if (poolComponents.length === 0) return;
    setSlot((s) => s + 1);
  }, [step, rotatingItem, poolComponents.length]);

  // Restzeit merken, damit Pausieren nicht von vorne beginnt
  useEffect(() => {
    if (poolComponents.length === 0) return;
    if (timerSlot.current !== slot) {
      timerSlot.current = slot;
      remainingMs.current = rotationIntervalRef.current;
    }
    if (paused) return;

    startedAt.current = Date.now();
    const timer = setTimeout(() => setStep((s) => s + 1), Math.max(0, remainingMs.current));
    return () => {
      clearTimeout(timer);
      remainingMs.current -= Date.now() - startedAt.current;
    };
  }, [slot, paused, poolComponents.length]);

  // Leertaste/P: Pause, Pfeil rechts/N: Skip
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;

      switch (e.key) {
        case ' ':
        case 'p':
        case 'P':
          e.preventDefault();
          setPaused((p) => !p);
          break;
        case 'ArrowRight':
        case 'n':
        case 'N':
          e.preventDefault();
          setStep((s) => s + 1);
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return {
    priorityItem,
    rotatingItem,
    rotationInterval,
    progressKey: slot,
    paused,
  };
}