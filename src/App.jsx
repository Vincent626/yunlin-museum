import { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Map,
  BellRing,
  Bus,
  Compass,
  Gift,
  MessageSquareHeart,
  BadgeCheck,
  HeartHandshake,
  Star,
  Sparkles,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  TrainFront,
  Navigation,
  MapPin,
  Coffee,
  Lightbulb,
  ShieldAlert,
  Copyright,
  Lock,
  Store
} from 'lucide-react';
import { REALMS, TOWNS_20, NUT_FAMILY } from './data/yunlin';
import { REALM_ICONS } from './utils/realmIcons';
import {
  loadAppState,
  saveRealmsDone,
  saveTownsDone,
  saveVouchers,
  saveCard,
  saveAccountData,
  loadOwner,
  hasPassDraft,
  clearPassDraft,
  saveBlessings,
  saveVotes
} from './utils/storage';
import { planSignIn } from './utils/accountSync';
import { checkArrival } from './utils/arrivalReminder';
import { mergeTransit, stationKeyOf, viewForStation } from './utils/transitView';
import Yunlin2DMap from './components/Yunlin2DMap';
import RealmModal from './components/RealmModal';
import NutPassView from './components/NutPassView';
import GiftsView from './components/GiftsView';
import IssuesView from './components/IssuesView';
import DouliuMvpView from './components/DouliuMvpView';
import AboutModal from './components/AboutModal';
import BlessingEmaSection from './components/BlessingEmaSection';
import BetaNoticeModal from './components/BetaNoticeModal';
import PeanutAgentWidget from './components/PeanutAgentWidget';
import LuckyNutModal, { getTodayLuckySummary, getOrCreateVisitorId } from './components/LuckyNutModal';
import TransitTimelinePanel from './components/TransitTimelinePanel';
import SplashLoader from './components/SplashLoader';
import OnboardingModal from './components/OnboardingModal';
import SpotCheckinModal from './components/SpotCheckinModal';
import RealmBattleArena from './components/RealmBattleArena';
import { PUBLIC_SUPPLY_HUBS } from './data/supplyHubs';
import SpotApplyModal from './components/SpotApplyModal';
import AdminSpotsModal from './components/AdminSpotsModal';

class TabErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message ? String(error.message) : '' };
  }
  async handleHardReload() {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
    } catch {
      // ignore
    }
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(Date.now()));
    window.location.replace(url.toString());
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-md my-12 rounded-3xl bg-white border border-[#E0E8E6] p-6 text-center shadow-sm space-y-3">
          <div className="text-base font-black text-[#085A53]">頁面載入遇到暫時性狀況</div>
          <p className="text-xs text-[#5A6B69]">請點擊下方按鈕清除舊快取並重新整理。</p>
          {this.state.errorMsg && (
            <p className="text-[11px] font-mono text-[#B33A2B] bg-[#FEF5E6] rounded-lg px-2.5 py-1.5 break-all">
              {this.state.errorMsg}
            </p>
          )}
          <button
            type="button"
            onClick={() => this.handleHardReload()}
            className="rounded-xl bg-[#085A53] px-5 py-2 text-xs font-black text-white cursor-pointer"
          >
            清除快取並重新載入
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function initialTabFromPath() {
  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get('tab');
  if (tabParam && ['home', 'douliu', 'gifts', 'issues', 'pass'].includes(tabParam)) return tabParam;
  const p = window.location.pathname.replace(/\/+$/, '');
  if (p.endsWith('/douliu-mvp')) return 'douliu';
  if (p.endsWith('/gifts')) return 'gifts';
  if (p.endsWith('/issues')) return 'issues';
  if (p.endsWith('/pass')) return 'pass';
  return 'home';
}

export default function App() {
  const [state, setState] = useState(loadAppState);
  const [tab, setTab] = useState(initialTabFromPath);
  const [activeRealmId, setActiveRealmId] = useState(() => {
    const tId = new URLSearchParams(window.location.search).get('town');
    if (!tId) return null;
    const found = TOWNS_20.find((t) => t.id === tId);
    return found ? found.realm : null;
  });
  const [initialTownId, setInitialTownId] = useState(() => new URLSearchParams(window.location.search).get('town'));
  const [writeEmaOpen, setWriteEmaOpen] = useState(false);
  const [sharedBlessings, setSharedBlessings] = useState([]);
  const [likedBlessIds, setLikedBlessIds] = useState({});
  const [issueCounts, setIssueCounts] = useState({});
  const [pickedBless, setPickedBless] = useState('');
  const [toast, setToast] = useState(null);
  const [lineUser, setLineUser] = useState(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [supplyHubOpen, setSupplyHubOpen] = useState(false);
  const [activeSupplySpot, setActiveSupplySpot] = useState(null);
  const [helpedInviter, setHelpedInviter] = useState(false);
  const [inviterNutId, setInviterNutId] = useState('');
  const [luckySummary, setLuckySummary] = useState(() => getTodayLuckySummary());
  const [luckyNutOpen, setLuckyNutOpen] = useState(() => {
    try {
      const ackBeta = window.sessionStorage.getItem('yunlin_beta_notice_ack') === '1';
      const doneGuide = window.localStorage.getItem('yunlin_onboarding_v1_done') === '1';
      return ackBeta && doneGuide && !getTodayLuckySummary().drawn;
    } catch {
      return false;
    }
  });
  const [showSplash, setShowSplash] = useState(true);
  const [onboardingOpen, setOnboardingOpen] = useState(() => {
    try {
      const ackBeta = window.sessionStorage.getItem('yunlin_beta_notice_ack') === '1';
      const doneGuide = window.localStorage.getItem('yunlin_onboarding_v1_done') === '1';
      return ackBeta && !doneGuide;
    } catch {
      return false;
    }
  });
  const [spotApplyOpen, setSpotApplyOpen] = useState(false);
  const [adminSpotsOpen, setAdminSpotsOpen] = useState(false);
  const [heroNutId, setHeroNutId] = useState('peanut');
  const [approvedSpots, setApprovedSpots] = useState([]);
  const [mapSpots, setMapSpots] = useState([]);
  const [betaNoticeOpen, setBetaNoticeOpen] = useState(() => {
    try {
      return window.sessionStorage.getItem('yunlin_beta_notice_ack') !== '1';
    } catch {
      return true;
    }
  });
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showTransitLayer, setShowTransitLayer] = useState(false);
  const [showTownsLayer, setShowTownsLayer] = useState(false);
  const [mapPerspective, setMapPerspective] = useState('2.5d');
  const [selectedStation, setSelectedStation] = useState(null);
  const [mapTransit, setMapTransit] = useState(null);
  const [mapTransitLoading, setMapTransitLoading] = useState(false);
  const transitLoadRef = useRef({ ts: 0, tick: 0, retries: 0 });
  const stationTransit = useMemo(
    () => viewForStation(mapTransit, stationKeyOf(selectedStation)),
    [mapTransit, selectedStation]
  );
  const [activeTransitMode, setActiveTransitMode] = useState('rail');
  const [activeBusDir, setActiveBusDir] = useState(0);
  const [watchedStop, setWatchedStop] = useState(null);
  const arrivalRef = useRef(null);
  const [transitTick, setTransitTick] = useState(0);
  const sliderRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const spotParam = (params.get('spot') || '').trim();
      if (spotParam) {
        const matchedHub = PUBLIC_SUPPLY_HUBS.find((h) => h.id === spotParam);
        params.delete('spot');
        const cleanSearch = params.toString();
        const nextUrl = `${window.location.pathname}${cleanSearch ? `?${cleanSearch}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
        if (matchedHub) {
          setActiveSupplySpot(matchedHub);
          setSupplyHubOpen(true);
        }
      }
      const inviterId = (params.get('invite') || '').trim();
      const invNut = (params.get('nut') || '').trim();
      if (!inviterId) return;
      const helperId = getOrCreateVisitorId();
      params.delete('invite');
      params.delete('nut');
      const cleanSearch = params.toString();
      const nextUrl = `${window.location.pathname}${cleanSearch ? `?${cleanSearch}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
      if (inviterId === helperId) return;

      fetch('/api/lucky-invite', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ inviterId, helperId })
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.ok) {
            setHelpedInviter(true);
            if (invNut) setInviterNutId(invNut);
            setLuckyNutOpen(true);
            showToast('你已成功幫好友集氣 +1 抽！', Gift);
          }
        })
        .catch(() => {});
    } catch {
      // ignore invalid URL
    }
  }, []);

  // One payload covers every station, so this does not depend on selectedStation.
  useEffect(() => {
    const load = transitLoadRef.current;
    const manual = load.tick !== transitTick;
    load.tick = transitTick;
    if (!manual && Date.now() - load.ts < 45000) return;

    let active = true;
    let retryTimer = null;
    setMapTransitLoading(true);
    fetch('/api/transit', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d) return;
        load.ts = Date.now();
        setMapTransit((prev) => mergeTransit(prev, d));
        // First load of the day fills in over a few minutes; check back sooner, but not forever.
        load.retries = d.pending ? load.retries + 1 : 0;
        if (d.pending && load.retries <= 6) {
          retryTimer = window.setTimeout(() => setTransitTick((t) => t + 1), 15000);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setMapTransitLoading(false);
      });
    return () => {
      active = false;
      window.clearTimeout(retryTimer);
    };
  }, [showTransitLayer, transitTick]);

  useEffect(() => {
    if (!showTransitLayer) return;
    const refresh = () => {
      if (!document.hidden) setTransitTick((t) => t + 1);
    };
    const onVisible = () => {
      if (Date.now() - transitLoadRef.current.ts >= 60000) refresh();
    };
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [showTransitLayer]);

  useEffect(() => {
    if (!watchedStop) arrivalRef.current = null; // re-adding a reminder starts over
    if (!watchedStop || !mapTransit?.busRoutes) return;
    const stops = mapTransit.busRoutes?.[watchedStop.routeId]?.directions?.[watchedStop.dir]?.stops || [];
    const match = stops.find((s) => s.stopUid === watchedStop.stopUid);
    const { state: arrival, notify } = checkArrival(arrivalRef.current, watchedStop, match);
    arrivalRef.current = arrival;
    if (notify) {
      const msg = `到站提醒：${watchedStop.routeId} 即將於 ${match.mins <= 1 ? '1 分鐘內' : `${match.mins} 分鐘後`} 抵達「${watchedStop.name}」！`;
      showToast(msg, BellRing);
      if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
        try {
          new window.Notification('六境雲林｜公車到站提醒', { body: msg });
        } catch {
          // ignore notification failure
        }
      }
    }
  }, [mapTransit, watchedStop]);

  function scrollSlider(dir) {
    const el = sliderRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.78);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  }

  function handleSliderScroll() {
    const el = sliderRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setActiveSlide(0);
      return;
    }
    const idx = Math.round((el.scrollLeft / maxScroll) * (REALMS.length - 1));
    setActiveSlide(Math.max(0, Math.min(REALMS.length - 1, idx)));
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [tab]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 240);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const showToast = useCallback((text, Icon = null) => {
    setToast({ text, Icon });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const lineStatus = params.get('line');
    if (lineStatus === 'ok') {
      showToast('LINE 綁定成功！已取得專屬唯一流水號');
    } else if (lineStatus && lineStatus !== 'cancelled') {
      showToast('LINE 登入未完成，請再試一次');
    }
    if (lineStatus || params.get('tab')) {
      params.delete('line');
      params.delete('tab');
      const qs = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : ''));
    }

    fetch('/api/blessings')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.blessings)) {
          setSharedBlessings(data.blessings);
        }
      })
      .catch(() => {});

    fetch('/api/issues')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.counts && typeof data.counts === 'object') {
          setIssueCounts(data.counts);
        }
      })
      .catch(() => {});

    fetch('/api/spots')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.spots)) {
          setApprovedSpots(data.spots);
        }
        if (Array.isArray(data?.mapSpots)) {
          setMapSpots(data.mapSpots);
        }
      })
      .catch(() => {});

    fetch('/api/me')
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data) => {
        if (!data?.loggedIn) return;
        const owner = data.user.serial;
        const keepDraft = hasPassDraft();
        const mine = planSignIn({ owner: loadOwner(), local: loadAppState(), user: data.user, keepDraft });
        clearPassDraft();
        saveAccountData({ owner, ...mine });
        setState((s) => ({ ...s, ...mine }));
        setLineUser({
          displayName: data.user.displayName,
          pictureUrl: data.user.pictureUrl,
          serial: data.user.serial,
          isAdmin: Boolean(data.user.isAdmin)
        });
        const syncRes = await fetch('/api/sync', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(mine)
        });
        if (syncRes.ok) {
          const { realmsDone, townsDone, vouchers, card } = await syncRes.json();
          const merged = { realmsDone, townsDone, vouchers, card };
          saveAccountData({ owner, ...merged });
          setState((s) => ({ ...s, ...merged }));
          if (keepDraft && mine.card) showToast('剛才的堅果證已接回，可以下載正式版了');
        }
      })
      .catch(() => {});
  }, []);

  function syncToCloud(nextState) {
    if (!lineUser) return;
    fetch('/api/sync', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        card: nextState.card,
        realmsDone: nextState.realmsDone,
        townsDone: nextState.townsDone,
        vouchers: nextState.vouchers
      })
    }).catch(() => {});
  }

  async function handleLineLogout() {
    const post = (url, body) =>
      fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body })
        .then((r) => r.ok)
        .catch(() => false);
    const { card, realmsDone, townsDone, vouchers } = state;
    const synced = await post('/api/sync', JSON.stringify({ card, realmsDone, townsDone, vouchers }));
    if (!(await post('/api/line/logout'))) {
      showToast('登出失敗，請檢查網路後再試一次');
      return;
    }
    // Clear this device only once the cloud has everything, so nothing is lost offline.
    if (synced) {
      const empty = { realmsDone: {}, townsDone: {}, vouchers: {}, card: null };
      saveAccountData({ owner: null, ...empty });
      setState((s) => ({ ...s, ...empty }));
    }
    setLineUser(null);
    showToast(synced ? '已登出，進度已存到雲端，重新登入即可取回' : '已登出，但進度未能存到雲端，仍保留在本機');
  }

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const stars = Object.keys(state.realmsDone).length;
  const townsDoneCount = Object.keys(state.townsDone || {}).length;
  const redeemedCount = Object.values(state.vouchers).filter((v) => v.status === 'redeemed').length;
  const totalEmaCount = sharedBlessings.length + 5;
  const totalIssueVotes = Object.values(issueCounts).reduce((sum, n) => sum + (Number(n) || 0), 0);

  function handleCompleteTown(realmId, townId) {
    const freshRealm = !state.realmsDone[realmId];
    const existingTown = state.townsDone?.[townId];
    const nextTier = existingTown?.tier === 'gold' ? 'gold' : 'silver';
    const nextRealms = { ...state.realmsDone, [realmId]: { ...(state.realmsDone[realmId] || {}), at: state.realmsDone[realmId]?.at || Date.now() } };
    const nextTowns = {
      ...(state.townsDone || {}),
      [townId]: {
        ...(existingTown || {}),
        at: existingTown?.at || Date.now(),
        tier: nextTier
      }
    };
    const nextVouchers = { ...state.vouchers };
    if (townId && !nextVouchers[townId]) {
      nextVouchers[townId] = { status: 'claimed', claimedAt: Date.now() };
    }
    saveRealmsDone(nextRealms);
    saveTownsDone(nextTowns);
    saveVouchers(nextVouchers);
    setState((s) => {
      const updated = { ...s, realmsDone: nextRealms, townsDone: nextTowns, vouchers: nextVouchers };
      syncToCloud(updated);
      return updated;
    });
    const r = REALMS.find((x) => x.id === realmId);
    const t = TOWNS_20.find((x) => x.id === townId);
    showToast(
      freshRealm
        ? `完成「${t?.name}」任務獲得銀色守護章並點亮「${r?.char}境」一星！電子兌換券已領取`
        : nextTier === 'gold'
          ? `完成「${t?.name}」任務！（維持實境黃金榮耀章）`
          : `完成「${t?.name}」任務！獲得銀色守護章・電子兌換券已解鎖`
    );
  }

  function handleUpgradeTownGold(townId, source = 'qr_spot') {
    if (!townId) return;
    const t = TOWNS_20.find((x) => x.id === townId);
    if (!t) return;
    const existing = state.townsDone?.[townId];
    const alreadyGold = existing?.tier === 'gold';
    const now = Date.now();
    const nextTowns = {
      ...(state.townsDone || {}),
      [townId]: {
        ...(existing || {}),
        at: existing?.at || now,
        tier: 'gold',
        goldAt: existing?.goldAt || now,
        goldSource: existing?.goldSource || source
      }
    };
    const nextRealms = {
      ...state.realmsDone,
      [t.realm]: { ...(state.realmsDone[t.realm] || {}), at: state.realmsDone[t.realm]?.at || now }
    };
    saveTownsDone(nextTowns);
    saveRealmsDone(nextRealms);
    setState((s) => {
      const updated = { ...s, realmsDone: nextRealms, townsDone: nextTowns };
      syncToCloud(updated);
      return updated;
    });
    if (!alreadyGold) {
      showToast(`「${t.name}」已實境打卡鍍金升級為【黃金榮耀章】！`);
    }
  }

  function handleRedeemTown(townId) {
    const nextVouchers = {
      ...state.vouchers,
      [townId]: {
        ...(state.vouchers[townId] || { claimedAt: Date.now() }),
        status: 'redeemed',
        redeemedAt: Date.now()
      }
    };
    saveVouchers(nextVouchers);
    setState((s) => {
      const updated = { ...s, vouchers: nextVouchers };
      syncToCloud(updated);
      return updated;
    });
    showToast('線下核銷完成！已收入城市禮物紀錄');
  }

  async function handleSaveCard(cardPayload) {
    const payload = lineUser ? { ...cardPayload, serial: lineUser.serial } : cardPayload;
    const saved = saveCard(payload);
    let nextState;
    setState((s) => {
      nextState = { ...s, card: saved };
      return nextState;
    });
    if (lineUser) {
      try {
        const res = await fetch('/api/sync', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            card: saved,
            realmsDone: nextState?.realmsDone || state.realmsDone,
            townsDone: nextState?.townsDone || state.townsDone,
            vouchers: nextState?.vouchers || state.vouchers
          })
        });
        if (res.ok) {
          return { ...saved, cloudSaved: true };
        }
      } catch {
        // fallback to local saved
      }
    }
    return { ...saved, cloudSaved: false };
  }

  function handleToggleVote(issueId) {
    const next = { ...state.votes };
    const adding = !next[issueId];
    if (adding) next[issueId] = Date.now();
    else delete next[issueId];
    saveVotes(next);
    setState((s) => ({ ...s, votes: next }));
    setIssueCounts((prev) => ({
      ...prev,
      [issueId]: Math.max(0, (prev[issueId] || 0) + (adding ? 1 : -1))
    }));
    fetch('/api/issues', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ issueId, delta: adding ? 1 : -1 })
    })
      .then((r) => {
        if (r.status === 429) {
          saveVotes(state.votes);
          setState((s) => ({ ...s, votes: state.votes }));
          setIssueCounts((prev) => ({
            ...prev,
            [issueId]: Math.max(0, (prev[issueId] || 0) + (adding ? -1 : 1))
          }));
          showToast('操作太頻繁，請一分鐘後再試');
        }
        return r.ok ? r.json() : null;
      })
      .then((data) => {
        if (data && typeof data.count === 'number') {
          setIssueCounts((prev) => ({ ...prev, [issueId]: data.count }));
        }
      })
      .catch(() => {});
    if (adding) showToast('已加入你的旅行心願，並計入全站統計！');
  }

  async function handleSavePlacedBlessing({ text, town, posX, posY, tilt }) {
    const val = String(text || '').trim();
    if (!val) return;
    const author = lineUser?.displayName || state.card?.name || '雲林旅人';
    const cleanTown = String(town || '').trim();
    const next = [{ text: val, author, town: cleanTown, likes: 1, pos_x: posX, pos_y: posY, tilt, at: Date.now() }, ...state.blessings].slice(0, 20);
    saveBlessings(next);
    setState((s) => ({ ...s, blessings: next }));
    setPickedBless(val);

    try {
      const res = await fetch('/api/blessings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'add', text: val, author, town: cleanTown, posX, posY, tilt })
      });
      if (res.status === 429) {
        saveBlessings(state.blessings);
        setState((s) => ({ ...s, blessings: state.blessings }));
        showToast('繪馬掛得太頻繁，請十分鐘後再試');
        return false;
      }
      if (res.ok) {
        const data = await res.json();
        if (data?.item) {
          setSharedBlessings((prev) => [data.item, ...prev].slice(0, 40));
          showToast('已把你的繪馬掛上雲林祈願牆！');
          return;
        }
      }
    } catch {
      // fallback to local toast
    }
    showToast('已將你的祈願繪馬掛上牆！');
  }

  async function handleLikeBlessing(item) {
    if (!item?.id || likedBlessIds[item.id]) {
      setPickedBless(item.text);
      showToast('雲林收到你的應援了！');
      return;
    }
    setLikedBlessIds((prev) => ({ ...prev, [item.id]: true }));
    setSharedBlessings((prev) =>
      prev.map((b) => (b.id === item.id ? { ...b, likes: (b.likes || 0) + 1 } : b))
    );
    try {
      const res = await fetch('/api/blessings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'like', id: item.id })
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data?.likes === 'number') {
          setSharedBlessings((prev) =>
            prev.map((b) => (b.id === item.id ? { ...b, likes: data.likes } : b))
          );
        }
      }
    } catch {
      // keep optimistic like
    }
    showToast('已為這則祝福點讚應援！');
  }

  const activeRealm = REALMS.find((r) => r.id === activeRealmId);

  const navItems = [
    { key: 'home', label: '六境地圖', icon: Map },
    { key: 'douliu', label: '首發導覽', short: '導覽', icon: Compass },
    { key: 'gifts', label: `風土圖鑑 (${redeemedCount}/20)`, short: '圖鑑', icon: Gift },
    { key: 'issues', label: '旅行心願', short: '心願', icon: MessageSquareHeart },
    { key: 'pass', label: `堅果證 ${stars}/6`, short: '堅果證', icon: BadgeCheck, cta: true }
  ];

  return (
    <div className="min-h-dvh flex flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0 overflow-x-clip">
      {showSplash && <SplashLoader onDone={() => setShowSplash(false)} />}
      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-40 bg-white/94 backdrop-blur-md border-b border-[#E0E8E6]">
        <div className="mx-auto max-w-6xl px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setTab('home')}
            className="flex items-center gap-2.5 sm:gap-3 text-left min-w-0 cursor-pointer"
          >
            <img src="/icon-512.png" alt="雲林小堅果" className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-xl shadow-xs" />
            <div className="leading-tight min-w-0">
              <div className="text-sm sm:text-base font-black text-[#085A53] truncate">六境雲林・雲林堅果證</div>
              <div className="text-[11px] font-bold text-[#5A6B69] truncate">雲林 20 鄉鎮・掃碼輕旅行</div>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-1.5" aria-label="主導覽">
            {navItems.map((n) => {
              const Icon = n.icon;
              const active = tab === n.key;
              return (
                <button
                  key={n.key}
                  type="button"
                  onClick={() => setTab(n.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold transition cursor-pointer ${
                    active
                      ? n.cta
                        ? 'bg-[#E79A2E] text-white'
                        : 'bg-[#085A53] text-white'
                      : n.cta
                      ? 'bg-[#FEF5E6] text-[#9A5B06] hover:bg-[#E79A2E] hover:text-white'
                      : 'text-[#5A6B69] hover:bg-[#E9F3F1] hover:text-[#085A53]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{n.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1">
        <TabErrorBoundary key={tab}>
        {tab === 'home' && (
          <>
            {/* Editorial Exhibition Hero (6-Nut Interactive Stage + Clean Typography) */}
            <section className="mx-auto max-w-6xl px-3.5 sm:px-5 pt-3 sm:pt-5">
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#085A53] via-[#064A44] to-[#043632] text-white p-5 sm:p-8 shadow-lg grid grid-cols-1 md:grid-cols-[290px_minmax(0,1fr)] gap-5 sm:gap-8 items-center border-b-4 border-[#E79A2E]">
                {/* Subtle Mountain & Ocean Contour Backdrop */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 800 300"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-10"
                >
                  <path d="M0 240 Q180 150 360 215 T740 165 L800 185 L800 300 L0 300 Z" fill="#FFFFFF" />
                  <path d="M0 265 Q240 205 480 250 T800 220 L800 300 L0 300 Z" fill="#E79A2E" />
                </svg>

                {/* Left: Frameless 6-Nut Character Showcase Stage */}
                {(() => {
                  const activeNut = NUT_FAMILY.find((n) => n.id === heroNutId) || NUT_FAMILY[0];
                  const activeRealmObj = REALMS.find((r) => r.id === activeNut.realmId);
                  return (
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="relative flex items-center justify-center">
                        <div
                          aria-hidden="true"
                          className="absolute h-36 w-36 sm:h-44 sm:w-44 rounded-full bg-radial from-[#E79A2E]/35 via-[#E79A2E]/10 to-transparent blur-md"
                        />
                        <img
                          key={activeNut.id}
                          src={activeNut.img}
                          alt={activeNut.name}
                          className="relative w-32 sm:w-40 h-32 sm:h-40 object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.38)] transition-all duration-200"
                        />
                      </div>
                      <div className="mt-1.5 text-center">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-0.5 text-xs font-black text-[#FFD79A]">
                          <span>{activeNut.name}</span>
                          <span className="text-white/40">・</span>
                          <span className="text-white font-bold">{activeNut.trait}</span>
                        </div>
                        {activeRealmObj && (
                          <div className="mt-0.5 text-[10px] font-bold text-[#B8D2CD]">
                            {activeRealmObj.name}領航員
                          </div>
                        )}
                      </div>
                      <div className="mt-2.5 flex items-center justify-center gap-1.5 flex-wrap">
                        {NUT_FAMILY.map((n) => {
                          const isSelected = n.id === activeNut.id;
                          return (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => setHeroNutId(n.id)}
                              title={`${n.name}（${n.trait}）`}
                              className={`group relative flex flex-col items-center rounded-full p-1 transition cursor-pointer ${
                                isSelected
                                  ? 'bg-white/25 border-2 border-[#E79A2E] scale-110 shadow-sm'
                                  : 'bg-white/10 hover:bg-white/20 border border-white/20 hover:-translate-y-0.5'
                              }`}
                            >
                              <img src={n.img} alt={n.name} className="h-8 w-8 object-contain" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {/* Right: Clean Museum Typography & Primary CTAs */}
                <div className="relative z-10 text-center md:text-left">
                  <div className="mb-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E79A2E]/20 border border-[#E79A2E]/40 px-3 py-1 text-xs font-extrabold text-[#FFD79A]">
                      <Sparkles className="h-3.5 w-3.5" />
                      20 條文化徑 × 20 件雲林好禮
                    </span>
                  </div>
                  <h1 className="flex items-center justify-center md:justify-start gap-2 text-2xl sm:text-3xl font-black text-white mb-2 tracking-tight">
                    <Compass className="h-6 w-6 sm:h-7 sm:w-7 text-[#E79A2E] shrink-0" />
                    <span>六境雲林，選一境走進去</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-[#D5E2DF] mb-4 sm:mb-5 leading-relaxed max-w-xl mx-auto md:mx-0">
                    不用下載 App、免註冊，拿起手機就能玩！從山林咖啡到海口夕照，走進雲林 20 個鄉鎮完成小任務，收藏專屬你的雲林 20 風土圖鑑與六星堅果證。
                  </p>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 mb-3.5">
                    <button
                      type="button"
                      onClick={() => setTab('pass')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#E79A2E] px-5 py-2.5 text-xs sm:text-sm font-black text-white shadow-sm hover:bg-[#C97D16] transition cursor-pointer"
                    >
                      <BadgeCheck className="h-4 w-4" /> 製作雲林堅果證
                    </button>
                    <button
                      type="button"
                      onClick={() => setLuckyNutOpen(true)}
                      className="relative inline-flex items-center gap-1.5 rounded-xl bg-[#FFF8E7] border border-[#F2D29B] px-4 py-2.5 text-xs sm:text-sm font-black text-[#8A4F09] shadow-sm hover:bg-[#FEF3C7] transition cursor-pointer"
                    >
                      {!luckySummary.drawn && (
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E79A2E] opacity-75" />
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-[#D97706]" />
                        </span>
                      )}
                      <Sparkles className="h-4 w-4 text-[#D97706]" />
                      {luckySummary.drawn
                        ? `今日運勢：${luckySummary.nut?.name}（${luckySummary.level}）`
                        : '今日幸運堅果（每日一抽）'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        document.getElementById('yunlin-ema-wall')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/20 transition cursor-pointer"
                    >
                      <HeartHandshake className="h-4 w-4" /> 給雲林的祈願繪馬
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-4 gap-y-1 border-t border-white/15 pt-2.5 text-xs font-bold text-[#B8D2CD]">
                    <span className="inline-flex items-center gap-1 text-[#FFD79A]">
                      <Star className="h-3.5 w-3.5 fill-current" /> 堅果證 {stars}/6・鄉鎮 {townsDoneCount}/20
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 text-[#E79A2E]" /> 匯流共鳴：{totalEmaCount} 面繪馬・{totalIssueVotes} 次旅行心願
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Clean 2D Map */}
            <section className="mx-auto max-w-6xl px-5 pt-5">
              <div className="rounded-3xl bg-white border border-[#E0E8E6] shadow-sm overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#E0E8E6]">
                  <div>
                    <h2 className="inline-flex items-center gap-2 text-base font-black text-[#16201F]">
                      <Map className="h-4 w-4 text-[#085A53]" /> 六境雲林探索地圖
                    </h2>
                    <p className="text-xs font-semibold text-[#5A6B69]">
                      點擊「雲、林、溪、海、田、廟」任一境開啟文化徑與行動任務
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Mutually exclusive 3-mode map layer switcher */}
                    <div
                      className="inline-flex rounded-xl bg-[#E9F3F1] p-0.5 border border-[#DCE5E3]"
                      role="group"
                      aria-label="地圖圖層模式切換"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setShowTownsLayer(false);
                          setShowTransitLayer(false);
                          setSelectedStation(null);
                        }}
                        aria-pressed={!showTownsLayer && !showTransitLayer}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-black transition cursor-pointer ${
                          !showTownsLayer && !showTransitLayer
                            ? 'bg-[#085A53] text-white shadow-xs'
                            : 'text-[#5A6B69] hover:text-[#085A53]'
                        }`}
                      >
                        <Compass className="h-3.5 w-3.5" /> 六境
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowTownsLayer(true);
                          setShowTransitLayer(false);
                          setSelectedStation(null);
                        }}
                        aria-pressed={showTownsLayer && !showTransitLayer}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-black transition cursor-pointer ${
                          showTownsLayer && !showTransitLayer
                            ? 'bg-[#085A53] text-white shadow-xs'
                            : 'text-[#5A6B69] hover:text-[#085A53]'
                        }`}
                      >
                        <MapPin className="h-3.5 w-3.5" /> 20 鄉鎮
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowTownsLayer(false);
                          setShowTransitLayer(true);
                        }}
                        aria-pressed={showTransitLayer}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-black transition cursor-pointer ${
                          showTransitLayer
                            ? 'bg-[#1D4ED8] text-white shadow-xs'
                            : 'text-[#5A6B69] hover:text-[#1D4ED8]'
                        }`}
                      >
                        <TrainFront className="h-3.5 w-3.5" /> 即時交通
                        {!showTransitLayer && (
                          <span className="rounded-full bg-[#12703C] px-1.5 py-0.5 text-[9px] font-black text-white leading-none">
                            LIVE
                          </span>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMapPerspective((p) => (p === '2.5d' ? '2d' : '2.5d'))}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5E3] bg-white px-2.5 py-1.5 text-xs font-extrabold text-[#5A6B69] hover:border-[#085A53] hover:text-[#085A53] transition cursor-pointer"
                    >
                      <Map className="h-3.5 w-3.5" /> {mapPerspective === '2.5d' ? '2.5D' : '2D'}
                    </button>
                  </div>
                </div>

                <div
                  className="relative w-full aspect-[16/9] min-h-[215px] sm:min-h-[380px] max-h-[600px] overflow-hidden bg-gradient-to-r from-[#C4E0EA] to-[#E4F1F5]"
                  style={{ perspective: '1080px' }}
                >
                  <div
                    className="w-full h-full transition-transform duration-500 ease-out origin-center"
                    style={
                      mapPerspective === '2.5d'
                        ? { transform: 'rotateX(12deg) scale(1.04)', filter: 'drop-shadow(0 12px 16px rgba(8, 90, 83, 0.16))' }
                        : { transform: 'rotateX(0deg) scale(1)' }
                    }
                  >
                    <Yunlin2DMap
                      realmsDone={state.realmsDone}
                      townsDone={state.townsDone || {}}
                      onSelectRealm={setActiveRealmId}
                      onSelectTown={(realmId, townId) => {
                        setInitialTownId(townId);
                        setActiveRealmId(realmId);
                      }}
                      showTransit={showTransitLayer}
                      showTowns={showTownsLayer}
                      selectedStationId={selectedStation?.id || null}
                      onSelectStation={(st) => {
                        setSelectedStation(st);
                        setActiveTransitMode('rail');
                      }}
                      activeBusRoute={activeTransitMode}
                      liveBuses={['201', 'Y01'].flatMap((rid) =>
                        (mapTransit?.busRoutes?.[rid]?.activeBuses || []).map((b) => ({
                          ...b,
                          routeId: rid
                        }))
                      )}
                      onSelectBus={(bus) => {
                        setActiveTransitMode(bus.routeId);
                        setActiveBusDir(bus.direction);
                        showToast(`已鎖定 ${bus.routeId} 移動寶箱公車（${bus.plateNumb}）`, Bus);
                      }}
                    />
                  </div>
                </div>

                {/* Quick actions moved below map to keep the top toolbar focused */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6ECEA] bg-[#FBFDFC] px-4 sm:px-5 py-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSupplySpot(null);
                      setSupplyHubOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5E3] bg-white px-3 py-1.5 text-xs font-extrabold text-[#12703C] hover:border-[#12703C] hover:bg-[#E9F3F1] transition cursor-pointer"
                  >
                    <MapPin className="h-3.5 w-3.5" /> 問路店・補給站
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('gifts')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5E3] bg-[#F5F7F6] px-3.5 py-1.5 text-xs font-extrabold text-[#085A53] hover:bg-[#E9F3F1] transition cursor-pointer"
                  >
                    <Gift className="h-3.5 w-3.5" /> 查看 20 件城市禮物 <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {showTransitLayer && (
                  <div className="border-t border-[#E0E8E6] bg-[#F8FBFA] px-4 sm:px-5 py-3 space-y-2.5">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      {selectedStation ? (
                        <>
                          <div className="w-full min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-0.5">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-black text-white ${
                                  selectedStation.type === 'hsr' ? 'bg-[#D97706]' : 'bg-[#1D4ED8]'
                                }`}
                              >
                                <TrainFront className="h-3 w-3" />
                                {selectedStation.type === 'hsr' ? '高鐵' : '台鐵'}
                              </span>
                              <span className="text-sm font-black text-[#16201F]">{selectedStation.name}</span>
                            </div>
                            <p className="text-xs font-semibold text-[#5A6B69]">{selectedStation.tip}</p>
                            {(() => {
                              const stRealm = REALMS.find((r) => r.id === selectedStation.realmId);
                              const stNut = stRealm?.nut || NUT_FAMILY[0];
                              const nextLabel =
                                selectedStation.type === 'hsr'
                                  ? stationTransit?.thsr?.north?.[0]
                                    ? `下一班高鐵北上 ${stationTransit.thsr.north[0].time}，出站可接 201 快捷進斗六！`
                                    : '出高鐵雲林站可搭 201 快捷直達斗六！'
                                  : stationTransit?.tra?.south?.[0] || stationTransit?.tra?.north?.[0]
                                  ? `${selectedStation.name}最近列車：${[
                                      stationTransit?.tra?.north?.[0] ? `北上 ${stationTransit.tra.north[0].time}` : '',
                                      stationTransit?.tra?.south?.[0] ? `南下 ${stationTransit.tra.south[0].time}` : ''
                                    ]
                                      .filter(Boolean)
                                      .join(' ／ ')}，下車就能開始解任務！`
                                  : `歡迎從${selectedStation.name}出發，陪你散步探索雲林！`;
                              return (
                                <div className="mt-2 flex w-full md:inline-flex md:w-auto items-center gap-2 rounded-xl bg-[#FEF5E6] border border-[#F2D29B] px-2.5 py-1.5 text-[11px] font-bold text-[#7A4704] leading-relaxed">
                                  <img src={stNut.img} alt={stNut.name} className="h-6 w-6 object-contain shrink-0" />
                                  <span className="min-w-0">
                                    <strong className="text-[#085A53]">{stNut.name}播報：</strong>
                                    {nextLabel}
                                  </span>
                                </div>
                              );
                            })()}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setInitialTownId(selectedStation.townId);
                                setActiveRealmId(selectedStation.realmId);
                              }}
                              className="inline-flex items-center gap-1 rounded-xl bg-[#085A53] px-3 py-1.5 text-xs font-extrabold text-white hover:bg-[#053F3A] transition cursor-pointer"
                            >
                              探索鄰近任務 <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selectedStation.query)}&travelmode=transit`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-xl border border-[#DCE5E3] bg-white px-3 py-1.5 text-xs font-extrabold text-[#16201F] hover:border-[#085A53] transition"
                            >
                              <Navigation className="h-3.5 w-3.5 text-[#E79A2E]" /> 導航到此站
                            </a>
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#5A6B69]">
                          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#D97706]">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" /> 高鐵雲林站
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#1D4ED8]">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8]" /> 台鐵縱貫線（5 站）
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#0D9488]">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#0D9488]" /> 好行 Y01 斗六古坑
                          </span>
                          <span>點選車站可查看即時時刻</span>
                        </div>
                      )}
                    </div>

                    {/* Live TDX Dynamic Feed + Real Bus Stops Timeline */}
                    <TransitTimelinePanel
                      transit={stationTransit}
                      loading={mapTransitLoading}
                      selectedStation={selectedStation}
                      onSelectStation={(st) => setSelectedStation(st)}
                      onOpenTown={(realmId, townId) => {
                        setInitialTownId(townId);
                        setActiveRealmId(realmId);
                      }}
                      activeMode={activeTransitMode}
                      onChangeMode={setActiveTransitMode}
                      busDir={activeBusDir}
                      onChangeBusDir={setActiveBusDir}
                      onRefresh={() => setTransitTick((t) => t + 1)}
                      watchedStop={watchedStop}
                      onToast={showToast}
                      onToggleWatchStop={(stopInfo) => {
                        if (
                          watchedStop?.stopUid === stopInfo.stopUid &&
                          watchedStop?.dir === stopInfo.dir
                        ) {
                          setWatchedStop(null);
                          showToast(`已取消「${stopInfo.name}」到站提醒`);
                          return;
                        }
                        if (
                          typeof window !== 'undefined' &&
                          'Notification' in window &&
                          window.Notification.permission === 'default'
                        ) {
                          window.Notification.requestPermission().catch(() => {});
                        }
                        setWatchedStop(stopInfo);
                        showToast(`已設定「${stopInfo.name}」到站提醒（剩 3 分鐘內通知，請保持此頁開啟）`, BellRing);
                      }}
                    />
                  </div>
                )}
              </div>
            </section>

            {/* 6 Realm Cards Slider (Mobile Portrait Swipe + Desktop Arrows) */}
            <main className="mx-auto max-w-6xl px-5 py-7">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="flex items-center gap-2 text-xl font-black text-[#16201F]">
                    <Compass className="h-5 w-5 text-[#085A53] shrink-0" />
                    <span>地景六境・20 條文化徑</span>
                  </h2>
                  <p className="text-xs font-semibold text-[#5A6B69] mt-0.5">
                    左右滑動選擇一境・任務是行動，不是消費
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLuckyNutOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F2D29B] bg-gradient-to-r from-[#FFF8E7] to-[#FEF3C7] px-3.5 py-1.5 text-xs font-extrabold text-[#9A5D12] shadow-xs hover:brightness-95 transition cursor-pointer mr-1"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
                    <span>今日幸運堅果</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollSlider(-1)}
                    aria-label="上一張"
                    className="grid h-9 w-9 place-items-center rounded-full border border-[#DCE5E3] bg-white text-[#085A53] hover:bg-[#E9F3F1] transition cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollSlider(1)}
                    aria-label="下一張"
                    className="grid h-9 w-9 place-items-center rounded-full border border-[#DCE5E3] bg-white text-[#085A53] hover:bg-[#E9F3F1] transition cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div
                ref={sliderRef}
                onScroll={handleSliderScroll}
                className="no-scrollbar flex gap-3.5 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth scroll-px-4 sm:scroll-px-5 pb-3 -mx-5 px-5"
              >
                {REALMS.map((r) => {
                  const realmTowns = TOWNS_20.filter((t) => t.realm === r.id);
                  const doneInRealm = realmTowns.filter((t) => Boolean((state.townsDone || {})[t.id])).length;
                  const allDone = doneInRealm === realmTowns.length;
                  const anyDone = doneInRealm > 0;
                  const RealmIcon = REALM_ICONS[r.id] || Compass;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setInitialTownId(null);
                        setActiveRealmId(r.id);
                      }}
                      className={`shrink-0 w-[68%] min-w-[230px] sm:w-[38%] lg:w-[23%] snap-start group relative overflow-hidden rounded-2xl border p-5 text-left transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer flex flex-col justify-between min-h-[250px] ${
                        allDone ? 'bg-[#FFFDF8] border-[#F2D29B]' : 'bg-white border-[#E0E8E6] shadow-xs'
                      }`}
                    >
                      <div className="absolute top-0 left-0 right-0 h-1.5" style={{ backgroundColor: r.color }} />
                      <RealmIcon
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-4 -right-4 h-28 w-28 opacity-[0.08] select-none transition-transform group-hover:scale-105"
                        style={{ color: r.color }}
                      />
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <span
                            className="grid h-12 w-12 place-items-center rounded-2xl text-white shadow-xs"
                            style={{ backgroundColor: r.color }}
                          >
                            <RealmIcon className="h-6 w-6" />
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
                              allDone
                                ? 'bg-[#FEF5E6] text-[#9A5B06]'
                                : anyDone
                                ? 'bg-[#E9F3F1] text-[#085A53]'
                                : 'bg-[#F5F7F6] text-[#5A6B69]'
                            }`}
                          >
                            {anyDone && <Star className="h-3 w-3 fill-current" />}
                            {doneInRealm} / {realmTowns.length}
                          </span>
                        </div>
                        <div className="text-xl font-black text-[#16201F] mb-1">{r.char}境</div>
                        <h3 className="text-sm font-extrabold text-[#085A53] mb-2">{r.name}</h3>
                        <p className="text-xs font-semibold text-[#5A6B69] leading-relaxed">{r.subtitle}</p>
                      </div>

                      <div className="relative z-10 mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#085A53]">
                        <span>進入探索</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Slider Dots */}
              <div className="mt-2 flex items-center justify-center gap-1.5">
                {REALMS.map((r, idx) => (
                  <button
                    key={r.id}
                    type="button"
                    aria-label={`跳至 ${r.name}`}
                    onClick={() => {
                      const el = sliderRef.current;
                      if (!el) return;
                      const maxScroll = el.scrollWidth - el.clientWidth;
                      el.scrollTo({ left: (maxScroll * idx) / (REALMS.length - 1), behavior: 'smooth' });
                    }}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      activeSlide === idx ? 'w-6 bg-[#085A53]' : 'w-2 bg-[#C8D5D2]'
                    }`}
                  />
                ))}
              </div>
            </main>

            <RealmBattleArena
              onOpenRealm={(realmId) => {
                setInitialTownId(null);
                setActiveRealmId(realmId);
              }}
            />

            <BlessingEmaSection
              sharedBlessings={sharedBlessings}
              likedBlessIds={likedBlessIds}
              pickedBless={pickedBless}
              writeOpen={writeEmaOpen}
              setWriteOpen={setWriteEmaOpen}
              onSavePlacedBlessing={handleSavePlacedBlessing}
              onLikeBlessing={handleLikeBlessing}
              onPickPreset={(text) => {
                setPickedBless(text);
                showToast('已為這面祈願繪馬點讚應援！');
              }}
            />
          </>
        )}

        {tab === 'douliu' && (
          <DouliuMvpView
            townsDone={state.townsDone || {}}
            vouchers={state.vouchers}
            approvedSpots={approvedSpots}
            mapSpots={mapSpots}
            onOpenTown={(realmId, townId) => {
              setInitialTownId(townId);
              setActiveRealmId(realmId);
            }}
            onGoPass={() => setTab('pass')}
          />
        )}

        {tab === 'gifts' && (
          <GiftsView
            realmsDone={state.realmsDone}
            townsDone={state.townsDone || {}}
            vouchers={state.vouchers}
            onRedeemTown={handleRedeemTown}
            onGoHome={(realmId, townId) => {
              setTab('home');
              setInitialTownId(townId || null);
              setActiveRealmId(realmId);
            }}
          />
        )}

        {tab === 'issues' && (
          <IssuesView votes={state.votes} issueCounts={issueCounts} onToggleVote={handleToggleVote} />
        )}

        {tab === 'pass' && (
          <NutPassView
            key={lineUser?.serial || 'guest'}
            card={state.card}
            realmsDone={state.realmsDone}
            townsDone={state.townsDone || {}}
            blessingsCount={(state.blessings || []).length}
            onExploreTown={(realmId, townId) => {
              setTab('home');
              setInitialTownId(townId || null);
              setActiveRealmId(realmId);
            }}
            lineUser={lineUser}
            onLineLogout={handleLineLogout}
            onSaveCard={handleSaveCard}
            onToast={showToast}
          />
        )}
        </TabErrorBoundary>
      </div>

      <footer className="border-t border-[#E0E8E6] bg-white py-5 px-4 text-center text-xs font-semibold text-[#5A6B69] space-y-2">
        <div>
          六境雲林・雲林堅果證｜設計開發：
          <a
            href="https://www.threads.com/@momocai0626"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#085A53] font-extrabold hover:underline"
          >
            @momocai0626
          </a>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-bold text-[#085A53]">
          <button type="button" onClick={() => setAboutOpen(true)} className="inline-flex items-center gap-1 hover:underline cursor-pointer">
            <Lightbulb className="h-3.5 w-3.5 text-[#E79A2E]" />
            <span>雲林堅果研究院・設計發想與開發致敬</span>
          </button>
          <span className="text-[#DCE5E3]">|</span>
          <button type="button" onClick={() => setOnboardingOpen(true)} className="inline-flex items-center gap-1 hover:underline text-[#085A53] font-black cursor-pointer">
            <Compass className="h-3.5 w-3.5 text-[#085A53]" />
            <span>新手玩法導覽</span>
          </button>
          <span className="text-[#DCE5E3]">|</span>
          <a href="/town/" className="inline-flex items-center gap-1 hover:underline">
            <MapPin className="h-3.5 w-3.5" />
            <span>20 鄉鎮景點介紹</span>
          </a>
          <span className="text-[#DCE5E3]">|</span>
          <button type="button" onClick={() => setAboutOpen(true)} className="inline-flex items-center gap-1 hover:underline cursor-pointer">
            <ShieldAlert className="h-3.5 w-3.5 text-[#E79A2E]" />
            <span>免責聲明</span>
          </button>
          <span className="text-[#DCE5E3]">|</span>
          <button type="button" onClick={() => setAboutOpen(true)} className="inline-flex items-center gap-1 hover:underline cursor-pointer">
            <Copyright className="h-3.5 w-3.5 text-[#5A6B69]" />
            <span>版權宣告</span>
          </button>
          <span className="text-[#DCE5E3]">|</span>
          <button type="button" onClick={() => setAboutOpen(true)} className="inline-flex items-center gap-1 hover:underline cursor-pointer">
            <Lock className="h-3.5 w-3.5 text-[#5A6B69]" />
            <span>隱私權宣告</span>
          </button>
          <span className="text-[#DCE5E3]">|</span>
          <a
            href="https://www.threads.com/@momocai0626/post/DhZsCKoEmcV?hl=zh-tw"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:underline text-[#C97D16]"
          >
            <MessageSquareHeart className="h-3.5 w-3.5" />
            <span>建議與回饋串文 (Threads)</span>
          </a>
          <span className="text-[#DCE5E3]">|</span>
          <button
            type="button"
            onClick={() => setSpotApplyOpen(true)}
            className="inline-flex items-center gap-1 hover:underline text-[#12703C] cursor-pointer"
          >
            <Store className="h-3.5 w-3.5" />
            <span>合作店家進駐申請</span>
          </button>
          {lineUser?.isAdmin && (
            <>
              <span className="text-[#DCE5E3]">|</span>
              <button
                type="button"
                onClick={() => setAdminSpotsOpen(true)}
                className="hover:underline text-[#B33A2B] font-black cursor-pointer"
              >
                據點審核後台
              </button>
            </>
          )}
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[#E0E8E6] bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
        {navItems.map((n) => {
          const Icon = n.icon;
          const active = tab === n.key;
          return (
            <button
              key={n.key}
              type="button"
              onClick={() => setTab(n.key)}
              className={`flex flex-col items-center justify-center py-2 text-[11px] font-bold cursor-pointer ${
                active ? 'text-[#085A53]' : 'text-[#5A6B69]'
              }`}
            >
              <Icon className={`h-5 w-5 mb-0.5 ${active ? 'text-[#E79A2E]' : ''}`} />
              <span>{n.short || n.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Realm Modal */}
      {activeRealm && (
        <RealmModal
          key={`${activeRealm.id}-${initialTownId || 'default'}`}
          realm={activeRealm}
          initialTownId={initialTownId}
          townsDone={state.townsDone || {}}
          vouchers={state.vouchers}
          approvedSpots={approvedSpots}
          mapSpots={mapSpots}
          cardSerial={state.card?.serial}
          onClose={() => {
            setActiveRealmId(null);
            setInitialTownId(null);
          }}
          onCompleteTown={handleCompleteTown}
          onRedeemTown={handleRedeemTown}
          onToast={showToast}
        />
      )}

      {/* About / Tribute / Disclaimer / Privacy Modal */}
      {aboutOpen && <AboutModal onClose={() => setAboutOpen(false)} />}

      {/* Public Store SPOT Application Modal */}
      {spotApplyOpen && (
        <SpotApplyModal
          defaultTownId={initialTownId || 'douliu'}
          onClose={() => setSpotApplyOpen(false)}
          onToast={showToast}
        />
      )}

      {/* Admin-only SPOT Review Modal (hidden unless lineUser.isAdmin) */}
      {lineUser?.isAdmin && adminSpotsOpen && (
        <AdminSpotsModal
          onClose={() => setAdminSpotsOpen(false)}
          onApprovedChange={() => {
            fetch('/api/spots', { cache: 'no-store' })
              .then((r) => (r.ok ? r.json() : null))
              .then((data) => {
                if (Array.isArray(data?.spots)) setApprovedSpots(data.spots);
                if (Array.isArray(data?.mapSpots)) setMapSpots(data.mapSpots);
              })
              .catch(() => {});
          }}
          onToast={showToast}
        />
      )}

      {/* Lucky Nut Daily Oracle Modal */}
      {luckyNutOpen && (
        <LuckyNutModal
          helpedInviter={helpedInviter}
          inviterNutId={inviterNutId}
          onClose={() => {
            setLuckyNutOpen(false);
            setHelpedInviter(false);
            setInviterNutId('');
            setLuckySummary(getTodayLuckySummary());
          }}
          onOpenRealm={(realmId) => {
            setInitialTownId(null);
            setActiveRealmId(realmId);
          }}
          onToast={showToast}
        />
      )}

      {/* Public Supply Hubs & ?spot= NFC/QR Check-in Modal */}
      {supplyHubOpen && (
        <SpotCheckinModal
          spot={activeSupplySpot}
          onClose={() => {
            setSupplyHubOpen(false);
            setActiveSupplySpot(null);
          }}
          onSelectSpot={(hub) => setActiveSupplySpot(hub)}
          onUpgradeTownGold={handleUpgradeTownGold}
          onOpenTown={(realmId, townId) => {
            setInitialTownId(townId);
            setActiveRealmId(realmId);
          }}
          onToast={showToast}
        />
      )}

      {/* Entry Beta Notice Modal */}
      {betaNoticeOpen && (
        <BetaNoticeModal
          onConfirm={() => {
            try {
              window.sessionStorage.setItem('yunlin_beta_notice_ack', '1');
            } catch {
              // ignore storage restriction
            }
            setBetaNoticeOpen(false);
            try {
              if (window.localStorage.getItem('yunlin_onboarding_v1_done') !== '1') {
                setOnboardingOpen(true);
              } else if (!getTodayLuckySummary().drawn) {
                setLuckyNutOpen(true);
              }
            } catch {
              // ignore storage restriction
            }
          }}
          onOpenAbout={() => {
            try {
              window.sessionStorage.setItem('yunlin_beta_notice_ack', '1');
            } catch {
              // ignore storage restriction
            }
            setBetaNoticeOpen(false);
            setAboutOpen(true);
          }}
        />
      )}

      {/* First-Time 3-Step Onboarding Guide */}
      {onboardingOpen && (
        <OnboardingModal
          onClose={() => {
            try {
              window.localStorage.setItem('yunlin_onboarding_v1_done', '1');
            } catch {
              // ignore storage restriction
            }
            setOnboardingOpen(false);
          }}
        />
      )}

      {/* Scroll to Top Button (stacked cleanly above Peanut Web Agent) */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="回到頂部"
          className="fixed bottom-[calc(8.75rem+env(safe-area-inset-bottom))] md:bottom-24 right-3.5 sm:right-5 z-40 grid h-10 w-10 place-items-center rounded-full bg-[#085A53] text-white shadow-lg border-2 border-[#E79A2E] hover:bg-[#053F3A] transition cursor-pointer"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}

      {/* Yunlin Little Nut Web Agent */}
      <PeanutAgentWidget
        onOpenTown={(realmId, townId) => {
          setInitialTownId(townId);
          setActiveRealmId(realmId);
        }}
        onGoTab={(nextTab) => setTab(nextTab)}
        onEnableTransit={() => {
          setTab('home');
          setShowTransitLayer(true);
          setTimeout(() => {
            document.querySelector('svg[aria-label="六境雲林探索地圖"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 80);
        }}
        onEnableTowns={() => {
          setTab('home');
          setShowTownsLayer(true);
          setTimeout(() => {
            document.querySelector('svg[aria-label="六境雲林探索地圖"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 80);
        }}
        onScrollToEma={() => {
          setTab('home');
          setTimeout(() => {
            document.getElementById('yunlin-ema-wall')?.scrollIntoView({ behavior: 'smooth' });
          }, 80);
        }}
      />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#085A53] px-5 py-2.5 text-sm font-extrabold text-white shadow-lg">
          {toast.Icon && <toast.Icon className="inline h-4 w-4 mr-1.5 align-[-3px]" aria-hidden="true" />}
          {toast.text}
        </div>
      )}
    </div>
  );
}
